import { useState } from 'react'
import './App.css'

function App() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [extractedText, setExtractedText] = useState('')
  const [output, setOutput] = useState(
    'Choose a PDF, upload it, then generate study help here.',
  )

  function handleFileChange(event) {
    const file = event.target.files[0]
    setSelectedFile(file)
    setExtractedText('')
    setOutput('PDF selected. Click Upload PDF to send it to the backend.')
  }

  async function handleUploadPdf() {
    if (!selectedFile) {
      setOutput('Please choose a PDF file first.')
      return
    }

    const formData = new FormData()
    formData.append('pdf', selectedFile)

    try {
      const response = await fetch('http://localhost:5000/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        setOutput(data.message || 'Upload failed.')
        return
      }

      const pdfText = data.extractedText || ''
      setExtractedText(pdfText)
      setOutput(pdfText || 'PDF uploaded, but no text was found.')
    } catch {
      setOutput('Upload failed. Make sure the backend server is running.')
    }
  }

  async function handleGenerateSummary() {
    if (!extractedText) {
      setOutput('Please upload a PDF with extracted text before generating a summary.')
      return
    }

    try {
      setOutput('Generating summary...')

      const response = await fetch('http://localhost:5000/summary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: extractedText }),
      })

      const data = await response.json()

      if (!response.ok) {
        setOutput(data.message || 'Summary generation failed.')
        return
      }

      setOutput(data.summary)
    } catch {
      setOutput('Summary generation failed. Make sure the backend server is running.')
    }
  }

  function handleGenerateMcqs() {
    if (!selectedFile) {
      setOutput('Please upload a PDF before generating MCQs.')
      return
    }

    setOutput(`MCQs for ${selectedFile.name} will appear here.`)
  }

  return (
    <main className="app">
      <section className="study-panel">
        <h1>AI Study Assistant</h1>

        <div className="upload-section">
          <label className="choose-button" htmlFor="pdf-upload">
            Choose PDF
          </label>
          <input
            id="pdf-upload"
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
          />
          <p className="file-name">
            {selectedFile ? selectedFile.name : 'No PDF selected yet'}
          </p>
        </div>

        <div className="button-row">
          <button type="button" onClick={handleUploadPdf}>
            Upload PDF
          </button>
          <button type="button" onClick={handleGenerateSummary}>
            Generate Summary
          </button>
          <button type="button" onClick={handleGenerateMcqs}>
            Generate MCQs
          </button>
        </div>

        <div className="output-area">
          <h2>Output</h2>
          <p>{output}</p>
        </div>
      </section>
    </main>
  )
}

export default App
