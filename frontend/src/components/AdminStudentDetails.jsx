import { User, Mail, Phone, GraduationCap, Target, X, Edit2 } from 'lucide-react';

function AdminStudentDetails({ student, onClose, onEdit }) {
  if (!student) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(3, 7, 18, 0.8)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }} onClick={onClose}>
      <div
        style={{ background: '#0b1329', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '16px', maxWidth: '600px', width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '28px', boxShadow: '0 20px 50px rgba(0,0,0,0.6)' }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #2563eb, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff', fontSize: '18px' }}>
              🎓
            </div>
            <div>
              <h2 style={{ fontSize: '20px', color: '#f8fafc', margin: 0, fontWeight: 700 }}>{student.name}</h2>
              <span style={{ fontSize: '12px', color: '#94a3b8' }}>Student ID #{student.id} • {student.role || 'ROLE_STUDENT'}</span>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Contact Details */}
          <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
            <h4 style={{ margin: '0 0 12px 0', color: '#f8fafc', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <User size={15} color="#60a5fa" /> Contact & Account Identity
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', fontSize: '13px' }}>
              <div>
                <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}><Mail size={13} /> Email:</span>
                <div style={{ fontWeight: 600, color: '#60a5fa', marginTop: '2px' }}>{student.email}</div>
              </div>
              <div>
                <span style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}><Phone size={13} /> Phone:</span>
                <div style={{ fontWeight: 600, color: '#e2e8f0', marginTop: '2px' }}>{student.phone || 'Not provided'}</div>
              </div>
            </div>
          </div>

          {/* Academic Information */}
          <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
            <h4 style={{ margin: '0 0 12px 0', color: '#f8fafc', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <GraduationCap size={15} color="#a78bfa" /> Academic Enrollment
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', fontSize: '13px' }}>
              <div>
                <span style={{ color: '#64748b' }}>Course:</span>
                <div style={{ fontWeight: 600, color: '#e2e8f0' }}>{student.course || 'B.Tech'}</div>
              </div>
              <div>
                <span style={{ color: '#64748b' }}>Branch:</span>
                <div style={{ fontWeight: 600, color: '#e2e8f0' }}>{student.branch || 'Computer Science'}</div>
              </div>
              <div>
                <span style={{ color: '#64748b' }}>Semester:</span>
                <div style={{ fontWeight: 600, color: '#e2e8f0' }}>{student.semester || '6th'}</div>
              </div>
              <div>
                <span style={{ color: '#64748b' }}>Security Role:</span>
                <div style={{ fontWeight: 600, color: '#34d399' }}>{student.role || 'ROLE_STUDENT'}</div>
              </div>
            </div>
          </div>

          {/* Skills & Career Goal */}
          <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
            <h4 style={{ margin: '0 0 12px 0', color: '#f8fafc', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Target size={15} color="#fbbf24" /> Skills & Target Career
            </h4>
            <div style={{ fontSize: '13px', marginBottom: '12px' }}>
              <span style={{ color: '#64748b', display: 'block', marginBottom: '6px' }}>Technical Skills:</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {(student.skills || 'Java, Spring Boot, React').split(',').map((sk, idx) => (
                  <span key={idx} style={{ background: 'rgba(59, 130, 246, 0.12)', border: '1px solid rgba(59, 130, 246, 0.25)', color: '#93c5fd', padding: '2px 8px', borderRadius: '12px', fontSize: '11.5px' }}>
                    {sk.trim()}
                  </span>
                ))}
              </div>
            </div>
            <div style={{ fontSize: '13px' }}>
              <span style={{ color: '#64748b' }}>Target Career Goal:</span>
              <div style={{ fontWeight: 600, color: '#34d399', marginTop: '2px' }}>{student.careerGoal || 'Full-Stack Software Engineer'}</div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px', borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '16px' }}>
          <button
            onClick={onClose}
            className="btn-secondary"
          >
            Close
          </button>
          <button
            onClick={() => {
              onClose();
              if (onEdit) onEdit(student);
            }}
            className="btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <Edit2 size={14} /> Edit Profile
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdminStudentDetails;
