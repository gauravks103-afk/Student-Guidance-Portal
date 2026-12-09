import { useState, useEffect, useMemo } from 'react';
import {
  getAdminStudents as getStudents,
  getAdminStudentById as getStudentById,
  updateAdminStudent as updateStudent,
  deleteAdminStudent as deleteStudent,
} from '../services/adminService';
import { createStudent } from '../services/studentService';

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  course: 'B.Tech',
  semester: '6th',
  branch: 'Computer Science',
  skills: '',
  careerGoal: '',
};

function StudentManagement({ setPage }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State for Add / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch all students on mount
  useEffect(() => {
    fetchStudentsList();
  }, []);

  async function fetchStudentsList() {
    setLoading(true);
    setErrorMessage('');
    try {
      const data = await getStudents();
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to load students from Java backend.');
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

  // Open modal for Adding
  function handleOpenAddModal() {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setModalError('');
    setIsModalOpen(true);
  }

  // Open modal for Editing (fetches fresh details via getStudentById)
  async function handleOpenEditModal(student) {
    setModalError('');
    setEditingId(student.id);
    setIsModalOpen(true);

    // Pre-fill with current row data immediately
    setFormData({
      name: student.name || '',
      email: student.email || '',
      phone: student.phone || '',
      course: student.course || 'B.Tech',
      semester: student.semester || '6th',
      branch: student.branch || 'Computer Science',
      skills: student.skills || '',
      careerGoal: student.careerGoal || '',
    });

    // Optionally fetch fresh state from backend by ID
    try {
      const fresh = await getStudentById(student.id);
      if (fresh) {
        setFormData({
          name: fresh.name || '',
          email: fresh.email || '',
          phone: fresh.phone || '',
          course: fresh.course || 'B.Tech',
          semester: fresh.semester || '6th',
          branch: fresh.branch || 'Computer Science',
          skills: fresh.skills || '',
          careerGoal: fresh.careerGoal || '',
        });
      }
    } catch (err) {
      console.warn('Could not refresh student by ID, using local state:', err);
    }
  }

  function handleFormChange(e) {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    setModalError('');

    if (!formData.name.trim() || !formData.email.trim()) {
      setModalError('Student Name and Email Address are required fields.');
      return;
    }

    setFormSubmitting(true);
    try {
      if (editingId) {
        // PUT /api/students/{id}
        const updated = await updateStudent(editingId, formData);
        setStudents(prev =>
          prev.map(s => (s.id === editingId ? { ...s, ...updated } : s))
        );
        showSuccess(`Student "${updated.name}" updated successfully! ✨`);
      } else {
        // POST /api/students
        const created = await createStudent(formData);
        setStudents(prev => [...prev, created]);
        showSuccess(`Student "${created.name}" created successfully in MySQL! 🎉`);
      }
      setIsModalOpen(false);
      setFormData(EMPTY_FORM);
      setEditingId(null);
    } catch (err) {
      // Handles 409 conflict, 404, or validation errors
      setModalError(err.message || 'Operation failed. Please verify input.');
    } finally {
      setFormSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setErrorMessage('');
    try {
      await deleteStudent(deleteTarget.id);
      setStudents(prev => prev.filter(s => s.id !== deleteTarget.id));
      showSuccess(`Student "${deleteTarget.name}" was permanently removed from MySQL. 🗑️`);
      setDeleteTarget(null);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to delete student.');
    } finally {
      setDeleting(false);
    }
  }

  // Filter students based on search query
  const filteredStudents = useMemo(() => {
    if (!searchQuery.trim()) return students;
    const q = searchQuery.toLowerCase();
    return students.filter(s => {
      const name = (s.name || '').toLowerCase();
      const email = (s.email || '').toLowerCase();
      const branch = (s.branch || '').toLowerCase();
      const course = (s.course || '').toLowerCase();
      const skills = (s.skills || '').toLowerCase();
      const goal = (s.careerGoal || '').toLowerCase();
      return (
        name.includes(q) ||
        email.includes(q) ||
        branch.includes(q) ||
        course.includes(q) ||
        skills.includes(q) ||
        goal.includes(q)
      );
    });
  }, [students, searchQuery]);

  return (
    <section className="career-section student-mgmt-page">
      {/* Top Navigation */}
      <div className="profile-top-bar">
        <div className="page-nav-buttons">
          <button className="back-btn" onClick={() => setPage('dashboard')}>
            ← Back to Dashboard
          </button>
          <button className="back-btn" onClick={() => setPage('home')}>
            ← Back to Home
          </button>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="back-btn" onClick={fetchStudentsList} title="Reload from MySQL">
            🔄 Refresh
          </button>
          <button className="save-btn" onClick={handleOpenAddModal} style={{ padding: '10px 20px' }}>
            + Add New Student
          </button>
        </div>
      </div>

      {/* Global Alerts */}
      {successMessage && (
        <div className="save-alert-banner" style={{ background: '#ecfdf5', color: '#065f46', border: '1px solid #a7f3d0' }}>
          {successMessage}
        </div>
      )}

      {errorMessage && (
        <div className="auth-error-banner" style={{ marginBottom: '20px' }}>
          <strong>Error: </strong> {errorMessage}
          <div style={{ marginTop: '8px' }}>
            <button
              onClick={fetchStudentsList}
              style={{
                background: '#ef4444',
                color: 'white',
                padding: '6px 14px',
                fontSize: '12px',
                borderRadius: '6px',
              }}
            >
              Retry Connection 🔄
            </button>
          </div>
        </div>
      )}

      {/* Heading */}
      <div className="career-heading" style={{ margin: '25px 0' }}>
        <h1>Student Directory & Records 👥</h1>
        <p>
          Live MySQL database integration powered by <strong>Java Spring Boot REST API</strong> (`http://localhost:8080/api/students`).
        </p>
      </div>

      {/* Stats and Search Header */}
      <div className="student-mgmt-controls">
        <div className="student-count-badge">
          📊 Total Students in MySQL: <strong>{students.length}</strong>
        </div>

        <div className="student-search-box">
          <input
            type="text"
            placeholder="🔍 Search by name, email, branch, or skills..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => setSearchQuery('')}
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="empty-state-card">
          <div className="loading-spinner"></div>
          <h3 style={{ color: '#102b50', marginTop: '15px' }}>Loading records from MySQL...</h3>
          <p style={{ color: '#718096', fontSize: '14px' }}>Connecting to Java Spring Boot REST Controller at port 8080</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && students.length === 0 && !errorMessage && (
        <div className="empty-state-card">
          <div style={{ fontSize: '48px', marginBottom: '15px' }}>📭</div>
          <h3 style={{ color: '#102b50' }}>No student records found in MySQL</h3>
          <p style={{ color: '#718096', maxWidth: '420px', margin: '10px auto 20px', lineHeight: 1.6 }}>
            The database table is currently empty. Click the button below to add your first student record via Spring Boot!
          </p>
          <button className="save-btn" onClick={handleOpenAddModal}>
            + Add First Student
          </button>
        </div>
      )}

      {/* No Search Results */}
      {!loading && students.length > 0 && filteredStudents.length === 0 && (
        <div className="empty-state-card">
          <div style={{ fontSize: '40px', marginBottom: '10px' }}>🔍</div>
          <h3 style={{ color: '#102b50' }}>No matching students found</h3>
          <p style={{ color: '#718096' }}>No student matched "{searchQuery}". Try a different keyword.</p>
          <button className="back-btn" onClick={() => setSearchQuery('')} style={{ marginTop: '12px' }}>
            Clear Search Filter
          </button>
        </div>
      )}

      {/* Student Cards Grid */}
      {!loading && filteredStudents.length > 0 && (
        <div className="students-grid">
          {filteredStudents.map(student => (
            <div key={student.id} className="student-card-item">
              <div className="student-card-header">
                <div className="student-card-avatar">🎓</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 className="student-name-text" title={student.name}>
                    {student.name || 'Unnamed Student'}
                  </h3>
                  <span className="student-id-pill">ID #{student.id}</span>
                </div>
              </div>

              <div className="student-card-body">
                <div className="student-info-item">
                  <span className="student-info-icon">📧</span>
                  <span className="student-info-text" title={student.email}>
                    {student.email}
                  </span>
                </div>

                {student.phone && (
                  <div className="student-info-item">
                    <span className="student-info-icon">📞</span>
                    <span className="student-info-text">{student.phone}</span>
                  </div>
                )}

                <div className="student-info-item">
                  <span className="student-info-icon">🏛️</span>
                  <span className="student-info-text">
                    <strong>{student.course || 'Degree'}</strong> • {student.branch || 'Branch'} ({student.semester || 'Sem'})
                  </span>
                </div>

                {student.skills && (
                  <div className="student-card-skills">
                    <span className="skills-label">Skills:</span>
                    <div className="skills-pill-wrap">
                      {student.skills.split(',').map((skill, idx) => (
                        <span key={idx} className="skill-pill">
                          {skill.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {student.careerGoal && (
                  <div className="student-career-goal-box">
                    <span style={{ fontSize: '12px', fontWeight: 600, color: '#1766c2' }}>🎯 Career Goal:</span>
                    <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#102b50', fontWeight: 500 }}>
                      {student.careerGoal}
                    </p>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="student-card-actions">
                <button
                  className="student-edit-btn"
                  onClick={() => handleOpenEditModal(student)}
                >
                  ✏️ Edit
                </button>
                <button
                  className="student-delete-btn"
                  onClick={() => setDeleteTarget(student)}
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Student Modal */}
      {isModalOpen && (
        <div className="student-modal-backdrop" onClick={() => !formSubmitting && setIsModalOpen(false)}>
          <div className="student-modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId ? `✏️ Edit Student (ID #${editingId})` : '➕ Add New Student'}</h2>
              <button
                type="button"
                className="modal-close-btn"
                disabled={formSubmitting}
                onClick={() => setIsModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <p style={{ color: '#718096', fontSize: '13.5px', marginBottom: '18px' }}>
              {editingId
                ? 'Updates will be sent to PUT /api/students/{id} and committed to MySQL.'
                : 'Submitting will send POST /api/students to Java Spring Boot to persist in MySQL.'}
            </p>

            {modalError && (
              <div className="auth-error-banner" style={{ marginBottom: '16px', fontSize: '13.5px' }}>
                ⚠️ {modalError}
              </div>
            )}

            <form onSubmit={handleFormSubmit}>
              <div className="modal-form-grid">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleFormChange}
                    placeholder="e.g. Priya Sharma"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleFormChange}
                    placeholder="e.g. priya@college.edu"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleFormChange}
                    placeholder="e.g. +91 9876543210"
                  />
                </div>

                <div className="form-group">
                  <label>Course / Program</label>
                  <select
                    name="course"
                    value={formData.course}
                    onChange={handleFormChange}
                    style={{
                      padding: '12px 14px',
                      border: '1px solid #d9e2f0',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontFamily: 'inherit',
                      outline: 'none',
                    }}
                  >
                    <option value="B.Tech">Bachelor of Technology (B.Tech)</option>
                    <option value="BCA">Bachelor of Computer Applications (BCA)</option>
                    <option value="B.Sc">Bachelor of Science (B.Sc)</option>
                    <option value="M.Tech">Master of Technology (M.Tech)</option>
                    <option value="MCA">Master of Computer Applications (MCA)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Current Semester</label>
                  <select
                    name="semester"
                    value={formData.semester}
                    onChange={handleFormChange}
                    style={{
                      padding: '12px 14px',
                      border: '1px solid #d9e2f0',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontFamily: 'inherit',
                      outline: 'none',
                    }}
                  >
                    <option value="1st">1st Semester</option>
                    <option value="2nd">2nd Semester</option>
                    <option value="3rd">3rd Semester</option>
                    <option value="4th">4th Semester</option>
                    <option value="5th">5th Semester</option>
                    <option value="6th">6th Semester</option>
                    <option value="7th">7th Semester</option>
                    <option value="8th">8th Semester</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Department / Branch</label>
                  <input
                    type="text"
                    name="branch"
                    value={formData.branch}
                    onChange={handleFormChange}
                    placeholder="e.g. Computer Science & AI"
                  />
                </div>

                <div className="form-group full-col">
                  <label>Technical Skills (comma-separated)</label>
                  <input
                    type="text"
                    name="skills"
                    value={formData.skills}
                    onChange={handleFormChange}
                    placeholder="e.g. Java, Spring Boot, React, MySQL, Docker"
                  />
                </div>

                <div className="form-group full-col">
                  <label>Career Goal / Target Role</label>
                  <input
                    type="text"
                    name="careerGoal"
                    value={formData.careerGoal}
                    onChange={handleFormChange}
                    placeholder="e.g. Full-Stack Software Engineer"
                  />
                </div>
              </div>

              <div className="modal-actions-row">
                <button
                  type="button"
                  className="cancel-btn"
                  disabled={formSubmitting}
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="save-btn"
                  disabled={formSubmitting}
                >
                  {formSubmitting
                    ? 'Saving to MySQL...'
                    : (editingId ? '💾 Update Student' : '➕ Save Student')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="student-modal-backdrop" onClick={() => !deleting && setDeleteTarget(null)}>
          <div className="student-modal-box delete-confirm-box" onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: '42px', marginBottom: '12px' }}>⚠️</div>
            <h2 style={{ color: '#dc2626', marginBottom: '8px' }}>Confirm Permanent Deletion</h2>
            <p style={{ color: '#4b5563', lineHeight: 1.6, marginBottom: '20px' }}>
              Are you sure you want to delete student <strong>"{deleteTarget.name}"</strong> (ID #{deleteTarget.id}, Email: <em>{deleteTarget.email}</em>)?
              <br />
              This record will be permanently deleted from the MySQL database via Spring Boot.
            </p>

            <div className="modal-actions-row" style={{ justifyContent: 'center' }}>
              <button
                type="button"
                className="cancel-btn"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
              >
                No, Keep Record
              </button>
              <button
                type="button"
                className="delete-action-btn"
                disabled={deleting}
                onClick={handleConfirmDelete}
              >
                {deleting ? 'Deleting from MySQL...' : 'Yes, Delete Student'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default StudentManagement;
