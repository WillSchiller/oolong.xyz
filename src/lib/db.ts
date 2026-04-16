import { openDB, type IDBPDatabase } from 'idb'

const DB_NAME = 'oolong'
const DB_VERSION = 2

interface OolongDB {
  sessions: {
    key: string
    value: {
      id: string
      name: string
      csv: string
      deviceCount: number
      passCount: number
      failCount: number
      yieldPct: number
      lotId: string
      waferId: string
      recordCount: number
      warnings: string[]
      createdAt: number
    }
  }
  labels: {
    key: string
    value: {
      id: string
      fileName: string
      lotId: string
      waferId: string
      modelPrediction: string
      modelConfidence: number
      correctLabel: string
      tensor: number[]
      createdAt: number
    }
  }
  settings: {
    key: string
    value: unknown
  }
}

let dbPromise: Promise<IDBPDatabase<OolongDB>> | null = null

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<OolongDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('sessions')) {
          db.createObjectStore('sessions', { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings')
        }
        if (!db.objectStoreNames.contains('labels')) {
          db.createObjectStore('labels', { keyPath: 'id' })
        }
      },
    })
  }
  return dbPromise
}

export async function saveSession(name: string, csv: string, result: {
  device_count: number
  pass_count: number
  fail_count: number
  yield_pct: number
  lot_id: string
  wafer_id: string
  record_count: number
  warnings: string[]
}) {
  const db = await getDb()
  const id = `${name}-${Date.now()}`
  await db.put('sessions', {
    id,
    name,
    csv,
    deviceCount: result.device_count,
    passCount: result.pass_count,
    failCount: result.fail_count,
    yieldPct: result.yield_pct,
    lotId: result.lot_id,
    waferId: result.wafer_id,
    recordCount: result.record_count,
    warnings: result.warnings,
    createdAt: Date.now(),
  })
  return id
}

export async function getSessions() {
  const db = await getDb()
  const all = await db.getAll('sessions')
  return all.sort((a, b) => b.createdAt - a.createdAt)
}

export async function getSession(id: string) {
  const db = await getDb()
  return db.get('sessions', id)
}

export async function deleteSession(id: string) {
  const db = await getDb()
  await db.delete('sessions', id)
}

export async function clearSessions() {
  const db = await getDb()
  await db.clear('sessions')
}

export async function saveLabel(label: {
  fileName: string
  lotId: string
  waferId: string
  modelPrediction: string
  modelConfidence: number
  correctLabel: string
  tensor: number[]
}) {
  const db = await getDb()
  const id = `${label.fileName}-${Date.now()}`
  await db.put('labels', { ...label, id, createdAt: Date.now() })
  return id
}

export async function getLabels() {
  const db = await getDb()
  const all = await db.getAll('labels')
  return all.sort((a, b) => b.createdAt - a.createdAt)
}

export async function deleteLabel(id: string) {
  const db = await getDb()
  await db.delete('labels', id)
}

export async function saveSetting(key: string, value: unknown) {
  const db = await getDb()
  await db.put('settings', value, key)
}

export async function getSetting<T>(key: string): Promise<T | undefined> {
  const db = await getDb()
  return db.get('settings', key) as Promise<T | undefined>
}
