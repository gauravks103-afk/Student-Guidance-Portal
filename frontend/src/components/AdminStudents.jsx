import { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Search,
  Eye,
  Edit2,
  Trash2,
  X,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { getAdminStudents, updateAdminStudent, deleteAdminStudent } from '../services/adminService';
import AdminStudentDetails from './AdminStudentDetails';
import { PageHeader, AlertBanner, EmptyState } from './ui/PortalUI';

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

function AdminStudents({ adminName }) {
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
    <section className="career-section admin-students-section page-fade-in">
      <PageHeader
        eyebrow={`Student Directory • ${adminName || 'Admin'}`}
        eyebrowIcon={ShieldCheck}
        title="Manage Enrolled Students"
        description="Search, review student academic profiles, edit degree details, and manage accounts across all branches."
        actions={(
          <button type="button" className="btn-secondary btn-sm" onClick={fetchStudents}>
            <RefreshCw size={14} /> Refresh Directory
          </button>
        )}
      />

      {successMessage && <AlertBanner variant="success" message={successMessage} />}
      {errorMessage && <AlertBanner variant="error" message={errorMessage} />}

      {/* Search and Filter Controls */}
      <div className="toolbar-card">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-end' }}>
          <div className="form-group" style={{ flex: '1 1 240px' }}>
            <label>Search by Name or Email</label>
            <div className="input-with-icon">
              <Search size={16} className="input-icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search students..."
              />
            </div>
          </div>

          <div className="form-group" style={{ minWidth: '170px', flex: '0 1 200px' }}>
            <label>Filter by Course</label>
            <select value={courseFilter} onChange={e => setCourseFilter(e.target.value)}>
              {courseOptions.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ minWidth: '180px', flex: '0 1 220px' }}>
            <label>Filter by Branch</label>
            <select value={branchFilter} onChange={e => setBranchFilter(e.target.value)}>
              {branchOptions.map(b => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          {(searchQuery || courseFilter !== 'All' || branchFilter !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCourseFilter('All');
                setBranchFilter('All');
              }}
              className="btn-secondary"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Main Students Table */}
      <div className="table-card">
        <div className="table-card-header">
          <h3 style={{ fontSize: '16px' }}>
            Enrolled Students ({filteredStudents.length} of {students.length})
          </h3>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            Credentials Protected &bull; Password hashes omitted
          </span>
        </div>

        {loading ? (
          <div style={{ padding: '20px' }}>
            <EmptyState
              loading
              title="Loading Student Directory..."
              description="Loading student records from MySQL..."
            />
          </div>
        ) : filteredStudents.length === 0 ? (
          <div style={{ padding: '20px' }}>
            <EmptyState
              icon={Users}
              title="No matching student records"
              description="No students matched your search criteria."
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
                      <th>Student</th>
                      <th>Contact</th>
                      <th>Course &amp; Branch</th>
                      <th>Semester</th>
                      <th>Target Goal</th>
                      <th style={{ textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map(student => (
                      <tr key={student.id}>
                        <td style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>#{student.id}</td>
                        <td>
                          <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{student.name}</div>
                          <span className="pill-badge blue" style={{ fontSize: '10.5px', marginTop: '4px' }}>
                            {student.role || 'ROLE_STUDENT'}
                          </span>
                        </td>
                        <td>
                          <div style={{ color: 'var(--primary)', fontWeight: 500 }}>{student.email}</div>
                          <div style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{student.phone || 'No phone'}</div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 500, color: 'var(--text-main)' }}>{student.course || 'B.Tech'}</div>
                          <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{student.branch || 'Computer Science'}</div>
                        </td>
                        <td style={{ color: 'var(--text-muted)' }}>
                          {student.semester || '6th'}
                        </td>
                        <td style={{ color: 'var(--secondary-text)', fontWeight: 500 }}>
                          {student.careerGoal || 'Not specified'}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', gap: '6px' }}>
                            <button
                              type="button"
                              onClick={() => setViewingStudent(student)}
                              title="View complete student details"
                              className="btn-secondary btn-sm"
                            >
                              <Eye size={13} /> View
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(student)}
                              title="Edit student profile"
                              className="btn-primary btn-sm"
                            >
                              <Edit2 size={13} /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingStudent(student)}
                              title="Delete student permanently"
                              className="btn-danger btn-sm"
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
            </div>

            <div className="mobile-data-cards">
              {filteredStudents.map(student => (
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
                    <span className="pill-badge blue" style={{ fontSize: '10.5px', flexShrink: 0 }}>
                      {student.role || 'ROLE_STUDENT'}
                    </span>
                  </div>

                  <div className="mobile-record-grid">
                    <div>
                      <span className="mobile-record-label">Course &amp; Branch</span>
                      <div className="mobile-record-value">
                        {student.course || 'B.Tech'} &middot; {student.branch || 'Computer Science'}
                      </div>
                    </div>
                    <div>
                      <span className="mobile-record-label">Semester &amp; ID</span>
                      <div className="mobile-record-value">
                        {student.semester || '6th'} (#{student.id})
                      </div>
                    </div>
                    <div>
                      <span className="mobile-record-label">Phone</span>
                      <div className="mobile-record-value">{student.phone || 'No phone'}</div>
                    </div>
                    <div>
                      <span className="mobile-record-label">Target Goal</span>
                      <div className="mobile-record-value" style={{ color: 'var(--secondary-text)' }}>
                        {student.careerGoal || 'Not specified'}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', paddingTop: '10px', borderTop: '1px solid var(--border)' }}>
                    <button
                      type="button"
                      onClick={() => setViewingStudent(student)}
                      className="btn-secondary btn-sm"
                      style={{ flex: '1 1 auto' }}
                    >
                      <Eye size={13} /> View
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(student)}
                      className="btn-primary btn-sm"
                      style={{ flex: '1 1 auto' }}
                    >
                      <Edit2 size={13} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingStudent(student)}
                      title="Delete student permanently"
                      aria-label={`Delete ${student.name}`}
                      className="btn-danger btn-sm"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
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
        <div className="modal-overlay" onClick={() => setEditingStudent(null)}>
          <div
            className="modal-card"
            style={{ maxWidth: '640px' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>Edit Student Profile #{editingStudent.id} ({editingStudent.name})</h2>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="modal-close-btn"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {editError && <AlertBanner variant="error" message={editError} />}

            <form onSubmit={handleSaveEdit}>
              <div className="modal-form-grid">
                <div className="form-group full-col">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={editFormData.name}
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    value={editFormData.email}
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={editFormData.phone}
                    onChange={handleEditChange}
                  />
                </div>

                <div className="form-group">
                  <label>Course Program</label>
                  <input
                    type="text"
                    name="course"
                    value={editFormData.course}
                    onChange={handleEditChange}
                  />
                </div>

                <div className="form-group">
                  <label>Academic Branch</label>
                  <input
                    type="text"
                    name="branch"
                    value={editFormData.branch}
                    onChange={handleEditChange}
                  />
                </div>

                <div className="form-group">
                  <label>Semester / Year</label>
                  <input
                    type="text"
                    name="semester"
                    value={editFormData.semester}
                    onChange={handleEditChange}
                  />
                </div>

                <div className="form-group">
                  <label>Career Target Goal</label>
                  <input
                    type="text"
                    name="careerGoal"
                    value={editFormData.careerGoal}
                    onChange={handleEditChange}
                  />
                </div>

                <div className="form-group full-col">
                  <label>Technical Skills (comma-separated)</label>
                  <textarea
                    name="skills"
                    rows="2"
                    value={editFormData.skills}
                    onChange={handleEditChange}
                  />
                </div>
              </div>

              <div className="modal-actions-row">
                <button type="button" className="btn-secondary" onClick={() => setEditingStudent(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={editSubmitting}>
                  {editSubmitting ? 'Saving to MySQL...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deletingStudent && (
        <div className="modal-overlay" onClick={() => setDeletingStudent(null)}>
          <div
            className="modal-card"
            style={{ maxWidth: '440px' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 style={{ color: 'var(--danger)' }}>Confirm Permanent Deletion</h3>
              <button
                type="button"
                onClick={() => setDeletingStudent(null)}
                className="modal-close-btn"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.55 }}>
              Are you sure you want to permanently delete student <strong>&quot;{deletingStudent.name}&quot;</strong> (<code>{deletingStudent.email}</code>)? This action cannot be undone.
            </p>

            <div className="modal-actions-row">
              <button type="button" className="btn-secondary" onClick={() => setDeletingStudent(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn-danger"
                onClick={handleConfirmDelete}
                disabled={deleteSubmitting}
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
