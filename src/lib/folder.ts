import { parseStdf, type ParseResult } from './stdf'

export interface FolderResult {
  name: string
  files: FileResult[]
  totalDevices: number
  totalPass: number
  totalFail: number
  yieldPct: number
}

export interface FileResult {
  name: string
  path: string
  result: ParseResult
}

async function* walkDirectory(
  handle: FileSystemDirectoryHandle,
  path = ''
): AsyncGenerator<{ name: string; path: string; file: File }> {
  // @ts-expect-error File System Access API iterator — Chrome/Edge only
  for await (const entry of handle.values()) {
    const entryPath = path ? `${path}/${entry.name}` : entry.name
    if (entry.kind === 'file') {
      const ext = entry.name.toLowerCase()
      if (ext.endsWith('.stdf') || ext.endsWith('.std') || ext.endsWith('.stdf.gz')) {
        const file = await (entry as FileSystemFileHandle).getFile()
        yield { name: entry.name, path: entryPath, file }
      }
    } else if (entry.kind === 'directory') {
      yield* walkDirectory(entry as FileSystemDirectoryHandle, entryPath)
    }
  }
}

export async function parseFolder(
  handle: FileSystemDirectoryHandle,
  onProgress?: (parsed: number, current: string) => void
): Promise<FolderResult> {
  const files: FileResult[] = []
  let count = 0

  for await (const { name, path, file } of walkDirectory(handle)) {
    onProgress?.(count, name)
    const result = await parseStdf(file)
    files.push({ name, path, result })
    count++
  }

  const totalDevices = files.reduce((s, f) => s + f.result.device_count, 0)
  const totalPass = files.reduce((s, f) => s + f.result.pass_count, 0)
  const totalFail = files.reduce((s, f) => s + f.result.fail_count, 0)
  const yieldPct = totalDevices > 0 ? (totalPass / totalDevices) * 100 : 0

  return {
    name: handle.name,
    files,
    totalDevices,
    totalPass,
    totalFail,
    yieldPct,
  }
}
