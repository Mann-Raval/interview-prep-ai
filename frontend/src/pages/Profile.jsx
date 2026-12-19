import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { LogOut, User, Mail, ShieldCheck, ArrowLeft, ChevronRight } from 'lucide-react';
import gsap from 'gsap';

function ProfilePage() {
  const { user, logout, isLoading: authLoading } = useAuth();
  const [error, setError] = useState('');
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const navigate = useNavigate();
  const cardRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !user) return;

    const ctx = gsap.context(() => {
      gsap.from(cardRef.current, {
        y: 30,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
      });

      gsap.from('.anim-profile-item', {
        y: 20,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        delay: 0.3,
      });
    }, cardRef);

    return () => ctx.revert();
  }, [user]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/', { replace: true });
    } catch (err) {
      setError('Logout failed. Please try again.');
      setIsLoggingOut(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-base)] text-[var(--text-primary)] grid-bg">
        <div className="w-10 h-10 hairline border-[var(--accent)] border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-mono text-[var(--text-muted)]">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-base)] text-[var(--text-primary)] p-6 relative overflow-hidden font-sans grid-bg">
      <div ref={cardRef} className="w-full max-w-lg card p-8 relative z-10">
        <div className="flex items-center justify-between mb-8 pb-6 hairline border-b">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 hairline flex items-center justify-center text-[var(--accent)] font-bold text-lg">
              {user.username ? user.username.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <h2 className="text-2xl font-medium tracking-tight">Account Profile</h2>
              <p className="text-[2xs] text-[var(--text-muted)] font-mono tracking-wider">Authenticated Session</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="btn btn-danger text-xs"
          >
            <LogOut size={12} />
            <span>{isLoggingOut ? 'Logging out...' : 'Log out'}</span>
          </button>
        </div>

        {error && (
          <div className="mb-6 bg-[var(--danger-dim)] hairline border-[var(--danger)] text-[var(--danger)] text-xs py-3 px-4 font-medium animate-fade-in">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div className="anim-profile-item p-5 hairline flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <User size={18} className="text-[var(--accent)] shrink-0" />
              <div>
                <p className="text-[2xs] font-mono uppercase tracking-wider text-[var(--text-muted)]">Username</p>
                <p className="text-base font-medium text-[var(--text-primary)]">{user.username}</p>
              </div>
            </div>
            <ChevronRight size={16} className="text-[var(--text-muted)]" />
          </div>

          <div className="anim-profile-item p-5 hairline flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Mail size={18} className="text-[var(--accent)] shrink-0" />
              <div>
                <p className="text-[2xs] font-mono uppercase tracking-wider text-[var(--text-muted)]">Email Address</p>
                <p className="text-base font-medium text-[var(--text-primary)]">{user.email}</p>
              </div>
            </div>
            <ChevronRight size={16} className="text-[var(--text-muted)]" />
          </div>

          <div className="anim-profile-item p-5 hairline bg-[var(--bg-elevated)] flex items-center space-x-3">
            <ShieldCheck size={18} className="text-[var(--accent)] shrink-0" />
            <span className="text-sm text-[var(--text-secondary)] font-light">
              Session secured via HTTP-only encrypted cookies
            </span>
          </div>
        </div>

        <div className="mt-8 pt-6 hairline border-t flex justify-between items-center text-[2xs] text-[var(--text-muted)]">
          <button
            onClick={() => navigate('/')}
            className="btn btn-ghost text-xs"
          >
            <ArrowLeft size={12} />
            <span>Back to Home</span>
          </button>
          <span className="font-mono">{user.id || user._id || 'Verified'}</span>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;