import React, { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { apiClient } from '../services/apiClient'
import { Button } from '../components/ui/Button'
import { Input, Textarea } from '../components/ui/Input'
import { HangingResume } from '../components/ui/HangingResume'
import { FileText, Upload, X, Loader2 } from 'lucide-react'

function InterviewPage() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [resumeFile, setResumeFile] = useState(null)
  const [selfDescription, setSelfDescription] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [report, setReport] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef(null)

  const openPicker = () => fileInputRef.current?.click()

  const validate = () => {
    if (!resumeFile) {
      setError('Please upload your resume (PDF).')
      return false
    }
    if (resumeFile.type !== 'application/pdf') {
      setError('Only PDF files are supported.')
      return false
    }
    if (resumeFile.size > 3 * 1024 * 1024) {
      setError('Resume must be 3 MB or smaller.')
      return false
    }
    if (!selfDescription.trim()) {
      setError('Please add a short self-description.')
      return false
    }
    if (!jobDescription.trim()) {
      setError('Please paste a job description.')
      return false
    }
    return true
  }

  const handleFile = (file) => {
    if (!file) return
    if (file.type !== 'application/pdf') {
      setError('Only PDF files are supported.')
      setResumeFile(null)
    } else if (file.size > 3 * 1024 * 1024) {
      setError('Resume must be 3 MB or smaller.')
      setResumeFile(null)
    } else {
      setResumeFile(file)
      setError('')
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    handleFile(e.dataTransfer.files[0])
  }

  const handleFileChange = (e) => {
    handleFile(e.target.files[0])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setIsLoading(true)
    setError('')

    try {
      const formData = new FormData()
      formData.append('resume', resumeFile)
      formData.append('selfDescription', selfDescription)
      formData.append('jobDescription', jobDescription)
      const data = await apiClient.postWithForm('/interview/', formData)
      setReport(data.interviewReport || data.report || {})
    } catch (err) {
      setError(err.data?.message || 'Failed to generate report. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const canSubmit = Boolean(resumeFile) && selfDescription.trim() !== '' && jobDescription.trim() !== ''

  return (
    <div className="max-w-3xl mx-auto px-6 py-10 md:py-14">
      <header className="mb-10">
        <h1 className="text-2xl md:text-3xl font-display font-bold tracking-tight text-text-primary">Create interview report</h1>
        <p className="mt-2 text-sm text-text-secondary">Upload your resume and provide details to generate your interview preparation plan.</p>
      </header>

      {error && (
        <div role="alert" className="mb-6 bg-[var(--danger-dim)] border border-[var(--danger)] text-[var(--danger)] text-sm py-3 px-4 font-medium rounded-lg">
          {error}
        </div>
      )}

      {report ? (
        <div className="card p-6">
          <p className="text-success font-medium">Report generated.</p>
          <Button variant="primary" size="sm" className="mt-4" onClick={() => navigate(`/report/${report.id || report._id}`)}>View report</Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <div
              role="button"
              tabIndex={0}
              aria-label="Upload resume PDF"
              onClick={openPicker}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPicker() } }}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={(e) => { e.preventDefault(); setDragOver(false) }}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-6 sm:p-8 text-center cursor-pointer transition-colors ${dragOver ? 'border-[var(--accent)] bg-[var(--accent-dim)]' : 'border-[var(--border-strong)] bg-[var(--bg-card)] hover:border-[var(--accent)]'}`}
            >
              <div className="flex flex-col items-center">
                <div className="w-11 h-11 rounded-lg flex items-center justify-center text-[var(--accent)] bg-[var(--accent-dim)] mb-3">
                  {resumeFile ? <FileText size={20} /> : <Upload size={20} />}
                </div>
                {resumeFile ? (
                  <div className="flex items-center gap-2 text-sm font-medium">
                    {resumeFile.name} — {(resumeFile.size / 1024 / 1024).toFixed(1)} MB
                    <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setResumeFile(null) }}><X size={16} /></Button>
                  </div>
                ) : (
                  <>
                    <p className="text-sm font-medium">Drop your resume PDF here</p>
                    <p className="text-sm text-text-muted mt-1">PDF only · Max 3 MB · Click or drag and drop</p>
                  </>
                )}
              </div>
            </div>
            <input type="file" accept="application/pdf" className="sr-only" ref={fileInputRef} onChange={handleFileChange} aria-label="Resume PDF" />
          </div>

          <Textarea
            id="selfDescription"
            label="Self description"
            value={selfDescription}
            onChange={(e) => setSelfDescription(e.target.value)}
            placeholder="Tell us about your background, strengths, and the role you are targeting."
            rows={8}
            required
            error={Boolean(error)}
          />

          <Textarea
            id="jobDescription"
            label="Job description"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the full job description here..."
            rows={10}
            className="min-h-[12rem]"
            required
            error={Boolean(error)}
          />

          <div>
            <Button type="submit" variant="primary" size="lg" disabled={isLoading || !canSubmit} className="w-full">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating report…
                </>
              ) : 'Generate report'}
            </Button>
            {!canSubmit && !isLoading && <p className="mt-2 text-sm text-text-muted">Complete all three fields to generate your report.</p>}
          </div>
        </form>
      )}

      {isLoading && (
        <div className="card p-6 mt-8" aria-live="polite">
          <HangingResume />
          <div className="flex items-center justify-center gap-2 mt-4 text-sm text-text-secondary">
            <Loader2 className="h-4 w-4 animate-spin" />
            Generating your interview prep. This can take a minute.
          </div>
        </div>
      )}

      <section className="mt-16 space-y-6">
        <h2 className="text-2xl font-display font-bold">How it works</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { title: 'Upload resume', text: 'Upload your professional resume PDF for analysis.' },
            { title: 'Add details', text: 'Provide a self-description and job description.' },
            { title: 'Get report', text: 'Receive your custom interview preparation report.' }
          ].map((step, i) => (
            <div key={i} className="space-y-3">
              <div className="w-8 h-8 rounded-full bg-[var(--accent)] text-[var(--on-accent)] flex items-center justify-center text-sm font-semibold">
                {i + 1}
              </div>
              <h3 className="font-semibold">{step.title}</h3>
              <p className="text-sm text-text-secondary">{step.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default InterviewPage
