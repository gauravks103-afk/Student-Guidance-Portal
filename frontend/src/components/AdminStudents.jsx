import { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Search,
  ArrowLeft,
  Eye,
  Edit2,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  LogOut,
  RefreshCw,
} from 'lucide-react';
import { getAdminStudents, updateAdminStudent, deleteAdminStudent } from '../services/adminService';
import AdminStudentDetails from './AdminStudentDetails';

const EMPTY_EDIT_FORM = {
  name: '',
  email: '',
  phone: '',
  course: 'B.Tech',
  semester: '6th',
  branch: 'Computer Science',
  skills: '',
  careerGoal: '',
};

function AdminStudents({ setPage, onLogout, adminName }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('All');
  const [branchFilter, setBranchFilter] = useState('All');

  // Detail Modal State
  const [viewingStudent, setViewingStudent] = useState(null);

  // Edit Modal State
  const [editingStudent, setEditingStudent] = useState(null);
  const [editFormData, setEditFormData] = useState(EMPTY_EDIT_FORM);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editError, setEditError] = useState('');

  // Delete Confirmation State
  const [deletingStudent, setDeletingStudent] = useState(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, []);

  async function fetchStudents() {
    setLoading(true);
    setErrorMessage('');
    try {
      const data = await getAdminStudents();
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to fetch students list from server.');
    } finally {
      setLoading(false);
    }
  }

  function showSuccess(msg) {
    setSuccessMessage(msg);
    setTimeout(() => {
      setSuccessMessage('');
    }, 4500);
  }

  const courseOptions = useMemo(() => {
    const set = new Set();
    students.forEach(s => {
      if (s.course && s.course.trim()) set.add(s.course.trim());
    });
    return ['All', ...Array.from(set)];
  }, [students]);

  const branchOptions = useMemo(() => {
    const set = new Set();
    students.forEach(s => {
      if (s.branch && s.branch.trim()) set.add(s.branch.trim());
    });
    return ['All', ...Array.from(set)];
  }, [students]);

  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        (student.name && student.name.toLowerCase().includes(q)) ||
        (student.email && student.email.toLowerCase().includes(q));

      const matchCourse =
        courseFilter === 'All' ||
        (student.course && student.course.toLowerCase() === courseFilter.toLowerCase());

      const matchBranch =
        branchFilter === 'All' ||
        (student.branch && student.branch.toLowerCase() === branchFilter.toLowerCase());

      return matchSearch && matchCourse && matchBranch;
    });
  }, [students, searchQuery, courseFilter, branchFilter]);

  function handleOpenEdit(student) {
    setEditingStudent(student);
    setEditError('');
    setEditFormData({
      name: student.name || '',
      email: student.email || '',
      phone: student.phone || '',
      course: student.course || 'B.Tech',
      semester: student.semester || '6th',
      branch: student.branch || 'Computer Science',
      skills: student.skills || '',
      careerGoal: student.careerGoal || '',
    });
  }

  function handleEditChange(e) {
    const { name, value } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editingStudent) return;
    setEditSubmitting(true);
    setEditError('');

    try {
      const updated = await updateAdminStudent(editingStudent.id, editFormData);
      setStudents(prev => prev.map(s => (s.id === editingStudent.id ? updated : s)));
      showSuccess(`Student record for "${updated.name}" updated successfully! ✅`);
      setEditingStudent(null);
    } catch (err) {
      setEditError(err.message || 'Failed to update student profile.');
    } finally {
      setEditSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingStudent) return;
    setDeleteSubmitting(true);
    try {
      await deleteAdminStudent(deletingStudent.id);
      setStudents(prev => prev.filter(s => s.id !== deletingStudent.id));
      showSuccess(`Student record for "${deletingStudent.name}" permanently deleted.`);
      setDeletingStudent(null);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to delete student.');
    } finally {
      setDeleteSubmitting(false);
    }
  }

  return (
    <section className="career-section admin-students-section">
      {/* Top Navigation */}
      <div className="profile-top-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
        <div className="page-nav-buttons" style={{ display: 'flex', gap: '10px' }}>
          <button
            className="back-btn"
            onClick={() => setPage('admin-dashboard')}
          >
            <ArrowLeft size={14} /> Back to Dashboard
          </button>
          <button
            className="back-btn"
            style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa', borderColor: 'rgba(59, 130, 246, 0.3)' }}
            onClick={fetchStudents}
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <span style={{ fontSize: '13px', color: '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheck size={16} color="#60a5fa" /> Admin: <strong style={{ color: '#f8fafc' }}>{adminName || 'Admin'}</strong>
          </span>
          <button
            onClick={onLogout}
            style={{ background: 'rgba(239, 68, 68, 0.2)', border: '1px solid rgba(239, 68, 68, 0.4)', color: '#fca5a5', padding: '6px 14px', fontSize: '12px', borderRadius: '8px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
          >
            <LogOut size={13} /> Logout
          </button>
        </div>
      </div>

      {/* Heading */}
      <div className="career-heading" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(59, 130, 246, 0.12)', border: '1px solid rgba(59, 130, 246, 0.25)', color: '#60a5fa', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 600, marginBottom: '8px' }}>
          <Users size={13} /> STUDENT DIRECTORY
        </div>
        <h1 style={{ fontSize: '28px', color: '#f8fafc', margin: '4px 0 8px 0' }}>Enrolled Students Directory</h1>
        <p style={{ color: '#94a3b8', fontSize: '15px' }}>
          Search, view profile credentials, edit academic paths, and manage student accounts across all branches.
        </p>
      </div>

      {/* Notifications */}
      {successMessage && (
        <div className="auth-alert success" style={{ marginBottom: '18px' }}>
          <CheckCircle2 size={18} />
          <span>{successMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div className="auth-alert error" style={{ marginBottom: '18px' }}>
          <AlertCircle size={18} />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Search and Filter Controls Box */}
      <div style={{ background: 'rgba(15, 23, 42, 0.8)', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(16px)', marginBottom: '24px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-end' }}>
        <div style={{ flex: '1 1 240px' }}>
          <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', fontWeight: 500, marginBottom: '6px' }}>
            Search by Name or Email
          </label>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search students..."
              style={{ width: '100%', padding: '9px 12px 9px 36px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.1)', background: 'rgba(15, 23, 42, 0.6)', color: '#f8fafc', fontSize: '13.5px' }}
            />
          </div>
        </div>

        <div style={{ minWidth: '160px' }}>
          <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', fontWeight: 500, marginBottom: '6px' }}>
            Filter by Course
          </label>
          <select
            value={courseFilter}
            onChange={e => setCourseFilter(e.target.value)}
            style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.1)', background: '#0b1329', color: '#f8fafc', fontSize: '13.5px' }}
          >
            {courseOptions.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div style={{ minWidth: '180px' }}>
          <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', fontWeight: 500, marginBottom: '6px' }}>
            Filter by Branch
          </label>
          <select
            value={branchFilter}
            onChange={e => setBranchFilter(e.target.value)}
            style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.1)', background: '#0b1329', color: '#f8fafc', fontSize: '13.5px' }}
          >
            {branchOptions.map(b => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>

        {(searchQuery || courseFilter !== 'All' || branchFilter !== 'All') && (
          <div>
            <button
              onClick={() => {
                setSearchQuery('');
                setCourseFilter('All');
                setBranchFilter('All');
              }}
              className="btn-secondary"
              style={{ padding: '9px 14px', fontSize: '13px' }}
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Main Students Table */}
      <div style={{ background: 'rgba(15, 23, 42, 0.8)', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.08)', overflow: 'hidden', backdropFilter: 'blur(16px)' }}>
        <div style={{ padding: '18px 22px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: '16px', color: '#f8fafc', fontWeight: 600 }}>
            Enrolled Students ({filteredStudents.length} of {students.length})
          </h3>
          <span style={{ fontSize: '12px', color: '#64748b' }}>
            Credentials Protected • Plain passwords & hashes omitted
          </span>
        </div>

        {loading ? (
          <div style={{ padding: '50px 20px', textAlign: 'center', color: '#94a3b8' }}>
            <div style={{ fontSize: '26px', marginBottom: '8px' }}>⏳</div>
            Loading student records from MySQL...
          </div>
        ) : filteredStudents.length === 0 ? (
          <div style={{ padding: '50px 20px', textAlign: 'center', color: '#64748b' }}>
            <Users size={36} color="#64748b" style={{ margin: '0 auto 10px auto' }} />
            No students matched your search criteria.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13.5px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)', color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase' }}>
                  <th style={{ padding: '12px 16px' }}>ID</th>
                  <th style={{ padding: '12px 16px' }}>Student</th>
                  <th style={{ padding: '12px 16px' }}>Contact</th>
                  <th style={{ padding: '12px 16px' }}>Course & Branch</th>
                  <th style={{ padding: '12px 16px' }}>Semester</th>
                  <th style={{ padding: '12px 16px' }}>Target Goal</th>
                  <th style={{ padding: '12px 16px', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map(student => (
                  <tr key={student.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)' }}>
                    <td style={{ padding: '12px 16px', color: '#64748b', fontWeight: 600 }}>#{student.id}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ fontWeight: 600, color: '#f8fafc' }}>{student.name}</div>
                      <span style={{ fontSize: '11px', color: '#93c5fd', background: 'rgba(59, 130, 246, 0.15)', padding: '1px 6px', borderRadius: '4px' }}>
                        {student.role || 'ROLE_STUDENT'}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ color: '#60a5fa' }}>{student.email}</div>
                      <div style={{ color: '#64748b', fontSize: '12px' }}>{student.phone || 'No phone'}</div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ fontWeight: 500, color: '#e2e8f0' }}>{student.course || 'B.Tech'}</div>
                      <div style={{ color: '#94a3b8', fontSize: '12px' }}>{student.branch || 'Computer Science'}</div>
                    </td>
                    <td style={{ padding: '12px 16px', color: '#94a3b8' }}>
                      {student.semester || '6th'}
                    </td>
                    <td style={{ padding: '12px 16px', color: '#34d399', fontWeight: 500 }}>
                      {student.careerGoal || 'Software Engineer'}
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        <button
                          onClick={() => setViewingStudent(student)}
                          title="View complete student details"
                          style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#e2e8f0', padding: '5px 9px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}
                        >
                          <Eye size={13} /> View
                        </button>
                        <button
                          onClick={() => handleOpenEdit(student)}
                          title="Edit student profile"
                          style={{ background: 'rgba(59, 130, 246, 0.2)', border: '1px solid rgba(59, 130, 246, 0.4)', color: '#93c5fd', padding: '5px 9px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}
                        >
                          <Edit2 size={13} /> Edit
                        </button>
                        <button
                          onClick={() => setDeletingStudent(student)}
                          title="Delete student permanently"
                          style={{ background: 'rgba(239, 68, 68, 0.2)', border: '1px solid rgba(239, 68, 68, 0.4)', color: '#fca5a5', padding: '5px 9px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* DETAIL MODAL */}
      {viewingStudent && (
        <AdminStudentDetails
          student={viewingStudent}
          onClose={() => setViewingStudent(null)}
          onEdit={student => handleOpenEdit(student)}
        />
      )}

      {/* EDIT STUDENT MODAL */}
      {editingStudent && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(3, 7, 18, 0.8)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }} onClick={() => setEditingStudent(null)}>
          <div
            style={{ background: '#0b1329', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '16px', maxWidth: '640px', width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '28px', boxShadow: '0 20px 50px rgba(0,0,0,0.6)' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '14px' }}>
              <h2 style={{ fontSize: '18px', color: '#f8fafc', margin: 0, fontWeight: 700 }}>
                Edit Student Profile #{editingStudent.id} ({editingStudent.name})
              </h2>
              <button
                onClick={() => setEditingStudent(null)}
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {editError && (
              <div className="auth-alert error" style={{ marginBottom: '14px' }}>
                <AlertCircle size={16} />
                <span>{editError}</span>
              </div>
            )}

            <form onSubmit={handleSaveEdit}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                <div className="form-group" style={{ gridColumn: '1 / -1', margin: 0 }}>
                  <label>Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={editFormData.name}
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label>Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    value={editFormData.email}
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={editFormData.phone}
                    onChange={handleEditChange}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label>Course Program</label>
                  <input
                    type="text"
                    name="course"
                    value={editFormData.course}
                    onChange={handleEditChange}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label>Academic Branch</label>
                  <input
                    type="text"
                    name="branch"
                    value={editFormData.branch}
                    onChange={handleEditChange}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label>Semester / Year</label>
                  <input
                    type="text"
                    name="semester"
                    value={editFormData.semester}
                    onChange={handleEditChange}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label>Career Target Goal</label>
                  <input
                    type="text"
                    name="careerGoal"
                    value={editFormData.careerGoal}
                    onChange={handleEditChange}
                  />
                </div>

                <div className="form-group" style={{ gridColumn: '1 / -1', margin: 0 }}>
                  <label>Technical Skills (comma-separated)</label>
                  <textarea
                    name="skills"
                    rows="2"
                    value={editFormData.skills}
                    onChange={handleEditChange}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px', borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '16px' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setEditingStudent(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={editSubmitting}
                >
                  {editSubmitting ? 'Saving to MySQL...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deletingStudent && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(3, 7, 18, 0.8)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }} onClick={() => setDeletingStudent(null)}>
          <div
            style={{ background: '#0b1329', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '16px', maxWidth: '440px', width: '100%', padding: '26px' }}
            onClick={e => e.stopPropagation()}
          >
            <h3 style={{ fontSize: '18px', color: '#f8fafc', margin: '0 0 10px 0' }}>Confirm Permanent Deletion</h3>
            <p style={{ color: '#94a3b8', fontSize: '14px', margin: '0 0 20px 0', lineHeight: 1.5 }}>
              Are you sure you want to permanently delete student <strong>"{deletingStudent.name}"</strong> (<code>{deletingStudent.email}</code>)? This action cannot be undone.
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setDeletingStudent(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleteSubmitting}
                style={{ background: '#ef4444', color: '#ffffff', border: 'none', borderRadius: '8px', padding: '8px 18px', fontSize: '13.5px', fontWeight: 600, cursor: 'pointer' }}
              >
                {deleteSubmitting ? 'Deleting...' : 'Delete Student'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default AdminStudents;
