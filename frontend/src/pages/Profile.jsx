import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { User, Mail, ShieldCheck, ArrowLeft, LogOut } from 'lucide-react'
import { Button } from '../components/ui/Button'

function ProfilePage() {
  const { user, isLoading: authLoading, logout } = useAuth()
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/', { replace: true })
    } catch (err) {
      setError('Logout failed. Please try again.')
    }
  }

  if (authLoading || !user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-[var(--accent)] border-t-transparent animate-spin" />
        <p className="text-sm text-text-muted">Loading profile…</p>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-10 md:py-14">
      <div className="card p-6 sm:p-8">
        <div className="flex items-center gap-4 pb-6 border-b border-[var(--hairline)]">
          <div className="w-14 h-14 rounded-full hairline bg-[var(--accent-dim)] text-[var(--accent)] flex items-center justify-center font-bold text-xl shrink-0">
            {user.username ? user.username.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl font-display font-semibold tracking-tight text-text-primary">
              Account profile
            </h1>
            <p className="text-sm text-text-muted truncate">
              Signed in as {user.username || 'user'}
            </p>
          </div>
        </div>

        <div className="divide-y divide-[var(--hairline)]">
          <div className="flex items-center gap-4 py-4">
            <User size={18} className="text-[var(--accent)] shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-text-muted">Username</p>
              <p className="text-base font-medium text-text-primary truncate">
                {user.username || '—'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 py-4">
            <Mail size={18} className="text-[var(--accent)] shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-text-muted">Email address</p>
              <p className="text-base font-medium text-text-primary truncate break-all">
                {user.email || '—'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="card p-5 mt-6 flex items-center gap-3">
        <ShieldCheck size={18} className="text-[var(--accent)] shrink-0" />
        <span className="text-sm text-text-secondary">
          Your session is secured with an HTTP-only cookie.
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 bg-[var(--danger-dim)] border border-[var(--danger)] text-[var(--danger)] text-sm py-3 px-4 font-medium rounded-lg"
        >
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-3 mt-6">
        <Button variant="secondary" onClick={() => navigate('/')}>
          <ArrowLeft size={16} />
          <span>Back to home</span>
        </Button>
        <Button variant="danger" onClick={handleLogout}>
          <LogOut size={16} />
          <span>Log out</span>
        </Button>
      </div>
    </div>
  )
}

export default ProfilePage
