import { Hono } from 'hono'
import { getDB } from '../db.js'
import { ObjectId } from 'mongodb'
import type { JobDescription, JDExtractRequest } from '@candidate-scoring/shared'
import { extractJD } from '../agents/nodes/jdAnalysis.js'

export const jdRoutes = new Hono()

// AI-extract structured JD from raw text
jdRoutes.post('/extract', async (c) => {
  const { rawText } = await c.req.json<JDExtractRequest>()

  if (!rawText || rawText.trim().length === 0) {
    return c.json({ success: false, error: '请粘贴岗位描述' }, 400)
  }

  try {
    const extracted = await extractJD(rawText)
    return c.json({ success: true, data: extracted })
  } catch (error: any) {
    return c.json({ success: false, error: error.message || 'AI提取失败' }, 500)
  }
})

// Create / Save JD
jdRoutes.post('/', async (c) => {
  const db = getDB()
  if (!db) return c.json({ success: false, error: 'Database not connected' }, 500)

  const body = await c.req.json<Omit<JobDescription, '_id'>>()
  const now = new Date().toISOString()

  // Ensure companyId is assigned to default company
  const defaultCompany = await db.collection('companies').findOne({ name: /默认有限公司/ })
  if (defaultCompany) {
    body.companyId = defaultCompany._id.toString()
  } else {
    // Fallback if not found (should be handled by migration/setup)
    const firstCompany = await db.collection('companies').findOne({})
    if (firstCompany) body.companyId = firstCompany._id.toString()
  }

  const result = await db.collection('jobDescriptions').insertOne({
    ...body,
    createdAt: now,
    updatedAt: now,
  })

  return c.json({
    success: true,
    data: { _id: result.insertedId, ...body, createdAt: now, updatedAt: now },
  })
})

// List JDs (optionally filter by company)
jdRoutes.get('/', async (c) => {
  const db = getDB()
  if (!db) return c.json({ success: false, error: 'Database not connected' }, 500)

  const companyId = c.req.query('companyId')
  const filter = companyId ? { companyId } : {}

  const jds = await db.collection('jobDescriptions').find(filter).sort({ createdAt: -1 }).toArray()

  return c.json({ success: true, data: jds })
})

// Get single JD
jdRoutes.get('/:id', async (c) => {
  const db = getDB()
  if (!db) return c.json({ success: false, error: 'Database not connected' }, 500)

  const id = c.req.param('id')
  try {
    const jd = await db.collection('jobDescriptions').findOne({ _id: new ObjectId(id) })
    if (!jd) return c.json({ success: false, error: 'JD not found' }, 404)
    return c.json({ success: true, data: jd })
  } catch {
    return c.json({ success: false, error: 'Invalid ID' }, 400)
  }
})

// Update JD
jdRoutes.put('/:id', async (c) => {
  const db = getDB()
  if (!db) return c.json({ success: false, error: 'Database not connected' }, 500)

  const id = c.req.param('id')
  const body = await c.req.json<Partial<JobDescription>>()

  try {
    const result = await db
      .collection('jobDescriptions')
      .findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: { ...body, updatedAt: new Date().toISOString() } },
        { returnDocument: 'after' },
      )
    if (!result) return c.json({ success: false, error: 'JD not found' }, 404)
    return c.json({ success: true, data: result })
  } catch {
    return c.json({ success: false, error: 'Invalid ID' }, 400)
  }
})

// Delete JD
jdRoutes.delete('/:id', async (c) => {
  const db = getDB()
  if (!db) return c.json({ success: false, error: 'Database not connected' }, 500)

  const id = c.req.param('id')
  try {
    await db.collection('jobDescriptions').deleteOne({ _id: new ObjectId(id) })
    return c.json({ success: true })
  } catch {
    return c.json({ success: false, error: 'Invalid ID' }, 400)
  }
})
