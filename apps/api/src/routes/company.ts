import { Hono } from 'hono'
import { getDB } from '../db.js'
import { ObjectId } from 'mongodb'
import type { Company } from '@candidate-scoring/shared'

export const companyRoutes = new Hono()

// List all companies
companyRoutes.get('/', async (c) => {
  const db = getDB()
  if (!db) return c.json({ success: false, error: 'Database not connected' }, 500)

  const companies = await db.collection('companies').find().sort({ createdAt: -1 }).toArray()

  return c.json({ success: true, data: companies })
})

// Get single company
companyRoutes.get('/:id', async (c) => {
  const db = getDB()
  if (!db) return c.json({ success: false, error: 'Database not connected' }, 500)

  const id = c.req.param('id')
  try {
    const company = await db.collection('companies').findOne({ _id: new ObjectId(id) })
    if (!company) return c.json({ success: false, error: 'Company not found' }, 404)
    return c.json({ success: true, data: company })
  } catch {
    return c.json({ success: false, error: 'Invalid ID' }, 400)
  }
})

// Create company
companyRoutes.post('/', async (c) => {
  const db = getDB()
  if (!db) return c.json({ success: false, error: 'Database not connected' }, 500)

  const body = await c.req.json<Omit<Company, '_id'>>()
  const now = new Date().toISOString()

  const result = await db.collection('companies').insertOne({
    ...body,
    createdAt: now,
    updatedAt: now,
  })

  return c.json({
    success: true,
    data: { _id: result.insertedId, ...body, createdAt: now, updatedAt: now },
  })
})

// Update company
companyRoutes.put('/:id', async (c) => {
  const db = getDB()
  if (!db) return c.json({ success: false, error: 'Database not connected' }, 500)

  const id = c.req.param('id')
  const body = await c.req.json<Partial<Company>>()

  try {
    const result = await db
      .collection('companies')
      .findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: { ...body, updatedAt: new Date().toISOString() } },
        { returnDocument: 'after' },
      )
    if (!result) return c.json({ success: false, error: 'Company not found' }, 404)
    return c.json({ success: true, data: result })
  } catch {
    return c.json({ success: false, error: 'Invalid ID' }, 400)
  }
})

// Delete company
companyRoutes.delete('/:id', async (c) => {
  const db = getDB()
  if (!db) return c.json({ success: false, error: 'Database not connected' }, 500)

  const id = c.req.param('id')
  try {
    await db.collection('companies').deleteOne({ _id: new ObjectId(id) })
    return c.json({ success: true })
  } catch {
    return c.json({ success: false, error: 'Invalid ID' }, 400)
  }
})
