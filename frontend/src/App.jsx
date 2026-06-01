import { useState } from 'react'

function App() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [extractedText, setExtractedText] = useState('')
  const [summary, setSummary] = useState('')
  const [mcqs, setMcqs] = useState([])
  const [message, setMessage] = useState(
    'Choose a PDF, upload it, then generate study help here.',
  )
  const [isUploading, setIsUploading] = useState(false)
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false)
  const [isGeneratingMcqs, setIsGeneratingMcqs] = useState(false)

  function handleFileChange(event) {
    const file = event.target.files[0]
    setSelectedFile(file)
    setExtractedText('')
    setSummary('')
    setMcqs([])
    setMessage('PDF selected. Click Upload PDF to send it to the backend.')
  }

  async function handleUploadPdf() {
    if (!selectedFile) {
      setMessage('Please choose a PDF file first.')
      return
    }

    const formData = new FormData()
    formData.append('pdf', selectedFile)

    try {
      setIsUploading(true)
      setMessage('Uploading PDF and extracting text...')

      const response = await fetch('http://localhost:5000/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Upload failed.')
        return
      }

      const pdfText = data.extractedText || ''
      setExtractedText(pdfText)
      setSummary('')
      setMcqs([])
      setMessage(pdfText ? 'PDF uploaded successfully.' : 'PDF uploaded, but no text was found.')
    } catch {
      setMessage('Upload failed. Make sure the backend server is running.')
    } finally {
      setIsUploading(false)
    }
  }

  async function handleGenerateSummary() {
    if (!extractedText) {
      setMessage('Please upload a PDF with extracted text before generating a summary.')
      return
    }

    try {
      setIsGeneratingSummary(true)
      setSummary('')
      setMcqs([])
      setMessage('Generating summary...')

      const response = await fetch('http://localhost:5000/summary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: extractedText }),
      })

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Summary generation failed.')
        return
      }

      setSummary(data.summary)
      setMessage('Summary generated successfully.')
    } catch {
      setMessage('Summary generation failed. Make sure the backend server is running.')
    } finally {
      setIsGeneratingSummary(false)
    }
  }

  async function handleGenerateMcqs() {
    if (!extractedText) {
      setMessage('Please upload a PDF with extracted text before generating MCQs.')
      return
    }

    try {
      setIsGeneratingMcqs(true)
      setSummary('')
      setMcqs([])
      setMessage('Generating MCQs...')

      const response = await fetch('http://localhost:5000/mcqs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: extractedText }),
      })

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'MCQ generation failed.')
        return
      }

      setMcqs(data.mcqs || [])
      setMessage('MCQs generated successfully.')
    } catch {
      setMessage('MCQ generation failed. Make sure the backend server is running.')
    } finally {
      setIsGeneratingMcqs(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <header className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
            Dashboard
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            AI Study Assistant
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Upload a PDF, extract its text, and generate focused study material.
          </p>
        </header>

        <section className="grid gap-6 lg:grid-cols-[360px_1fr]">
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="text-xl font-bold text-slate-950">Upload PDF</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Select a PDF file, then upload it to extract readable text.
            </p>

            <div className="mt-6 flex flex-col gap-4">
              <label
                className="flex cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-blue-200 bg-blue-50 px-4 py-8 text-center text-sm font-semibold text-blue-700 transition hover:border-blue-400 hover:bg-blue-100"
                htmlFor="pdf-upload"
              >
                Choose PDF
              </label>
              <input
                className="hidden"
                id="pdf-upload"
                type="file"
                accept="application/pdf"
                onChange={handleFileChange}
              />

              <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
                <span className="font-semibold text-slate-950">File: </span>
                {selectedFile ? selectedFile.name : 'No PDF selected yet'}
              </div>

              <button
                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400"
                type="button"
                onClick={handleUploadPdf}
                disabled={isUploading}
              >
                {isUploading ? 'Uploading...' : 'Upload PDF'}
              </button>

              <button
                className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-400"
                type="button"
                onClick={handleGenerateSummary}
                disabled={isGeneratingSummary}
              >
                {isGeneratingSummary ? 'Generating Summary...' : 'Generate Summary'}
              </button>

              <button
                className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-slate-400"
                type="button"
                onClick={handleGenerateMcqs}
                disabled={isGeneratingMcqs}
              >
                {isGeneratingMcqs ? 'Generating MCQs...' : 'Generate MCQs'}
              </button>

              <p className="rounded-xl bg-slate-900 px-4 py-3 text-sm text-white">
                {message}
              </p>
            </div>
          </div>

          <div className="grid gap-6">
            <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl font-bold text-slate-950">Extracted Text</h2>
                {isUploading && (
                  <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                    Uploading
                  </span>
                )}
              </div>
              <div className="mt-4 max-h-80 overflow-y-auto rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700 ring-1 ring-slate-200">
                {extractedText || 'Extracted PDF text will appear here after upload.'}
              </div>
            </section>

            <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl font-bold text-slate-950">Summary</h2>
                {isGeneratingSummary && (
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                    Loading
                  </span>
                )}
              </div>
              <div className="mt-4 whitespace-pre-wrap rounded-xl bg-emerald-50 p-4 text-sm leading-6 text-slate-700 ring-1 ring-emerald-100">
                {summary || 'Your AI summary will appear here.'}
              </div>
            </section>
          </div>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-slate-950">MCQs</h2>
            {isGeneratingMcqs && (
              <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-700">
                Loading
              </span>
            )}
          </div>

          {mcqs.length > 0 ? (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {mcqs.map((mcq, index) => (
                <article
                  className="rounded-xl border border-slate-200 bg-slate-50 p-5 shadow-sm"
                  key={index}
                >
                  <h3 className="text-base font-bold leading-6 text-slate-950">
                    {index + 1}. {mcq.question}
                  </h3>
                  <ul className="mt-4 space-y-2 text-sm leading-6 text-slate-700">
                    <li>A. {mcq.options.A}</li>
                    <li>B. {mcq.options.B}</li>
                    <li>C. {mcq.options.C}</li>
                    <li>D. {mcq.options.D}</li>
                  </ul>
                  <p className="mt-4 rounded-lg bg-violet-100 px-3 py-2 text-sm font-bold text-violet-800">
                    Correct answer: {mcq.correctAnswer}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-600 ring-1 ring-slate-200">
              Generated MCQs will appear here as cards.
            </p>
          )}
        </section>
      </div>
    </main>
  )
}

export default App
