import { Link } from 'react-router-dom';
import { BookOpen, FileText, Clock, Microscope, ArrowLeft, GraduationCap } from 'lucide-react';
import { ROUTES } from '../routes/routeConfig';
import { PageHeader } from '../components/ui/PortalUI';

function AcademicSupportPage() {
  return (
    <section className="career-section page-fade-in">
      <PageHeader
        eyebrow="Study Support"
        eyebrowTone="forest"
        eyebrowIcon={GraduationCap}
        title="Academic Guidance & Study Support"
        description="Practical methods for coursework mastery, semester exams, time planning, and academic research."
        actions={
          <Link to={ROUTES.DASHBOARD} className="btn feature-btn-academic btn-sm">
            <ArrowLeft size={15} /> Back to Dashboard
          </Link>
        }
      />

      <div className="profile-details-grid">
        <div className="academic-card interactive">
          <div className="icon-box forest" style={{ marginBottom: '12px' }}>
            <BookOpen size={20} />
          </div>
          <h2 style={{ fontSize: '18px', marginBottom: '8px' }}>Core Subject Mastery</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '14px' }}>
            Build deep understanding across Mathematics, Algorithms, Systems, and Software Engineering.
          </p>
          <div className="academic-subpanel">
            <div style={{ fontSize: '11.5px', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>Key Focus</div>
            <p style={{ fontSize: '13.5px', color: 'var(--text-main)' }}>Concept clarity, worked examples, weekly problem sets</p>
          </div>
        </div>

        <div className="academic-card interactive">
          <div className="icon-box sage" style={{ marginBottom: '12px' }}>
            <FileText size={20} />
          </div>
          <h2 style={{ fontSize: '18px', marginBottom: '8px' }}>Exam Preparation</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '14px' }}>
            Prepare systematically for university semester assessments and technical interviews.
          </p>
          <div className="academic-subpanel">
            <div style={{ fontSize: '11.5px', color: 'var(--secondary-text)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>Key Strategies</div>
            <p style={{ fontSize: '13.5px', color: 'var(--text-main)' }}>Past papers, active recall notes, timed practice tests</p>
          </div>
        </div>

        <div className="academic-card interactive">
          <div className="icon-box cream" style={{ marginBottom: '12px' }}>
            <Clock size={20} />
          </div>
          <h2 style={{ fontSize: '18px', marginBottom: '8px' }}>Time Management</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '14px' }}>
            Create sustainable weekly study blocks that balance lectures, labs, and project milestones.
          </p>
          <div className="academic-subpanel">
            <div style={{ fontSize: '11.5px', color: 'var(--accent-text)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>Recommended Habits</div>
            <p style={{ fontSize: '13.5px', color: 'var(--text-main)' }}>Focused 25/50-minute blocks, weekly milestone reviews</p>
          </div>
        </div>

        <div className="academic-card interactive">
          <div className="icon-box olive" style={{ marginBottom: '12px' }}>
            <Microscope size={20} />
          </div>
          <h2 style={{ fontSize: '18px', marginBottom: '8px' }}>Projects &amp; Research</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '14px' }}>
            Guidance for capstone software projects, technical documentation, and academic presentations.
          </p>
          <div className="academic-subpanel">
            <div style={{ fontSize: '11.5px', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>Support Areas</div>
            <p style={{ fontSize: '13.5px', color: 'var(--text-main)' }}>Architecture scoping, clean documentation, code reviews</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AcademicSupportPage;
