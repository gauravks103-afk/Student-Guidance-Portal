export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  PROFILE: '/profile',
  CAREER: '/career',
  CAREER_QUIZ: '/career/quiz',
  SKILLS: '/skills',
  RESOURCES: '/resources',
  ACADEMIC: '/academic',
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_STUDENTS: '/admin/students',
};

export const PAGE_TO_PATH = {
  home: ROUTES.HOME,
  login: ROUTES.LOGIN,
  register: ROUTES.REGISTER,
  dashboard: ROUTES.DASHBOARD,
  profile: ROUTES.PROFILE,
  career: ROUTES.CAREER,
  'ai-career': ROUTES.CAREER_QUIZ,
  skills: ROUTES.SKILLS,
  skill: ROUTES.SKILLS,
  resources: ROUTES.RESOURCES,
  academic: ROUTES.ACADEMIC,
  'admin-dashboard': ROUTES.ADMIN_DASHBOARD,
  'admin-students': ROUTES.ADMIN_STUDENTS,
  students: ROUTES.ADMIN_STUDENTS,
};

export function resolveRouteTarget(target) {
  if (!target) return ROUTES.HOME;
  if (typeof target === 'string' && target.startsWith('/')) {
    return target;
  }
  return PAGE_TO_PATH[target] || ROUTES.HOME;
}
