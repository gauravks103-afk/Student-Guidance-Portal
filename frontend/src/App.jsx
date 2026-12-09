import { useState, useEffect, useMemo, useCallback } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import './App.css';
import { ROUTES, resolveRouteTarget } from './routes/routeConfig';
import PublicLayout from './components/PublicLayout';
import WorkspaceLayout from './components/WorkspaceLayout';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import StudentDashboardPage from './pages/StudentDashboardPage';
import AcademicSupportPage from './pages/AcademicSupportPage';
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

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [isAuthenticated, setIsAuthenticated] = useState(() => checkIsAuthenticated());
  const [currentStudent, setCurrentStudent] = useState(() => getCurrentStudent());
  const [loginNotice, setLoginNotice] = useState('');

  const currentRole = currentStudent?.role || 'ROLE_STUDENT';
  const isAdmin = currentRole === 'ROLE_ADMIN';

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

  const navigateTo = useCallback((target) => {
    navigate(resolveRouteTarget(target));
  }, [navigate]);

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
      navigate(ROUTES.LOGIN, {
        replace: true,
        state: noticeMessage ? { notice: noticeMessage } : undefined,
      });
    }
  }, [navigate]);

  // Listen for 401/expired-token notifications across all API services
  useEffect(() => {
    function onAuthExpired() {
      const publicPaths = [ROUTES.HOME, ROUTES.LOGIN, ROUTES.REGISTER];
      const isPublicPath = publicPaths.includes(location.pathname);
      clearAuthSessionState(
        isPublicPath ? '' : 'Your session has expired or authentication is required. Please sign in again.',
        !isPublicPath
      );
    }
    window.addEventListener(AUTH_EXPIRED_EVENT, onAuthExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onAuthExpired);
  }, [location.pathname, clearAuthSessionState]);

  // Load authenticated student profile, skills, and recommendations from MySQL
  useEffect(() => {
    async function loadAuthenticatedData() {
      if (!isAuthenticated) return;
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
    loadAuthenticatedData();
  }, [isAuthenticated, clearAuthSessionState]);

  function handleLoginSuccess(student) {
    setIsAuthenticated(true);
    setCurrentStudent(student);
    setCurrentStudentId(student.id);
    setProfile(mapStudentToProfileState(student));
    setStudentName(student.name);
    setLoginNotice('');

    if (student.role === 'ROLE_ADMIN') {
      navigate(ROUTES.ADMIN_DASHBOARD, { replace: true });
    } else {
      navigate(ROUTES.DASHBOARD, { replace: true });
    }
  }

  function handleRegisterSuccess(notice) {
    logoutStudent();
    setLoginNotice(notice);
    navigate(ROUTES.LOGIN, {
      replace: true,
      state: notice ? { notice } : undefined,
    });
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
    if (isAuthenticated && !isAdmin) {
      getCareerRecommendations()
        .then(recs => {
          if (Array.isArray(recs)) setBackendCareerMatches(recs);
        })
        .catch(() => {});
    }
  }, [isAuthenticated, isAdmin]);

  const topRecommendedCareers = useMemo(() => {
    if (Array.isArray(backendCareerMatches) && backendCareerMatches.length > 0) {
      return backendCareerMatches.slice(0, 3).map(rec => ({
        title: rec.title,
        match: rec.matchPercentage || 70,
        desc: rec.description || 'Recommended career pathway based on your verified skills.',
      }));
    }
    return [];
  }, [backendCareerMatches]);

  const activeUserName = currentStudent?.name || profile.fullName || profile.name || studentName;

  return (
    <Routes>
      {/* Public Pages: Home, Login, Register */}
      <Route element={<PublicLayout isAuthenticated={isAuthenticated} isAdmin={isAdmin} onLogout={handleLogout} />}>
        <Route
          path={ROUTES.HOME}
          element={<HomePage isAuthenticated={isAuthenticated} isAdmin={isAdmin} />}
        />
        <Route
          path={ROUTES.LOGIN}
          element={
            isAuthenticated ? (
              <Navigate to={isAdmin ? ROUTES.ADMIN_DASHBOARD : ROUTES.DASHBOARD} replace />
            ) : (
              <Login
                setPage={navigateTo}
                onLoginSuccess={handleLoginSuccess}
                registrationNotice={loginNotice}
              />
            )
          }
        />
        <Route
          path={ROUTES.REGISTER}
          element={
            isAuthenticated ? (
              <Navigate to={isAdmin ? ROUTES.ADMIN_DASHBOARD : ROUTES.DASHBOARD} replace />
            ) : (
              <Register
                setPage={navigateTo}
                onRegisterSuccess={handleRegisterSuccess}
              />
            )
          }
        />
      </Route>

      {/* Protected Student Pages (ROLE_STUDENT only) */}
      <Route
        element={
          <ProtectedRoute
            isAuthenticated={isAuthenticated}
            userRole={currentRole}
            allowedRoles={['ROLE_STUDENT']}
          />
        }
      >
        <Route element={<WorkspaceLayout isAdmin={false} userName={activeUserName} onLogout={handleLogout} />}>
          <Route
            path={ROUTES.DASHBOARD}
            element={
              <StudentDashboardPage
                profile={profile}
                studentSkills={studentSkills}
                topCareerMatch={topRecommendedCareers[0] || null}
                studentName={activeUserName}
              />
            }
          />
          <Route
            path={ROUTES.PROFILE}
            element={
              <StudentProfile
                profile={profile}
                onSaveProfile={handleSaveProfile}
                setPage={navigateTo}
              />
            }
          />
          <Route
            path={ROUTES.CAREER}
            element={
              <CareerGuidance
                profile={profile}
                studentSkills={studentSkills}
                onSaveCareerGoal={handleSaveCareerGoal}
                setPage={navigateTo}
              />
            }
          />
          <Route
            path={ROUTES.CAREER_QUIZ}
            element={
              <AICareerRecommendation
                profile={profile}
                onSaveCareerGoal={handleSaveCareerGoal}
                setPage={navigateTo}
              />
            }
          />
          <Route
            path={ROUTES.SKILLS}
            element={
              <SkillsSection
                studentId={currentStudentId}
                studentName={activeUserName}
                setPage={navigateTo}
                onSkillsUpdated={handleSkillsUpdated}
              />
            }
          />
          <Route path={ROUTES.ACADEMIC} element={<AcademicSupportPage />} />
        </Route>
      </Route>

      {/* Shared Learning Resources Page (Student read / Admin manage) */}
      <Route
        element={
          <ProtectedRoute
            isAuthenticated={isAuthenticated}
            userRole={currentRole}
            allowedRoles={['ROLE_STUDENT', 'ROLE_ADMIN']}
          />
        }
      >
        <Route element={<WorkspaceLayout isAdmin={isAdmin} userName={activeUserName} onLogout={handleLogout} />}>
          <Route
            path={ROUTES.RESOURCES}
            element={<Resources setPage={navigateTo} isAdmin={isAdmin} />}
          />
        </Route>
      </Route>

      {/* Protected Admin Pages (ROLE_ADMIN only) */}
      <Route
        element={
          <ProtectedRoute
            isAuthenticated={isAuthenticated}
            userRole={currentRole}
            allowedRoles={['ROLE_ADMIN']}
          />
        }
      >
        <Route element={<WorkspaceLayout isAdmin={true} userName={activeUserName} onLogout={handleLogout} />}>
          <Route
            path={ROUTES.ADMIN_DASHBOARD}
            element={
              <AdminDashboard
                setPage={navigateTo}
                onLogout={handleLogout}
                adminName={activeUserName}
              />
            }
          />
          <Route
            path={ROUTES.ADMIN_STUDENTS}
            element={
              <AdminStudents
                setPage={navigateTo}
                onLogout={handleLogout}
                adminName={activeUserName}
              />
            }
          />
        </Route>
      </Route>

      {/* Legacy Alias & Fallback */}
      <Route path="/students" element={<Navigate to={ROUTES.ADMIN_STUDENTS} replace />} />
      <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
    </Routes>
  );
}

export default App;
