import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Layers,
  Code2,
  Target,
  User,
  Compass,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  Edit3,
  Sparkles,
} from 'lucide-react';
import { ROUTES } from '../routes/routeConfig';
import { PageHeader, StatCard } from '../components/ui/PortalUI';

function getInitials(name) {
  const parts = (name || 'Student').trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return (parts[0] || 'ST').slice(0, 2).toUpperCase();
}

function StudentDashboardPage({ profile, studentSkills, topCareerMatch, studentName }) {
  const displayName = profile.fullName || profile.name || studentName || 'Student';

  const profileCompletion = useMemo(() => {
    const fields = [
      profile.fullName || profile.name,
      profile.email,
      profile.phone,
      profile.course || profile.degree,
      profile.branch || profile.department,
      profile.semester || profile.year,
      profile.college,
      profile.careerGoal,
      studentSkills.length > 0 ? 'has-skills' : (profile.skills || ''),
    ];
    const completed = fields.filter(v => v && String(v).trim().length > 0).length;
    return Math.round((completed / fields.length) * 100);
  }, [profile, studentSkills]);

  const previewSkills = useMemo(() => {
    if (Array.isArray(studentSkills) && studentSkills.length > 0) {
      return studentSkills.slice(0, 6).map(s => s.skillName);
    }
    if (profile.skills) {
      return profile.skills.split(',').map(s => s.trim()).filter(Boolean).slice(0, 6);
    }
    return [];
  }, [studentSkills, profile.skills]);

  const quickLinks = [
    {
      to: ROUTES.PROFILE,
      title: 'My Profile',
      desc: 'Review or update personal credentials, GPA, and goals',
      icon: User,
      tone: 'blue',
    },
    {
      to: ROUTES.CAREER,
      title: 'Career Guidance',
      desc: 'Explore skill-matched career tracks and roadmaps',
      icon: Compass,
      tone: 'sage',
    },
    {
      to: ROUTES.RESOURCES,
      title: 'Learning Resources',
      desc: 'Browse curated tutorials and study documentation',
      icon: BookOpen,
      tone: 'yellow',
    },
    {
      to: ROUTES.SKILLS,
      title: 'My Skills',
      desc: 'Add technical competencies and update proficiency',
      icon: Code2,
      tone: 'blue',
    },
  ];

  return (
    <section className="dashboard page-fade-in">
      <PageHeader
        eyebrow="Student Overview"
        eyebrowIcon={GraduationCap}
        title={`Welcome back, ${displayName}`}
        description="Your academic summary, verified skill snapshot, career goal progress, and direct shortcuts to each portal page."
        actions={
          <Link to={ROUTES.PROFILE} className="btn btn-secondary btn-sm">
            <Edit3 size={14} /> Edit Profile
          </Link>
        }
      />

      {/* Concise Academic Overview & Profile Readiness Card */}
      <div className="profile-banner-card">
        <div className="profile-banner-top">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <div className="profile-avatar-circle">{getInitials(displayName)}</div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: '19px' }}>{displayName}</h2>
                <span className="pill-badge sage">
                  <CheckCircle2 size={12} /> Active Student
                </span>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>
                {profile.course || 'Course not set'} &bull; {profile.branch || 'Branch not set'} ({profile.semester || 'Semester not set'})
              </p>
              <p style={{ color: 'var(--primary)', fontSize: '13.5px', fontWeight: 600, marginTop: '4px' }}>
                Target Goal: <span style={{ color: 'var(--text-main)' }}>{profile.careerGoal || 'Not selected yet'}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="academic-subpanel">
          <div className="progress-header">
            <span>Profile Completion</span>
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

      {/* Useful Statistics Row */}
      <div className="dash-stats-row">
        <StatCard
          icon={GraduationCap}
          tone="blue"
          label="Course & Semester"
          value={`${profile.course || 'B.Tech'} • ${profile.semester || 'N/A'}`}
        />
        <StatCard
          icon={Layers}
          tone="sage"
          label="Academic Branch"
          value={profile.branch || 'Not Set'}
        />
        <StatCard
          icon={Code2}
          tone="yellow"
          label="Recorded Skills"
          value={studentSkills.length}
        />
        <StatCard
          icon={Target}
          tone="blue"
          label="Top Career Fit"
          value={topCareerMatch ? `${topCareerMatch.title} (${topCareerMatch.match}%)` : 'Explore Tracks'}
        />
      </div>

      {/* Concise Overview Row: Skills Snapshot + Career Guidance Shortcut */}
      <div className="dash-two-col">
        <div className="academic-card card-flex-col">
          <div>
            <div className="widget-header">
              <h3>
                <Code2 size={17} color="var(--primary)" /> Skills Overview
              </h3>
              <Link to={ROUTES.SKILLS} className="btn-link-inline" style={{ textDecoration: 'none' }}>
                Manage All <ArrowRight size={13} style={{ verticalAlign: 'middle' }} />
              </Link>
            </div>

            {previewSkills.length > 0 ? (
              <div className="skills-pill-wrap">
                {previewSkills.map((sk, idx) => (
                  <span key={idx} className="pill-badge blue">{sk}</span>
                ))}
                {studentSkills.length > previewSkills.length && (
                  <span className="pill-badge neutral">
                    +{studentSkills.length - previewSkills.length} more
                  </span>
                )}
              </div>
            ) : (
              <p style={{ fontSize: '13.5px', color: 'var(--text-muted)' }}>
                No technical skills added yet. Add skills to personalize career recommendations.
              </p>
            )}
          </div>
        </div>

        <div className="academic-card card-flex-col">
          <div>
            <div className="widget-header">
              <h3>
                <Compass size={17} color="var(--secondary-text)" /> Career Guidance Snapshot
              </h3>
              <Link to={ROUTES.CAREER_QUIZ} className="btn-link-inline" style={{ textDecoration: 'none' }}>
                Take Quiz <Sparkles size={13} style={{ verticalAlign: 'middle' }} />
              </Link>
            </div>

            <div className="academic-subpanel">
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>
                {topCareerMatch ? 'Highest Recommended Track' : 'Current Target Goal'}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginTop: '4px' }}>
                <span style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-main)' }}>
                  {topCareerMatch ? topCareerMatch.title : (profile.careerGoal || 'No career track selected yet')}
                </span>
                {topCareerMatch && (
                  <span className="pill-badge sage">{topCareerMatch.match}% Match</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Links to Dedicated Pages */}
      <h2 style={{ fontSize: '19px', marginBottom: '14px' }}>Quick Links</h2>
      <div className="quick-links-grid">
        {quickLinks.map(item => {
          const Icon = item.icon;
          return (
            <Link key={item.to} to={item.to} className="quick-link-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
                <div className={`icon-box ${item.tone}`}>
                  <Icon size={20} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <h3 style={{ fontSize: '16px', marginBottom: '3px' }}>{item.title}</h3>
                  <p style={{ fontSize: '13.5px', color: 'var(--text-muted)' }}>{item.desc}</p>
                </div>
              </div>
              <ArrowRight size={18} color="var(--primary)" style={{ flexShrink: 0 }} />
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export default StudentDashboardPage;
