import { S3Client, ListObjectsV2Command, GetObjectCommand } from '@aws-sdk/client-s3'
import { parseStdf, type ParseResult } from './stdf'
import type { FolderResult, FileResult } from './folder'

export interface S3Config {
  bucket: string
  region: string
  accessKeyId: string
  secretAccessKey: string
  prefix?: string
}

export async function parseS3Folder(
  config: S3Config,
  onProgress?: (parsed: number, current: string) => void
): Promise<FolderResult> {
  const client = new S3Client({
    region: config.region,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
  })

  // List all STDF files in the prefix
  const stdfFiles: { key: string; name: string }[] = []
  let continuationToken: string | undefined

  do {
    const resp = await client.send(new ListObjectsV2Command({
      Bucket: config.bucket,
      Prefix: config.prefix || '',
      ContinuationToken: continuationToken,
    }))

    for (const obj of resp.Contents || []) {
      const key = obj.Key || ''
      const lower = key.toLowerCase()
      if (lower.endsWith('.stdf') || lower.endsWith('.std') || lower.endsWith('.stdf.gz')) {
        const name = key.split('/').pop() || key
        stdfFiles.push({ key, name })
      }
    }
    continuationToken = resp.NextContinuationToken
  } while (continuationToken)

  // Download and parse each file
  const files: FileResult[] = []
  for (let i = 0; i < stdfFiles.length; i++) {
    const { key, name } = stdfFiles[i]
    onProgress?.(i, name)

    const resp = await client.send(new GetObjectCommand({
      Bucket: config.bucket,
      Key: key,
    }))

    const body = resp.Body
    if (!body) continue

    // Convert stream to File object for parseStdf
    const arrayBuf = await body.transformToByteArray()
    const blob = new Blob([arrayBuf as unknown as ArrayBuffer])
    const file = new File([blob], name)
    const result = await parseStdf(file)
    files.push({ name, path: key, result })
  }

  const totalDevices = files.reduce((s, f) => s + f.result.device_count, 0)
  const totalPass = files.reduce((s, f) => s + f.result.pass_count, 0)
  const totalFail = files.reduce((s, f) => s + f.result.fail_count, 0)
  const yieldPct = totalDevices > 0 ? (totalPass / totalDevices) * 100 : 0

  return {
    name: `s3://${config.bucket}/${config.prefix || ''}`,
    files,
    totalDevices,
    totalPass,
    totalFail,
    yieldPct,
  }
}
