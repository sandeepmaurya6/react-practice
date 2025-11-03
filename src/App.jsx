import { useState } from 'react'
import './App.css'
import FileUploader from './components/FileUploader'
import { processFiles } from './utils/pdfProcessor'

function App() {
  const [targetCsv, setTargetCsv] = useState(null)
  const [pdfFiles, setPdfFiles] = useState([])
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  const handleCsvUpload = (file) => {
    setTargetCsv(file)
    setError(null)
    setSuccess(false)
  }

  const handlePdfUpload = (files) => {
    setPdfFiles(files)
    setError(null)
    setSuccess(false)
  }

  const handleProcess = async () => {
    if (!targetCsv) {
      setError('Please upload a target CSV file')
      return
    }
    if (pdfFiles.length === 0) {
      setError('Please upload at least one PDF file')
      return
    }

    setProcessing(true)
    setError(null)
    setSuccess(false)

    try {
      await processFiles(targetCsv, pdfFiles)
      setSuccess(true)
      setError(null)
    } catch (err) {
      setError(err.message || 'An error occurred during processing')
      setSuccess(false)
    } finally {
      setProcessing(false)
    }
  }

  const handleReset = () => {
    setTargetCsv(null)
    setPdfFiles([])
    setError(null)
    setSuccess(false)
  }

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>PDF to CSV Converter</h1>
          <p>Extract data from PDF files and add them to your CSV</p>
        </header>

        <div className="upload-section">
          <FileUploader
            label="Upload Target CSV File"
            accept=".csv"
            multiple={false}
            onFileUpload={handleCsvUpload}
            file={targetCsv}
            icon="📊"
          />

          <FileUploader
            label="Upload PDF Files"
            accept=".pdf"
            multiple={true}
            onFileUpload={handlePdfUpload}
            files={pdfFiles}
            icon="📄"
          />
        </div>

        {error && (
          <div className="alert alert-error">
            <span className="alert-icon">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="alert alert-success">
            <span className="alert-icon">✅</span>
            <span>CSV file processed successfully! Download should start automatically.</span>
          </div>
        )}

        <div className="actions">
          <button
            className="btn btn-primary"
            onClick={handleProcess}
            disabled={processing || !targetCsv || pdfFiles.length === 0}
          >
            {processing ? (
              <>
                <span className="spinner"></span>
                Processing...
              </>
            ) : (
              <>Process & Download</>
            )}
          </button>

          <button
            className="btn btn-secondary"
            onClick={handleReset}
            disabled={processing}
          >
            Reset
          </button>
        </div>

        <div className="info-box">
          <h3>How it works:</h3>
          <ol>
            <li>Upload your target CSV file (existing data)</li>
            <li>Upload one or more PDF files to extract data from</li>
            <li>Click "Process & Download" to extract PDF data and add it to the CSV</li>
            <li>Download the updated CSV file with the new rows</li>
          </ol>
        </div>
      </div>
    </div>
  )
}

export default App
