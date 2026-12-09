import { useState, useMemo } from 'react';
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
  Sparkles,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { registerStudent } from '../services/authService';

function Register({ setPage, onRegisterSuccess }) {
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
  const [errorMessage, setErrorMessage] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  // Dynamic Password Strength Meter
  const passwordStrength = useMemo(() => {
    const pwd = formData.password;
    if (!pwd) return { score: 0, label: 'Not entered', color: '#64748b' };
    let score = 0;
    if (pwd.length >= 6) score += 1;
    if (pwd.length >= 8) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

    if (score <= 1) return { score: 1, label: 'Weak', color: '#ef4444' };
    if (score <= 3) return { score: 2, label: 'Fair', color: '#f59e0b' };
    if (score === 4) return { score: 3, label: 'Good', color: '#3b82f6' };
    return { score: 4, label: 'Strong', color: '#10b981' };
  }, [formData.password]);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  }

  function validate() {
    const errors = {};
    if (!formData.fullName.trim()) {
      errors.fullName = 'Full Name is required';
    }
    if (!formData.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = 'Please provide a valid email format';
    }
    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters long';
    }
    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }
    if (!formData.phone.trim()) {
      errors.phone = 'Phone number is required';
    } else if (!/^[0-9+\s-]{10,15}$/.test(formData.phone.trim())) {
      errors.phone = 'Please enter a valid 10-digit phone number';
    }
    if (!formData.course) {
      errors.course = 'Course selection is required';
    }
    if (!formData.branch.trim()) {
      errors.branch = 'Department / Branch is required';
    }
    if (!formData.semester) {
      errors.semester = 'Semester selection is required';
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
      const response = await registerStudent({
        fullName: formData.fullName.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        phone: formData.phone.trim(),
        course: formData.course,
        branch: formData.branch.trim(),
        semester: formData.semester,
      });

      if (response && response.success) {
        if (onRegisterSuccess) {
          onRegisterSuccess('Account created successfully! Please sign in with your credentials.');
        }
        setPage('login');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Registration failed. Please verify your details.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-split-wrapper">
      <div className="auth-split-container" style={{ maxWidth: '1100px' }}>
        {/* Left Side: Brand & Benefits Showcase */}
        <div className="auth-brand-side">
          <div className="auth-brand-top">
            <div className="auth-brand-logo">
              <GraduationCap size={28} className="auth-brand-logo-icon" />
              <span>Student Guidance</span>
            </div>
            <span className="auth-brand-badge">Student Portal</span>
          </div>

          <div className="auth-brand-body">
            <h2>Accelerate Your Academic & Professional Journey 🚀</h2>
            <p>
              Join thousands of aspiring students unlocking personalized career recommendations, verified skills portfolios, and structured roadmaps.
            </p>

            <div className="auth-features-list">
              <div className="auth-feature-item">
                <div className="auth-feature-icon">
                  <Sparkles size={18} />
                </div>
                <div className="auth-feature-text">
                  <h4>Intelligent Career Mapping</h4>
                  <p>Dynamic algorithms match your technical strengths with industry job profiles.</p>
                </div>
              </div>

              <div className="auth-feature-item">
                <div className="auth-feature-icon">
                  <ShieldCheck size={18} />
                </div>
                <div className="auth-feature-text">
                  <h4>Enterprise-Grade Security</h4>
                  <p>Protected by Spring Security 6 with BCrypt cryptographic hashing and JWT tokens.</p>
                </div>
              </div>

              <div className="auth-feature-item">
                <div className="auth-feature-icon">
                  <BookOpen size={18} />
                </div>
                <div className="auth-feature-text">
                  <h4>Curated Learning Roadmaps</h4>
                  <p>Step-by-step milestones with vetted resources for full-stack, AI, cloud, and security.</p>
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
              <span className="stat-number">95%</span>
              <span className="stat-label">Career Clarity</span>
            </div>
            <div className="auth-brand-stat-divider" />
            <div className="auth-brand-stat">
              <span className="stat-number">100%</span>
              <span className="stat-label">Free Access</span>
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
              ← Back to Home
            </button>
            <h2>Create Your Student Account 🎓</h2>
            <p>Fill in your academic and contact details to get started.</p>
          </div>

          {errorMessage && (
            <div className="auth-alert error">
              <AlertCircle size={18} />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="auth-form-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
              {/* Full Name */}
              <div className="form-group">
                <label>Full Name *</label>
                <div className="input-with-icon">
                  <User size={18} className="input-icon" />
                  <input
                    type="text"
                    name="fullName"
                    placeholder="e.g. Rahul Sharma"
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
                  <Mail size={18} className="input-icon" />
                  <input
                    type="email"
                    name="email"
                    placeholder="e.g. rahul@college.edu"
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
                  <Lock size={18} className="input-icon" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="Min. 6 characters"
                    value={formData.password}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex="-1"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {/* Password Strength Indicator */}
                {formData.password && (
                  <div style={{ marginTop: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '4px' }}>
                      <span style={{ color: '#94a3b8' }}>Password Strength:</span>
                      <span style={{ color: passwordStrength.color, fontWeight: 600 }}>{passwordStrength.label}</span>
                    </div>
                    <div style={{ height: '4px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${(passwordStrength.score / 4) * 100}%`,
                          background: passwordStrength.color,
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
                  <Lock size={18} className="input-icon" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    placeholder="Re-enter password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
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
                  <Phone size={18} className="input-icon" />
                  <input
                    type="tel"
                    name="phone"
                    placeholder="e.g. 9876543210"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
                {validationErrors.phone && (
                  <span className="field-error-text">{validationErrors.phone}</span>
                )}
              </div>

              {/* Course */}
              <div className="form-group">
                <label>Degree / Course *</label>
                <div className="input-with-icon">
                  <BookOpen size={18} className="input-icon" />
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
              <div className="form-group">
                <label>Department / Branch *</label>
                <div className="input-with-icon">
                  <Layers size={18} className="input-icon" />
                  <input
                    type="text"
                    name="branch"
                    placeholder="e.g. Computer Science & AI"
                    value={formData.branch}
                    onChange={handleChange}
                  />
                </div>
                {validationErrors.branch && (
                  <span className="field-error-text">{validationErrors.branch}</span>
                )}
              </div>

              {/* Semester */}
              <div className="form-group">
                <label>Current Semester *</label>
                <div className="input-with-icon">
                  <GraduationCap size={18} className="input-icon" />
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
            </div>

            <div style={{ marginTop: '24px' }}>
              <button
                type="submit"
                className="btn-primary"
                disabled={loading}
                style={{ width: '100%', padding: '14px', fontSize: '15px' }}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm" />
                    Creating Account...
                  </>
                ) : (
                  <>
                    Complete Registration <ArrowRight size={18} />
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
                Sign In here →
              </button>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Register;
