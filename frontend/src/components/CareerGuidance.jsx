import { useState, useEffect, useMemo } from 'react';
import {
  Compass,
  CheckCircle2,
  Plus,
  Sparkles,
  ArrowLeft,
  Target,
  TrendingUp,
  Layers,
  Code2,
} from 'lucide-react';
import { getCareerPaths } from '../services/careerService';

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
    setSavedGoalFeedback(`Saved "${title}" as your primary Career Goal in MySQL! 🎯`);
    setTimeout(() => setSavedGoalFeedback(''), 4500);
  }

  return (
    <section className="career-section">
      {/* Top Action Bar */}
      <div className="profile-top-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
        <div className="page-nav-buttons" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button className="back-btn" onClick={() => setPage('dashboard')}>
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
          <button className="back-btn" onClick={() => setPage('skills')}>
            <Code2 size={16} /> My Skills
          </button>
          <button className="back-btn" onClick={() => setPage('profile')}>
            👤 My Profile
          </button>
        </div>

        <button
          className="btn-primary"
          style={{ padding: '8px 18px', fontSize: '13.5px' }}
          onClick={() => setPage('ai-career')}
        >
          <Sparkles size={16} /> Take AI Career Quiz
        </button>
      </div>

      {savedGoalFeedback && (
        <div className="auth-alert success" style={{ marginBottom: '20px' }}>
          <CheckCircle2 size={18} />
          <span>{savedGoalFeedback}</span>
        </div>
      )}

      {/* Main Heading */}
      <div className="career-heading" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(59, 130, 246, 0.12)', border: '1px solid rgba(59, 130, 246, 0.25)', color: '#60a5fa', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 600, marginBottom: '8px' }}>
          <Compass size={13} /> CAREER INTELLIGENCE ENGINE
        </div>
        <h1 style={{ fontSize: '28px', color: '#f8fafc', margin: '4px 0 8px 0' }}>Career Guidance & Roadmaps</h1>
        <p style={{ color: '#94a3b8', fontSize: '15px' }}>
          Real-time algorithmic career matching based on your verified skills, branch curriculum, and engineering interests.
        </p>
      </div>

      {/* Simulator / Interactive Match Criteria Card */}
      <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '24px', backdropFilter: 'blur(16px)', marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '18px' }}>
          <h3 style={{ fontSize: '16px', color: '#f8fafc', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Layers size={18} color="#60a5fa" /> Match Simulation Inputs
          </h3>
          <span style={{ fontSize: '12px', color: '#64748b' }}>
            Toggle skills to preview how new proficiencies elevate your placement fit
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '20px' }}>
          <div className="form-group" style={{ margin: 0 }}>
            <label>Academic Branch</label>
            <input
              type="text"
              value={branch}
              onChange={e => setBranch(e.target.value)}
              placeholder="e.g. Computer Science"
            />
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label>Primary Technical Interest</label>
            <select value={selectedInterest} onChange={e => setSelectedInterest(e.target.value)}>
              <option value="Building software">Building software</option>
              <option value="Building Web Apps">Building Web Apps</option>
              <option value="AI & Machine Learning">AI & Machine Learning</option>
              <option value="Analyzing Big Data">Analyzing Big Data</option>
              <option value="Cloud Architecture">Cloud Architecture</option>
              <option value="Cybersecurity & Hacking">Cybersecurity & Hacking</option>
              <option value="Designing Databases">Designing Databases</option>
            </select>
          </div>
        </div>

        <div>
          <label style={{ fontSize: '12.5px', color: '#94a3b8', fontWeight: 500, display: 'block', marginBottom: '8px' }}>
            Active Skills Filter (Click to toggle):
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {['Java', 'Python', 'C++', 'JavaScript', 'React', 'SQL', 'Data Structures', 'Spring Boot', 'Cloud & AWS', 'Docker', 'Linux', 'Statistics', 'Problem Solving'].map(sk => {
              const active = selectedSkills.some(s => s.toLowerCase() === sk.toLowerCase());
              return (
                <button
                  key={sk}
                  type="button"
                  onClick={() => toggleSkill(sk)}
                  style={{
                    background: active ? 'rgba(59, 130, 246, 0.25)' : 'rgba(255, 255, 255, 0.04)',
                    border: active ? '1.5px solid #3b82f6' : '1px solid rgba(255, 255, 255, 0.08)',
                    color: active ? '#ffffff' : '#94a3b8',
                    padding: '5px 12px',
                    borderRadius: '20px',
                    fontSize: '12.5px',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {active && <CheckCircle2 size={13} color="#60a5fa" />}
                  {sk}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Career Tracks Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' }}>
        {recommendations.map(track => {
          const isTopMatch = track.matchPercentage >= 85;
          const isCurrentGoal = profile?.careerGoal?.toLowerCase().includes(track.title.toLowerCase());

          return (
            <div
              key={track.id}
              style={{
                background: 'rgba(15, 23, 42, 0.8)',
                border: isTopMatch ? '1px solid rgba(59, 130, 246, 0.4)' : '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '16px',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '18px',
                backdropFilter: 'blur(16px)',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: isTopMatch ? '0 8px 30px rgba(37, 99, 235, 0.15)' : 'none',
              }}
            >
              {/* Header */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ fontSize: '32px' }}>{track.icon}</div>
                    <div>
                      <span style={{ fontSize: '11px', color: '#60a5fa', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {track.category}
                      </span>
                      <h3 style={{ fontSize: '18px', color: '#f8fafc', fontWeight: 700, margin: '2px 0 0 0' }}>
                        {track.title}
                      </h3>
                    </div>
                  </div>

                  {/* Match Percentage Pill */}
                  <div
                    style={{
                      background: isTopMatch ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(5, 150, 105, 0.3))' : 'rgba(59, 130, 246, 0.12)',
                      border: isTopMatch ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid rgba(59, 130, 246, 0.25)',
                      color: isTopMatch ? '#34d399' : '#60a5fa',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <TrendingUp size={13} /> {track.matchPercentage}% Match
                  </div>
                </div>

                <p style={{ color: '#94a3b8', fontSize: '13.5px', lineHeight: 1.5, margin: '0 0 16px 0' }}>
                  {track.description}
                </p>

                {/* Salary & Roles */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(15, 23, 42, 0.5)', padding: '10px 14px', borderRadius: '10px', border: '1px solid rgba(255, 255, 255, 0.05)', marginBottom: '16px' }}>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>Typical Comp:</span>
                  <span style={{ fontSize: '13px', color: '#34d399', fontWeight: 600 }}>{track.salaryOutlook}</span>
                </div>

                {/* Core Skills Match Breakdown */}
                <div style={{ marginBottom: '16px' }}>
                  <span style={{ fontSize: '12px', color: '#64748b', display: 'block', marginBottom: '8px', fontWeight: 500 }}>
                    Skills Evaluation:
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {track.matchedSkills.map(sk => (
                      <span
                        key={sk}
                        style={{
                          background: 'rgba(16, 185, 129, 0.12)',
                          border: '1px solid rgba(16, 185, 129, 0.3)',
                          color: '#34d399',
                          fontSize: '11px',
                          padding: '2px 8px',
                          borderRadius: '12px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <CheckCircle2 size={11} /> {sk}
                      </span>
                    ))}
                    {track.missingSkills.map(sk => (
                      <span
                        key={sk}
                        style={{
                          background: 'rgba(255, 255, 255, 0.04)',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          color: '#64748b',
                          fontSize: '11px',
                          padding: '2px 8px',
                          borderRadius: '12px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <Plus size={11} /> {sk}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Milestone Roadmap */}
                <div style={{ background: 'rgba(15, 23, 42, 0.5)', padding: '12px', borderRadius: '10px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <span style={{ fontSize: '11.5px', color: '#60a5fa', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
                    Roadmap Milestone:
                  </span>
                  <p style={{ fontSize: '12px', color: '#94a3b8', margin: 0, lineHeight: 1.4 }}>
                    {track.roadmap}
                  </p>
                </div>
              </div>

              {/* Action */}
              <div>
                <button
                  type="button"
                  onClick={() => handleSelectGoal(track.title)}
                  className={isCurrentGoal ? 'btn-secondary' : 'btn-primary'}
                  style={{
                    width: '100%',
                    padding: '10px',
                    fontSize: '13px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  {isCurrentGoal ? (
                    <>
                      <CheckCircle2 size={14} color="#10b981" /> Current Target Goal
                    </>
                  ) : (
                    <>
                      <Target size={14} /> Set as My Target Goal
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default CareerGuidance;
