import { useRef } from 'react'
import './FileUploader.css'

function FileUploader({ label, accept, multiple, onFileUpload, file, files, icon }) {
  const fileInputRef = useRef(null)

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files)
    if (multiple) {
      onFileUpload(selectedFiles)
    } else {
      onFileUpload(selectedFiles[0])
    }
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()

    const droppedFiles = Array.from(e.dataTransfer.files)
    if (multiple) {
      onFileUpload(droppedFiles)
    } else {
      onFileUpload(droppedFiles[0])
    }
  }

  const displayFiles = multiple ? files : (file ? [file] : [])
  const hasFiles = displayFiles.length > 0

  return (
    <div className="file-uploader">
      <label className="file-uploader-label">{label}</label>
      <div
        className={`file-uploader-dropzone ${hasFiles ? 'has-files' : ''}`}
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />

        {!hasFiles ? (
          <div className="file-uploader-placeholder">
            <span className="file-uploader-icon">{icon}</span>
            <p>Click or drag files here</p>
            <span className="file-uploader-hint">
              {accept.toUpperCase()} files only
            </span>
          </div>
        ) : (
          <div className="file-uploader-files">
            <span className="file-uploader-icon">{icon}</span>
            <div className="file-list">
              {displayFiles.map((f, index) => (
                <div key={index} className="file-item">
                  <span className="file-name">{f.name}</span>
                  <span className="file-size">
                    {(f.size / 1024).toFixed(1)} KB
                  </span>
                </div>
              ))}
            </div>
            <button className="change-btn" onClick={handleClick}>
              Change
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default FileUploader
