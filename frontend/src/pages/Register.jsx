import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Eye, EyeOff, ArrowRight, ArrowLeft } from 'lucide-react';
import gsap from 'gsap';

function RegisterPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const cardRef = useRef(null);
  const formRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(cardRef.current, {
        y: 30,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
      });

      gsap.from(formRef.current?.children, {
        y: 20,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        delay: 0.3,
      });
    }, cardRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await register(username, email, password);
      navigate('/profile', { replace: true });
    } catch (err) {
      setError(err.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-base)] text-[var(--text-primary)] p-6 relative overflow-hidden font-sans grid-bg">
      <div ref={cardRef} className="w-full max-w-md card p-10 relative z-10">
        {/* Back link */}
        <button
          onClick={() => navigate('/')}
          className="btn btn-ghost text-xs mb-8 w-full md:w-auto justify-start"
        >
          <ArrowLeft size={12} />
          <span>Back</span>
        </button>

        <div ref={formRef} className="space-y-6">
          <div>
            <h2 className="text-3xl md:text-4xl font-medium tracking-tight mb-2">Create account</h2>
            <p className="text-[var(--text-secondary)] text-sm font-light">
              Register to begin managing your professional profile.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="username" className="block text-[2xs] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Username
              </label>
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className={`input ${error ? 'input-error' : ''}`}
                placeholder="Your username"
                autoComplete="username"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-[2xs] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={`input ${error ? 'input-error' : ''}`}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-[2xs] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength="6"
                  className={`input pr-12 ${error ? 'input-error' : ''}`}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-[var(--danger-dim)] hairline border-[var(--danger)] text-[var(--danger)] text-xs py-3 px-4 font-medium animate-fade-in">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-primary w-full"
            >
              {isLoading ? (
                <span className="inline-flex items-center space-x-2">
                  <span className="w-4 h-4 hairline border-[var(--bg-base)] border-t-transparent rounded-full animate-spin" />
                  <span>Creating account...</span>
                </span>
              ) : (
                <span className="inline-flex items-center space-x-2">
                  <span>Create account</span>
                  <ArrowRight size={12} />
                </span>
              )}
            </button>
          </form>

          <div className="pt-4 text-center text-sm text-[var(--text-secondary)]">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-[var(--accent)] hover:underline ml-1">
              Log in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;