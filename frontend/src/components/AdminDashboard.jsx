import { useState, useEffect } from 'react';
import {
  ShieldCheck,
  RefreshCw,
  Users,
  BookOpen,
  Layers,
  GraduationCap,
  ArrowRight,
} from 'lucide-react';
import { getAdminStats } from '../services/adminService';
import { PageHeader, StatCard, AlertBanner, EmptyState } from './ui/PortalUI';

const COURSE_CHART_COLORS = ['#35483A', '#667D60', '#859D7D', '#A8BEA0', '#C5BB93'];
const BRANCH_CHART_COLORS = ['#667D60', '#35483A', '#A8BEA0', '#516A55', '#B9AE86'];

function AdminDashboard({ setPage, adminName }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    setLoading(true);
    setError('');
    try {
      const data = await getAdminStats();
      setStats(data);
    } catch (err) {
      setError(err.message || 'Failed to load administrator statistics.');
    } finally {
      setLoading(false);
    }
  }

  const totalStudents = stats?.totalStudents || 0;

  return (
    <section className="career-section admin-dashboard-section page-fade-in">
      <PageHeader
        eyebrow={`Portal Governance • ${adminName || 'Administrator'}`}
        eyebrowTone="amber"
        eyebrowIcon={ShieldCheck}
        title="Administrator Control Dashboard"
        description="Enrollment metrics, degree and branch distribution breakdowns, and recent student registrations stored in MySQL."
        actions={(
          <div className="page-nav-buttons">
            <button type="button" className="btn-secondary btn-sm" onClick={() => fetchStats()}>
              <RefreshCw size={14} /> Refresh Stats
            </button>
            <button type="button" className="btn-primary btn-sm" onClick={() => setPage('admin-students')}>
              <Users size={15} /> Manage Students
            </button>
          </div>
        )}
      />

      {error && (
        <AlertBanner
          variant="error"
          message={error}
          action={(
            <button type="button" className="btn-danger btn-sm" onClick={fetchStats}>
              Retry
            </button>
          )}
        />
      )}

      {loading ? (
        <EmptyState
          loading
          title="Loading Administrator Analytics..."
          description="Querying MySQL metrics via Spring Security authenticated session."
        />
      ) : (
        stats && (
          <>
            {/* 1. KPI Metrics Row */}
            <div className="dash-stats-row">
              <StatCard
                icon={GraduationCap}
                tone="blue"
                label="Registered Students"
                value={stats.totalStudents}
                meta="Active student accounts"
              />
              <StatCard
                icon={ShieldCheck}
                tone="yellow"
                label="Portal Administrators"
                value={stats.totalAdmins}
                meta="ROLE_ADMIN verified"
              />
              <StatCard
                icon={BookOpen}
                tone="sage"
                label="Course Programs"
                value={Object.keys(stats.studentsByCourse || {}).length}
                meta="Enrolled degrees"
              />
              <StatCard
                icon={Layers}
                tone="blue"
                label="Academic Branches"
                value={Object.keys(stats.studentsByBranch || {}).length}
                meta="Active disciplines"
              />
            </div>

            {/* 2. Distribution Charts Row */}
            <div className="dash-two-col">
              {/* Students by Course Breakdown */}
              <div className="academic-card">
                <div className="widget-header">
                  <h3>
                    <BookOpen size={17} color="var(--primary)" /> Students by Course Program
                  </h3>
                  <span className="pill-badge neutral">Distribution</span>
                </div>

                {Object.keys(stats.studentsByCourse || {}).length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '13.5px' }}>
                    No course enrollment data available.
                  </p>
                ) : (
                  <div className="chart-list">
                    {Object.entries(stats.studentsByCourse).map(([courseName, count], idx) => {
                      const pct = totalStudents > 0 ? Math.round((count / totalStudents) * 100) : 0;
                      const barColor = COURSE_CHART_COLORS[idx % COURSE_CHART_COLORS.length];

                      return (
                        <div key={courseName}>
                          <div className="chart-bar-header">
                            <span className="chart-bar-label">{courseName}</span>
                            <span className="chart-bar-meta">
                              <strong>{count}</strong> ({pct}%)
                            </span>
                          </div>
                          <div className="progress-track">
                            <div
                              className="progress-fill"
                              style={{ width: `${pct}%`, backgroundColor: barColor }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Students by Academic Branch Breakdown */}
              <div className="academic-card">
                <div className="widget-header">
                  <h3>
                    <Layers size={17} color="var(--secondary-text)" /> Students by Academic Branch
                  </h3>
                  <span className="pill-badge neutral">Breakdown</span>
                </div>

                {Object.keys(stats.studentsByBranch || {}).length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '13.5px' }}>
                    No branch data available.
                  </p>
                ) : (
                  <div className="chart-list">
                    {Object.entries(stats.studentsByBranch).map(([branchName, count], idx) => {
                      const pct = totalStudents > 0 ? Math.round((count / totalStudents) * 100) : 0;
                      const barColor = BRANCH_CHART_COLORS[idx % BRANCH_CHART_COLORS.length];

                      return (
                        <div key={branchName}>
                          <div className="chart-bar-header">
                            <span className="chart-bar-label">{branchName}</span>
                            <span className="chart-bar-meta">
                              <strong>{count}</strong> ({pct}%)
                            </span>
                          </div>
                          <div className="progress-track">
                            <div
                              className="progress-fill"
                              style={{ width: `${pct}%`, backgroundColor: barColor }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* 3. Recent Student Registrations Table */}
            <div className="table-card">
              <div className="table-card-header">
                <div>
                  <h3 style={{ fontSize: '17px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Users size={18} color="var(--primary)" /> Recent Student Registrations
                  </h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '3px' }}>
                    Latest verified student accounts registered in MySQL database.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPage('admin-students')}
                  className="btn-primary btn-sm"
                >
                  View All Students Directory <ArrowRight size={14} />
                </button>
              </div>

              {!stats.recentStudents || stats.recentStudents.length === 0 ? (
                <div style={{ padding: '18px' }}>
                  <EmptyState
                    icon={Users}
                    title="No students registered yet"
                    description="New student registrations stored in MySQL will appear here."
                  />
                </div>
              ) : (
                <>
                  <div className="desktop-table-wrap">
                    <div className="table-responsive">
                      <table>
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Course</th>
                            <th>Branch</th>
                            <th>Semester</th>
                            <th>Role</th>
                          </tr>
                        </thead>
                        <tbody>
                          {stats.recentStudents.map(student => (
                            <tr key={student.id}>
                              <td style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>#{student.id}</td>
                              <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>{student.name}</td>
                              <td style={{ color: 'var(--primary)' }}>{student.email}</td>
                              <td>{student.course || 'B.Tech'}</td>
                              <td>{student.branch || 'Computer Science'}</td>
                              <td style={{ color: 'var(--text-muted)' }}>{student.semester || '6th'}</td>
                              <td>
                                <span className="pill-badge blue" style={{ fontSize: '11px' }}>
                                  {student.role || 'ROLE_STUDENT'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="mobile-data-cards">
                    {stats.recentStudents.map(student => (
                      <div key={student.id} className="mobile-record-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-main)' }}>
                              {student.name}
                            </div>
                            <div style={{ fontSize: '12.5px', color: 'var(--primary)', wordBreak: 'break-word', marginTop: '2px' }}>
                              {student.email}
                            </div>
                          </div>
                          <span className="pill-badge blue" style={{ fontSize: '11px', flexShrink: 0 }}>
                            {student.role || 'ROLE_STUDENT'}
                          </span>
                        </div>
                        <div className="mobile-record-grid">
                          <div>
                            <span className="mobile-record-label">Course</span>
                            <div className="mobile-record-value">{student.course || 'B.Tech'}</div>
                          </div>
                          <div>
                            <span className="mobile-record-label">Branch</span>
                            <div className="mobile-record-value">{student.branch || 'Computer Science'}</div>
                          </div>
                          <div>
                            <span className="mobile-record-label">Semester</span>
                            <div className="mobile-record-value">{student.semester || '6th'}</div>
                          </div>
                          <div>
                            <span className="mobile-record-label">Record ID</span>
                            <div className="mobile-record-value">#{student.id}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </>
        )
      )}
    </section>
  );
}

export default AdminDashboard;
