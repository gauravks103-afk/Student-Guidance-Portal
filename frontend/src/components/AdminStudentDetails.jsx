import { User, Mail, Phone, GraduationCap, Target, X, Edit2 } from 'lucide-react';

function AdminStudentDetails({ student, onClose, onEdit }) {
  if (!student) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: '600px' }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="icon-box blue" style={{ borderRadius: '50%' }}>
              <GraduationCap size={20} />
            </div>
            <div>
              <h2>{student.name}</h2>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                Student ID #{student.id} &bull; {student.role || 'ROLE_STUDENT'}
              </span>
            </div>
          </div>
          <button type="button" onClick={onClose} className="modal-close-btn" aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="academic-subpanel">
            <h4 style={{ marginBottom: '10px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <User size={15} color="var(--primary)" /> Contact &amp; Account Identity
            </h4>
            <div className="modal-form-grid" style={{ fontSize: '13.5px' }}>
              <div>
                <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <Mail size={13} /> Email
                </span>
                <div style={{ fontWeight: 600, color: 'var(--primary)', marginTop: '2px', wordBreak: 'break-all' }}>
                  {student.email}
                </div>
              </div>
              <div>
                <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <Phone size={13} /> Phone
                </span>
                <div style={{ fontWeight: 600, color: 'var(--text-main)', marginTop: '2px' }}>
                  {student.phone || 'Not provided'}
                </div>
              </div>
            </div>
          </div>

          <div className="academic-subpanel">
            <h4 style={{ marginBottom: '10px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <GraduationCap size={15} color="var(--secondary-text)" /> Academic Enrollment
            </h4>
            <div className="modal-form-grid" style={{ fontSize: '13.5px' }}>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Course</span>
                <div style={{ fontWeight: 600, marginTop: '2px' }}>{student.course || 'B.Tech'}</div>
              </div>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Branch</span>
                <div style={{ fontWeight: 600, marginTop: '2px' }}>{student.branch || 'Computer Science'}</div>
              </div>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Semester</span>
                <div style={{ fontWeight: 600, marginTop: '2px' }}>{student.semester || '6th'}</div>
              </div>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Security Role</span>
                <div style={{ fontWeight: 600, color: 'var(--secondary-text)', marginTop: '2px' }}>
                  {student.role || 'ROLE_STUDENT'}
                </div>
              </div>
            </div>
          </div>

          <div className="academic-subpanel">
            <h4 style={{ marginBottom: '10px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Target size={15} color="var(--accent-text)" /> Skills &amp; Target Career
            </h4>
            <div style={{ marginBottom: '12px' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '12.5px', display: 'block', marginBottom: '6px' }}>
                Technical Skills:
              </span>
              <div className="skills-pill-wrap">
                {student.skills && student.skills.trim() ? (
                  student.skills.split(',').map((sk, idx) => (
                    <span key={idx} className="pill-badge blue" style={{ fontSize: '11.5px' }}>
                      {sk.trim()}
                    </span>
                  ))
                ) : (
                  <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>No skills recorded yet.</span>
                )}
              </div>
            </div>
            <div style={{ fontSize: '13.5px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Target Career Goal:</span>
              <div style={{ fontWeight: 600, color: 'var(--secondary-text)', marginTop: '2px' }}>
                {student.careerGoal || 'Not specified'}
              </div>
            </div>
          </div>
        </div>

        <div className="modal-actions-row">
          <button type="button" onClick={onClose} className="btn-secondary">
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              if (onEdit) onEdit(student);
            }}
            className="btn-primary"
          >
            <Edit2 size={14} /> Edit Profile
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdminStudentDetails;
