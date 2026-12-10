import { useState, useEffect, useMemo } from 'react';
import {
  Compass,
  CheckCircle2,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
  Layers,
  Code2,
  Globe,
  BarChart3,
  BrainCircuit,
  ShieldCheck,
  Cloud,
  Database,
} from 'lucide-react';
import { getCareerPaths } from '../services/careerService';
import { PageHeader, AlertBanner } from './ui/PortalUI';

function renderTrackIcon(trackId) {
  switch (trackId) {
    case 'software-dev':
      return <Code2 size={20} />;
    case 'web-dev':
      return <Globe size={20} />;
    case 'data-analytics':
      return <BarChart3 size={20} />;
    case 'ai-ml':
      return <BrainCircuit size={20} />;
    case 'cyber-security':
      return <ShieldCheck size={20} />;
    case 'cloud-computing':
      return <Cloud size={20} />;
    case 'database-admin':
      return <Database size={20} />;
    default:
      return <Compass size={20} />;
  }
}

const CAREER_TRACKS = [
  {
    id: 'software-dev',
    title: 'Software Development',
    icon: '💻',
    category: 'Core Engineering',
    description: 'Design, build, and maintain robust desktop, backend, and enterprise applications.',
    coreSkills: ['Java', 'C++', 'Python', 'Data Structures', 'Problem Solving', 'Spring Boot'],
    interests: ['Building software', 'Problem solving', 'Object-oriented programming', 'System design'],
    jobRoles: ['Software Engineer', 'Backend Developer', 'Systems Programmer', 'Application Developer'],
    salaryOutlook: '₹7 - ₹24 LPA',
    roadmap: 'Master Java/C++ → Data Structures & Algorithms → Design Patterns → Build full-scale CRUD projects',
  },
  {
    id: 'web-dev',
    title: 'Web Development',
    icon: '🌐',
    category: 'Web & Applications',
    description: 'Create interactive websites, responsive web applications, and modern front-end user experiences.',
    coreSkills: ['JavaScript', 'React', 'HTML', 'CSS', 'Node', 'Web Development'],
    interests: ['Building Web Apps', 'UI/UX Design', 'Full-stack development', 'Frontend interfaces'],
    jobRoles: ['Frontend Developer', 'Full-Stack Developer', 'React Specialist', 'UI Engineer'],
    salaryOutlook: '₹6 - ₹20 LPA',
    roadmap: 'HTML/CSS/JS fundamentals → React components & hooks → State management → REST APIs & Node backend',
  },
  {
    id: 'data-analytics',
    title: 'Data Analytics',
    icon: '📊',
    category: 'Data & Insights',
    description: 'Transform complex business datasets into clear insights, metrics, and actionable decisions.',
    coreSkills: ['Python', 'SQL', 'Data Structures', 'Statistics', 'Database', 'Problem Solving'],
    interests: ['Analyzing Big Data', 'Business intelligence', 'Visualizing trends', 'SQL querying'],
    jobRoles: ['Data Analyst', 'BI Analyst', 'Product Analyst', 'Analytics Consultant'],
    salaryOutlook: '₹6 - ₹18 LPA',
    roadmap: 'SQL queries & joins → Python (Pandas & NumPy) → Data visualization (Tableau/Power BI) → Real-world case studies',
  },
  {
    id: 'ai-ml',
    title: 'Artificial Intelligence & ML',
    icon: '🤖',
    category: 'Intelligent Systems',
    description: 'Develop intelligent models, neural networks, predictive algorithms, and automated agents.',
    coreSkills: ['Python', 'Data Structures', 'AI / ML', 'Statistics', 'Problem Solving'],
    interests: ['AI & Machine Learning', 'Neural networks', 'Computer vision', 'Natural language processing'],
    jobRoles: ['AI Engineer', 'Machine Learning Engineer', 'NLP Specialist', 'Computer Vision Developer'],
    salaryOutlook: '₹9 - ₹28 LPA',
    roadmap: 'Python mastery → Linear Algebra & Probability → Scikit-Learn models → Deep Learning & PyTorch/TensorFlow',
  },
  {
    id: 'cyber-security',
    title: 'Cyber Security',
    icon: '🔐',
    category: 'Security & Infrastructure',
    description: 'Protect digital enterprise systems, software codebases, and network infrastructure from threats.',
    coreSkills: ['Networking', 'Linux', 'Problem Solving', 'Cloud & AWS', 'C++'],
    interests: ['Cybersecurity & Hacking', 'Defense systems', 'Ethical penetration testing', 'Network protocols'],
    jobRoles: ['Cybersecurity Analyst', 'Security Engineer', 'Penetration Tester', 'SOC Analyst'],
    salaryOutlook: '₹7 - ₹22 LPA',
    roadmap: 'Networking & TCP/IP → Linux command line → OWASP security fundamentals → Hands-on labs (OverTheWire/HackTheBox)',
  },
  {
    id: 'cloud-computing',
    title: 'Cloud Computing & DevOps',
    icon: '☁️',
    category: 'Infrastructure & DevOps',
    description: 'Architect, deploy, automate, and scale containerized services across modern cloud providers.',
    coreSkills: ['Cloud & AWS', 'Docker', 'Linux', 'Java', 'Python', 'Web Development'],
    interests: ['Cloud Architecture', 'Containerization', 'DevOps automation', 'Scalable systems'],
    jobRoles: ['Cloud Architect', 'DevOps Engineer', 'Site Reliability Engineer (SRE)', 'Cloud Infrastructure Specialist'],
    salaryOutlook: '₹8 - ₹25 LPA',
    roadmap: 'Linux & Shell scripting → AWS/Azure fundamentals → Docker & Containers → Kubernetes & CI/CD automation',
  },
  {
    id: 'database-admin',
    title: 'Database Administration',
    icon: '🗄️',
    category: 'Data Architecture',
    description: 'Architect relational schemas, optimize complex SQL queries, and guarantee database performance.',
    coreSkills: ['SQL', 'Database', 'Data Structures', 'Linux', 'Problem Solving'],
    interests: ['Designing Databases', 'Database optimization', 'Data modeling', 'Backup & recovery'],
    jobRoles: ['Database Administrator (DBA)', 'Database Developer', 'Data Architect', 'SQL Engineer'],
    salaryOutlook: '₹6 - ₹19 LPA',
    roadmap: 'Relational database theory → Advanced SQL & indexing → Transaction management & ACID → MySQL performance tuning',
  },
];

function CareerGuidance({ profile, studentSkills, onSaveCareerGoal, setPage }) {
  const initialSkillsList = useMemo(() => {
    if (Array.isArray(studentSkills) && studentSkills.length > 0) {
      return studentSkills.map(s => s.skillName || s);
    }
    if (profile && profile.skills) {
      return profile.skills.split(',').map(s => s.trim()).filter(Boolean);
    }
    return ['Java', 'SQL', 'Problem Solving'];
  }, [studentSkills, profile]);

  const [dbTracks, setDbTracks] = useState([]);
  const [branch, setBranch] = useState(profile?.branch || 'Computer Science');
  const [selectedSkills, setSelectedSkills] = useState(initialSkillsList);
  const [selectedInterest, setSelectedInterest] = useState('Building software');
  const [savedGoalFeedback, setSavedGoalFeedback] = useState('');

  useEffect(() => {
    let mounted = true;
    getCareerPaths()
      .then(data => {
        if (mounted && Array.isArray(data) && data.length > 0) {
          setDbTracks(data);
        }
      })
      .catch(err => {
        console.warn('Could not load career paths from MySQL:', err.message);
      });
    return () => { mounted = false; };
  }, []);

  const effectiveTracks = useMemo(() => {
    if (!dbTracks || dbTracks.length === 0) {
      return CAREER_TRACKS;
    }
    return dbTracks.map(db => {
      const meta = CAREER_TRACKS.find(t => t.id === db.slug || t.title.toLowerCase() === (db.title || '').toLowerCase());
      return {
        id: db.slug || String(db.id),
        title: db.title,
        icon: db.icon || meta?.icon || '🎯',
        category: db.category || meta?.category || 'Career Track',
        description: db.description || meta?.description || '',
        coreSkills: Array.isArray(db.requiredSkills) && db.requiredSkills.length > 0
          ? db.requiredSkills
          : (meta?.coreSkills || []),
        interests: meta?.interests || [],
        salaryOutlook: db.salaryOutlook || meta?.salaryOutlook || '',
        roadmap: db.roadmap || meta?.roadmap || '',
      };
    });
  }, [dbTracks]);

  function toggleSkill(skill) {
    setSelectedSkills(prev =>
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
    );
  }

  // Recommendation engine backed by MySQL career_paths
  const recommendations = useMemo(() => {
    return effectiveTracks.map(track => {
      let score = 40;

      const matchedSkills = track.coreSkills.filter(sk =>
        selectedSkills.some(userSk => userSk.toLowerCase().includes(sk.toLowerCase()))
      );
      score += matchedSkills.length * 12;

      if (track.interests.includes(selectedInterest)) {
        score += 20;
      }

      const lowerBranch = branch.toLowerCase();
      if (lowerBranch.includes('ai') || lowerBranch.includes('data')) {
        if (track.id === 'ai-ml' || track.id === 'data-analytics') score += 10;
      } else if (lowerBranch.includes('computer') || lowerBranch.includes('information') || lowerBranch.includes('it')) {
        score += 8;
      }

      const finalPercentage = Math.min(Math.max(score, 50), 98);

      return {
        ...track,
        matchPercentage: finalPercentage,
        matchedSkills,
        missingSkills: track.coreSkills.filter(sk => !matchedSkills.includes(sk)),
      };
    }).sort((a, b) => b.matchPercentage - a.matchPercentage);
  }, [effectiveTracks, selectedSkills, selectedInterest, branch]);

  async function handleSelectGoal(title) {
    if (onSaveCareerGoal) {
      await onSaveCareerGoal(title);
    }
    setSavedGoalFeedback(`Saved "${title}" as your primary Career Goal in MySQL.`);
    setTimeout(() => setSavedGoalFeedback(''), 4500);
  }

  return (
    <section className="career-section page-fade-in">
      <AlertBanner variant="success" message={savedGoalFeedback} />

      <PageHeader
        eyebrow="Career Guidance Engine"
        eyebrowIcon={Compass}
        title="Career Guidance & Roadmaps"
        description="Explore rule-based career recommendations matched to your verified skills, academic branch, and technical interests."
        actions={
          <button type="button" className="feature-btn-quiz btn-sm" onClick={() => setPage('ai-career')}>
            <Sparkles size={15} /> Take Career Quiz
          </button>
        }
      />

      {/* Interactive Match Criteria Card */}
      <div className="academic-card" style={{ marginBottom: '28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '18px' }}>
          <h3 style={{ fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Layers size={18} color="var(--primary)" /> Match Simulation Inputs
          </h3>
          <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
            Toggle skills below to preview how new competencies affect your match percentages
          </span>
        </div>

        <div className="modal-form-grid" style={{ marginBottom: '18px' }}>
          <div className="form-group">
            <label>Academic Branch</label>
            <input
              type="text"
              value={branch}
              onChange={e => setBranch(e.target.value)}
              placeholder="e.g. Computer Science"
            />
          </div>

          <div className="form-group">
            <label>Primary Technical Interest</label>
            <select value={selectedInterest} onChange={e => setSelectedInterest(e.target.value)}>
              <option value="Building software">Building software</option>
              <option value="Building Web Apps">Building Web Apps</option>
              <option value="AI & Machine Learning">AI &amp; Machine Learning</option>
              <option value="Analyzing Big Data">Analyzing Big Data</option>
              <option value="Cloud Architecture">Cloud Architecture</option>
              <option value="Cybersecurity & Hacking">Cybersecurity &amp; Hacking</option>
              <option value="Designing Databases">Designing Databases</option>
            </select>
          </div>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '10px' }}>
            Active Skills Filter (Click to toggle):
          </label>
          <div className="filter-pills-row">
            {['Java', 'Python', 'C++', 'JavaScript', 'React', 'SQL', 'Data Structures', 'Spring Boot', 'Cloud & AWS', 'Docker', 'Linux', 'Statistics', 'Problem Solving'].map(sk => {
              const active = selectedSkills.some(s => s.toLowerCase() === sk.toLowerCase());
              return (
                <button
                  key={sk}
                  type="button"
                  onClick={() => toggleSkill(sk)}
                  className={`filter-pill-btn ${active ? 'active' : ''}`}
                  style={{ fontSize: '12.5px', padding: '5px 12px' }}
                >
                  {active && <CheckCircle2 size={13} />}
                  {sk}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Career Tracks Grid */}
      <div className="career-grid">
        {recommendations.map(track => {
          const isTopMatch = track.matchPercentage >= 85;
          const isCurrentGoal = profile?.careerGoal?.toLowerCase().includes(track.title.toLowerCase());

          return (
            <div
              key={track.id}
              className="academic-card interactive card-flex-col"
              style={{ borderColor: isTopMatch ? 'var(--secondary-border)' : 'var(--border)' }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div className={`icon-box ${isTopMatch ? 'sage' : 'blue'}`}>
                      {renderTrackIcon(track.id)}
                    </div>
                    <div>
                      <span style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                        {track.category}
                      </span>
                      <h3 style={{ fontSize: '17px', marginTop: '2px' }}>{track.title}</h3>
                    </div>
                  </div>

                  <span className={`pill-badge ${isTopMatch ? 'sage' : 'blue'}`} style={{ whiteSpace: 'nowrap' }}>
                    <TrendingUp size={13} /> {track.matchPercentage}%
                  </span>
                </div>

                <p style={{ color: 'var(--text-muted)', fontSize: '13.5px', lineHeight: 1.55, marginBottom: '14px' }}>
                  {track.description}
                </p>

                {/* Match Progress & Outlook */}
                <div className="academic-subpanel" style={{ marginBottom: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', fontSize: '12.5px' }}>
                    <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Typical Compensation:</span>
                    <span style={{ color: 'var(--secondary-text)', fontWeight: 700 }}>{track.salaryOutlook}</span>
                  </div>
                  <div className="progress-track" style={{ height: '6px', backgroundColor: 'var(--bg-card)' }}>
                    <div
                      className="progress-fill"
                      style={{
                        width: `${track.matchPercentage}%`,
                        backgroundColor: isTopMatch ? 'var(--secondary)' : 'var(--primary)',
                      }}
                    />
                  </div>
                </div>

                {/* Core Skills Evaluation */}
                <div style={{ marginBottom: '14px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px', fontWeight: 600 }}>
                    Skills Evaluation:
                  </span>
                  <div className="skills-pill-wrap">
                    {track.matchedSkills.map(sk => (
                      <span key={sk} className="pill-badge sage" style={{ fontSize: '11px' }}>
                        <CheckCircle2 size={11} /> {sk}
                      </span>
                    ))}
                    {track.missingSkills.map(sk => (
                      <span key={sk} className="pill-badge neutral" style={{ fontSize: '11px' }}>
                        <Plus size={11} /> {sk}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Milestone Roadmap */}
                <div className="academic-subpanel">
                  <span style={{ fontSize: '11.5px', color: 'var(--primary)', fontWeight: 700, display: 'block', marginBottom: '4px', textTransform: 'uppercase' }}>
                    Roadmap Milestones
                  </span>
                  <p style={{ fontSize: '12.5px', color: 'var(--text-body)', lineHeight: 1.45 }}>
                    {track.roadmap}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSelectGoal(track.title)}
                className={isCurrentGoal ? 'btn-secondary' : 'feature-btn-career'}
                style={{ width: '100%' }}
              >
                {isCurrentGoal ? (
                  <>
                    <CheckCircle2 size={15} color="var(--secondary-text)" /> Current Target Goal
                  </>
                ) : (
                  <>
                    <Target size={15} /> Set as My Target Goal
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default CareerGuidance;
