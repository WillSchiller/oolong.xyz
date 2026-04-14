'use client'

import { useState } from 'react'
import { Cloud, Loader2 } from 'lucide-react'

interface S3PickerProps {
  onFile: (file: File) => void
  onFiles?: (files: File[]) => void
  multiple?: boolean
}

export function S3Picker({ onFile, onFiles, multiple = false }: S3PickerProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [config, setConfig] = useState({
    bucket: '',
    region: 'ap-southeast-1',
    prefix: '',
    accessKeyId: '',
    secretAccessKey: '',
  })

  const connect = async () => {
    if (!config.bucket || !config.accessKeyId || !config.secretAccessKey) {
      setError('Bucket, Access Key, and Secret Key are required')
      return
    }

    setLoading(true)
    setError('')

    try {
      const { S3Client, ListObjectsV2Command, GetObjectCommand } = await import('@aws-sdk/client-s3')

      const client = new S3Client({
        region: config.region,
        credentials: {
          accessKeyId: config.accessKeyId,
          secretAccessKey: config.secretAccessKey,
        },
      })

      const resp = await client.send(new ListObjectsV2Command({
        Bucket: config.bucket,
        Prefix: config.prefix || '',
      }))

      const stdfKeys = (resp.Contents || [])
        .map(o => o.Key || '')
        .filter(k => {
          const lower = k.toLowerCase()
          return lower.endsWith('.stdf') || lower.endsWith('.std') || lower.endsWith('.stdf.gz')
        })

      if (stdfKeys.length === 0) {
        setError('No STDF files found in this path')
        setLoading(false)
        return
      }

      const filesToProcess = multiple ? stdfKeys : [stdfKeys[0]]
      const files: File[] = []

      for (const key of filesToProcess) {
        const obj = await client.send(new GetObjectCommand({ Bucket: config.bucket, Key: key }))
        if (!obj.Body) continue
        const bytes = await obj.Body.transformToByteArray()
        const name = key.split('/').pop() || key
        const file = new File([new Blob([bytes as unknown as ArrayBuffer])], name)
        files.push(file)

        if (!multiple) {
          onFile(file)
          break
        }
      }

      if (multiple && onFiles && files.length > 0) {
        onFiles(files)
      }

      setOpen(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connection failed')
    } finally {
      setLoading(false)
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 px-4 py-2 text-sm text-black/50 border border-black/10 rounded-lg hover:border-black/20 transition-colors"
        title="Direct browser-to-bucket. Zero intermediate servers."
      >
        <Cloud className="w-3.5 h-3.5" />
        Pull from S3
      </button>
    )
  }

  return (
    <div className="p-4 border border-black/10 rounded-xl bg-black/[0.02] space-y-2">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-semibold text-black/60">S3 Connection</span>
        <button onClick={() => setOpen(false)} className="text-xs text-black/30 hover:text-black/50">Cancel</button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <input
          placeholder="Bucket name"
          value={config.bucket}
          onChange={(e) => setConfig(c => ({ ...c, bucket: e.target.value }))}
          className="px-3 py-2 text-sm border border-black/10 rounded-lg focus:outline-none focus:border-black/20 placeholder:text-black/25"
        />
        <input
          placeholder="Region (ap-southeast-1)"
          value={config.region}
          onChange={(e) => setConfig(c => ({ ...c, region: e.target.value }))}
          className="px-3 py-2 text-sm border border-black/10 rounded-lg focus:outline-none focus:border-black/20 placeholder:text-black/25"
        />
      </div>
      <input
        placeholder="Prefix / folder path (optional)"
        value={config.prefix}
        onChange={(e) => setConfig(c => ({ ...c, prefix: e.target.value }))}
        className="w-full px-3 py-2 text-sm border border-black/10 rounded-lg focus:outline-none focus:border-black/20 placeholder:text-black/25"
      />
      <div className="grid grid-cols-2 gap-2">
        <input
          placeholder="Access Key ID"
          value={config.accessKeyId}
          onChange={(e) => setConfig(c => ({ ...c, accessKeyId: e.target.value }))}
          className="px-3 py-2 text-sm border border-black/10 rounded-lg focus:outline-none focus:border-black/20 placeholder:text-black/25"
        />
        <input
          type="password"
          placeholder="Secret Access Key"
          value={config.secretAccessKey}
          onChange={(e) => setConfig(c => ({ ...c, secretAccessKey: e.target.value }))}
          className="px-3 py-2 text-sm border border-black/10 rounded-lg focus:outline-none focus:border-black/20 placeholder:text-black/25"
        />
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
      <button
        onClick={connect}
        disabled={loading}
        className="w-full px-4 py-2 bg-black text-white text-sm font-medium rounded-lg hover:bg-gray-800 disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Cloud className="w-3.5 h-3.5" />}
        {loading ? 'Connecting...' : `Fetch ${multiple ? 'all STDF files' : 'first STDF file'}`}
      </button>
      <p className="text-[10px] text-black/30 text-center">Direct browser-to-bucket. No proxy. Restrict your bucket policy to your IP for full air-gap.</p>
    </div>
  )
}
