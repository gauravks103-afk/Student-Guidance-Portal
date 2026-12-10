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
  Target,
  Edit3,
  X,
  CheckCircle2,
  Lock,
  Compass,
} from 'lucide-react';
import { PageHeader, AlertBanner } from './ui/PortalUI';

function getInitials(name) {
  const parts = (name || 'Student').trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return (parts[0] || 'ST').slice(0, 2).toUpperCase();
}

function StudentProfile({ profile, onSaveProfile, setPage }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ ...profile });
  const [saveMessage, setSaveMessage] = useState('');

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
    setSaveMessage('Profile saved and updated in MySQL database.');
    setTimeout(() => {
      setSaveMessage('');
    }, 4500);
  }

  function handleCancel() {
    setFormData({ ...profile });
    setIsEditing(false);
    setSaveMessage('');
  }

  const displayName = profile.fullName || profile.name || 'Student Name';
  const skillItems = (profile.skills || profile.technicalInterests || '')
    .split(',')
    .map(item => item.trim())
    .filter(Boolean);

  return (
    <section className="career-section profile-page-section page-fade-in">
      <AlertBanner variant="success" message={saveMessage} />

      <PageHeader
        eyebrow="Student Identity"
        eyebrowIcon={User}
        title="Student Profile Management"
        description="Manage your personal details, academic credentials, technical skills, and career aspirations."
      />

      {/* Profile Hero Banner */}
      <div className="profile-banner-card">
        <div className="profile-banner-top">
          <div style={{ display: 'flex', gap: '18px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="profile-avatar-circle" style={{ width: '74px', height: '74px', fontSize: '26px' }}>
              {getInitials(displayName)}
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: '22px' }}>{displayName}</h2>
                <span className="pill-badge sage">
                  <CheckCircle2 size={12} /> Verified Student
                </span>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <GraduationCap size={15} color="var(--primary)" />
                <span>
                  {profile.degree || profile.course || 'Degree not set'} in {profile.department || profile.branch || 'Branch not set'} ({profile.year || profile.semester || 'Semester not set'})
                </span>
              </p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '3px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Building2 size={14} color="var(--secondary-text)" />
                <span>{profile.college || 'College / University not set'}</span>
              </p>
            </div>
          </div>

          {!isEditing ? (
            <button type="button" className="feature-btn-profile btn-sm" onClick={handleStartEditing}>
              <Edit3 size={15} /> Edit Profile
            </button>
          ) : (
            <button type="button" className="btn-danger btn-sm" onClick={handleCancel}>
              <X size={15} /> Cancel Editing
            </button>
          )}
        </div>

        {/* Profile Completion Bar */}
        <div className="academic-subpanel">
          <div className="progress-header">
            <span style={{ color: 'var(--text-muted)' }}>Profile Completion Status</span>
            <span style={{ color: profileCompletion >= 80 ? 'var(--secondary-text)' : 'var(--primary)' }}>
              {profileCompletion}% Complete
            </span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${profileCompletion}%`,
                backgroundColor: profileCompletion >= 80 ? 'var(--secondary)' : 'var(--primary)',
              }}
            />
          </div>
        </div>
      </div>

      {/* View Mode or Edit Mode */}
      {!isEditing ? (
        <div className="profile-details-grid">
          {/* Contact Details */}
          <div className="academic-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid var(--border)' }}>
              <div className="icon-box blue" style={{ width: '36px', height: '36px' }}>
                <User size={17} />
              </div>
              <h3 style={{ fontSize: '16px' }}>Personal &amp; Contact Details</h3>
            </div>
            <div>
              <div className="profile-info-row">
                <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}><User size={14} /> Full Name</span>
                <span style={{ fontWeight: 600 }}>{profile.fullName || profile.name || 'Not specified'}</span>
              </div>
              <div className="profile-info-row">
                <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}><Mail size={14} /> Email Address</span>
                <span style={{ fontWeight: 600, color: 'var(--primary)', wordBreak: 'break-all' }}>{profile.email || 'Not specified'}</span>
              </div>
              <div className="profile-info-row">
                <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}><Phone size={14} /> Phone Number</span>
                <span style={{ fontWeight: 600 }}>{profile.phone || 'Not specified'}</span>
              </div>
              <div className="profile-info-row">
                <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}><MapPin size={14} /> Location</span>
                <span style={{ fontWeight: 600 }}>{profile.location || 'Not specified'}</span>
              </div>
            </div>
          </div>

          {/* Academic Details */}
          <div className="academic-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', paddingBottom: '12px', borderBottom: '1px solid var(--border)' }}>
              <div className="icon-box sage" style={{ width: '36px', height: '36px' }}>
                <GraduationCap size={17} />
              </div>
              <h3 style={{ fontSize: '16px' }}>Academic Credentials</h3>
            </div>
            <div>
              <div className="profile-info-row">
                <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}><Building2 size={14} /> Institution</span>
                <span style={{ fontWeight: 600 }}>{profile.college || 'Not specified'}</span>
              </div>
              <div className="profile-info-row">
                <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}><BookOpen size={14} /> Degree / Program</span>
                <span style={{ fontWeight: 600 }}>{profile.degree || profile.course || 'Not specified'}</span>
              </div>
              <div className="profile-info-row">
                <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}><Calendar size={14} /> Branch &amp; Semester</span>
                <span style={{ fontWeight: 600 }}>
                  {profile.department || profile.branch || 'Branch'} ({profile.year || profile.semester || 'Sem'})
                </span>
              </div>
              <div className="profile-info-row" style={{ alignItems: 'center' }}>
                <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}><Award size={14} /> GPA / Academic Score</span>
                <span className="pill-badge blue">{profile.gpa || 'Not specified'}</span>
              </div>
            </div>
          </div>

          {/* Skills Summary */}
          <div className="academic-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '14px', paddingBottom: '12px', borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div className="icon-box sage" style={{ width: '36px', height: '36px' }}>
                  <Code2 size={17} />
                </div>
                <h3 style={{ fontSize: '16px' }}>Technical Skills &amp; Stack</h3>
              </div>
              <button type="button" className="btn-link-inline" onClick={() => setPage('skills')}>
                Edit Skills
              </button>
            </div>
            <div className="skills-pill-wrap">
              {skillItems.length > 0 ? (
                skillItems.map((item, idx) => (
                  <span key={idx} className="pill-badge blue">{item}</span>
                ))
              ) : (
                <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px' }}>
                  No technical skills added yet.
                </p>
              )}
            </div>
          </div>

          {/* Career Aspirations */}
          <div className="academic-card card-flex-col">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', paddingBottom: '12px', borderBottom: '1px solid var(--border)' }}>
                <div className="icon-box yellow" style={{ width: '36px', height: '36px' }}>
                  <Target size={17} />
                </div>
                <h3 style={{ fontSize: '16px' }}>Career Aspirations</h3>
              </div>
              <div className="academic-subpanel" style={{ marginBottom: '14px' }}>
                <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '4px' }}>
                  Primary Goal
                </div>
                <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-main)' }}>
                  {profile.careerGoal || 'Not selected yet'}
                </div>
              </div>
              {profile.bio && (
                <p style={{ fontSize: '13.5px', color: 'var(--text-muted)' }}>{profile.bio}</p>
              )}
            </div>

            <button
              type="button"
              className="btn-secondary"
              onClick={() => setPage('career')}
              style={{ width: '100%' }}
            >
              <Compass size={15} /> Explore Matching Career Roadmaps
            </button>
          </div>
        </div>
      ) : (
        /* Edit Mode Form */
        <form className="academic-card" onSubmit={handleSave}>
          <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '14px', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '18px', marginBottom: '4px' }}>Update Profile Information</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '13.5px' }}>
              Changes are validated and persisted directly to your MySQL student record.
            </p>
          </div>

          <div className="modal-form-grid" style={{ gap: '16px' }}>
            <div className="form-group">
              <label>Full Name *</label>
              <div className="input-with-icon">
                <User size={17} className="input-icon" />
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName || formData.name || ''}
                  onChange={handleChange}
                  placeholder="e.g. Rahul Sharma"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Verified Account Email</label>
              <div className="input-with-icon">
                <Lock size={17} className="input-icon" />
                <input type="email" name="email" value={formData.email || ''} disabled />
              </div>
              <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                Email is tied to your authenticated account identity.
              </span>
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <div className="input-with-icon">
                <Phone size={17} className="input-icon" />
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
                <MapPin size={17} className="input-icon" />
                <input
                  type="text"
                  name="location"
                  value={formData.location || ''}
                  onChange={handleChange}
                  placeholder="e.g. Bengaluru, India"
                />
              </div>
            </div>

            <div className="form-group">
              <label>College / University</label>
              <div className="input-with-icon">
                <Building2 size={17} className="input-icon" />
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
                <BookOpen size={17} className="input-icon" />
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
                <GraduationCap size={17} className="input-icon" />
                <input
                  type="text"
                  name="branch"
                  value={formData.branch || formData.department || ''}
                  onChange={handleChange}
                  placeholder="e.g. Computer Science"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Current Semester</label>
              <div className="input-with-icon">
                <Calendar size={17} className="input-icon" />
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
                <Award size={17} className="input-icon" />
                <input
                  type="text"
                  name="gpa"
                  value={formData.gpa || ''}
                  onChange={handleChange}
                  placeholder="e.g. 8.8 / 10.0"
                />
              </div>
            </div>

            <div className="form-group full-col">
              <label>Bio / About Me</label>
              <textarea
                name="bio"
                rows="2"
                value={formData.bio || ''}
                onChange={handleChange}
                placeholder="Share a brief academic bio..."
              />
            </div>

            <div className="form-group full-col">
              <label>Technical Skills (comma-separated)</label>
              <input
                type="text"
                name="skills"
                value={formData.skills || formData.technicalInterests || ''}
                onChange={handleChange}
                placeholder="e.g. Java, Spring Boot, React, SQL"
              />
            </div>

            <div className="form-group full-col">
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

          <div className="modal-actions-row">
            <button type="button" className="btn-secondary" onClick={handleCancel}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Profile Changes
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

export default StudentProfile;
