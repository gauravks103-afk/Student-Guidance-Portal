import { useState, useMemo, useRef, useEffect } from 'react';
import {
  User,
  Mail,
  Lock,
  Phone,
  BookOpen,
  GraduationCap,
  Layers,
  Eye,
  EyeOff,
  ArrowRight,
  Compass,
  ShieldCheck,
  ArrowLeft,
} from 'lucide-react';
import { registerStudent, warmUpBackend } from '../services/authService';
import { AlertBanner } from './ui/PortalUI';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^(?=(?:.*\d){10,15}$)\+?[0-9\s()-]{10,30}$/;
const FIELD_ORDER = [
  'fullName',
  'email',
  'password',
  'confirmPassword',
  'phone',
  'semester',
  'course',
  'branch',
];

function Register({ setPage, onRegisterSuccess }) {
  const formRef = useRef(null);
  const alertRef = useRef(null);
  const submittingRef = useRef(false);
  const continueBtnRef = useRef(null);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    course: 'B.Tech',
    branch: '',
    semester: '1st',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [slowServerSeconds, setSlowServerSeconds] = useState(0);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    warmUpBackend();
  }, []);

  useEffect(() => {
    if (showSuccessModal && continueBtnRef.current) {
      continueBtnRef.current.focus();
    }
  }, [showSuccessModal]);

  // Dynamic Password Strength Meter
  const passwordStrength = useMemo(() => {
    const pwd = formData.password;
    if (!pwd) return { score: 0, label: 'Not entered', color: '#777F75' };
    let score = 0;
    if (pwd.length >= 6) score += 1;
    if (pwd.length >= 8) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

    if (score <= 1) return { score: 1, label: 'Weak', color: '#B84A42' };
    if (score <= 3) return { score: 2, label: 'Fair', color: '#A8893A' };
    if (score === 4) return { score: 3, label: 'Good', color: '#667D60' };
    return { score: 4, label: 'Strong', color: '#35483A' };
  }, [formData.password]);

  const activeValidationMessages = FIELD_ORDER
    .map(field => validationErrors[field])
    .filter(Boolean);

  const submitErrorMessage = errorMessage || (
    activeValidationMessages.length > 0
      ? activeValidationMessages.length === 1
        ? `Please fix the highlighted field above: ${activeValidationMessages[0]}.`
        : `Please fix the ${activeValidationMessages.length} highlighted fields above. First issue: ${activeValidationMessages[0]}.`
      : ''
  );

  function focusFirstInvalidField(errors) {
    const firstField = FIELD_ORDER.find(field => Boolean(errors[field]));
    if (!firstField || !formRef.current) return;
    const element = formRef.current.querySelector(`[name="${firstField}"]`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      element.focus({ preventScroll: true });
    }
  }

  function scrollToAlert() {
    if (alertRef.current) {
      alertRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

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
    const trimmedName = formData.fullName.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedPhone = formData.phone.trim();
    const trimmedBranch = formData.branch.trim();

    if (!trimmedName) {
      errors.fullName = 'Full Name is required';
    } else if (trimmedName.length > 150) {
      errors.fullName = 'Full Name must not exceed 150 characters';
    }

    if (!trimmedEmail) {
      errors.email = 'Email address is required';
    } else if (trimmedEmail.length > 255) {
      errors.email = 'Email address must not exceed 255 characters';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Please provide a valid email address';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters long';
    } else if (formData.password.length > 72) {
      errors.password = 'Password must not exceed 72 characters';
    }

    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    if (!trimmedPhone) {
      errors.phone = 'Phone number is required';
    } else if (trimmedPhone.length > 30 || !PHONE_REGEX.test(trimmedPhone)) {
      errors.phone = 'Please enter a valid phone number (10 to 15 digits)';
    }

    if (!formData.course) {
      errors.course = 'Course selection is required';
    } else if (formData.course.length > 150) {
      errors.course = 'Course must not exceed 150 characters';
    }

    if (!trimmedBranch) {
      errors.branch = 'Department / Branch is required';
    } else if (trimmedBranch.length > 150) {
      errors.branch = 'Department / Branch must not exceed 150 characters';
    }

    if (!formData.semester) {
      errors.semester = 'Semester selection is required';
    } else if (formData.semester.length > 40) {
      errors.semester = 'Semester must not exceed 40 characters';
    }

    return errors;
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
      const response = await registerStudent(
        {
          fullName: formData.fullName.trim(),
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
          confirmPassword: formData.confirmPassword,
          phone: formData.phone.trim(),
          course: formData.course,
          branch: formData.branch.trim(),
          semester: formData.semester,
        },
        {
          onSlowRequest: (elapsedSec) => setSlowServerSeconds(elapsedSec || 1),
        }
      );

      if (response && response.httpStatus === 201 && response.success === true) {
        setShowSuccessModal(true);
      } else {
        setErrorMessage(
          response?.message || 'Registration could not be completed. Unexpected response from server.'
        );
        scrollToAlert();
      }
    } catch (err) {
      setErrorMessage(err.message || 'Registration failed. Please verify your details.');
      scrollToAlert();
    } finally {
      submittingRef.current = false;
      setLoading(false);
      setSlowServerSeconds(0);
    }
  }

  function handleContinueToLogin() {
    setShowSuccessModal(false);
    if (onRegisterSuccess) {
      onRegisterSuccess('Account created successfully! Please sign in with your credentials.');
    } else {
      setPage('login');
    }
  }

  return (
    <section className="auth-split-wrapper page-fade-in">
      <div className="auth-split-container">
        {/* Left Side: Academic Portal Highlights */}
        <div className="auth-brand-side">
          <div>
            <div className="auth-brand-top">
              <div className="auth-brand-logo" onClick={() => setPage('home')}>
                <div className="brand-icon">
                  <GraduationCap size={20} />
                </div>
                <span>Student Guidance</span>
              </div>
              <span className="auth-brand-badge">Student Portal</span>
            </div>

            <div className="auth-brand-body" style={{ marginTop: '28px' }}>
              <span className="section-eyebrow sage">Student Registration</span>
              <h2>Begin Your Academic &amp; Career Journey</h2>
              <p>
                Create your university guidance account to organize verified skills, track semester progress, and explore structured career roadmaps.
              </p>

              <div className="auth-features-list">
                <div className="auth-feature-item">
                  <div className="auth-feature-icon">
                    <Compass size={17} />
                  </div>
                  <div className="auth-feature-text">
                    <h4>Structured Career Matching</h4>
                    <p>Compare your skills against software, data, AI, cloud, and security tracks.</p>
                  </div>
                </div>

                <div className="auth-feature-item">
                  <div className="auth-feature-icon">
                    <ShieldCheck size={17} />
                  </div>
                  <div className="auth-feature-text">
                    <h4>Secure Credentials</h4>
                    <p>Protected with encrypted password security and verified session authorization.</p>
                  </div>
                </div>

                <div className="auth-feature-item">
                  <div className="auth-feature-icon">
                    <BookOpen size={17} />
                  </div>
                  <div className="auth-feature-text">
                    <h4>Curated Study Resources</h4>
                    <p>Browse verified documentation and learning guides organized by subject.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="auth-brand-footer">
            <div className="auth-brand-stat">
              <span className="stat-number">10K+</span>
              <span className="stat-label">Students Guided</span>
            </div>
            <div className="auth-brand-stat-divider" />
            <div className="auth-brand-stat">
              <span className="stat-number">7+</span>
              <span className="stat-label">Career Tracks</span>
            </div>
            <div className="auth-brand-stat-divider" />
            <div className="auth-brand-stat">
              <span className="stat-number">Free</span>
              <span className="stat-label">Academic Access</span>
            </div>
          </div>
        </div>

        {/* Right Side: Registration Form */}
        <div className="auth-form-side">
          <div className="auth-form-header">
            <button
              type="button"
              className="auth-back-link"
              onClick={() => setPage('home')}
            >
              <ArrowLeft size={15} /> Back to Home
            </button>
            <h2>Create Your Student Account</h2>
            <p>Enter your academic details and contact information to get started.</p>
          </div>

          <div ref={alertRef}>
            <AlertBanner variant="error" message={errorMessage} />
            {slowServerSeconds > 0 && (
              <AlertBanner
                variant="info"
                message={`The server is waking up after being idle (${slowServerSeconds}s elapsed). This typically takes 1–3 minutes—your registration will continue automatically.`}
              />
            )}
          </div>

          <form ref={formRef} onSubmit={handleSubmit} noValidate>
            <div className="auth-form-grid">
              {/* Full Name */}
              <div className="form-group">
                <label>Full Name *</label>
                <div className="input-with-icon">
                  <User size={17} className="input-icon" />
                  <input
                    type="text"
                    name="fullName"
                    placeholder="e.g. Rahul Sharma"
                    maxLength={150}
                    value={formData.fullName}
                    onChange={handleChange}
                  />
                </div>
                {validationErrors.fullName && (
                  <span className="field-error-text">{validationErrors.fullName}</span>
                )}
              </div>

              {/* Email Address */}
              <div className="form-group">
                <label>Email Address *</label>
                <div className="input-with-icon">
                  <Mail size={17} className="input-icon" />
                  <input
                    type="email"
                    name="email"
                    placeholder="e.g. rahul@college.edu"
                    maxLength={255}
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
                {validationErrors.email && (
                  <span className="field-error-text">{validationErrors.email}</span>
                )}
              </div>

              {/* Password */}
              <div className="form-group">
                <label>Password *</label>
                <div className="input-with-icon">
                  <Lock size={17} className="input-icon" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="Min. 6 characters"
                    maxLength={72}
                    value={formData.password}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    tabIndex="-1"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {formData.password && (
                  <div style={{ marginTop: '4px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', marginBottom: '4px' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Strength:</span>
                      <span style={{ color: passwordStrength.color, fontWeight: 600 }}>{passwordStrength.label}</span>
                    </div>
                    <div style={{ height: '5px', backgroundColor: 'var(--bg-subtle)', borderRadius: '3px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${(passwordStrength.score / 4) * 100}%`,
                          backgroundColor: passwordStrength.color,
                          transition: 'width 0.3s ease',
                        }}
                      />
                    </div>
                  </div>
                )}
                {validationErrors.password && (
                  <span className="field-error-text">{validationErrors.password}</span>
                )}
              </div>

              {/* Confirm Password */}
              <div className="form-group">
                <label>Confirm Password *</label>
                <div className="input-with-icon">
                  <Lock size={17} className="input-icon" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    placeholder="Re-enter password"
                    maxLength={72}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    tabIndex="-1"
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {validationErrors.confirmPassword && (
                  <span className="field-error-text">{validationErrors.confirmPassword}</span>
                )}
              </div>

              {/* Phone */}
              <div className="form-group">
                <label>Phone Number *</label>
                <div className="input-with-icon">
                  <Phone size={17} className="input-icon" />
                  <input
                    type="tel"
                    name="phone"
                    placeholder="e.g. 9876543210"
                    maxLength={30}
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
                {validationErrors.phone && (
                  <span className="field-error-text">{validationErrors.phone}</span>
                )}
              </div>

              {/* Semester */}
              <div className="form-group">
                <label>Current Semester *</label>
                <div className="input-with-icon">
                  <GraduationCap size={17} className="input-icon" />
                  <select
                    name="semester"
                    value={formData.semester}
                    onChange={handleChange}
                  >
                    <option value="1st">1st Semester</option>
                    <option value="2nd">2nd Semester</option>
                    <option value="3rd">3rd Semester</option>
                    <option value="4th">4th Semester</option>
                    <option value="5th">5th Semester</option>
                    <option value="6th">6th Semester</option>
                    <option value="7th">7th Semester</option>
                    <option value="8th">8th Semester</option>
                  </select>
                </div>
                {validationErrors.semester && (
                  <span className="field-error-text">{validationErrors.semester}</span>
                )}
              </div>

              {/* Course */}
              <div className="form-group full-col">
                <label>Degree / Course *</label>
                <div className="input-with-icon">
                  <BookOpen size={17} className="input-icon" />
                  <select
                    name="course"
                    value={formData.course}
                    onChange={handleChange}
                  >
                    <option value="B.Tech">Bachelor of Technology (B.Tech)</option>
                    <option value="BCA">Bachelor of Computer Applications (BCA)</option>
                    <option value="B.Sc">Bachelor of Science (B.Sc)</option>
                    <option value="M.Tech">Master of Technology (M.Tech)</option>
                    <option value="MCA">Master of Computer Applications (MCA)</option>
                  </select>
                </div>
                {validationErrors.course && (
                  <span className="field-error-text">{validationErrors.course}</span>
                )}
              </div>

              {/* Branch */}
              <div className="form-group full-col">
                <label>Department / Branch *</label>
                <div className="input-with-icon">
                  <Layers size={17} className="input-icon" />
                  <input
                    type="text"
                    name="branch"
                    placeholder="e.g. Computer Science"
                    maxLength={150}
                    value={formData.branch}
                    onChange={handleChange}
                  />
                </div>
                {validationErrors.branch && (
                  <span className="field-error-text">{validationErrors.branch}</span>
                )}
              </div>
            </div>

            <div style={{ marginTop: '22px' }}>
              {submitErrorMessage && (
                <div className="auth-alert error" role={errorMessage ? undefined : 'alert'} style={{ marginBottom: '12px' }}>
                  <span>{submitErrorMessage}</span>
                </div>
              )}
              <button
                type="submit"
                className="btn-primary"
                disabled={loading}
                style={{ width: '100%', padding: '12px', fontSize: '15px' }}
              >
                {loading ? (
                  <>{slowServerSeconds > 0 ? `Waking Server (${slowServerSeconds}s)...` : 'Creating Account...'}</>
                ) : (
                  <>
                    Complete Registration <ArrowRight size={17} />
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="auth-form-footer">
            <p>
              Already have an account?{' '}
              <button
                type="button"
                className="auth-link-inline"
                onClick={() => setPage('login')}
              >
                Sign In here
              </button>
            </p>
          </div>
        </div>
      </div>

      {showSuccessModal && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="register-success-title">
          <div className="modal-card registration-success-modal">
            <div className="success-checkmark-wrap" aria-hidden="true">
              <svg className="success-checkmark" viewBox="0 0 56 56">
                <circle className="success-checkmark-circle" cx="28" cy="28" r="24" fill="none" />
                <path className="success-checkmark-check" fill="none" d="M16 29l8 8 16-17" />
              </svg>
            </div>
            <h2 id="register-success-title">Registration Successful!</h2>
            <p>Your account has been created successfully.</p>
            <button
              ref={continueBtnRef}
              type="button"
              className="btn-primary"
              onClick={handleContinueToLogin}
              style={{ width: '100%', padding: '12px', fontSize: '15px' }}
            >
              Continue to Login <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default Register;
