import { useState, useEffect, useMemo } from 'react';
import {
  Code2,
  Plus,
  Trash2,
  User,
  Layers,
  Award,
  CheckCircle2,
  Compass,
} from 'lucide-react';
import { getStudentSkills, addStudentSkill, updateStudentSkill, removeStudentSkill } from '../services/skillService';
import { PageHeader, StatCard, AlertBanner, EmptyState } from './ui/PortalUI';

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
  { level: 'Beginner', percent: 25, color: '#A8BEA0' },
  { level: 'Intermediate', percent: 50, color: '#667D60' },
  { level: 'Advanced', percent: 75, color: '#3E6647' },
  { level: 'Expert', percent: 100, color: '#35483A' },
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
      showSuccess(`Added "${newSkill.skillName}" to your skills in MySQL.`);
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
      showSuccess(`Added "${name}" to your profile.`);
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
      showSuccess(`Updated "${skill.skillName}" proficiency to ${newProficiency}.`);
      if (onSkillsUpdated) onSkillsUpdated(updatedList);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to update skill proficiency.');
    }
  }

  const categoriesList = useMemo(() => {
    const set = new Set();
    skills.forEach(s => {
      if (s.category) set.add(s.category);
    });
    return ['All', ...Array.from(set)];
  }, [skills]);

  const filteredSkills = useMemo(() => {
    if (activeTab === 'All') return skills;
    return skills.filter(s => s.category?.toLowerCase() === activeTab.toLowerCase());
  }, [skills, activeTab]);

  return (
    <section className="career-section skills-mgmt-section page-fade-in">
      <PageHeader
        eyebrow="Technical Portfolio"
        eyebrowTone="sage"
        eyebrowIcon={Code2}
        title="My Skills"
        description="Add and organize your programming languages, frameworks, and soft skills persisted in MySQL."
        actions={
          <button type="button" className="btn-secondary btn-sm" onClick={() => setPage('career')}>
            <Compass size={15} /> View Career Matches
          </button>
        }
      />

      <AlertBanner variant="success" message={successMessage} />
      <AlertBanner variant="error" message={errorMessage} />

      <div className="dash-stats-row-3">
        <StatCard icon={Award} tone="blue" label="Total Skills" value={skills.length} />
        <StatCard icon={Layers} tone="yellow" label="Skill Categories" value={Math.max(categoriesList.length - 1, 0)} />
        <StatCard icon={User} tone="sage" label="Portfolio Owner" value={studentName} />
      </div>

      {/* Add New Skill Form Card */}
      <div className="academic-card" style={{ marginBottom: '24px' }}>
        <h3 style={{ fontSize: '17px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <Plus size={18} color="var(--primary)" /> Add New Skill to Profile
        </h3>
        <form
          onSubmit={handleAddSkill}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '14px', alignItems: 'flex-end' }}
        >
          <div className="form-group">
            <label>Skill Name *</label>
            <input
              type="text"
              placeholder="e.g. Docker, TypeScript, PyTorch"
              value={skillName}
              onChange={e => setSkillName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Domain / Category</label>
            <select value={category} onChange={e => setCategory(e.target.value)}>
              <option value="Programming">Programming</option>
              <option value="Web Development">Web Development</option>
              <option value="Backend">Backend Frameworks</option>
              <option value="Database">Database &amp; SQL</option>
              <option value="Core CS">Core Computer Science</option>
              <option value="Cloud">Cloud &amp; DevOps</option>
              <option value="AI / ML">AI / Machine Learning</option>
              <option value="Soft Skills">Soft Skills</option>
            </select>
          </div>

          <div className="form-group">
            <label>Proficiency Level</label>
            <select value={proficiency} onChange={e => setProficiency(e.target.value)}>
              <option value="Beginner">Beginner (Basic Syntax)</option>
              <option value="Intermediate">Intermediate (Project Use)</option>
              <option value="Advanced">Advanced (Deep Concepts)</option>
              <option value="Expert">Expert (Production Ready)</option>
            </select>
          </div>

          <button type="submit" className="feature-btn-skills" disabled={submitting} style={{ height: '42px' }}>
            {submitting ? 'Saving...' : <><Plus size={16} /> Add Skill</>}
          </button>
        </form>

        {/* Quick-Add Popular Skills */}
        <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
          <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '10px' }}>
            Quick-Add Popular Academic &amp; Industry Skills:
          </span>
          <div className="filter-pills-row">
            {POPULAR_SKILLS.map(item => {
              const alreadyHas = skills.some(s => s.skillName.toLowerCase() === item.name.toLowerCase());
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => handleQuickAdd(item.name, item.category)}
                  disabled={alreadyHas}
                  className={`filter-pill-btn ${alreadyHas ? '' : ''}`}
                  style={{
                    fontSize: '12px',
                    padding: '5px 12px',
                    backgroundColor: alreadyHas ? 'var(--secondary-soft)' : 'var(--primary-soft)',
                    borderColor: alreadyHas ? 'var(--secondary-border)' : 'var(--primary-border)',
                    color: alreadyHas ? 'var(--secondary-text)' : 'var(--primary)',
                  }}
                >
                  {alreadyHas ? <CheckCircle2 size={12} /> : <Plus size={12} />}
                  {item.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      {categoriesList.length > 2 && (
        <div className="filter-pills-row" style={{ marginBottom: '20px' }}>
          {categoriesList.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveTab(cat)}
              className={`filter-pill-btn ${activeTab === cat ? 'active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Skills Grid */}
      {loading ? (
        <EmptyState loading title="Loading your skills from MySQL..." />
      ) : filteredSkills.length === 0 ? (
        <EmptyState
          icon={Code2}
          title="No skills found in this category"
          description="Use the form above or quick-add pills to add your first skill."
        />
      ) : (
        <div className="cards-grid-auto">
          {filteredSkills.map(skill => {
            const profObj =
              PROFICIENCY_LEVELS.find(p => p.level.toLowerCase() === (skill.proficiencyLevel || 'intermediate').toLowerCase()) ||
              PROFICIENCY_LEVELS[1];

            return (
              <div key={skill.id} className="academic-card interactive" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                  <div>
                    <span className="pill-badge blue" style={{ fontSize: '11px' }}>
                      {skill.category || 'General'}
                    </span>
                    <h4 style={{ fontSize: '16.5px', marginTop: '8px' }}>
                      {skill.skillName}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemove(skill.id, skill.skillName)}
                    className="btn-ghost-icon"
                    title="Remove skill"
                    aria-label={`Remove ${skill.skillName}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', marginBottom: '8px', gap: '10px' }}>
                    <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Proficiency:</span>
                    <select
                      aria-label={`Update proficiency for ${skill.skillName}`}
                      value={skill.proficiencyLevel || 'Intermediate'}
                      onChange={e => handleUpdateProficiency(skill, e.target.value)}
                      style={{
                        width: 'auto',
                        padding: '4px 10px',
                        fontSize: '12px',
                        fontWeight: 600,
                        color: 'var(--text-main)',
                      }}
                    >
                      {PROFICIENCY_LEVELS.map(lvl => (
                        <option key={lvl.level} value={lvl.level}>{lvl.level}</option>
                      ))}
                    </select>
                  </div>
                  <div className="progress-track" style={{ height: '6px' }}>
                    <div
                      className="progress-fill"
                      style={{
                        width: `${profObj.percent}%`,
                        backgroundColor: profObj.color,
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
