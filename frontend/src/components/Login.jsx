import { useState } from 'react';
import { loginStudent } from '../services/authService';
import { Eye, EyeOff, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';

function getRememberedEmail() {
  try {
    return localStorage.getItem('portal_remember_email') || '';
  } catch {
    return '';
  }
}

function Login({ setPage, onLoginSuccess, registrationNotice }) {
  const [formData, setFormData] = useState(() => ({
    email: getRememberedEmail(),
    password: '',
  }));

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    if (errorMessage) {
      setErrorMessage('');
    }
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  }

  function validate() {
    const errors = {};
    if (!formData.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = 'Please provide a valid email format';
    }
    if (!formData.password) {
      errors.password = 'Password is required';
    }
    return errors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage('');
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    setLoading(true);
    try {
      const response = await loginStudent({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      if (response && response.success && response.student) {
        try {
          if (rememberMe) {
            localStorage.setItem('portal_remember_email', formData.email.trim());
          } else {
            localStorage.removeItem('portal_remember_email');
          }
        } catch {
          // ignore
        }
        if (onLoginSuccess) {
          onLoginSuccess(response.student);
        } else if (response.student.role === 'ROLE_ADMIN') {
          setPage('admin-dashboard');
        } else {
          setPage('dashboard');
        }
      } else {
        setErrorMessage(response?.message || 'Sign in failed. Please verify your credentials.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-split-wrapper">
      {/* Left Branding Showcase Panel */}
      <div className="auth-left-branding">
        <div>
          <div className="auth-brand-logo" onClick={() => setPage('home')} style={{ cursor: 'pointer' }}>
            <div className="brand-icon">🎓</div>
            <span className="auth-brand-title">Student Guidance Portal</span>
          </div>

          <div style={{ marginTop: '60px' }}>
            <span className="section-badge" style={{ background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', borderColor: 'rgba(56, 189, 248, 0.3)' }}>
              SECURE ACADEMIC SAAS
            </span>
            <h2 className="auth-pitch-heading">
              Your Future Starts With The Right Guidance.
            </h2>
            <p className="auth-pitch-desc">
              Sign in to manage your technical roadmap, verified skill badges, career recommendations, and curated curriculum resources.
            </p>

            <div className="auth-features-list">
              <div className="auth-feature-item">
                <div className="auth-feature-check"><CheckCircle2 size={16} /></div>
                <span>End-to-End Encrypted BCrypt & JWT Authentication</span>
              </div>
              <div className="auth-feature-item">
                <div className="auth-feature-check"><CheckCircle2 size={16} /></div>
                <span>6 Industry-Aligned Career Tracks & Roadmaps</span>
              </div>
              <div className="auth-feature-item">
                <div className="auth-feature-check"><CheckCircle2 size={16} /></div>
                <span>MySQL 8.4 Backed Real-Time Skill Persistence</span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ padding: '16px 20px', background: 'rgba(255, 255, 255, 0.04)', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#38bdf8', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>
            <ShieldCheck size={16} />
            <span>Enterprise Security Guarantee</span>
          </div>
          <p style={{ color: '#94a3b8', fontSize: '12.5px', margin: 0 }}>
            Session tokens expire safely in 24 hours. Your credentials are never stored in plaintext.
          </p>
        </div>
      </div>

      {/* Right Login Form Panel */}
      <div className="auth-right-form">
        <div className="auth-form-card">
          <button
            type="button"
            className="back-btn"
            style={{ marginBottom: '20px' }}
            onClick={() => setPage('home')}
          >
            ← Back to Home
          </button>

          <h1>Welcome Back 👋</h1>
          <p className="subtitle">
            Enter your credentials to access your student guidance workspace.
          </p>

          {registrationNotice && (
            <div className="save-alert-banner" style={{ marginBottom: '18px' }}>
              <CheckCircle2 size={18} />
              <span>{registrationNotice}</span>
            </div>
          )}

          {errorMessage && (
            <div className="auth-error-banner" style={{ marginBottom: '18px' }}>
              <span>⚠️</span>
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group" style={{ marginBottom: '14px' }}>
              <label>Email Address *</label>
              <div className="input-with-icon-wrap">
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="student@college.edu"
                  autoComplete="email"
                  required
                />
              </div>
              {validationErrors.email && (
                <span className="field-error-text">{validationErrors.email}</span>
              )}
            </div>

            <div className="form-group" style={{ marginBottom: '8px' }}>
              <label>Password *</label>
              <div className="input-with-icon-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(prev => !prev)}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {validationErrors.password && (
                <span className="field-error-text">{validationErrors.password}</span>
              )}
            </div>

            <div className="auth-remember-row" style={{ marginBottom: '20px' }}>
              <label>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={e => setRememberMe(e.target.checked)}
                />
                <span>Remember my email</span>
              </label>
              <span style={{ fontSize: '12px', color: '#64748b' }}>BCrypt Verified</span>
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{ width: '100%', padding: '13px', fontSize: '15px' }}
            >
              {loading ? (
                <>Authenticating Session...</>
              ) : (
                <>
                  <span>Sign In to Portal</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '13.5px', color: '#94a3b8' }}>
            Don't have an account yet?{' '}
            <span
              onClick={() => setPage('register')}
              style={{ color: '#38bdf8', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}
            >
              Create Account 🎓
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
