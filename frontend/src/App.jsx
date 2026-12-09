import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  GraduationCap,
  Compass,
  Code2,
  BookOpen,
  User,
  Users,
  Sparkles,
  ArrowRight,
  LogOut,
  Target,
  Layers,
  ExternalLink,
} from 'lucide-react';
import './App.css';
import Login from './components/Login';
import Register from './components/Register';
import StudentProfile from './components/StudentProfile';
import CareerGuidance from './components/CareerGuidance';
import SkillsSection from './components/SkillsSection';
import Resources from './components/Resources';
import AICareerRecommendation from './components/AICareerRecommendation';
import AdminDashboard from './components/AdminDashboard';
import AdminStudents from './components/AdminStudents';
import { getMyProfile, updateMyProfile } from './services/studentService';
import { getStudentSkills } from './services/skillService';
import { getResources } from './services/resourceService';
import { getCareerRecommendations } from './services/careerService';
import {
  AUTH_EXPIRED_EVENT,
  getCurrentStudent,
  isAuthenticated as checkIsAuthenticated,
  logoutStudent,
} from './services/authService';

const EMPTY_PROFILE = {
  fullName: '',
  name: '',
  email: '',
  phone: '',
  location: '',
  college: '',
  degree: '',
  course: '',
  department: '',
  branch: '',
  year: '',
  semester: '',
  rollNumber: '',
  gpa: '',
  avatar: '🎓',
  bio: '',
  technicalInterests: '',
  skills: '',
  hobbies: '',
  careerGoal: '',
};

function mapStudentToProfileState(student) {
  if (!student) return EMPTY_PROFILE;
  return {
    ...EMPTY_PROFILE,
    ...student,
    fullName: student.name || student.fullName || '',
    name: student.name || student.fullName || '',
    degree: student.course || '',
    course: student.course || '',
    department: student.branch || '',
    branch: student.branch || '',
    year: student.semester || '',
    semester: student.semester || '',
    skills: student.skills || '',
    technicalInterests: student.skills || '',
    careerGoal: student.careerGoal || '',
    location: student.location || '',
    bio: student.bio || '',
    college: student.college || '',
    rollNumber: student.rollNumber || student.usn || '',
    gpa: student.gpa || '',
    avatar: student.avatar || '🎓',
    hobbies: student.hobbies || '',
  };
}

const PROTECTED_PAGES = ['dashboard', 'profile', 'students', 'skills', 'skill', 'career', 'admin-dashboard', 'admin-students'];
const ADMIN_PAGES = ['admin-dashboard', 'admin-students', 'students'];

function App() {
  const [page, setPage] = useState('home');
  const [isAuthenticated, setIsAuthenticated] = useState(() => checkIsAuthenticated());
  const [currentStudent, setCurrentStudent] = useState(() => getCurrentStudent());
  const [loginNotice, setLoginNotice] = useState('');

  const isAdmin = currentStudent?.role === 'ROLE_ADMIN';

  const [currentStudentId, setCurrentStudentId] = useState(() => {
    const user = getCurrentStudent();
    if (user && user.id) return user.id;
    try {
      const saved = localStorage.getItem('student_session');
      if (saved) return JSON.parse(saved).id || null;
    } catch {
      // fallback
    }
    return null;
  });

  const [profile, setProfile] = useState(() => mapStudentToProfileState(getCurrentStudent()));

  const [studentName, setStudentName] = useState(profile.fullName || profile.name || 'Student');
  const [studentSkills, setStudentSkills] = useState([]);
  const [backendCareerMatches, setBackendCareerMatches] = useState([]);
  const [featuredResources, setFeaturedResources] = useState([]);

  // Protected navigation router
  const navigateTo = useCallback((targetPage) => {
    if (ADMIN_PAGES.includes(targetPage)) {
      if (!isAuthenticated) {
        setLoginNotice('Please log in with an administrator account to access that section.');
        setPage('login');
        return;
      }
      if (currentStudent?.role !== 'ROLE_ADMIN') {
        setLoginNotice('Access Denied: Administrator privileges required.');
        setPage('dashboard');
        return;
      }
    }

    if (PROTECTED_PAGES.includes(targetPage) && !isAuthenticated) {
      setLoginNotice('Please sign in to access that feature.');
      setPage('login');
      return;
    }
    setPage(targetPage);
  }, [isAuthenticated, currentStudent]);

  // Route guard
  useEffect(() => {
    if (ADMIN_PAGES.includes(page)) {
      if (!isAuthenticated) {
        const timer = setTimeout(() => {
          setLoginNotice('Please log in with an administrator account to access that section.');
          setPage('login');
        }, 0);
        return () => clearTimeout(timer);
      }
      if (currentStudent?.role !== 'ROLE_ADMIN') {
        const timer = setTimeout(() => {
          setLoginNotice('Access Denied: Administrator privileges required.');
          setPage('dashboard');
        }, 0);
        return () => clearTimeout(timer);
      }
    } else if (PROTECTED_PAGES.includes(page) && !isAuthenticated) {
      const timer = setTimeout(() => {
        setLoginNotice('Please sign in to access that feature.');
        setPage('login');
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [page, isAuthenticated, currentStudent]);

  const clearAuthSessionState = useCallback((noticeMessage, shouldRedirectToLogin = true) => {
    setIsAuthenticated(false);
    setCurrentStudent(null);
    setCurrentStudentId(null);
    setProfile(EMPTY_PROFILE);
    setStudentName('Student');
    setStudentSkills([]);
    setBackendCareerMatches([]);
    if (noticeMessage) {
      setLoginNotice(noticeMessage);
    }
    if (shouldRedirectToLogin) {
      setPage('login');
    }
  }, []);

  // Listen for 401/expired-token notifications across all API services
  useEffect(() => {
    function onAuthExpired() {
      const isPublicPage = page === 'home' || page === 'resources' || page === 'register' || page === 'login';
      clearAuthSessionState(
        isPublicPage ? '' : 'Your session has expired or authentication is required. Please sign in again.',
        !isPublicPage
      );
    }
    window.addEventListener(AUTH_EXPIRED_EVENT, onAuthExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onAuthExpired);
  }, [page, clearAuthSessionState]);

  // Load student profile & skills
  useEffect(() => {
    async function loadDataFromMySQL() {
      try {
        if (isAuthenticated) {
          try {
            const myProfile = await getMyProfile();
            if (myProfile && myProfile.id) {
              setCurrentStudentId(myProfile.id);
              setCurrentStudent(myProfile);
              setProfile(mapStudentToProfileState(myProfile));
              setStudentName(myProfile.name || 'Student');

              if (myProfile.role !== 'ROLE_ADMIN') {
                try {
                  const skills = await getStudentSkills(myProfile.id);
                  if (Array.isArray(skills)) {
                    setStudentSkills(skills);
                  }
                } catch (e) {
                  console.warn('Could not load student skills:', e.message);
                }

                try {
                  const recs = await getCareerRecommendations();
                  if (Array.isArray(recs)) {
                    setBackendCareerMatches(recs);
                  }
                } catch (e) {
                  console.warn('Could not load career recommendations:', e.message);
                }
              }
            }
          } catch (e) {
            console.warn('Could not load profile via /me:', e.message);
            if (!checkIsAuthenticated()) {
              clearAuthSessionState('', false);
            }
          }
        }

        try {
          const res = await getResources();
          if (Array.isArray(res)) {
            setFeaturedResources(res.slice(0, 3));
          }
        } catch (e) {
          console.warn('Could not load resources:', e.message);
        }
      } catch (err) {
        console.warn('Could not load data from Java backend:', err.message);
      }
    }
    loadDataFromMySQL();
  }, [isAuthenticated, clearAuthSessionState]);

  function handleLoginSuccess(student) {
    setIsAuthenticated(true);
    setCurrentStudent(student);
    setCurrentStudentId(student.id);
    setProfile(mapStudentToProfileState(student));
    setStudentName(student.name);
    setLoginNotice('');

    if (student.role === 'ROLE_ADMIN') {
      setPage('admin-dashboard');
    } else {
      setPage('dashboard');
    }
  }

  function handleRegisterSuccess(notice) {
    logoutStudent();
    setLoginNotice(notice);
    setPage('login');
  }

  function handleLogout() {
    logoutStudent();
    clearAuthSessionState('You have been logged out successfully.', true);
  }

  async function handleSaveProfile(updatedProfile) {
    setProfile(updatedProfile);
    const displayName = updatedProfile.fullName || updatedProfile.name || 'Student';
    setStudentName(displayName);

    try {
      const saved = await updateMyProfile({
        name: displayName,
        phone: updatedProfile.phone || '',
        course: updatedProfile.course || updatedProfile.degree || '',
        semester: updatedProfile.semester || updatedProfile.year || '',
        branch: updatedProfile.branch || updatedProfile.department || '',
        skills: updatedProfile.skills || updatedProfile.technicalInterests || '',
        careerGoal: updatedProfile.careerGoal || '',
        location: updatedProfile.location || '',
        bio: updatedProfile.bio || '',
        college: updatedProfile.college || '',
        rollNumber: updatedProfile.rollNumber || '',
        gpa: updatedProfile.gpa || '',
        avatar: updatedProfile.avatar || '🎓',
        hobbies: updatedProfile.hobbies || '',
      });
      if (saved && saved.id) {
        setProfile(prev => ({ ...prev, ...saved, fullName: saved.name || prev.fullName }));
        const refreshedSkills = await getStudentSkills(saved.id);
        if (Array.isArray(refreshedSkills)) {
          setStudentSkills(refreshedSkills);
        }
      }
    } catch (err) {
      console.warn('Could not sync profile to Java backend:', err.message);
    }
  }

  async function handleSaveCareerGoal(careerTitle) {
    const updated = {
      ...profile,
      careerGoal: careerTitle,
    };
    await handleSaveProfile(updated);
  }

  const handleSkillsUpdated = useCallback((updatedSkillsList) => {
    setStudentSkills(updatedSkillsList);
    const summary = updatedSkillsList.map(s => s.skillName).join(', ');
    setProfile(prev => ({
      ...prev,
      skills: summary,
      technicalInterests: summary,
    }));
    if (isAuthenticated) {
      getCareerRecommendations()
        .then(recs => {
          if (Array.isArray(recs)) setBackendCareerMatches(recs);
        })
        .catch(() => {});
    }
  }, [isAuthenticated]);

  const topRecommendedCareers = useMemo(() => {
    if (Array.isArray(backendCareerMatches) && backendCareerMatches.length > 0) {
      return backendCareerMatches.slice(0, 3).map(rec => ({
        title: rec.title,
        icon: rec.icon || '🎯',
        match: rec.matchPercentage || 70,
        desc: rec.description || 'Recommended career pathway based on your verified skills.',
      }));
    }
    return [];
  }, [backendCareerMatches]);

  return (
    <div className="container">
      {/* Modern Glass Navigation Bar */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 100, backdropFilter: 'blur(20px)', background: 'rgba(7, 11, 20, 0.82)', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {/* Brand Logo */}
        <div
          onClick={() => navigateTo('home')}
          style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
        >
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, #2563eb, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff', boxShadow: '0 4px 14px rgba(37, 99, 235, 0.4)' }}>
            <GraduationCap size={20} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '18px', fontWeight: 800, letterSpacing: '-0.3px', background: 'linear-gradient(135deg, #ffffff 40%, #93c5fd)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Student Guidance
            </span>
            <span style={{ fontSize: '10px', fontWeight: 700, background: 'rgba(59, 130, 246, 0.15)', border: '1px solid rgba(59, 130, 246, 0.3)', color: '#60a5fa', padding: '1px 6px', borderRadius: '8px' }}>
              v2.0
            </span>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '22px' }}>
          <button
            type="button"
            onClick={() => navigateTo('home')}
            style={{ background: 'transparent', border: 'none', color: page === 'home' ? '#60a5fa' : '#94a3b8', fontSize: '14px', fontWeight: 500, cursor: 'pointer', transition: 'color 0.2s' }}
          >
            Home
          </button>

          {isAuthenticated && !isAdmin && (
            <button
              type="button"
              onClick={() => navigateTo('dashboard')}
              style={{ background: 'transparent', border: 'none', color: page === 'dashboard' ? '#60a5fa' : '#94a3b8', fontSize: '14px', fontWeight: 500, cursor: 'pointer', transition: 'color 0.2s' }}
            >
              Dashboard
            </button>
          )}

          {isAuthenticated && isAdmin && (
            <button
              type="button"
              onClick={() => navigateTo('admin-dashboard')}
              style={{ background: 'rgba(124, 58, 237, 0.15)', border: '1px solid rgba(124, 58, 237, 0.3)', color: '#a78bfa', padding: '4px 10px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
            >
              🛡️ Admin Dashboard
            </button>
          )}

          {isAuthenticated && isAdmin && (
            <button
              type="button"
              onClick={() => navigateTo('admin-students')}
              style={{ background: 'transparent', border: 'none', color: page === 'admin-students' ? '#60a5fa' : '#94a3b8', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}
            >
              Manage Students
            </button>
          )}

          {isAuthenticated && !isAdmin && (
            <button
              type="button"
              onClick={() => navigateTo('career')}
              style={{ background: 'transparent', border: 'none', color: page === 'career' ? '#60a5fa' : '#94a3b8', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}
            >
              Career Guidance
            </button>
          )}

          {isAuthenticated && !isAdmin && (
            <button
              type="button"
              onClick={() => navigateTo('skills')}
              style={{ background: 'transparent', border: 'none', color: page === 'skills' || page === 'skill' ? '#60a5fa' : '#94a3b8', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}
            >
              Skills
            </button>
          )}

          <button
            type="button"
            onClick={() => navigateTo('resources')}
            style={{ background: 'transparent', border: 'none', color: page === 'resources' ? '#60a5fa' : '#94a3b8', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}
          >
            Resources
          </button>

          {isAuthenticated && !isAdmin && (
            <button
              type="button"
              onClick={() => navigateTo('profile')}
              style={{ background: 'transparent', border: 'none', color: page === 'profile' ? '#60a5fa' : '#94a3b8', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}
            >
              Profile
            </button>
          )}

          {/* Auth Action Buttons */}
          {!isAuthenticated ? (
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginLeft: '8px' }}>
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '7px 16px', fontSize: '13px' }}
                onClick={() => { setLoginNotice(''); setPage('login'); }}
              >
                Sign In
              </button>
              <button
                type="button"
                className="btn-primary"
                style={{ padding: '7px 16px', fontSize: '13px' }}
                onClick={() => { setLoginNotice(''); setPage('register'); }}
              >
                Register Free
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginLeft: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.08)', padding: '4px 10px', borderRadius: '20px' }}>
                <span style={{ fontSize: '14px' }}>{profile.avatar || '👨‍💻'}</span>
                <span style={{ fontSize: '13px', color: '#e2e8f0', fontWeight: 500 }}>
                  {currentStudent?.name || studentName}
                </span>
                <span style={{ fontSize: '10px', background: isAdmin ? 'rgba(124, 58, 237, 0.2)' : 'rgba(16, 185, 129, 0.2)', color: isAdmin ? '#a78bfa' : '#34d399', padding: '1px 5px', borderRadius: '6px', fontWeight: 700 }}>
                  {isAdmin ? 'ADMIN' : 'STUDENT'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#fca5a5', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}
                title="Sign out"
              >
                <LogOut size={13} /> Logout
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* 1. HOME LANDING PAGE (SaaS REDESIGN) */}
      {page === 'home' && (
        <>
          {/* Hero Section */}
          <section className="hero" style={{ padding: '70px 20px 50px 20px', textAlign: 'center', maxWidth: '960px', margin: '0 auto' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(59, 130, 246, 0.12)', border: '1px solid rgba(59, 130, 246, 0.25)', color: '#60a5fa', padding: '5px 14px', borderRadius: '20px', fontSize: '12.5px', fontWeight: 600, marginBottom: '20px' }}>
              <Sparkles size={14} /> AI-Powered Career Intelligence & Academic Roadmap
            </div>

            <h1 style={{ fontSize: '46px', fontWeight: 800, color: '#f8fafc', lineHeight: 1.15, letterSpacing: '-1px', margin: '0 0 18px 0' }}>
              Your Future Starts With the <span style={{ background: 'linear-gradient(135deg, #38bdf8, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Right Guidance.</span>
            </h1>

            <p style={{ fontSize: '18px', color: '#94a3b8', lineHeight: 1.6, maxWidth: '720px', margin: '0 auto 32px auto' }}>
              Discover personalized career roadmaps, track verified technical competencies, and unlock placement opportunities with our enterprise student guidance portal.
            </p>

            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
              {isAuthenticated ? (
                <button
                  type="button"
                  className="btn-primary"
                  style={{ padding: '12px 28px', fontSize: '15px' }}
                  onClick={() => navigateTo(isAdmin ? 'admin-dashboard' : 'dashboard')}
                >
                  {isAdmin ? 'Open Admin Dashboard' : 'Open Student Dashboard'} <ArrowRight size={18} />
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-primary"
                  style={{ padding: '12px 28px', fontSize: '15px' }}
                  onClick={() => { setLoginNotice(''); setPage('register'); }}
                >
                  Get Started — Register Free <ArrowRight size={18} />
                </button>
              )}
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '12px 24px', fontSize: '15px' }}
                onClick={() => navigateTo('resources')}
              >
                Browse Learning Resources 📖
              </button>
            </div>
          </section>

          {/* Live Platform Stats Strip */}
          <section style={{ maxWidth: '1000px', margin: '0 auto 60px auto', padding: '0 20px' }}>
            <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '24px 32px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', backdropFilter: 'blur(16px)', textAlign: 'center' }}>
              <div>
                <div style={{ fontSize: '32px', fontWeight: 800, color: '#f8fafc', letterSpacing: '-0.5px' }}>10,000+</div>
                <div style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, marginTop: '2px' }}>Students Guided</div>
              </div>
              <div>
                <div style={{ fontSize: '32px', fontWeight: 800, color: '#38bdf8', letterSpacing: '-0.5px' }}>98%</div>
                <div style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, marginTop: '2px' }}>Career Match Accuracy</div>
              </div>
              <div>
                <div style={{ fontSize: '32px', fontWeight: 800, color: '#a78bfa', letterSpacing: '-0.5px' }}>50+</div>
                <div style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, marginTop: '2px' }}>Curated Industry Tracks</div>
              </div>
              <div>
                <div style={{ fontSize: '32px', fontWeight: 800, color: '#34d399', letterSpacing: '-0.5px' }}>100%</div>
                <div style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, marginTop: '2px' }}>Free & Open Access</div>
              </div>
            </div>
          </section>

          {/* "How It Works" 3-Step Section */}
          <section style={{ maxWidth: '1000px', margin: '0 auto 70px auto', padding: '0 20px' }}>
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
              <span style={{ fontSize: '12px', color: '#60a5fa', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>
                STRUCTURED WORKFLOW
              </span>
              <h2 style={{ fontSize: '28px', color: '#f8fafc', fontWeight: 700, margin: '6px 0 0 0' }}>
                How Student Guidance Works
              </h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
              <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '26px', backdropFilter: 'blur(12px)', position: 'relative' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(59, 130, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa', fontWeight: 800, fontSize: '16px', marginBottom: '16px' }}>
                  01
                </div>
                <h3 style={{ fontSize: '17px', color: '#f8fafc', fontWeight: 700, margin: '0 0 8px 0' }}>
                  Create Verified Profile
                </h3>
                <p style={{ color: '#94a3b8', fontSize: '13.5px', lineHeight: 1.5, margin: 0 }}>
                  Register your academic degree, current semester, contact details, and technical skill repertoire stored safely in MySQL.
                </p>
              </div>

              <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '26px', backdropFilter: 'blur(12px)', position: 'relative' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(124, 58, 237, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a78bfa', fontWeight: 800, fontSize: '16px', marginBottom: '16px' }}>
                  02
                </div>
                <h3 style={{ fontSize: '17px', color: '#f8fafc', fontWeight: 700, margin: '0 0 8px 0' }}>
                  Algorithmic Career Match
                </h3>
                <p style={{ color: '#94a3b8', fontSize: '13.5px', lineHeight: 1.5, margin: 0 }}>
                  Our recommendation engine cross-references your competencies against high-growth engineering domains to calculate match percentages.
                </p>
              </div>

              <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '26px', backdropFilter: 'blur(12px)', position: 'relative' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34d399', fontWeight: 800, fontSize: '16px', marginBottom: '16px' }}>
                  03
                </div>
                <h3 style={{ fontSize: '17px', color: '#f8fafc', fontWeight: 700, margin: '0 0 8px 0' }}>
                  Follow Milestone Roadmaps
                </h3>
                <p style={{ color: '#94a3b8', fontSize: '13.5px', lineHeight: 1.5, margin: 0 }}>
                  Bridge missing skill gaps with vetted learning resources, interactive quizzes, and step-by-step career path guides.
                </p>
              </div>
            </div>
          </section>

          {/* Interactive Feature Cards */}
          <section className="services" style={{ maxWidth: '1000px', margin: '0 auto 80px auto', padding: '0 20px' }}>
            <div style={{ textAlign: 'center', marginBottom: '36px' }}>
              <span style={{ fontSize: '12px', color: '#60a5fa', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>
                CORE CAPABILITIES
              </span>
              <h2 style={{ fontSize: '28px', color: '#f8fafc', fontWeight: 700, margin: '6px 0 0 0' }}>
                Explore Platform Guidance Modules
              </h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
              <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backdropFilter: 'blur(12px)' }}>
                <div>
                  <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(59, 130, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa', marginBottom: '14px' }}>
                    <Compass size={20} />
                  </div>
                  <h3 style={{ fontSize: '17px', color: '#f8fafc', fontWeight: 700, margin: '0 0 8px 0' }}>
                    Career Guidance Engine
                  </h3>
                  <p style={{ color: '#94a3b8', fontSize: '13.5px', lineHeight: 1.5, margin: 0 }}>
                    Rule-based matching linking your verified skill stack to high-demand engineering tracks.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ marginTop: '18px', width: '100%', fontSize: '13px' }}
                  onClick={() => navigateTo('career')}
                >
                  Explore Careers →
                </button>
              </div>

              <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backdropFilter: 'blur(12px)' }}>
                <div>
                  <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34d399', marginBottom: '14px' }}>
                    <Code2 size={20} />
                  </div>
                  <h3 style={{ fontSize: '17px', color: '#f8fafc', fontWeight: 700, margin: '0 0 8px 0' }}>
                    Skills Portfolio
                  </h3>
                  <p style={{ color: '#94a3b8', fontSize: '13.5px', lineHeight: 1.5, margin: 0 }}>
                    Track, categorize, and showcase your programming proficiencies persisted in MySQL.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ marginTop: '18px', width: '100%', fontSize: '13px' }}
                  onClick={() => navigateTo('skills')}
                >
                  Manage Skills →
                </button>
              </div>

              <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backdropFilter: 'blur(12px)' }}>
                <div>
                  <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(124, 58, 237, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a78bfa', marginBottom: '14px' }}>
                    <BookOpen size={20} />
                  </div>
                  <h3 style={{ fontSize: '17px', color: '#f8fafc', fontWeight: 700, margin: '0 0 8px 0' }}>
                    Learning Resources
                  </h3>
                  <p style={{ color: '#94a3b8', fontSize: '13.5px', lineHeight: 1.5, margin: 0 }}>
                    Access curated documentation, practice portals, and study guides for computer science.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ marginTop: '18px', width: '100%', fontSize: '13px' }}
                  onClick={() => navigateTo('resources')}
                >
                  Browse Catalog →
                </button>
              </div>

              <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backdropFilter: 'blur(12px)' }}>
                <div>
                  <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fbbf24', marginBottom: '14px' }}>
                    <User size={20} />
                  </div>
                  <h3 style={{ fontSize: '17px', color: '#f8fafc', fontWeight: 700, margin: '0 0 8px 0' }}>
                    Student Profile
                  </h3>
                  <p style={{ color: '#94a3b8', fontSize: '13.5px', lineHeight: 1.5, margin: 0 }}>
                    Manage personal information, degree branch, semester, and primary career goal.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ marginTop: '18px', width: '100%', fontSize: '13px' }}
                  onClick={() => navigateTo('profile')}
                >
                  View Profile →
                </button>
              </div>

              <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backdropFilter: 'blur(12px)' }}>
                <div>
                  <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(6, 182, 212, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#06b6d4', marginBottom: '14px' }}>
                    <Users size={20} />
                  </div>
                  <h3 style={{ fontSize: '17px', color: '#f8fafc', fontWeight: 700, margin: '0 0 8px 0' }}>
                    Student Directory
                  </h3>
                  <p style={{ color: '#94a3b8', fontSize: '13.5px', lineHeight: 1.5, margin: 0 }}>
                    Browse student profiles, degree disciplines, and goals stored in MySQL.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ marginTop: '18px', width: '100%', fontSize: '13px' }}
                  onClick={() => navigateTo('admin-students')}
                >
                  Manage Directory 🛡️
                </button>
              </div>

              <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backdropFilter: 'blur(12px)' }}>
                <div>
                  <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(236, 72, 153, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f472b6', marginBottom: '14px' }}>
                    <Sparkles size={20} />
                  </div>
                  <h3 style={{ fontSize: '17px', color: '#f8fafc', fontWeight: 700, margin: '0 0 8px 0' }}>
                    AI Career Assessment
                  </h3>
                  <p style={{ color: '#94a3b8', fontSize: '13.5px', lineHeight: 1.5, margin: 0 }}>
                    Take an interactive assessment quiz to evaluate aptitudes and discover your best role.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ marginTop: '18px', width: '100%', fontSize: '13px' }}
                  onClick={() => navigateTo('ai-career')}
                >
                  Take Quiz 🎯 →
                </button>
              </div>
            </div>
          </section>

          {/* Commercial SaaS Footer */}
          <footer style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', background: 'rgba(7, 11, 20, 0.95)', padding: '40px 24px', marginTop: '60px' }}>
            <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <GraduationCap size={22} color="#60a5fa" />
                <span style={{ fontSize: '15px', fontWeight: 700, color: '#f8fafc' }}>Student Guidance Portal</span>
              </div>

              <div style={{ display: 'flex', gap: '20px', fontSize: '13px', color: '#94a3b8' }}>
                <span style={{ cursor: 'pointer' }} onClick={() => navigateTo('home')}>Home</span>
                <span style={{ cursor: 'pointer' }} onClick={() => navigateTo('resources')}>Resources</span>
                <span style={{ cursor: 'pointer' }} onClick={() => navigateTo('career')}>Career Guidance</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#34d399', background: 'rgba(16, 185, 129, 0.1)', padding: '4px 10px', borderRadius: '12px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }} />
                All Systems Operational
              </div>
            </div>
            <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '12px', color: '#64748b' }}>
              © 2026 Student Guidance Portal. Powered by Java Spring Boot 3, Spring Security 6 & MySQL 8.4.
            </div>
          </footer>
        </>
      )}

      {/* 2. LOGIN PAGE */}
      {page === 'login' && (
        <Login
          setPage={navigateTo}
          onLoginSuccess={handleLoginSuccess}
          registrationNotice={loginNotice}
        />
      )}

      {/* 3. REGISTER PAGE */}
      {page === 'register' && (
        <Register
          setPage={navigateTo}
          onRegisterSuccess={handleRegisterSuccess}
        />
      )}

      {/* 4. ENHANCED STUDENT GUIDANCE DASHBOARD (PROTECTED) */}
      {page === 'dashboard' && (
        <section className="dashboard">
          {/* Welcome Header */}
          <div className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(59, 130, 246, 0.12)', border: '1px solid rgba(59, 130, 246, 0.25)', color: '#60a5fa', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>
                <Sparkles size={13} /> PERSONALIZED COCKPIT
              </div>
              <h1 style={{ fontSize: '28px', color: '#f8fafc', margin: '2px 0 6px 0', fontWeight: 800 }}>
                Welcome back, {profile.fullName || profile.name || studentName}! 👋
              </h1>
              <p style={{ color: '#94a3b8', fontSize: '14.5px', margin: 0 }}>
                Here is your live guidance overview, verified skill portfolio, and career matching recommendations.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-primary"
                style={{ padding: '8px 16px', fontSize: '13px' }}
                onClick={() => navigateTo('profile')}
              >
                <User size={14} /> My Profile
              </button>
              <button
                type="button"
                onClick={handleLogout}
                style={{ background: 'rgba(239, 68, 68, 0.2)', border: '1px solid rgba(239, 68, 68, 0.4)', color: '#fca5a5', padding: '8px 16px', fontSize: '13px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <LogOut size={14} /> Logout
              </button>
            </div>
          </div>

          {/* Student Profile Quick Banner */}
          <div style={{ background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.85), rgba(30, 41, 59, 0.7))', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px', backdropFilter: 'blur(16px)', marginBottom: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'linear-gradient(135deg, #2563eb, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', boxShadow: '0 8px 20px rgba(37, 99, 235, 0.3)' }}>
                {profile.avatar || '🎓'}
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h2 style={{ fontSize: '20px', color: '#f8fafc', fontWeight: 700, margin: 0 }}>
                    {profile.fullName || profile.name || studentName}
                  </h2>
                  <span style={{ fontSize: '11px', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#34d399', padding: '1px 6px', borderRadius: '10px', fontWeight: 600 }}>
                    Active Student
                  </span>
                </div>
                <p style={{ color: '#94a3b8', fontSize: '13.5px', margin: '4px 0 2px 0' }}>
                  🎓 {profile.course || 'Unspecified Course'} in {profile.branch || 'Unspecified Branch'} ({profile.semester || 'Not set'})
                </p>
                <p style={{ color: '#60a5fa', fontSize: '13px', margin: 0, fontWeight: 600 }}>
                  🎯 Target Goal: <span style={{ color: '#e2e8f0' }}>{profile.careerGoal || 'Not set yet'}</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigateTo('profile')}
              style={{ fontSize: '13px', padding: '8px 16px' }}
            >
              Edit Profile
            </button>
          </div>

          {/* Quick Metrics Bar */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '28px' }}>
            <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '18px', display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(59, 130, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa' }}>
                <GraduationCap size={22} />
              </div>
              <div>
                <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>Course & Program</div>
                <div style={{ fontSize: '18px', fontWeight: 700, color: '#f8fafc' }}>{profile.course || profile.degree || 'B.Tech'}</div>
              </div>
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '18px', display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(124, 58, 237, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a78bfa' }}>
                <Layers size={22} />
              </div>
              <div>
                <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>Branch / Department</div>
                <div style={{ fontSize: '18px', fontWeight: 700, color: '#f8fafc' }}>{profile.branch || profile.department || 'Computer Science'}</div>
              </div>
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '18px', display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34d399' }}>
                <Code2 size={22} />
              </div>
              <div>
                <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>Verified Skills</div>
                <div style={{ fontSize: '18px', fontWeight: 700, color: '#f8fafc' }}>{studentSkills.length} in MySQL</div>
              </div>
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '18px', display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fbbf24' }}>
                <Target size={22} />
              </div>
              <div>
                <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>Target Goal</div>
                <div style={{ fontSize: '16px', fontWeight: 700, color: '#f8fafc' }}>
                  {profile.careerGoal ? profile.careerGoal.split(' ')[0] + ' ' + (profile.careerGoal.split(' ')[1] || '') : 'Software Eng.'}
                </div>
              </div>
            </div>
          </div>

          {/* Dynamic Widgets: Recommendations + Resources */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px', marginBottom: '32px' }}>
            {/* Widget 1: Recommended Careers */}
            <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '22px', backdropFilter: 'blur(16px)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <div style={{ fontSize: '16px', fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Compass size={18} color="#60a5fa" /> Recommended for You
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('career')}
                  style={{ background: 'transparent', border: 'none', color: '#60a5fa', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                >
                  View Roadmaps →
                </button>
              </div>
              <p style={{ color: '#94a3b8', fontSize: '13px', margin: '0 0 14px 0' }}>
                Matched dynamically to your {studentSkills.length} active skills in MySQL:
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {topRecommendedCareers.length === 0 ? (
                  <p style={{ color: '#64748b', fontSize: '13px', margin: 0 }}>
                    Add technical skills or explore Career Guidance to calculate MySQL career matches.
                  </p>
                ) : (
                  topRecommendedCareers.map((c, i) => (
                    <div key={i} style={{ background: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '10px', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '20px' }}>{c.icon}</span>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '13.5px', color: '#f8fafc' }}>{c.title}</div>
                          <div style={{ fontSize: '11.5px', color: '#64748b' }}>{c.desc}</div>
                        </div>
                      </div>
                      <span style={{ background: 'rgba(59, 130, 246, 0.15)', border: '1px solid rgba(59, 130, 246, 0.3)', color: '#60a5fa', fontSize: '11px', padding: '2px 8px', borderRadius: '10px', fontWeight: 700 }}>
                        {c.match}% Match
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Widget 2: Featured Learning Resources */}
            <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '22px', backdropFilter: 'blur(16px)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <div style={{ fontSize: '16px', fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <BookOpen size={18} color="#a78bfa" /> Recommended Resources
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('resources')}
                  style={{ background: 'transparent', border: 'none', color: '#a78bfa', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Browse All →
                </button>
              </div>
              <p style={{ color: '#94a3b8', fontSize: '13px', margin: '0 0 14px 0' }}>
                Curated study portals fetched live from MySQL:
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {featuredResources.map(r => (
                  <div key={r.id} style={{ background: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '10px', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ minWidth: 0, flex: 1, paddingRight: '10px' }}>
                      <div style={{ fontWeight: 600, fontSize: '13px', color: '#f8fafc', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {r.title}
                      </div>
                      <span style={{ fontSize: '10.5px', color: '#60a5fa', background: 'rgba(59, 130, 246, 0.1)', padding: '1px 6px', borderRadius: '6px' }}>{r.category}</span>
                    </div>
                    <a href={r.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: '12px', color: '#60a5fa', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '3px' }}>
                      Visit <ExternalLink size={12} />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <h2 style={{ fontSize: '20px', color: '#f8fafc', fontWeight: 700, margin: '0 0 16px 0' }}>
            All Guidance Modules
          </h2>

          {/* Portal Modules Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px' }}>
            <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(59, 130, 246, 0.3)', borderRadius: '14px', padding: '22px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <Compass size={24} color="#60a5fa" style={{ marginBottom: '10px' }} />
                <h3 style={{ fontSize: '16px', color: '#f8fafc', fontWeight: 700, margin: '0 0 6px 0' }}>Career Guidance</h3>
                <p style={{ color: '#94a3b8', fontSize: '13px', lineHeight: 1.5, margin: 0 }}>
                  Rule-based career matching, required skills breakdown, and career roadmaps.
                </p>
              </div>
              <button
                type="button"
                className="btn-primary"
                style={{ marginTop: '16px', width: '100%', fontSize: '13px' }}
                onClick={() => navigateTo('career')}
              >
                Explore Careers 🚀
              </button>
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '14px', padding: '22px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <Code2 size={24} color="#34d399" style={{ marginBottom: '10px' }} />
                <h3 style={{ fontSize: '16px', color: '#f8fafc', fontWeight: 700, margin: '0 0 6px 0' }}>Skills Management</h3>
                <p style={{ color: '#94a3b8', fontSize: '13px', lineHeight: 1.5, margin: 0 }}>
                  Add, remove, and manage your technical skills stored in MySQL database.
                </p>
              </div>
              <button
                type="button"
                className="btn-primary"
                style={{ marginTop: '16px', width: '100%', fontSize: '13px', background: 'linear-gradient(135deg, #10b981, #059669)' }}
                onClick={() => navigateTo('skills')}
              >
                Manage Skills ⚡
              </button>
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(124, 58, 237, 0.3)', borderRadius: '14px', padding: '22px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <BookOpen size={24} color="#a78bfa" style={{ marginBottom: '10px' }} />
                <h3 style={{ fontSize: '16px', color: '#f8fafc', fontWeight: 700, margin: '0 0 6px 0' }}>Learning Resources</h3>
                <p style={{ color: '#94a3b8', fontSize: '13px', lineHeight: 1.5, margin: 0 }}>
                  Access categorized tutorials, documentation, and open practice portals from MySQL.
                </p>
              </div>
              <button
                type="button"
                className="btn-primary"
                style={{ marginTop: '16px', width: '100%', fontSize: '13px', background: 'linear-gradient(135deg, #7c3aed, #6d28d9)' }}
                onClick={() => navigateTo('resources')}
              >
                View Resources 📚
              </button>
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '22px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <User size={24} color="#38bdf8" style={{ marginBottom: '10px' }} />
                <h3 style={{ fontSize: '16px', color: '#f8fafc', fontWeight: 700, margin: '0 0 6px 0' }}>Student Profile</h3>
                <p style={{ color: '#94a3b8', fontSize: '13px', lineHeight: 1.5, margin: 0 }}>
                  Manage your personal credentials, contact info, academic records, and career goals.
                </p>
              </div>
              <button
                type="button"
                className="btn-secondary"
                style={{ marginTop: '16px', width: '100%', fontSize: '13px' }}
                onClick={() => navigateTo('profile')}
              >
                View My Profile 👤
              </button>
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '22px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <Sparkles size={24} color="#f472b6" style={{ marginBottom: '10px' }} />
                <h3 style={{ fontSize: '16px', color: '#f8fafc', fontWeight: 700, margin: '0 0 6px 0' }}>AI Career Quiz</h3>
                <p style={{ color: '#94a3b8', fontSize: '13px', lineHeight: 1.5, margin: 0 }}>
                  Take an interactive career assessment quiz to find your recommended job fit.
                </p>
              </div>
              <button
                type="button"
                className="btn-secondary"
                style={{ marginTop: '16px', width: '100%', fontSize: '13px' }}
                onClick={() => navigateTo('ai-career')}
              >
                Take Quiz 🎯
              </button>
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '22px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <GraduationCap size={24} color="#fbbf24" style={{ marginBottom: '10px' }} />
                <h3 style={{ fontSize: '16px', color: '#f8fafc', fontWeight: 700, margin: '0 0 6px 0' }}>Academic Guidance</h3>
                <p style={{ color: '#94a3b8', fontSize: '13px', lineHeight: 1.5, margin: 0 }}>
                  Get study tips, exam strategies, note-taking methods, and GPA guidance.
                </p>
              </div>
              <button
                type="button"
                className="btn-secondary"
                style={{ marginTop: '16px', width: '100%', fontSize: '13px' }}
                onClick={() => navigateTo('academic')}
              >
                Explore Tips
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 5. CAREER GUIDANCE COMPONENT (PROTECTED) */}
      {page === 'career' && (
        <CareerGuidance
          profile={profile}
          studentSkills={studentSkills}
          onSaveCareerGoal={handleSaveCareerGoal}
          setPage={navigateTo}
        />
      )}

      {/* 6. SKILLS SECTION COMPONENT (PROTECTED) */}
      {(page === 'skills' || page === 'skill') && (
        <SkillsSection
          studentId={currentStudentId}
          studentName={profile.fullName || profile.name || studentName}
          setPage={navigateTo}
          onSkillsUpdated={handleSkillsUpdated}
        />
      )}

      {/* 7. LEARNING RESOURCES COMPONENT */}
      {page === 'resources' && (
        <Resources
          setPage={navigateTo}
          isAdmin={isAdmin}
        />
      )}

      {/* 8. STUDENT PROFILE COMPONENT (PROTECTED) */}
      {page === 'profile' && (
        <StudentProfile
          profile={profile}
          onSaveProfile={handleSaveProfile}
          setPage={navigateTo}
        />
      )}

      {/* 9. STUDENT DIRECTORY / MANAGEMENT COMPONENT (PROTECTED - ROLE_ADMIN ONLY) */}
      {page === 'students' && (
        <AdminStudents
          setPage={navigateTo}
          onLogout={handleLogout}
          adminName={currentStudent?.name || studentName}
        />
      )}

      {/* 10. ADMIN DASHBOARD (PROTECTED - ROLE_ADMIN ONLY) */}
      {page === 'admin-dashboard' && (
        <AdminDashboard
          setPage={navigateTo}
          onLogout={handleLogout}
          adminName={currentStudent?.name || studentName}
        />
      )}

      {/* 11. ADMIN STUDENTS DIRECTORY (PROTECTED - ROLE_ADMIN ONLY) */}
      {page === 'admin-students' && (
        <AdminStudents
          setPage={navigateTo}
          onLogout={handleLogout}
          adminName={currentStudent?.name || studentName}
        />
      )}

      {/* 12. AI CAREER QUIZ */}
      {page === 'ai-career' && (
        <AICareerRecommendation
          profile={profile}
          onSaveCareerGoal={handleSaveCareerGoal}
          setPage={navigateTo}
        />
      )}

      {/* 13. ACADEMIC GUIDANCE */}
      {page === 'academic' && (
        <section className="career-section">
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <button className="back-btn" onClick={() => navigateTo('dashboard')}>
              ← Back to Dashboard
            </button>
            <button className="back-btn" onClick={() => navigateTo('home')}>
              ← Back to Home
            </button>
          </div>

          <div className="career-heading" style={{ marginBottom: '24px' }}>
            <h1 style={{ fontSize: '28px', color: '#f8fafc', margin: '0 0 6px 0' }}>Academic Guidance & Study Support 📚</h1>
            <p style={{ color: '#94a3b8', fontSize: '15px' }}>Master subjects, prepare for exams, and build strong study habits for academic excellence.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
            <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '24px', backdropFilter: 'blur(12px)' }}>
              <div style={{ fontSize: '30px', marginBottom: '10px' }}>📖</div>
              <h2 style={{ fontSize: '18px', color: '#f8fafc', margin: '0 0 8px 0' }}>Core Subject Tutoring</h2>
              <p style={{ color: '#94a3b8', fontSize: '13.5px', lineHeight: 1.5 }}>Master difficult concepts in Mathematics, Physics, and Computer Science.</p>
              <h4 style={{ fontSize: '12px', color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: '14px', marginBottom: '4px' }}>Key Areas</h4>
              <p style={{ color: '#e2e8f0', fontSize: '13px', margin: 0 }}>Concept clarity, doubt clearing, step-by-step problem solving</p>
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '24px', backdropFilter: 'blur(12px)' }}>
              <div style={{ fontSize: '30px', marginBottom: '10px' }}>📝</div>
              <h2 style={{ fontSize: '18px', color: '#f8fafc', margin: '0 0 8px 0' }}>Exam Preparation</h2>
              <p style={{ color: '#94a3b8', fontSize: '13.5px', lineHeight: 1.5 }}>Prepare effectively for semester exams and competitive entrance tests.</p>
              <h4 style={{ fontSize: '12px', color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: '14px', marginBottom: '4px' }}>Key Strategies</h4>
              <p style={{ color: '#e2e8f0', fontSize: '13px', margin: 0 }}>Previous year questions (PYQs), mock tests, revision timetables</p>
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '24px', backdropFilter: 'blur(12px)' }}>
              <div style={{ fontSize: '30px', marginBottom: '10px' }}>⏱️</div>
              <h2 style={{ fontSize: '18px', color: '#f8fafc', margin: '0 0 8px 0' }}>Time Management</h2>
              <p style={{ color: '#94a3b8', fontSize: '13.5px', lineHeight: 1.5 }}>Build disciplined daily study routines to balance coursework and activities.</p>
              <h4 style={{ fontSize: '12px', color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: '14px', marginBottom: '4px' }}>Recommended Methods</h4>
              <p style={{ color: '#e2e8f0', fontSize: '13px', margin: 0 }}>Pomodoro technique, time blocking, weekly priority planning</p>
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '24px', backdropFilter: 'blur(12px)' }}>
              <div style={{ fontSize: '30px', marginBottom: '10px' }}>🔬</div>
              <h2 style={{ fontSize: '18px', color: '#f8fafc', margin: '0 0 8px 0' }}>Projects & Research</h2>
              <p style={{ color: '#94a3b8', fontSize: '13.5px', lineHeight: 1.5 }}>Guidance for academic semester projects, research papers, and presentations.</p>
              <h4 style={{ fontSize: '12px', color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: '14px', marginBottom: '4px' }}>Support Areas</h4>
              <p style={{ color: '#e2e8f0', fontSize: '13px', margin: 0 }}>Topic selection, literature review, documentation, code review</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default App;
