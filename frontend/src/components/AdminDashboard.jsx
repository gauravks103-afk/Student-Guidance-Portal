import { useState, useEffect } from 'react';
import {
  ShieldCheck,
  RefreshCw,
  Users,
  BookOpen,
  Layers,
  GraduationCap,
  LogOut,
  AlertCircle,
} from 'lucide-react';
import { getAdminStats } from '../services/adminService';

function AdminDashboard({ setPage, onLogout, adminName }) {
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
    <section className="career-section admin-dashboard-section">
      {/* Admin Top Navigation & Header */}
      <div className="profile-top-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
        <div className="page-nav-buttons" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            className="back-btn"
            style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa', borderColor: 'rgba(59, 130, 246, 0.3)' }}
            onClick={() => fetchStats()}
          >
            <RefreshCw size={14} /> Refresh Stats
          </button>
          <button
            className="btn-primary"
            style={{ padding: '8px 16px', fontSize: '13px' }}
            onClick={() => setPage('admin-students')}
          >
            <Users size={15} /> Manage Students
          </button>
          <button className="back-btn" onClick={() => setPage('resources')}>
            <BookOpen size={14} /> Learning Resources
          </button>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <span style={{ fontSize: '13px', color: '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheck size={16} color="#60a5fa" /> Logged in as <strong style={{ color: '#f8fafc' }}>{adminName || 'Administrator'}</strong>
          </span>
          <button
            onClick={onLogout}
            style={{ background: 'rgba(239, 68, 68, 0.2)', border: '1px solid rgba(239, 68, 68, 0.4)', color: '#fca5a5', padding: '6px 14px', fontSize: '12px', borderRadius: '8px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
          >
            <LogOut size={13} /> Logout
          </button>
        </div>
      </div>

      {/* Main Admin Heading */}
      <div className="career-heading" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(124, 58, 237, 0.12)', border: '1px solid rgba(124, 58, 237, 0.25)', color: '#a78bfa', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 600, marginBottom: '8px' }}>
          <ShieldCheck size={13} /> PORTAL GOVERNANCE & CONTROL
        </div>
        <h1 style={{ fontSize: '28px', color: '#f8fafc', margin: '4px 0 8px 0' }}>Administrator Control Dashboard</h1>
        <p style={{ color: '#94a3b8', fontSize: '15px' }}>
          Real-time metrics, enrollment distribution breakdowns, and student records governance stored in MySQL 8.4.
        </p>
      </div>

      {/* Error state */}
      {error && (
        <div className="auth-alert error" style={{ marginBottom: '20px' }}>
          <AlertCircle size={18} />
          <span>{error}</span>
          <button
            onClick={fetchStats}
            style={{ background: '#ef4444', color: 'white', padding: '4px 10px', borderRadius: '4px', border: 'none', cursor: 'pointer', fontSize: '12px', marginLeft: '10px' }}
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading state */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'rgba(15, 23, 42, 0.6)', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <div style={{ fontSize: '30px', marginBottom: '10px' }}>⏳</div>
          <h3 style={{ color: '#f8fafc', margin: '0 0 6px 0' }}>Loading Administrator Analytics...</h3>
          <p style={{ color: '#94a3b8', fontSize: '13.5px', margin: 0 }}>Querying MySQL database via Spring Security authenticated session.</p>
        </div>
      ) : (
        stats && (
          <>
            {/* 1. KEY METRICS CARDS ROW */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '28px' }}>
              <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(59, 130, 246, 0.3)', borderRadius: '14px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', backdropFilter: 'blur(12px)' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'rgba(59, 130, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa' }}>
                  <GraduationCap size={22} />
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>
                    Registered Students
                  </div>
                  <div style={{ fontSize: '26px', fontWeight: 700, color: '#f8fafc', marginTop: '2px' }}>
                    {stats.totalStudents}
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#34d399', marginTop: '2px' }}>Active student accounts</div>
                </div>
              </div>

              <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(124, 58, 237, 0.3)', borderRadius: '14px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', backdropFilter: 'blur(12px)' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'rgba(124, 58, 237, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a78bfa' }}>
                  <ShieldCheck size={22} />
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>
                    Portal Administrators
                  </div>
                  <div style={{ fontSize: '26px', fontWeight: 700, color: '#f8fafc', marginTop: '2px' }}>
                    {stats.totalAdmins}
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#a78bfa', marginTop: '2px' }}>ROLE_ADMIN verified</div>
                </div>
              </div>

              <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '14px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', backdropFilter: 'blur(12px)' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34d399' }}>
                  <BookOpen size={22} />
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>
                    Course Programs
                  </div>
                  <div style={{ fontSize: '26px', fontWeight: 700, color: '#f8fafc', marginTop: '2px' }}>
                    {Object.keys(stats.studentsByCourse || {}).length}
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#34d399', marginTop: '2px' }}>Enrolled degrees</div>
                </div>
              </div>

              <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(245, 158, 11, 0.3)', borderRadius: '14px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', backdropFilter: 'blur(12px)' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fbbf24' }}>
                  <Layers size={22} />
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>
                    Academic Branches
                  </div>
                  <div style={{ fontSize: '26px', fontWeight: 700, color: '#f8fafc', marginTop: '2px' }}>
                    {Object.keys(stats.studentsByBranch || {}).length}
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#fbbf24', marginTop: '2px' }}>Active disciplines</div>
                </div>
              </div>
            </div>

            {/* 2. CHARTS & VISUAL STATS ROW */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px', marginBottom: '28px' }}>
              {/* Students by Course Breakdown Chart */}
              <div style={{ background: 'rgba(15, 23, 42, 0.8)', borderRadius: '16px', padding: '22px', border: '1px solid rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(16px)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '16px', color: '#f8fafc', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <BookOpen size={16} color="#60a5fa" /> Students by Course Program
                  </h3>
                  <span style={{ fontSize: '11.5px', color: '#64748b' }}>Distribution</span>
                </div>

                {Object.keys(stats.studentsByCourse || {}).length === 0 ? (
                  <p style={{ color: '#94a3b8', fontSize: '13px' }}>No course enrollment data available.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {Object.entries(stats.studentsByCourse).map(([courseName, count], idx) => {
                      const pct = totalStudents > 0 ? Math.round((count / totalStudents) * 100) : 0;
                      const colors = ['#2563eb', '#10b981', '#7c3aed', '#f59e0b', '#06b6d4'];
                      const barColor = colors[idx % colors.length];

                      return (
                        <div key={courseName}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                            <span style={{ color: '#e2e8f0', fontWeight: 500 }}>{courseName}</span>
                            <span style={{ color: '#94a3b8' }}><strong>{count}</strong> ({pct}%)</span>
                          </div>
                          <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '3px', overflow: 'hidden' }}>
                            <div
                              style={{
                                width: `${pct}%`,
                                height: '100%',
                                background: barColor,
                                borderRadius: '3px',
                                transition: 'width 0.6s ease',
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Students by Branch Breakdown Chart */}
              <div style={{ background: 'rgba(15, 23, 42, 0.8)', borderRadius: '16px', padding: '22px', border: '1px solid rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(16px)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '16px', color: '#f8fafc', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Layers size={16} color="#34d399" /> Students by Academic Branch
                  </h3>
                  <span style={{ fontSize: '11.5px', color: '#64748b' }}>Breakdown</span>
                </div>

                {Object.keys(stats.studentsByBranch || {}).length === 0 ? (
                  <p style={{ color: '#94a3b8', fontSize: '13px' }}>No branch data available.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {Object.entries(stats.studentsByBranch).map(([branchName, count], idx) => {
                      const pct = totalStudents > 0 ? Math.round((count / totalStudents) * 100) : 0;
                      const colors = ['#10b981', '#2563eb', '#f59e0b', '#7c3aed', '#06b6d4'];
                      const barColor = colors[idx % colors.length];

                      return (
                        <div key={branchName}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                            <span style={{ color: '#e2e8f0', fontWeight: 500 }}>{branchName}</span>
                            <span style={{ color: '#94a3b8' }}><strong>{count}</strong> ({pct}%)</span>
                          </div>
                          <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '3px', overflow: 'hidden' }}>
                            <div
                              style={{
                                width: `${pct}%`,
                                height: '100%',
                                background: barColor,
                                borderRadius: '3px',
                                transition: 'width 0.6s ease',
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* 3. RECENT STUDENT REGISTRATIONS TABLE */}
            <div style={{ background: 'rgba(15, 23, 42, 0.8)', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(16px)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h3 style={{ fontSize: '17px', color: '#f8fafc', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Users size={18} color="#60a5fa" /> Recent Student Registrations
                  </h3>
                  <p style={{ color: '#94a3b8', fontSize: '13px', margin: '3px 0 0 0' }}>Latest verified student accounts registered in MySQL database.</p>
                </div>
                <button
                  onClick={() => setPage('admin-students')}
                  className="btn-primary"
                  style={{ padding: '8px 16px', fontSize: '13px' }}
                >
                  View All Students Directory →
                </button>
              </div>

              {(!stats.recentStudents || stats.recentStudents.length === 0) ? (
                <p style={{ color: '#94a3b8', fontSize: '13.5px', padding: '20px 0', textAlign: 'center' }}>No students registered yet.</p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13.5px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase' }}>
                        <th style={{ padding: '12px 14px' }}>ID</th>
                        <th style={{ padding: '12px 14px' }}>Name</th>
                        <th style={{ padding: '12px 14px' }}>Email</th>
                        <th style={{ padding: '12px 14px' }}>Course</th>
                        <th style={{ padding: '12px 14px' }}>Branch</th>
                        <th style={{ padding: '12px 14px' }}>Semester</th>
                        <th style={{ padding: '12px 14px' }}>Role</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentStudents.map(student => (
                        <tr key={student.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                          <td style={{ padding: '12px 14px', color: '#64748b', fontWeight: 600 }}>#{student.id}</td>
                          <td style={{ padding: '12px 14px', color: '#f8fafc', fontWeight: 600 }}>{student.name}</td>
                          <td style={{ padding: '12px 14px', color: '#60a5fa' }}>{student.email}</td>
                          <td style={{ padding: '12px 14px', color: '#e2e8f0' }}>{student.course || 'B.Tech'}</td>
                          <td style={{ padding: '12px 14px', color: '#e2e8f0' }}>{student.branch || 'Computer Science'}</td>
                          <td style={{ padding: '12px 14px', color: '#94a3b8' }}>{student.semester || '6th'}</td>
                          <td style={{ padding: '12px 14px' }}>
                            <span style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#93c5fd', padding: '2px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 600 }}>
                              {student.role || 'ROLE_STUDENT'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )
      )}
    </section>
  );
}

export default AdminDashboard;
