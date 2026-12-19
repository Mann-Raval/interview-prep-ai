import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, UserCheck, ShieldCheck, ChevronRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAuth } from '../hooks/useAuth';

gsap.registerPlugin(ScrollTrigger);

function LandingPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const headlineRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Headline line-by-line reveal
      if (headlineRef.current) {
        const lines = headlineRef.current.querySelectorAll('.headline-line');
        gsap.from(lines, {
          y: '100%',
          opacity: 0,
          duration: 1,
          stagger: 0.15,
          ease: 'power3.out',
        });
      }

      // Staggered entrance for content blocks
      gsap.from('.anim-block', {
        y: 40,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
        delay: 0.3,
      });

      // Numbered items stagger
      gsap.from('.anim-step', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
        delay: 0.6,
        scrollTrigger: {
          trigger: '.steps-section',
          start: 'top 80%',
        }
      });

      // CTA buttons
      gsap.from('.anim-cta', {
        y: 20,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        delay: 0.5,
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)] relative overflow-hidden font-sans grid-bg">
      {/* Navigation */}
      <nav className="relative z-10 max-w-7xl mx-auto px-8 h-24 flex items-center justify-between hairline border-b">
        <div className="flex items-center space-x-4 cursor-pointer group" onClick={() => navigate('/')}>
          <div className="w-10 h-10 hairline flex items-center justify-center text-[var(--accent)] font-bold text-sm group-hover:border-[var(--accent)] transition-colors">
            SGA
          </div>
          <div className="flex flex-col">
            <span className="font-medium tracking-tight text-sm text-[var(--text-primary)]">Skill Gap Analyzer</span>
            <span className="text-[2xs] text-[var(--text-muted)] font-mono tracking-wider">Authentication Portal</span>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {isAuthenticated ? (
            <button
              onClick={() => navigate('/profile')}
              className="btn btn-primary"
            >
              Profile
              <ChevronRight size={12} />
            </button>
          ) : (
            <>
              <button
                onClick={() => navigate('/login')}
                className="btn btn-ghost text-xs"
              >
                Log in
              </button>
              <button
                onClick={() => navigate('/register')}
                className="btn btn-primary"
              >
                Create account
                <ArrowRight size={12} />
              </button>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section - Asymmetric Two-Column Layout */}
      <main className="relative z-10 max-w-7xl mx-auto px-8 py-16 md:py-24">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-start">
          {/* Left Column - Headline */}
          <div className="anim-block">
            <div className="inline-flex items-center space-x-2 px-3 py-1 hairline text-[2xs] font-mono uppercase tracking-wider text-[var(--accent)] mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
              <span>01. AUTHENTICATION</span>
            </div>

            <h1 ref={headlineRef} className="text-4xl md:text-6xl lg:text-7xl font-medium tracking-tight leading-[1.05] text-balance">
              <span className="headline-line block">Build your professional</span>
              <span className="headline-line block"><em className="font-medium italic text-[var(--accent)]">career profile</em></span>
              <span className="headline-line block">with precision.</span>
            </h1>

            <p className="anim-block mt-8 text-base md:text-lg text-[var(--text-secondary)] font-light max-w-xl leading-relaxed">
              A secure foundation for authenticated user management. Register, sign in, and access your account details.
            </p>

            {/* CTA Buttons */}
            <div className="anim-cta mt-10 flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
              <button
                onClick={() => navigate('/register')}
                className="btn btn-primary w-full sm:w-auto"
              >
                Create account
                <ArrowRight size={12} />
              </button>
              <button
                onClick={() => navigate('/login')}
                className="btn btn-secondary w-full sm:w-auto"
              >
                Log in
              </button>
            </div>
          </div>

          {/* Right Column - Numbered Steps */}
          <div className="anim-block steps-section space-y-6">
            <div className="anim-step flex items-start space-x-5">
              <span className="flex-shrink-0 w-10 h-10 hairline flex items-center justify-center text-[var(--accent)] font-mono text-xs font-bold">
                01
              </span>
              <div>
                <h3 className="text-lg font-medium mb-1">Create account</h3>
                <p className="text-sm text-[var(--text-secondary)] font-light leading-relaxed">
                  Register with a unique username, email, and password. Instant session initialization on success.
                </p>
              </div>
            </div>

            <div className="anim-step flex items-start space-x-5">
              <span className="flex-shrink-0 w-10 h-10 hairline flex items-center justify-center text-[var(--accent)] font-mono text-xs font-bold">
                02
              </span>
              <div>
                <h3 className="text-lg font-medium mb-1">Sign in</h3>
                <p className="text-sm text-[var(--text-secondary)] font-light leading-relaxed">
                  Authenticate with email and password. Secure HTTP-only cookie session managed server-side.
                </p>
              </div>
            </div>

            <div className="anim-step flex items-start space-x-5">
              <span className="flex-shrink-0 w-10 h-10 hairline flex items-center justify-center text-[var(--accent)] font-mono text-xs font-bold">
                03
              </span>
              <div>
                <h3 className="text-lg font-medium mb-1">View profile</h3>
                <p className="text-sm text-[var(--text-secondary)] font-light leading-relaxed">
                  Access your authenticated account metadata and safely terminate your session when done.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="hairline border-t py-10 px-8 max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between text-[2xs] text-[var(--text-muted)]">
        <div>© 2026 Skill Gap Analyzer</div>
        <div className="mt-4 md:mt-0 flex space-x-6 font-medium">
          <span className="hover:text-[var(--accent)] cursor-pointer transition-colors">Privacy</span>
          <span className="hover:text-[var(--accent)] cursor-pointer transition-colors">Terms</span>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;