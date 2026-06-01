import { useState } from 'react'
import './App.css'

function App() {
  const [uploadedFile, setUploadedFile] = useState(null)
  const [output, setOutput] = useState(
    'Upload a PDF, then choose Summary or MCQs to see the generated study help here.',
  )

  function handleFileUpload(event) {
    const file = event.target.files[0]
    setUploadedFile(file)
    setOutput('Ready to generate study material from your PDF.')
  }

  function handleGenerateSummary() {
    if (!uploadedFile) {
      setOutput('Please upload a PDF before generating a summary.')
      return
    }

    setOutput(`Summary for ${uploadedFile.name} will appear here.`)
  }

  function handleGenerateMcqs() {
    if (!uploadedFile) {
      setOutput('Please upload a PDF before generating MCQs.')
      return
    }

    setOutput(`MCQs for ${uploadedFile.name} will appear here.`)
  }

  return (
    <main className="app">
      <section className="study-panel">
        <h1>AI Study Assistant</h1>

        <div className="upload-section">
          <label className="upload-button" htmlFor="pdf-upload">
            Upload PDF
          </label>
          <input
            id="pdf-upload"
            type="file"
            accept="application/pdf"
            onChange={handleFileUpload}
          />
          <p className="file-name">
            {uploadedFile ? uploadedFile.name : 'No PDF uploaded yet'}
          </p>
        </div>

        <div className="button-row">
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
