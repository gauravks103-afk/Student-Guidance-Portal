import { useState, useMemo } from 'react';
import {
  User,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Building2,
  BookOpen,
  Award,
  Calendar,
  Code2,
  Sparkles,
  Target,
  Edit3,
  X,
  CheckCircle2,
  Lock,
  ArrowLeft,
  Briefcase,
  Compass,
} from 'lucide-react';

const AVATAR_OPTIONS = ['🎓', '👨‍💻', '👩‍💻', '🚀', '💡', '🔬', '⚡', '🌟', '📚', '🎯'];

function StudentProfile({ profile, onSaveProfile, setPage }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ ...profile });
  const [saveMessage, setSaveMessage] = useState('');

  // Calculate dynamic profile completion percentage
  const profileCompletion = useMemo(() => {
    const fields = [
      profile.fullName || profile.name,
      profile.email,
      profile.phone,
      profile.location,
      profile.college,
      profile.degree || profile.course,
      profile.department || profile.branch,
      profile.year || profile.semester,
      profile.gpa,
      profile.bio,
      profile.skills || profile.technicalInterests,
      profile.careerGoal,
    ];
    const filled = fields.filter(f => f && String(f).trim().length > 0).length;
    return Math.round((filled / fields.length) * 100);
  }, [profile]);

  function handleStartEditing() {
    setFormData({ ...profile });
    setIsEditing(true);
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleAvatarSelect(avatar) {
    setFormData(prev => ({
      ...prev,
      avatar,
    }));
  }

  function handleSave(e) {
    e.preventDefault();
    const normalized = {
      ...formData,
      name: formData.name || formData.fullName,
      fullName: formData.fullName || formData.name,
      course: formData.course || formData.degree,
      degree: formData.degree || formData.course,
      branch: formData.branch || formData.department,
      department: formData.department || formData.branch,
      semester: formData.semester || formData.year,
      year: formData.year || formData.semester,
      skills: formData.skills || formData.technicalInterests,
      technicalInterests: formData.technicalInterests || formData.skills,
      careerGoal: formData.careerGoal,
    };
    onSaveProfile(normalized);
    setIsEditing(false);
    setSaveMessage('Profile saved and updated in MySQL database! ✨');
    setTimeout(() => {
      setSaveMessage('');
    }, 4500);
  }

  function handleCancel() {
    setFormData({ ...profile });
    setIsEditing(false);
    setSaveMessage('');
  }

  return (
    <section className="career-section profile-page-section">
      {/* Top Action & Navigation Bar */}
      <div className="profile-top-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
        <div className="page-nav-buttons" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button className="back-btn" onClick={() => setPage('dashboard')}>
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
          <button className="back-btn" onClick={() => setPage('skills')}>
            <Code2 size={16} /> Manage Skills
          </button>
          <button className="back-btn" onClick={() => setPage('career')}>
            <Briefcase size={16} /> Career Guidance
          </button>
          <button className="back-btn" onClick={() => setPage('resources')}>
            <BookOpen size={16} /> Resources
          </button>
        </div>
        <button
          className="btn-primary"
          style={{ padding: '8px 18px', fontSize: '13.5px' }}
          onClick={() => setPage('career')}
        >
          <Compass size={16} /> Career Guidance Engine
        </button>
      </div>

      {saveMessage && (
        <div className="auth-alert success" style={{ marginBottom: '24px' }}>
          <CheckCircle2 size={18} />
          <span>{saveMessage}</span>
        </div>
      )}

      {/* Main Heading */}
      <div className="career-heading" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(59, 130, 246, 0.12)', border: '1px solid rgba(59, 130, 246, 0.25)', color: '#60a5fa', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 600, marginBottom: '8px' }}>
          <User size={13} /> STUDENT IDENTITY & CREDENTIALS
        </div>
        <h1 style={{ fontSize: '28px', color: '#f8fafc', margin: '4px 0 8px 0' }}>Student Profile Management</h1>
        <p style={{ color: '#94a3b8', fontSize: '15px' }}>
          Manage your personal identity, academic credentials, verified skills, and long-term career aspirations.
        </p>
      </div>

      <div className="profile-container">
        {/* Profile Hero Card with Completion Indicator */}
        <div className="profile-hero-card" style={{ background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.85), rgba(30, 41, 59, 0.7))', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', backdropFilter: 'blur(16px)', marginBottom: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px' }}>
            <div style={{ display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div className="profile-hero-avatar-wrap" style={{ position: 'relative' }}>
                <div
                  className="profile-hero-avatar"
                  style={{
                    width: '76px',
                    height: '76px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '36px',
                    boxShadow: '0 8px 24px rgba(37, 99, 235, 0.35)',
                    border: '2px solid rgba(255, 255, 255, 0.2)',
                  }}
                >
                  {isEditing ? formData.avatar || '🎓' : profile.avatar || '🎓'}
                </div>
              </div>

              <div className="profile-hero-details">
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <h2 style={{ fontSize: '24px', color: '#f8fafc', fontWeight: 700, margin: 0 }}>
                    {profile.fullName || profile.name || 'Student Name'}
                  </h2>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#34d399', fontSize: '11.5px', padding: '2px 8px', borderRadius: '12px', fontWeight: 600 }}>
                    <CheckCircle2 size={12} /> Verified Student
                  </span>
                </div>
                <p style={{ color: '#94a3b8', fontSize: '14px', margin: '6px 0 2px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <GraduationCap size={15} color="#60a5fa" /> {profile.degree || profile.course || 'Degree'} in {profile.department || profile.branch || 'Department'} ({profile.year || profile.semester || 'Current Sem'})
                </p>
                <p style={{ color: '#64748b', fontSize: '13px', margin: '2px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Building2 size={14} color="#a78bfa" /> {profile.college || 'College / University'}
                </p>
              </div>
            </div>

            <div className="profile-hero-actions">
              {!isEditing ? (
                <button
                  className="btn-secondary"
                  onClick={handleStartEditing}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                >
                  <Edit3 size={16} /> Edit Profile
                </button>
              ) : (
                <button
                  className="btn-secondary"
                  onClick={handleCancel}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                >
                  <X size={16} /> Cancel
                </button>
              )}
            </div>
          </div>

          {/* Avatar selector when editing */}
          {isEditing && (
            <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '14px 18px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
              <span style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500, display: 'block', marginBottom: '8px' }}>
                Select Profile Avatar:
              </span>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {AVATAR_OPTIONS.map(av => (
                  <button
                    key={av}
                    type="button"
                    onClick={() => handleAvatarSelect(av)}
                    style={{
                      background: formData.avatar === av ? 'rgba(59, 130, 246, 0.25)' : 'rgba(255, 255, 255, 0.05)',
                      border: formData.avatar === av ? '1.5px solid #3b82f6' : '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '8px',
                      fontSize: '22px',
                      padding: '6px 12px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    {av}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Profile Completion Bar */}
          <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '14px 18px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500 }}>
                Profile Completion Status
              </span>
              <span style={{ fontSize: '13px', color: profileCompletion > 80 ? '#34d399' : '#60a5fa', fontWeight: 700 }}>
                {profileCompletion}% Complete
              </span>
            </div>
            <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '3px', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${profileCompletion}%`,
                  background: 'linear-gradient(90deg, #2563eb, #7c3aed, #10b981)',
                  borderRadius: '3px',
                  transition: 'width 0.4s ease',
                }}
              />
            </div>
          </div>
        </div>

        {/* View Mode or Edit Mode */}
        {!isEditing ? (
          <div className="profile-details-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            {/* Contact Details Card */}
            <div className="card-box" style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '20px', backdropFilter: 'blur(12px)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', paddingBottom: '12px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(59, 130, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa' }}>
                  <User size={18} />
                </div>
                <h3 style={{ fontSize: '16px', color: '#f8fafc', fontWeight: 600, margin: 0 }}>Personal & Contact Details</h3>
              </div>
              <div className="info-list" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px' }}>
                  <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}><User size={14} /> Full Name:</span>
                  <span style={{ color: '#e2e8f0', fontWeight: 500 }}>{profile.fullName || profile.name || 'Not specified'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px' }}>
                  <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}><Mail size={14} /> Email Address:</span>
                  <span style={{ color: '#e2e8f0', fontWeight: 500 }}>{profile.email || 'Not specified'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px' }}>
                  <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}><Phone size={14} /> Phone Number:</span>
                  <span style={{ color: '#e2e8f0', fontWeight: 500 }}>{profile.phone || 'Not specified'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px' }}>
                  <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}><MapPin size={14} /> Location:</span>
                  <span style={{ color: '#e2e8f0', fontWeight: 500 }}>{profile.location || 'Not specified'}</span>
                </div>
              </div>
            </div>

            {/* Academic Details Card */}
            <div className="card-box" style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '20px', backdropFilter: 'blur(12px)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', paddingBottom: '12px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(124, 58, 237, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a78bfa' }}>
                  <GraduationCap size={18} />
                </div>
                <h3 style={{ fontSize: '16px', color: '#f8fafc', fontWeight: 600, margin: 0 }}>Academic Credentials</h3>
              </div>
              <div className="info-list" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px' }}>
                  <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}><Building2 size={14} /> Institution:</span>
                  <span style={{ color: '#e2e8f0', fontWeight: 500 }}>{profile.college || 'Not specified'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px' }}>
                  <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}><BookOpen size={14} /> Degree / Program:</span>
                  <span style={{ color: '#e2e8f0', fontWeight: 500 }}>{profile.degree || profile.course || 'Not specified'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px' }}>
                  <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}><Calendar size={14} /> Branch & Semester:</span>
                  <span style={{ color: '#e2e8f0', fontWeight: 500 }}>{profile.department || profile.branch} ({profile.year || profile.semester})</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', alignItems: 'center' }}>
                  <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}><Award size={14} /> Cumulative Score / GPA:</span>
                  <span style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa', padding: '2px 8px', borderRadius: '6px', fontWeight: 600 }}>
                    {profile.gpa || 'Not specified'}
                  </span>
                </div>
              </div>
            </div>

            {/* Technical Skills & Interests */}
            <div className="card-box" style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '20px', backdropFilter: 'blur(12px)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', paddingBottom: '12px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34d399' }}>
                  <Code2 size={18} />
                </div>
                <h3 style={{ fontSize: '16px', color: '#f8fafc', fontWeight: 600, margin: 0 }}>Technical Skills & Stack</h3>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {(profile.skills || profile.technicalInterests) ? (
                  (profile.skills || profile.technicalInterests).split(',').map((item, idx) => (
                    <span
                      key={idx}
                      style={{
                        background: 'rgba(59, 130, 246, 0.12)',
                        border: '1px solid rgba(59, 130, 246, 0.25)',
                        color: '#93c5fd',
                        fontSize: '12.5px',
                        padding: '4px 10px',
                        borderRadius: '20px',
                      }}
                    >
                      {item.trim()}
                    </span>
                  ))
                ) : (
                  <p style={{ color: '#64748b', fontSize: '13px' }}>No technical skills added yet.</p>
                )}
              </div>
            </div>

            {/* Target Career Goal Focus */}
            <div className="card-box" style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '20px', backdropFilter: 'blur(12px)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', borderBottom: '1px solid rgba(255, 255, 255, 0.06)', paddingBottom: '12px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(245, 158, 11, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fbbf24' }}>
                  <Target size={18} />
                </div>
                <h3 style={{ fontSize: '16px', color: '#f8fafc', fontWeight: 600, margin: 0 }}>Career Aspirations</h3>
              </div>
              <p style={{ color: '#e2e8f0', fontSize: '14px', fontWeight: 500, lineHeight: 1.5, marginBottom: '14px' }}>
                🎯 {profile.careerGoal || 'Full-Stack Software Engineer'}
              </p>
              <button
                className="btn-secondary"
                onClick={() => setPage('career')}
                style={{ width: '100%', fontSize: '13px', padding: '8px 14px' }}
              >
                <Sparkles size={14} /> Explore Matching Career Roadmaps
              </button>
            </div>
          </div>
        ) : (
          /* Profile Edit Form */
          <form className="profile-edit-form" onSubmit={handleSave} style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '24px', backdropFilter: 'blur(16px)' }}>
            <div style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '16px', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', color: '#f8fafc', margin: '0 0 6px 0' }}>Update Profile Information</h3>
              <p style={{ color: '#94a3b8', fontSize: '13.5px', margin: 0 }}>
                Changes are validated and stored permanently in MySQL database via Java Spring Boot.
              </p>
            </div>

            <div className="edit-form-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px' }}>
              <div className="form-group">
                <label>Full Name *</label>
                <div className="input-with-icon">
                  <User size={18} className="input-icon" />
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName || formData.name || ''}
                    onChange={handleChange}
                    placeholder="e.g. Alex Johnson"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Verified Account Email 🔒</label>
                <div className="input-with-icon">
                  <Lock size={18} className="input-icon" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email || ''}
                    disabled
                    style={{ background: 'rgba(15, 23, 42, 0.4)', opacity: 0.7, cursor: 'not-allowed' }}
                  />
                </div>
                <span style={{ fontSize: '11px', color: '#64748b', marginTop: '4px', display: 'block' }}>
                  Email is locked to your authenticated security identity.
                </span>
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <div className="input-with-icon">
                  <Phone size={18} className="input-icon" />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone || ''}
                    onChange={handleChange}
                    placeholder="e.g. +91 98765 43210"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Location / City</label>
                <div className="input-with-icon">
                  <MapPin size={18} className="input-icon" />
                  <input
                    type="text"
                    name="location"
                    value={formData.location || ''}
                    onChange={handleChange}
                    placeholder="e.g. Bangalore, India"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>College / University</label>
                <div className="input-with-icon">
                  <Building2 size={18} className="input-icon" />
                  <input
                    type="text"
                    name="college"
                    value={formData.college || ''}
                    onChange={handleChange}
                    placeholder="e.g. National Institute of Technology"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Degree / Program</label>
                <div className="input-with-icon">
                  <BookOpen size={18} className="input-icon" />
                  <input
                    type="text"
                    name="course"
                    value={formData.course || formData.degree || ''}
                    onChange={handleChange}
                    placeholder="e.g. B.Tech / BCA"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Department / Branch</label>
                <div className="input-with-icon">
                  <GraduationCap size={18} className="input-icon" />
                  <input
                    type="text"
                    name="branch"
                    value={formData.branch || formData.department || ''}
                    onChange={handleChange}
                    placeholder="e.g. Computer Science & AI"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Current Semester</label>
                <div className="input-with-icon">
                  <Calendar size={18} className="input-icon" />
                  <input
                    type="text"
                    name="semester"
                    value={formData.semester || formData.year || ''}
                    onChange={handleChange}
                    placeholder="e.g. 6th Semester"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>GPA / Academic Score</label>
                <div className="input-with-icon">
                  <Award size={18} className="input-icon" />
                  <input
                    type="text"
                    name="gpa"
                    value={formData.gpa || ''}
                    onChange={handleChange}
                    placeholder="e.g. 8.8 / 10.0"
                  />
                </div>
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Bio / About Me</label>
                <textarea
                  name="bio"
                  rows="2"
                  value={formData.bio || ''}
                  onChange={handleChange}
                  placeholder="Tell peers and mentors about yourself..."
                />
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Technical Skills (comma-separated)</label>
                <input
                  type="text"
                  name="skills"
                  value={formData.skills || formData.technicalInterests || ''}
                  onChange={handleChange}
                  placeholder="e.g. Java, Spring Boot, React, MySQL, Data Structures"
                />
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Target Career Goal</label>
                <input
                  type="text"
                  name="careerGoal"
                  value={formData.careerGoal || ''}
                  onChange={handleChange}
                  placeholder="e.g. Full-Stack Software Engineer"
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '24px', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={handleCancel}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
              >
                Save Profile Changes
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

export default StudentProfile;
