import { Hono } from 'hono'
import { streamSSE } from 'hono/streaming'
import { getDB } from '../db.js'
import { ObjectId } from 'mongodb'
import { runEvaluation, streamEvaluation } from '../agents/graph.js'
import type { EvaluationResult } from '@candidate-scoring/shared'

export const evaluateRoutes = new Hono()

// Trigger full AI evaluation
evaluateRoutes.post('/', async (c) => {
  const db = getDB()
  const body = await c.req.json<{
    jobDescriptionId: string
    resumeText: string
    jdRawText?: string
    mode?: 'strict' | 'relaxed'
  }>()

  const isStream = c.req.query('stream') === 'true'
  const mode = body.mode || 'strict'

  if (!body.resumeText) {
    return c.json({ success: false, error: '缺少简历文本' }, 400)
  }

  try {
    // Get JD info if ID provided
    let jdRawText = body.jdRawText || ''
    let companyId = ''

    if (body.jobDescriptionId && db) {
      const jd = await db.collection('jobDescriptions').findOne({ _id: new ObjectId(body.jobDescriptionId) })
      if (jd) {
        jdRawText = jd.rawText || JSON.stringify(jd)
        companyId = jd.companyId || ''
      }
    }

    if (isStream) {
      const flushDelay = () => new Promise((r) => setTimeout(r, 150))

      return streamSSE(c, async (sse) => {
        const evaluationStream = streamEvaluation(jdRawText, body.resumeText, mode)
        let finalResult: any = {}

        try {
          for await (const event of evaluationStream) {
            const nodeName = Object.keys(event)[0]
            const data = event[nodeName]
            finalResult = { ...finalResult, ...data }
            console.log(`[Stream] Node: ${nodeName}, Updates:`, Object.keys(data))

            await sse.writeSSE({
              data: JSON.stringify({ type: 'progress', node: nodeName, data }),
              event: 'message',
            })
            await flushDelay()
          }
        } catch (streamError: any) {
          await sse.writeSSE({
            data: JSON.stringify({ type: 'error', error: streamError.message }),
            event: 'message',
          })
        }

        // Save to MongoDB
        if (db) {
          console.log('[Stream] Evaluation Complete. Final keys:', Object.keys(finalResult))
          const { _id, ...rest } = finalResult as any
          const doc = {
            ...rest,
            evaluationMode: mode,
            jobDescriptionId: body.jobDescriptionId || '',
            companyId,
            createdAt: new Date().toISOString(),
          }
          const inserted = await db.collection('evaluations').insertOne(doc as any)
          const savedDoc = { _id: inserted.insertedId, ...doc }

          await sse.writeSSE({
            data: JSON.stringify({ type: 'final', result: savedDoc }),
            event: 'message',
          })
        } else {
          await sse.writeSSE({
            data: JSON.stringify({ type: 'final', result: { ...finalResult, evaluationMode: mode } }),
            event: 'message',
          })
        }
      })
    }

    // Run LangGraph evaluation pipeline (Regular non-stream)
    const result = await runEvaluation(jdRawText, body.resumeText, mode)

    // Save to MongoDB
    if (db) {
      const { _id, ...rest } = result as any
      const doc = {
        ...rest,
        evaluationMode: mode,
        jobDescriptionId: body.jobDescriptionId || '',
        companyId,
        createdAt: new Date().toISOString(),
      }
      const inserted = await db.collection('evaluations').insertOne(doc as any)
      return c.json({
        success: true,
        data: { _id: inserted.insertedId, ...doc },
      })
    }

    return c.json({ success: true, data: { ...result, evaluationMode: mode } })
  } catch (error: any) {
    console.error('Evaluation error:', error)
    return c.json({ success: false, error: error.message || 'AI评估失败' }, 500)
  }
})

// List evaluation history (optional jobDescriptionId; when set, sort by overallScore desc)
evaluateRoutes.get('/', async (c) => {
  const db = getDB()
  if (!db) return c.json({ success: false, error: 'Database not connected' }, 500)

  const jobDescriptionId = c.req.query('jobDescriptionId')
  const filter = jobDescriptionId ? { jobDescriptionId } : {}
  const sort: Record<string, 1 | -1> = jobDescriptionId
    ? { overallScore: -1, createdAt: -1 }
    : { createdAt: -1 }
  const limit = jobDescriptionId ? 200 : 50

  const evaluations = await db.collection('evaluations').find(filter).sort(sort).limit(limit).toArray()

  return c.json({ success: true, data: evaluations })
})

// Get single evaluation
evaluateRoutes.get('/:id', async (c) => {
  const db = getDB()
  if (!db) return c.json({ success: false, error: 'Database not connected' }, 500)

  const id = c.req.param('id')
  try {
    const evaluation = await db.collection('evaluations').findOne({ _id: new ObjectId(id) })
    if (!evaluation) return c.json({ success: false, error: 'Evaluation not found' }, 404)
    return c.json({ success: true, data: evaluation })
  } catch {
    return c.json({ success: false, error: 'Invalid ID' }, 400)
  }
})

// Delete evaluation
evaluateRoutes.delete('/:id', async (c) => {
  const db = getDB()
  if (!db) return c.json({ success: false, error: 'Database not connected' }, 500)

  const id = c.req.param('id')
  try {
    await db.collection('evaluations').deleteOne({ _id: new ObjectId(id) })
    return c.json({ success: true })
  } catch {
    return c.json({ success: false, error: 'Invalid ID' }, 400)
  }
})
