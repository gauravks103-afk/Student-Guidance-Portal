import { Link } from 'react-router-dom';
import {
  GraduationCap,
  ArrowRight,
  LogIn,
  UserPlus,
  User,
  Code2,
  Compass,
  BookOpen,
  Sparkles,
  LifeBuoy,
  CheckCircle2,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { ROUTES } from '../routes/routeConfig';

const FEATURE_PREVIEWS = [
  {
    title: 'My Profile',
    desc: 'Organize academic details, semester progress, college info, and target goals.',
    to: ROUTES.PROFILE,
    icon: User,
    toneClass: 'tone-profile',
    shadeLabel: 'Soft Green',
    cta: 'Open Profile',
  },
  {
    title: 'My Skills',
    desc: 'Record technical languages, core topics, and proficiency levels cleanly.',
    to: ROUTES.SKILLS,
    icon: Code2,
    toneClass: 'tone-skills',
    shadeLabel: 'Garden Green',
    cta: 'Track Skills',
  },
  {
    title: 'Learning Resources',
    desc: 'Filter vetted courses, study docs, and reference guides across 8 categories.',
    to: ROUTES.RESOURCES,
    icon: BookOpen,
    toneClass: 'tone-resources',
    shadeLabel: 'Light Sage',
    cta: 'Browse Library',
  },
  {
    title: 'Career Guidance',
    desc: 'Compare career tracks matched to your skills, branch, and interests.',
    to: ROUTES.CAREER,
    icon: Compass,
    toneClass: 'tone-career',
    shadeLabel: 'Olive Green',
    cta: 'Explore Paths',
  },
  {
    title: 'Career Quiz',
    desc: 'Complete a 5-step interactive quiz to discover your top career fit.',
    to: ROUTES.CAREER_QUIZ,
    icon: Sparkles,
    toneClass: 'tone-quiz',
    shadeLabel: 'Warm Cream',
    cta: 'Start Quiz',
  },
  {
    title: 'Academic Support',
    desc: 'Adopt structured study habits for core courses, exams, and capstone work.',
    to: ROUTES.ACADEMIC,
    icon: LifeBuoy,
    toneClass: 'tone-academic',
    shadeLabel: 'Forest Green',
    cta: 'Study Guides',
  },
];

function HomePage({ isAuthenticated, isAdmin }) {
  const dashboardRoute = isAdmin ? ROUTES.ADMIN_DASHBOARD : ROUTES.DASHBOARD;

  return (
    <div className="page-fade-in">
      {/* Focused Hero Section */}
      <section className="hero-shell">
        <div className="hero">
          <div className="hero-pill">
            <GraduationCap size={15} /> University Career &amp; Academic Guidance Portal
          </div>

          <h1>
            Your Future Starts With <span className="highlight-academic">Peaceful, Structured Guidance.</span>
          </h1>

          <p>
            Organize your student profile, track verified skills, discover personalized career pathways, and access curated learning resources in one calm multi-page workspace.
          </p>

          <div className="hero-cta-group">
            {isAuthenticated ? (
              <Link to={dashboardRoute} className="btn btn-primary hero-cta-primary">
                <span>{isAdmin ? 'Go to Admin Dashboard' : 'Go to Student Dashboard'}</span>
                <ArrowRight size={18} />
              </Link>
            ) : (
              <>
                <Link to={ROUTES.REGISTER} className="btn btn-primary hero-cta-primary">
                  <span>Get Started Free</span>
                  <ArrowRight size={18} />
                </Link>
                <Link to={ROUTES.LOGIN} className="btn btn-secondary hero-cta-secondary">
                  <LogIn size={17} />
                  <span>Login</span>
                </Link>
                <Link to={ROUTES.REGISTER} className="btn feature-btn-quiz hero-cta-secondary">
                  <UserPlus size={17} />
                  <span>Register</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Platform Highlights */}
      <section className="home-section">
        <div className="stats-strip-card">
          <div className="hero-stat-item">
            <div className="hero-stat-num">10,000+</div>
            <div className="hero-stat-desc">Students Guided</div>
          </div>
          <div className="hero-stat-item">
            <div className="hero-stat-num sage">7+</div>
            <div className="hero-stat-desc">Career Tracks</div>
          </div>
          <div className="hero-stat-item">
            <div className="hero-stat-num amber">8</div>
            <div className="hero-stat-desc">Learning Categories</div>
          </div>
          <div className="hero-stat-item">
            <div className="hero-stat-num">100%</div>
            <div className="hero-stat-desc">Focused Multi-Page Flow</div>
          </div>
        </div>
      </section>

      {/* Student Benefits Section */}
      <section className="home-section">
        <div className="section-header-center">
          <span className="section-eyebrow sage">Student Benefits</span>
          <h2>Designed for Calm Focus &amp; Clear Decisions</h2>
          <p>Everything stays organized on dedicated pages without overwhelming dashboards or clutter.</p>
        </div>

        <div className="cards-grid-3">
          <div className="academic-card interactive card-flex-col">
            <div>
              <div className="icon-box sage" style={{ marginBottom: '14px' }}>
                <CheckCircle2 size={20} />
              </div>
              <h3>Dedicated Multi-Page Workspace</h3>
              <p>Move cleanly between Profile, Skills, Career Tracks, Quiz, and Study Resources on desktop or mobile.</p>
            </div>
          </div>

          <div className="academic-card interactive card-flex-col">
            <div>
              <div className="icon-box olive" style={{ marginBottom: '14px' }}>
                <Target size={20} />
              </div>
              <h3>Skill-Matched Recommendations</h3>
              <p>Connect your verified skills and branch preferences to realistic career tracks with clear roadmaps.</p>
            </div>
          </div>

          <div className="academic-card interactive card-flex-col">
            <div>
              <div className="icon-box forest" style={{ marginBottom: '14px' }}>
                <ShieldCheck size={20} />
              </div>
              <h3>Protected Academic Account</h3>
              <p>Protected account sign-in, encrypted password security, and reliable academic record storage.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Previews Grid */}
      <section className="home-section">
        <div className="section-header-center">
          <span className="section-eyebrow olive">Portal Preview</span>
          <h2>Six Specialized Tools, One Harmonious Space</h2>
          <p>Explore what is inside each dedicated section of your student guidance workspace.</p>
        </div>

        <div className="feature-cards-grid">
          {FEATURE_PREVIEWS.map(item => {
            const Icon = item.icon;
            const target =
              isAuthenticated
                ? (isAdmin ? (item.to === ROUTES.RESOURCES ? ROUTES.RESOURCES : ROUTES.ADMIN_DASHBOARD) : item.to)
                : ROUTES.REGISTER;

            return (
              <Link key={item.title} to={target} className={`feature-card ${item.toneClass}`}>
                <div className="feature-card-top">
                  <div className="feature-card-head">
                    <div className="feature-icon">
                      <Icon size={21} />
                    </div>
                    <span className="feature-shade-tag">{item.shadeLabel}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>

                <span className="feature-action-btn">
                  <span>{isAuthenticated ? item.cta : 'Get Started'}</span>
                  <ArrowRight size={15} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default HomePage;
