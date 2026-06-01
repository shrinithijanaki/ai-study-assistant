const express = require('express')
const cors = require('cors')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const { PDFParse } = require('pdf-parse')
const { GoogleGenAI } = require('@google/genai')
const dotenv = require('dotenv')

const app = express()
const PORT = 5000
const uploadsFolder = path.join(__dirname, 'uploads')
const envPath = path.join(__dirname, '.env')
const dotenvResult = dotenv.config({ path: envPath })

// Temporary dotenv debugging. This does not print your actual API key.
console.log('Backend current working directory:', process.cwd())
console.log('Expected .env path:', envPath)
console.log('.env file exists:', fs.existsSync(envPath))
console.log('dotenv loaded keys:', dotenvResult.parsed ? Object.keys(dotenvResult.parsed) : [])
console.log('GEMINI_API_KEY loaded:', Boolean(process.env.GEMINI_API_KEY))
console.log('GEMINI_API_KEY length:', process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.length : 0)

if (!fs.existsSync(uploadsFolder)) {
  fs.mkdirSync(uploadsFolder)
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsFolder)
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + file.originalname
    cb(null, uniqueName)
  },
})

const upload = multer({ storage: storage })

app.use(cors())
app.use(express.json())

app.get('/', (req, res) => {
  res.send('Backend running successfully')
})

app.post('/upload', upload.single('pdf'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No PDF file uploaded' })
  }

  let parser

  try {
    // Show the exact saved file path that multer created.
    console.log('Uploaded PDF path:', req.file.path)

    // Check the saved file size to confirm the PDF was written correctly.
    const fileStats = fs.statSync(req.file.path)
    console.log('Uploaded PDF size in bytes:', fileStats.size)

    // Read the uploaded PDF from the uploads folder.
    const pdfBuffer = fs.readFileSync(req.file.path)

    // Send the PDF file data to pdf-parse so it can extract selectable text.
    parser = new PDFParse({ data: pdfBuffer })
    const result = await parser.getText()

    // Show everything pdf-parse returned so we can inspect its structure.
    console.log('Complete pdf-parse result:', result)
    console.log('pdf-parse result keys:', Object.keys(result))

    // In pdf-parse@2.4.5, the extracted text should be in result.text.
    const extractedText = result.text || ''

    // These logs help us debug PDFs that do not return useful text.
    console.log('Extracted text length:', extractedText.length)
    console.log('First 500 characters:', extractedText.slice(0, 500))

    // If the PDF has no selectable text, it may be a scanned/image-based PDF.
    if (extractedText.trim().length === 0) {
      return res.json({
        success: false,
        message:
          'No text found in PDF. This PDF may be scanned, image-based, or protected.',
      })
    }

    res.json({
      success: true,
      message: 'PDF uploaded and text extracted successfully',
      filename: req.file.filename,
      extractedText: extractedText,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'PDF uploaded, but text extraction failed',
      error: error.message,
    })
  } finally {
    if (parser) {
      await parser.destroy()
    }
  }
})

app.post('/summary', async (req, res) => {
  const { text } = req.body

  if (!text || text.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Please provide extracted PDF text to summarize.',
    })
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({
      success: false,
      message: 'Gemini API key is missing. Add GEMINI_API_KEY to backend/.env.',
    })
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

    // Keep the prompt specific so Gemini returns a short, useful study summary.
    const prompt = `
Create a concise summary from the text below.

Rules:
- Use at most 8 bullet points.
- Keep the entire summary under 150 words.
- Prioritize these details if present: Name, Degree, College, CGPA, Technical skills, Projects, Certifications.
- If a CGPA or percentage exists in the text, explicitly include it.
- Do not repeat the same information.
- Do not add extra details that are not in the text.
- Return only the bullet-point summary.

PDF text:
${text}
`

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    })

    res.json({
      success: true,
      summary: response.text,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Summary generation failed.',
      error: error.message,
    })
  }
})

app.post('/mcqs', async (req, res) => {
  const { text } = req.body

  if (!text || text.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Please provide extracted PDF text to generate MCQs.',
    })
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({
      success: false,
      message: 'Gemini API key is missing. Add GEMINI_API_KEY to backend/.env.',
    })
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

    // Ask Gemini for JSON so the frontend can display each MCQ cleanly.
    const prompt = `
Create 10 multiple-choice questions from the text below.

Rules:
- Return only valid JSON.
- Do not include markdown formatting.
- Do not include explanations.
- Each question must have exactly 4 options: A, B, C, and D.
- Include the correct answer as one letter: A, B, C, or D.

JSON format:
{
  "mcqs": [
    {
      "question": "Question text here",
      "options": {
        "A": "Option A",
        "B": "Option B",
        "C": "Option C",
        "D": "Option D"
      },
      "correctAnswer": "A"
    }
  ]
}

PDF text:
${text}
`

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    })

    const cleanedText = response.text.replace(/```json|```/g, '').trim()
    const parsedResult = JSON.parse(cleanedText)

    res.json({
      success: true,
      mcqs: parsedResult.mcqs,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'MCQ generation failed.',
      error: error.message,
    })
  }
})

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})
