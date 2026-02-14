import { Hono } from 'hono'
import pdf from 'pdf-parse'
import mammoth from 'mammoth'

export const resumeRoutes = new Hono()

// Upload and parse resume (PDF or DOCX)
resumeRoutes.post('/upload', async (c) => {
  try {
    const formData = await c.req.formData()
    const file = formData.get('file') as File

    if (!file) {
      return c.json({ success: false, error: '请上传简历文件' }, 400)
    }

    const filename = file.name.toLowerCase()
    const buffer = Buffer.from(await file.arrayBuffer())
    let text = ''

    if (filename.endsWith('.pdf')) {
      const pdfData = await pdf(buffer)
      text = pdfData.text
    } else if (filename.endsWith('.docx')) {
      const result = await mammoth.extractRawText({ buffer })
      text = result.value
    } else {
      return c.json({ success: false, error: '不支持的文件格式，请上传PDF或DOCX文件' }, 400)
    }

    if (!text || text.trim().length === 0) {
      return c.json({ success: false, error: '无法读取文件内容' }, 400)
    }

    return c.json({
      success: true,
      data: { text: text.trim(), filename: file.name },
    })
  } catch (error: any) {
    console.error('Resume upload error:', error)
    return c.json({ success: false, error: error.message || '文件解析失败' }, 500)
  }
})
