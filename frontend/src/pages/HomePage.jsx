import { Link } from 'react-router-dom';
import {
  GraduationCap,
  ArrowRight,
  LogIn,
  User,
  Code2,
  Compass,
} from 'lucide-react';
import { ROUTES } from '../routes/routeConfig';

function HomePage({ isAuthenticated, isAdmin }) {
  const dashboardRoute = isAdmin ? ROUTES.ADMIN_DASHBOARD : ROUTES.DASHBOARD;

  return (
    <div className="page-fade-in">
      {/* Focused Hero Section */}
      <section className="hero">
        <div className="hero-pill">
          <GraduationCap size={15} /> University Career &amp; Academic Guidance Portal
        </div>

        <h1>
          Your Future Starts With the <span className="highlight-academic">Right Guidance.</span>
        </h1>

        <p>
          Organize your academic profile, track verified technical skills, explore tailored career pathways, and discover curated learning resources across dedicated student pages.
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
                <span>Sign In</span>
              </Link>
            </>
          )}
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
            <div className="hero-stat-desc">Academic Portal</div>
          </div>
        </div>
      </section>

      {/* Brief Portal Overview */}
      <section className="home-section">
        <div className="section-header-center">
          <span className="section-eyebrow">Portal Overview</span>
          <h2>Simple Tools for Academic &amp; Career Clarity</h2>
          <p>Sign in to unlock your personalized student workspace and dedicated guidance pages.</p>
        </div>

        <div className="cards-grid-3">
          <div className="academic-card card-flex-col">
            <div>
              <div className="icon-box blue" style={{ marginBottom: '14px' }}>
                <User size={20} />
              </div>
              <h3>Student Profile</h3>
              <p>Maintain your degree, branch, semester, GPA, and primary career goal in one organized record.</p>
            </div>
          </div>

          <div className="academic-card card-flex-col">
            <div>
              <div className="icon-box sage" style={{ marginBottom: '14px' }}>
                <Code2 size={20} />
              </div>
              <h3>Skills Portfolio</h3>
              <p>Track programming languages, core computer science topics, and proficiency milestones.</p>
            </div>
          </div>

          <div className="academic-card card-flex-col">
            <div>
              <div className="icon-box yellow" style={{ marginBottom: '14px' }}>
                <Compass size={20} />
              </div>
              <h3>Career Guidance</h3>
              <p>Discover structured career recommendations and learning resources aligned with your skills.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
