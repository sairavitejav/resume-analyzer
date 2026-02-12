import './App.css'
import './styles/analyzer.css'
import { useState } from 'react'
import UploadForm from './components/UploadForm'
import ResultsView from './components/ResultsView'

const App = () => {
  const [result, setResult] = useState(null)

  return (
    <div className="container">
      <header>
        <h1>AI Resume & Job Description Analyzer</h1>
        <p className="muted">Upload PDF, paste Job Description, pick role → get ATS score, gaps, suggestions.</p>
      </header>

      <UploadForm onResult={setResult} />
      <ResultsView result={result} />
    </div>
  )
}

export default App
