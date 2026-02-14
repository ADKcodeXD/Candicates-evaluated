import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import dotenv from 'dotenv'
import { connectDB, getDB } from './db.js'
import { jdRoutes } from './routes/jd.js'
import { companyRoutes } from './routes/company.js'
import { resumeRoutes } from './routes/resume.js'
import { evaluateRoutes } from './routes/evaluate.js'

dotenv.config({ path: '../../.env' })

// Validate required env vars
const requiredEnvVars = ['OPENROUTER_API_KEY', 'MONGODB_URI']
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.warn(`⚠️  Warning: ${envVar} is not set. Some features may not work.`)
  }
}

const app = new Hono()

// Middleware
app.use('*', logger())
app.use(
  '*',
  cors({
    origin: ['http://localhost:5173', 'http://localhost:3000'],
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
  }),
)

// Health check
app.get('/api/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Register routes
app.route('/api/companies', companyRoutes)
app.route('/api/jd', jdRoutes)
app.route('/api/resume', resumeRoutes)
app.route('/api/evaluate', evaluateRoutes)

// Start server
const port = parseInt(process.env.API_PORT || '3001')

async function main() {
  try {
    await connectDB()
    console.log('✅ Connected to MongoDB')
  } catch (error) {
    console.warn('⚠️  MongoDB connection failed, running without persistence:', error)
  }

  // Ensure default company exists
  try {
    const db = getDB()
    if (db) {
      const companies = db.collection('companies')
      const defaultCompany = await companies.findOne({ name: '默认有限公司' })
      if (!defaultCompany) {
        await companies.insertOne({
          name: '默认有限公司',
          nature: 'other',
          scale: '未知',
          location: '未知',
          industry: '未知',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })
        console.log('✅ Created default company: 默认有限公司')
      }
    }
  } catch (error) {
    console.warn('⚠️  Could not create default company:', error)
  }

  serve({ fetch: app.fetch, port }, (info) => {
    console.log(`🚀 API server running at http://localhost:${info.port}`)
  })
}

main()

export default app
