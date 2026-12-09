import { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  RefreshCw,
  UserPlus,
  Users,
  Search,
  X,
  Mail,
  Phone,
  GraduationCap,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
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
    <section className="career-section student-mgmt-page page-fade-in">
      {/* Top Navigation */}
      <div className="profile-top-bar">
        <div className="page-nav-buttons">
          <button type="button" className="btn-secondary btn-sm" onClick={() => setPage('dashboard')}>
            <ArrowLeft size={15} /> Back to Dashboard
          </button>
          <button type="button" className="btn-secondary btn-sm" onClick={() => setPage('home')}>
            <ArrowLeft size={15} /> Back to Home
          </button>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button type="button" className="btn-secondary btn-sm" onClick={fetchStudentsList} title="Reload from MySQL">
            <RefreshCw size={14} /> Refresh
          </button>
          <button type="button" className="btn-primary btn-sm" onClick={handleOpenAddModal}>
            <UserPlus size={15} /> Add New Student
          </button>
        </div>
      </div>

      {/* Global Alerts */}
      {successMessage && (
        <div className="auth-alert success">
          <div className="alert-banner-content">
            <CheckCircle2 size={18} />
            <span>{successMessage}</span>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="auth-alert error">
          <div className="alert-banner-content">
            <AlertCircle size={18} />
            <span><strong>Error: </strong>{errorMessage}</span>
          </div>
          <button type="button" className="btn-danger btn-sm" onClick={fetchStudentsList}>
            <RefreshCw size={13} /> Retry Connection
          </button>
        </div>
      )}

      {/* Heading */}
      <div className="career-heading">
        <span className="section-eyebrow">
          <Users size={13} /> Records Management
        </span>
        <h1>Student Directory &amp; Records</h1>
        <p>
          Live MySQL database integration powered by <strong>Java Spring Boot REST API</strong>.
        </p>
      </div>

      {/* Stats and Search Header */}
      <div className="student-mgmt-controls">
        <div className="student-count-badge">
          Total Students in MySQL: <strong>{students.length}</strong>
        </div>

        <div className="student-search-box input-with-icon">
          <Search size={16} className="input-icon" />
          <input
            type="text"
            placeholder="Search by name, email, branch, or skills..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{ paddingRight: searchQuery ? '38px' : '14px' }}
          />
          {searchQuery && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="empty-state-card">
          <div className="loading-spinner" />
          <h3 style={{ marginBottom: '6px' }}>Loading records from MySQL...</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            Connecting to Java Spring Boot REST Controller
          </p>
        </div>
      )}

      {/* Empty State */}
      {!loading && students.length === 0 && !errorMessage && (
        <div className="empty-state-card">
          <Users size={38} color="var(--text-secondary)" style={{ margin: '0 auto 12px', display: 'block' }} />
          <h3>No student records found in MySQL</h3>
          <p style={{ color: 'var(--text-muted)', maxWidth: '420px', margin: '10px auto 20px', lineHeight: 1.6 }}>
            The database table is currently empty. Click the button below to add your first student record via Spring Boot.
          </p>
          <button type="button" className="btn-primary" onClick={handleOpenAddModal}>
            <UserPlus size={15} /> Add First Student
          </button>
        </div>
      )}

      {/* No Search Results */}
      {!loading && students.length > 0 && filteredStudents.length === 0 && (
        <div className="empty-state-card">
          <Search size={36} color="var(--text-secondary)" style={{ margin: '0 auto 10px', display: 'block' }} />
          <h3>No matching students found</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '6px' }}>
            No student matched &quot;{searchQuery}&quot;. Try a different keyword.
          </p>
          <button type="button" className="btn-secondary" onClick={() => setSearchQuery('')} style={{ marginTop: '14px' }}>
            Clear Search Filter
          </button>
        </div>
      )}

      {/* Student Cards Grid */}
      {!loading && filteredStudents.length > 0 && (
        <div className="students-grid">
          {filteredStudents.map(student => (
            <div key={student.id} className="student-card-item">
              <div>
                <div className="student-card-header" style={{ marginBottom: '14px' }}>
                  <div className="student-card-avatar">
                    <GraduationCap size={20} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h3 className="student-name-text" title={student.name}>
                      {student.name || 'Unnamed Student'}
                    </h3>
                    <span className="student-id-pill">ID #{student.id}</span>
                  </div>
                </div>

                <div className="student-card-body">
                  <div className="student-info-item">
                    <Mail size={14} className="student-info-icon" />
                    <span className="student-info-text" title={student.email}>
                      {student.email}
                    </span>
                  </div>

                  {student.phone && (
                    <div className="student-info-item">
                      <Phone size={14} className="student-info-icon" />
                      <span className="student-info-text">{student.phone}</span>
                    </div>
                  )}

                  <div className="student-info-item">
                    <GraduationCap size={14} className="student-info-icon" />
                    <span className="student-info-text">
                      <strong>{student.course || 'Degree'}</strong> &bull; {student.branch || 'Branch'} ({student.semester || 'Sem'})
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
                      <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--secondary-text)', textTransform: 'uppercase' }}>
                        Career Goal
                      </span>
                      <p style={{ marginTop: '2px', fontSize: '13.5px', color: 'var(--text-main)', fontWeight: 600 }}>
                        {student.careerGoal}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="student-card-actions">
                <button
                  type="button"
                  className="student-edit-btn"
                  onClick={() => handleOpenEditModal(student)}
                >
                  <Edit2 size={14} /> Edit
                </button>
                <button
                  type="button"
                  className="student-delete-btn"
                  onClick={() => setDeleteTarget(student)}
                >
                  <Trash2 size={14} /> Delete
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
              <h2>{editingId ? `Edit Student (ID #${editingId})` : 'Add New Student'}</h2>
              <button
                type="button"
                className="modal-close-btn"
                disabled={formSubmitting}
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <p style={{ color: 'var(--text-muted)', fontSize: '13.5px', marginBottom: '18px' }}>
              {editingId
                ? 'Updates will be sent to PUT /api/students/{id} and saved in MySQL.'
                : 'Submitting will send POST /api/students to Java Spring Boot to persist in MySQL.'}
            </p>

            {modalError && (
              <div className="auth-alert error">
                <div className="alert-banner-content">
                  <AlertCircle size={16} />
                  <span>{modalError}</span>
                </div>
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
                  <select name="course" value={formData.course} onChange={handleFormChange}>
                    <option value="B.Tech">Bachelor of Technology (B.Tech)</option>
                    <option value="BCA">Bachelor of Computer Applications (BCA)</option>
                    <option value="B.Sc">Bachelor of Science (B.Sc)</option>
                    <option value="M.Tech">Master of Technology (M.Tech)</option>
                    <option value="MCA">Master of Computer Applications (MCA)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Current Semester</label>
                  <select name="semester" value={formData.semester} onChange={handleFormChange}>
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
                    placeholder="e.g. Computer Science"
                  />
                </div>

                <div className="form-group full-col">
                  <label>Technical Skills (comma-separated)</label>
                  <input
                    type="text"
                    name="skills"
                    value={formData.skills}
                    onChange={handleFormChange}
                    placeholder="e.g. Java, Spring Boot, React, MySQL"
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
                  {formSubmitting ? 'Saving to MySQL...' : (editingId ? 'Update Student' : 'Save Student')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="student-modal-backdrop" onClick={() => !deleting && setDeleteTarget(null)}>
          <div className="student-modal-box" style={{ maxWidth: '460px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ color: 'var(--danger)' }}>Confirm Permanent Deletion</h2>
              <button
                type="button"
                className="modal-close-btn"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '20px', fontSize: '14px' }}>
              Are you sure you want to delete student <strong>&quot;{deleteTarget.name}&quot;</strong> (ID #{deleteTarget.id}, Email: <em>{deleteTarget.email}</em>)?
              This record will be permanently deleted from the MySQL database.
            </p>

            <div className="modal-actions-row">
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
