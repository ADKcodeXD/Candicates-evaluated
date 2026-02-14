import { MongoClient, Db } from 'mongodb'

let client: MongoClient | null = null
let db: Db | null = null

export async function connectDB(): Promise<Db> {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/candidate-scoring'
  client = new MongoClient(uri)
  await client.connect()
  db = client.db()

  // Create indexes
  await db.collection('companies').createIndex({ name: 1 }, { unique: true })
  await db.collection('jobDescriptions').createIndex({ companyId: 1 })
  await db.collection('evaluations').createIndex({ jobDescriptionId: 1 })
  await db.collection('evaluations').createIndex({ createdAt: -1 })

  return db
}

export function getDB(): Db | null {
  return db
}

export async function closeDB(): Promise<void> {
  if (client) {
    await client.close()
    client = null
    db = null
  }
}
