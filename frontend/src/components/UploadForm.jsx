import { useState } from 'react'
import { analyzeResume } from '../api/client'

export default function UploadForm({ onResult }) {
  const [file, setFile] = useState(null)
  const [jobDescription, setJobDescription] = useState('')
  const [role, setRole] = useState('frontend')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!file) {
      setError('Please upload a PDF resume')
      return
    }
    setLoading(true)
    try {
      const data = await analyzeResume({ file, jobDescription, role })
      onResult?.(data)
    } catch (err) {
      setError(err.message || 'Failed to analyze')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <div className="field">
        <label>Resume (PDF)</label>
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />
      </div>

      <div className="field">
        <label>Job description</label>
        <textarea
          rows={8}
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the job description here"
        />
      </div>

      <div className="field">
        <label>Target role</label>
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="frontend">Frontend</option>
          <option value="backend">Backend</option>
          <option value="data">Data</option>
          <option value="fullstack">Fullstack</option>
        </select>
      </div>

      {error && <div className="error">{error}</div>}

      <button type="submit" disabled={loading}>
        {loading ? 'Analyzing...' : 'Analyze'}
      </button>
    </form>
  )
}
