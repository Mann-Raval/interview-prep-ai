import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { apiClient } from '../services/apiClient'
import { ArrowRight, FileText, RefreshCw } from 'lucide-react'
import gsap from 'gsap'
import { Button } from '../components/ui/Button'
import { SectionHeader } from '../components/ui/SectionHeader'

function InterviewPage() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [resumeFile, setResumeFile] = useState(null)
  const [selfDescription, setSelfDescription] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [reportId, setReportId] = useState(null)
  const fileInputRef = useRef(null)
  const containerRef = useRef(null)

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true })
    }
  }, [isAuthenticated, navigate])

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      gsap.from('.anim-form', {
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
      })
      gsap.from('.anim-step', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.steps-section',
          start: 'top 85%',
        },
      })
    }, containerRef)

    return () => ctx.revert()
  }, [])

  const handleDrop = (e) => {
    e.preventDefault()
    const files = e.dataTransfer.files
    if (files.length) {
      setResumeFile(files[0])
      setError('')
    }
  }

  const handleFileChange = (e) => {
    const files = e.target.files
    if (files.length) {
      setResumeFile(files[0])
      setError('')
    }
  }

  const handleDropAreaClick = () => {
    fileInputRef.current?.click()
  }

  const validate = () => {
    if (!resumeFile) {
      setError('Please upload your resume (PDF).')
      return false
    }
    if (resumeFile.type !== 'application/pdf') {
      setError('Only PDF files are supported.')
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
      setReportId(data.interviewReport?._id || data.interviewReport?.id || null)
    } catch (err) {
      setError(err.data?.message || 'Failed to generate report. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const steps = [
    {
      num: '01',
      title: 'Upload resume',
      body: 'Drop your resume PDF. We parse it and analyze your experience.',
    },
    {
      num: '02',
      title: 'Describe yourself',
      body: 'Tell us about your background, strengths, and what you\'re targeting.',
    },
    {
      num: '03',
      title: 'Paste job description',
      body: 'Paste the full job description so we can compute your skill gaps.',
    },
    {
      num: '04',
      title: 'Get your report',
      body: 'Receive match score, questions, skill gaps, and a prep plan.',
    },
  ]

  return (
    <div ref={containerRef} className="min-h-screen flex flex-col bg-[var(--bg-base)] text-[var(--text-primary)] font-sans grid-bg">
      {/* Navigation */}
      <nav className="relative z-10 max-w-7xl mx-auto px-8 h-20 flex items-center justify-between hairline border-b border-[var(--hairline)]">
        <div
          className="flex items-center space-x-4 cursor-pointer group"
          onClick={() => navigate('/dashboard')}
        >
          <div className="w-9 h-9 hairline rounded-lg flex items-center justify-center text-accent font-bold text-sm group-hover:border-accent transition-colors bg-accent/10">
            Interview Prep AI
          </div>
          <div className="flex flex-col">
            <span className="font-display font-semibold tracking-tight text-sm text-text-primary">
              Interview Prep AI
            </span>
            <span className="text-[2xs] text-text-muted font-mono tracking-wider">
              New Report
            </span>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={() => navigate('/dashboard')}>
          Back to dashboard
        </Button>
      </nav>

      <main className="relative z-10 flex-1 max-w-4xl mx-auto px-8 py-10">
        <div className="anim-form mb-10">
          <SectionHeader
            title="Create interview report"
            description="Upload your resume and paste a job description to get your match score, questions, and prep plan."
          />
        </div>

        {error && (
          <div className="anim-form mb-6 bg-[var(--danger-dim)] hairline border-[var(--danger)] text-[var(--danger)] text-sm py-3 px-4 rounded-lg font-medium animate-fade-in">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="anim-form space-y-6">
          {/* Resume Upload */}
          <div className="relative group">
            <label className="block text-[2xs] font-mono uppercase tracking-wider text-text-muted mb-2">
              Resume (PDF)
            </label>
            <div
              onDragOver={(e) => {
                e.preventDefault()
                e.currentTarget.classList.add('drag-over')
              }}
              onDragLeave={(e) => {
                e.currentTarget.classList.remove('drag-over')
              }}
              onDrop={(e) => {
                e.currentTarget.classList.remove('drag-over')
                handleDrop(e)
              }}
              onClick={handleDropAreaClick}
              className={cn(
                'relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 cursor-pointer',
                resumeFile ? 'border-accent bg-accent/5' : 'border-hairline bg-bg-card',
                'group-hover:border-accent/50 group-hover:bg-bg-elevated',
              )}
            >
              <div className="flex flex-col items-center justify-center space-y-3">
                <div className="w-12 h-12 rounded-lg flex items-center justify-center text-accent bg-accent/10 group-hover:scale-110 transition-transform">
                  <FileText size={20} />
                </div>
                <p className="text-sm font-medium text-text-primary">
                  {resumeFile ? resumeFile.name : 'Drop your resume PDF here'}
                </p>
                <p className="text-[2xs] text-text-muted max-w-xs mx-auto">
                  {resumeFile
                    ? 'Change file'
                    : 'PDF only · Max 3MB · Click or drag and drop'}
                </p>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                accept=".pdf"
                onChange={handleFileChange}
                className="sr-only"
                aria-label="Resume PDF"
              />
            </div>
          </div>

          {/* Self Description */}
          <div className="anim-form">
            <label htmlFor="selfDescription" className="block text-[2xs] font-mono uppercase tracking-wider text-text-muted mb-2">
              Self description
            </label>
            <textarea
              id="selfDescription"
              value={selfDescription}
              onChange={(e) => setSelfDescription(e.target.value)}
              placeholder="e.g. I am a frontend engineer with 3 years of React experience, passionate about accessible design..."
              rows={5}
              className="input w-full font-body min-h-[120px] resize-none"
            />
          </div>

          {/* Job Description */}
          <div className="anim-form">
            <label htmlFor="jobDescription" className="block text-[2xs] font-mono uppercase tracking-wider text-text-muted mb-2">
              Job description
            </label>
            <textarea
              id="jobDescription"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the full job description here..."
              rows={8}
              className="input w-full font-body min-h-[180px] resize-none"
            />
          </div>

          {reportId && (
            <div className="anim-form bg-bg-card hairline border-[var(--hairline)] rounded-xl p-6 flex items-center space-x-3">
              <RefreshCw size={16} className="text-accent animate-spin" />
              <span className="text-sm text-text-primary">
                Report generated successfully.
              </span>
              <button
                type="button"
                onClick={() => navigate(`/report/${reportId}`)}
                className="ml-auto text-accent font-medium text-sm hover:underline"
              >
                View report →
              </button>
            </div>
          )}

          {/* Sticky Submit Button Container */}
          <div className="anim-form pt-6 pb-10 sticky bottom-0 z-20 bg-[var(--bg-base)]">
            <button
              type="submit"
              disabled={isLoading || !!reportId}
              className="btn btn-primary w-full py-4 text-base"
            >
              {isLoading ? (
                <span className="inline-flex items-center space-x-2">
                  <span className="w-5 h-5 hairline border-[var(--bg-base)] border-t-transparent rounded-full animate-spin" />
                  <span>Generating report…</span>
                </span>
              ) : reportId ? (
                <span>Report ready</span>
              ) : (
                <span className="inline-flex items-center space-x-2">
                  Generate report
                  <ArrowRight size={14} />
                </span>
              )}
            </button>
          </div>
        </form>
      </main>

      {/* Steps */}
      <section className="relative z-10 py-20 bg-bg-elevated hairline border-t border-[var(--hairline)]">
        <div className="max-w-7xl mx-auto px-8">
          <div className="steps-section grid md:grid-cols-4 gap-6">
            {steps.map((step) => (
              <div key={step.num} className="anim-step text-center space-y-3">
                <div className="w-10 h-10 mx-auto hairline rounded-xl flex items-center justify-center text-accent font-mono text-sm font-bold bg-accent/10">
                  {step.num}
                </div>
                <h4 className="font-medium text-text-primary">{step.title}</h4>
                <p className="text-[2xs] text-text-muted font-light leading-relaxed">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}

export default InterviewPage
