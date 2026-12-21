import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { loginStudent, warmUpBackend } from '../services/authService';
import {
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  GraduationCap,
  Mail,
  Lock,
  ArrowLeft,
} from 'lucide-react';
import { AlertBanner } from './ui/PortalUI';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getRememberedEmail() {
  try {
    return localStorage.getItem('portal_remember_email') || '';
  } catch {
    return '';
  }
}

function Login({ setPage, onLoginSuccess, registrationNotice }) {
  const location = useLocation();
  const formRef = useRef(null);
  const submittingRef = useRef(false);
  const displayNotice = registrationNotice || location.state?.notice || '';
  const [formData, setFormData] = useState(() => ({
    email: getRememberedEmail(),
    password: '',
  }));

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [slowServerSeconds, setSlowServerSeconds] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    warmUpBackend();
  }, []);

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
    const trimmedEmail = formData.email.trim();
    if (!trimmedEmail) {
      errors.email = 'Email address is required';
    } else if (trimmedEmail.length > 255) {
      errors.email = 'Email address must not exceed 255 characters';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Please provide a valid email address';
    }
    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length > 72) {
      errors.password = 'Password must not exceed 72 characters';
    }
    return errors;
  }

  function focusFirstInvalidField(errors) {
    const firstField = ['email', 'password'].find(field => Boolean(errors[field]));
    if (!firstField || !formRef.current) return;
    const element = formRef.current.querySelector(`[name="${firstField}"]`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      element.focus({ preventScroll: true });
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submittingRef.current || loading) {
      return;
    }

    setErrorMessage('');
    setSlowServerSeconds(0);
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      focusFirstInvalidField(errors);
      return;
    }

    submittingRef.current = true;
    setLoading(true);
    try {
      const response = await loginStudent(
        {
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
        },
        {
          onSlowRequest: (elapsedSec) => setSlowServerSeconds(elapsedSec || 1),
        }
      );

      if (response && response.success === true && response.student) {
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
      setErrorMessage(err.message || 'Invalid email or password');
    } finally {
      submittingRef.current = false;
      setLoading(false);
      setSlowServerSeconds(0);
    }
  }

  return (
    <section className="auth-split-wrapper page-fade-in">
      <div className="auth-split-container">
        {/* Left Academic Welcome Panel */}
        <div className="auth-brand-side">
          <div>
            <div className="auth-brand-top">
              <div className="auth-brand-logo" onClick={() => setPage('home')}>
                <div className="brand-icon">
                  <GraduationCap size={20} />
                </div>
                <span>Student Guidance</span>
              </div>
              <span className="auth-brand-badge">University Portal</span>
            </div>

            <div className="auth-brand-body" style={{ marginTop: '28px' }}>
              <span className="section-eyebrow">Academic Sign In</span>
              <h2>Your Future Starts With the Right Guidance.</h2>
              <p>
                Sign in to manage your academic profile, verified technical skills, personalized career tracks, and curated learning resources.
              </p>

              <div className="auth-features-list">
                <div className="auth-feature-item">
                  <div className="auth-feature-icon"><CheckCircle2 size={16} /></div>
                  <div className="auth-feature-text">
                    <h4>Protected Student Access</h4>
                    <p>Verified session security with role-based student and advisor views.</p>
                  </div>
                </div>
                <div className="auth-feature-item">
                  <div className="auth-feature-icon"><CheckCircle2 size={16} /></div>
                  <div className="auth-feature-text">
                    <h4>Structured Career Roadmaps</h4>
                    <p>Explore seven engineering and analytics pathways tailored to your skills.</p>
                  </div>
                </div>
                <div className="auth-feature-item">
                  <div className="auth-feature-icon"><CheckCircle2 size={16} /></div>
                  <div className="auth-feature-text">
                    <h4>Live Curriculum Progress</h4>
                    <p>Track semester goals and technical competencies stored safely in your profile.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="auth-security-note">
            <div className="auth-security-note-title">
              <ShieldCheck size={16} />
              <span>Account Security Guarantee</span>
            </div>
            <p>
              Passwords are encrypted securely and authenticated sessions remain active for 24 hours.
            </p>
          </div>
        </div>

        {/* Right Login Form Panel */}
        <div className="auth-form-side">
          <div className="auth-form-card">
            <button
              type="button"
              className="auth-back-link"
              onClick={() => setPage('home')}
            >
              <ArrowLeft size={15} /> Back to Home
            </button>

            <div className="auth-form-header">
              <h2>Welcome Back</h2>
              <p>Enter your university portal email and password to sign in.</p>
            </div>

            <AlertBanner
              variant={
                displayNotice.toLowerCase().includes('created') || displayNotice.toLowerCase().includes('logged out')
                  ? 'success'
                  : 'info'
              }
              message={displayNotice}
            />

            <AlertBanner variant="error" message={errorMessage} />
            {slowServerSeconds > 0 && (
              <AlertBanner
                variant="info"
                message={`The server is waking up after being idle (${slowServerSeconds}s elapsed). This typically takes 1–3 minutes—your sign-in will continue automatically.`}
              />
            )}

            <form ref={formRef} onSubmit={handleSubmit} noValidate>
              <div className="form-group" style={{ marginBottom: '16px' }}>
                <label>Email Address *</label>
                <div className="input-with-icon">
                  <Mail size={17} className="input-icon" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="student@college.edu"
                    autoComplete="email"
                    maxLength={255}
                    required
                  />
                </div>
                {validationErrors.email && (
                  <span className="field-error-text">{validationErrors.email}</span>
                )}
              </div>

              <div className="form-group">
                <label>Password *</label>
                <div className="input-with-icon">
                  <Lock size={17} className="input-icon" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    maxLength={72}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword(prev => !prev)}
                    title={showPassword ? 'Hide password' : 'Show password'}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {validationErrors.password && (
                  <span className="field-error-text">{validationErrors.password}</span>
                )}
              </div>

              <div className="auth-remember-row">
                <label>
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={e => setRememberMe(e.target.checked)}
                  />
                  <span>Remember my email</span>
                </label>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Encrypted Session</span>
              </div>

              <button
                type="submit"
                className="btn-primary"
                disabled={loading}
                style={{ width: '100%', padding: '12px', fontSize: '15px' }}
              >
                {loading ? (
                  <>{slowServerSeconds > 0 ? `Waking Server & Signing In (${slowServerSeconds}s)...` : 'Signing In...'}</>
                ) : (
                  <>
                    <span>Sign In to Portal</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <div className="auth-form-footer">
              Don&apos;t have an account yet?{' '}
              <button
                type="button"
                className="auth-link-inline"
                onClick={() => setPage('register')}
              >
                Create Student Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Login;
