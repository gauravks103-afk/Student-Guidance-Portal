import { useState, useEffect, useMemo } from 'react';
import {
  Code2,
  Plus,
  Trash2,
  Sparkles,
  Layers,
  Award,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Compass,
} from 'lucide-react';
import { getStudentSkills, addStudentSkill, updateStudentSkill, removeStudentSkill } from '../services/skillService';

const POPULAR_SKILLS = [
  { name: 'Java', category: 'Programming' },
  { name: 'Python', category: 'Programming' },
  { name: 'C++', category: 'Programming' },
  { name: 'JavaScript', category: 'Web Development' },
  { name: 'React', category: 'Web Development' },
  { name: 'SQL', category: 'Database' },
  { name: 'Data Structures', category: 'Core CS' },
  { name: 'Spring Boot', category: 'Backend' },
  { name: 'Cloud & AWS', category: 'Cloud' },
  { name: 'Docker', category: 'DevOps' },
  { name: 'Problem Solving', category: 'Soft Skills' },
  { name: 'Communication', category: 'Soft Skills' },
];

const PROFICIENCY_LEVELS = [
  { level: 'Beginner', percent: 25, color: '#38bdf8' },
  { level: 'Intermediate', percent: 50, color: '#60a5fa' },
  { level: 'Advanced', percent: 75, color: '#a78bfa' },
  { level: 'Expert', percent: 100, color: '#34d399' },
];

function SkillsSection({ studentId, studentName, setPage, onSkillsUpdated }) {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [skillName, setSkillName] = useState('');
  const [category, setCategory] = useState('Programming');
  const [proficiency, setProficiency] = useState('Intermediate');
  const [activeTab, setActiveTab] = useState('All');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const targetStudentId = studentId;

  useEffect(() => {
    let isMounted = true;
    async function load() {
      if (!targetStudentId) {
        if (isMounted) setLoading(false);
        return;
      }
      setLoading(true);
      setErrorMessage('');
      try {
        const data = await getStudentSkills(targetStudentId);
        if (isMounted) {
          setSkills(Array.isArray(data) ? data : []);
          if (onSkillsUpdated && Array.isArray(data)) {
            onSkillsUpdated(data);
          }
        }
      } catch (err) {
        if (isMounted) setErrorMessage(err.message || 'Could not load skills from MySQL.');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    load();
    return () => { isMounted = false; };
  }, [targetStudentId, onSkillsUpdated]);

  function showSuccess(msg) {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 4000);
  }

  async function handleAddSkill(e) {
    e.preventDefault();
    if (!skillName.trim()) return;

    setSubmitting(true);
    setErrorMessage('');
    try {
      const newSkill = await addStudentSkill(targetStudentId, {
        skillName: skillName.trim(),
        category,
        proficiencyLevel: proficiency,
      });

      const updated = [newSkill, ...skills];
      setSkills(updated);
      setSkillName('');
      showSuccess(`Added "${newSkill.skillName}" to your skills in MySQL! 🎯`);
      if (onSkillsUpdated) onSkillsUpdated(updated);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to add skill.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleQuickAdd(name, cat) {
    if (skills.some(s => s.skillName.toLowerCase() === name.toLowerCase())) {
      setErrorMessage(`"${name}" is already in your skills portfolio.`);
      setTimeout(() => setErrorMessage(''), 3000);
      return;
    }

    setErrorMessage('');
    try {
      const newSkill = await addStudentSkill(targetStudentId, {
        skillName: name,
        category: cat,
        proficiencyLevel: 'Intermediate',
      });
      const updated = [newSkill, ...skills];
      setSkills(updated);
      showSuccess(`Added "${name}" to your profile! 🚀`);
      if (onSkillsUpdated) onSkillsUpdated(updated);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to add skill.');
    }
  }

  async function handleRemove(id, name) {
    setErrorMessage('');
    try {
      await removeStudentSkill(targetStudentId, id);
      const updated = skills.filter(s => s.id !== id);
      setSkills(updated);
      showSuccess(`Removed "${name}" from your profile.`);
      if (onSkillsUpdated) onSkillsUpdated(updated);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to remove skill.');
    }
  }

  async function handleUpdateProficiency(skill, newProficiency) {
    if (!targetStudentId || !skill || skill.proficiencyLevel === newProficiency) return;
    setErrorMessage('');
    try {
      const updatedSkill = await updateStudentSkill(targetStudentId, skill.id, {
        skillName: skill.skillName,
        category: skill.category,
        proficiencyLevel: newProficiency,
      });
      const updatedList = skills.map(s => (s.id === skill.id ? updatedSkill : s));
      setSkills(updatedList);
      showSuccess(`Updated "${skill.skillName}" proficiency to ${newProficiency} in MySQL!`);
      if (onSkillsUpdated) onSkillsUpdated(updatedList);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to update skill proficiency.');
    }
  }

  // Derive category tabs
  const categoriesList = useMemo(() => {
    const set = new Set();
    skills.forEach(s => {
      if (s.category) set.add(s.category);
    });
    return ['All', ...Array.from(set)];
  }, [skills]);

  // Filter skills by tab
  const filteredSkills = useMemo(() => {
    if (activeTab === 'All') return skills;
    return skills.filter(s => s.category?.toLowerCase() === activeTab.toLowerCase());
  }, [skills, activeTab]);

  return (
    <section className="career-section skills-mgmt-section">
      {/* Top Bar */}
      <div className="profile-top-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
        <div className="page-nav-buttons" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button className="back-btn" onClick={() => setPage('dashboard')}>
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
          <button className="back-btn" onClick={() => setPage('profile')}>
            👤 My Profile
          </button>
        </div>

        <button
          className="btn-primary"
          style={{ padding: '8px 18px', fontSize: '13.5px' }}
          onClick={() => setPage('career')}
        >
          <Compass size={16} /> Career Guidance for Your Skills →
        </button>
      </div>

      {/* Main Heading */}
      <div className="career-heading" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.25)', color: '#34d399', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 600, marginBottom: '8px' }}>
          <Code2 size={13} /> TECHNICAL REPERTOIRE
        </div>
        <h1 style={{ fontSize: '28px', color: '#f8fafc', margin: '4px 0 8px 0' }}>Student Skills Management</h1>
        <p style={{ color: '#94a3b8', fontSize: '15px' }}>
          Track and verify your programming languages, frameworks, and competencies persisted in MySQL database.
        </p>
      </div>

      {/* Alerts */}
      {successMessage && (
        <div className="auth-alert success" style={{ marginBottom: '20px' }}>
          <CheckCircle2 size={18} />
          <span>{successMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div className="auth-alert error" style={{ marginBottom: '20px' }}>
          <AlertCircle size={18} />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Stats Summary Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '12px', padding: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(59, 130, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa' }}>
            <Award size={20} />
          </div>
          <div>
            <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>Total Skills</div>
            <div style={{ fontSize: '22px', fontWeight: 700, color: '#f8fafc' }}>{skills.length}</div>
          </div>
        </div>

        <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '12px', padding: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(124, 58, 237, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a78bfa' }}>
            <Layers size={20} />
          </div>
          <div>
            <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>Skill Categories</div>
            <div style={{ fontSize: '22px', fontWeight: 700, color: '#f8fafc' }}>{categoriesList.length - 1 || 0}</div>
          </div>
        </div>

        <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '12px', padding: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34d399' }}>
            <Sparkles size={20} />
          </div>
          <div>
            <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>Target Portfolio</div>
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#e2e8f0', marginTop: '2px' }}>{studentName}</div>
          </div>
        </div>
      </div>

      {/* Add New Skill Card */}
      <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '24px', backdropFilter: 'blur(16px)', marginBottom: '28px' }}>
        <h3 style={{ fontSize: '17px', color: '#f8fafc', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Plus size={18} color="#60a5fa" /> Add New Skill to Your MySQL Profile
        </h3>
        <form onSubmit={handleAddSkill} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', alignItems: 'flex-end' }}>
          <div className="form-group" style={{ margin: 0 }}>
            <label>Skill Name *</label>
            <input
              type="text"
              placeholder="e.g. Docker, TypeScript, PyTorch"
              value={skillName}
              onChange={e => setSkillName(e.target.value)}
              required
            />
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label>Domain / Category</label>
            <select value={category} onChange={e => setCategory(e.target.value)}>
              <option value="Programming">Programming</option>
              <option value="Web Development">Web Development</option>
              <option value="Backend">Backend Frameworks</option>
              <option value="Database">Database & SQL</option>
              <option value="Core CS">Core Computer Science</option>
              <option value="Cloud">Cloud & DevOps</option>
              <option value="AI / ML">AI / Machine Learning</option>
              <option value="Soft Skills">Soft Skills</option>
            </select>
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label>Proficiency Level</label>
            <select value={proficiency} onChange={e => setProficiency(e.target.value)}>
              <option value="Beginner">Beginner (Basic Syntax)</option>
              <option value="Intermediate">Intermediate (Project Use)</option>
              <option value="Advanced">Advanced (Deep Concepts)</option>
              <option value="Expert">Expert (Production Ready)</option>
            </select>
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={submitting}
            style={{ height: '44px', padding: '0 20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
          >
            {submitting ? 'Saving...' : <><Plus size={16} /> Add Skill</>}
          </button>
        </form>

        {/* Popular Skills Quick-Add Pill Cloud */}
        <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
          <span style={{ fontSize: '12.5px', color: '#94a3b8', fontWeight: 500, display: 'block', marginBottom: '10px' }}>
            ⚡ Quick-Add Popular Industry Skills:
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {POPULAR_SKILLS.map(item => {
              const alreadyHas = skills.some(s => s.skillName.toLowerCase() === item.name.toLowerCase());
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => handleQuickAdd(item.name, item.category)}
                  disabled={alreadyHas}
                  style={{
                    background: alreadyHas ? 'rgba(255, 255, 255, 0.03)' : 'rgba(59, 130, 246, 0.1)',
                    border: alreadyHas ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid rgba(59, 130, 246, 0.25)',
                    color: alreadyHas ? '#64748b' : '#93c5fd',
                    padding: '4px 10px',
                    borderRadius: '16px',
                    fontSize: '12px',
                    cursor: alreadyHas ? 'default' : 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {alreadyHas ? <CheckCircle2 size={12} color="#10b981" /> : <Plus size={12} />}
                  {item.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      {categoriesList.length > 2 && (
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
          {categoriesList.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveTab(cat)}
              style={{
                background: activeTab === cat ? 'linear-gradient(135deg, #2563eb, #1d4ed8)' : 'rgba(15, 23, 42, 0.6)',
                border: activeTab === cat ? '1px solid #3b82f6' : '1px solid rgba(255, 255, 255, 0.08)',
                color: activeTab === cat ? '#ffffff' : '#94a3b8',
                padding: '6px 14px',
                borderRadius: '20px',
                fontSize: '12.5px',
                fontWeight: activeTab === cat ? 600 : 400,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Skills Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'rgba(15, 23, 42, 0.6)', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <div style={{ fontSize: '28px', marginBottom: '8px' }}>⏳</div>
          <h4 style={{ color: '#e2e8f0', margin: 0 }}>Loading your skills from MySQL database...</h4>
        </div>
      ) : filteredSkills.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '50px 20px', background: 'rgba(15, 23, 42, 0.6)', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <Code2 size={40} color="#64748b" style={{ margin: '0 auto 12px auto' }} />
          <h4 style={{ color: '#f8fafc', margin: '0 0 6px 0' }}>No skills found in this category</h4>
          <p style={{ color: '#94a3b8', fontSize: '13.5px', margin: 0 }}>
            Use the form above or quick-add buttons to add your first skill!
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {filteredSkills.map(skill => {
            const profObj = PROFICIENCY_LEVELS.find(p => p.level.toLowerCase() === (skill.proficiencyLevel || 'intermediate').toLowerCase()) || PROFICIENCY_LEVELS[1];
            return (
              <div
                key={skill.id}
                style={{
                  background: 'rgba(15, 23, 42, 0.75)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '14px',
                  padding: '18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  backdropFilter: 'blur(12px)',
                  transition: 'transform 0.2s ease, border-color 0.2s ease',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <span style={{ fontSize: '11px', color: '#60a5fa', background: 'rgba(59, 130, 246, 0.12)', padding: '2px 8px', borderRadius: '10px', fontWeight: 600 }}>
                      {skill.category || 'General'}
                    </span>
                    <h4 style={{ fontSize: '16px', color: '#f8fafc', fontWeight: 600, margin: '8px 0 0 0' }}>
                      {skill.skillName}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemove(skill.id, skill.skillName)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#64748b',
                      cursor: 'pointer',
                      padding: '4px',
                      borderRadius: '6px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                    title="Remove skill"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11.5px', marginBottom: '6px' }}>
                    <span style={{ color: '#94a3b8' }}>Proficiency:</span>
                    <select
                      aria-label={`Update proficiency for ${skill.skillName}`}
                      value={skill.proficiencyLevel || 'Intermediate'}
                      onChange={e => handleUpdateProficiency(skill, e.target.value)}
                      style={{
                        background: 'rgba(15, 23, 42, 0.8)',
                        color: profObj.color,
                        border: '1px solid rgba(255, 255, 255, 0.12)',
                        borderRadius: '6px',
                        padding: '2px 6px',
                        fontSize: '11.5px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {PROFICIENCY_LEVELS.map(lvl => (
                        <option key={lvl.level} value={lvl.level}>{lvl.level}</option>
                      ))}
                    </select>
                  </div>
                  <div style={{ height: '4px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '2px', overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${profObj.percent}%`,
                        background: profObj.color,
                        borderRadius: '2px',
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default SkillsSection;
