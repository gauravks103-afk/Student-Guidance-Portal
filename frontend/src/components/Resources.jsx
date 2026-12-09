import { useState, useEffect } from 'react';
import {
  BookOpen,
  Search,
  Plus,
  ExternalLink,
  Edit2,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import {
  getResources,
  createResource,
  updateResource,
  deleteResource,
} from '../services/resourceService';
import { getCurrentStudent } from '../services/authService';

const CATEGORIES = [
  'All',
  'Programming',
  'Web Development',
  'Data Structures',
  'Database',
  'AI / Machine Learning',
  'Cloud Computing',
  'Cyber Security',
  'Soft Skills',
];

const EMPTY_RESOURCE_FORM = {
  title: '',
  description: '',
  category: 'Programming',
  url: '',
};

function Resources({ setPage, isAdmin = false }) {
  const canManageResources = Boolean(isAdmin || getCurrentStudent()?.role === 'ROLE_ADMIN');
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Add/Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_RESOURCE_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      setLoading(true);
      setErrorMessage('');
      try {
        const data = await getResources(activeCategory);
        if (isMounted) setResources(Array.isArray(data) ? data : []);
      } catch (err) {
        if (isMounted) setErrorMessage(err.message || 'Failed to load resources from MySQL.');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    load();
    return () => { isMounted = false; };
  }, [activeCategory]);

  function showSuccess(msg) {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 4500);
  }

  function handleOpenAddModal() {
    setEditingId(null);
    setFormData(EMPTY_RESOURCE_FORM);
    setModalError('');
    setIsModalOpen(true);
  }

  function handleOpenEditModal(res) {
    setEditingId(res.id);
    setFormData({
      title: res.title || '',
      description: res.description || '',
      category: res.category || 'Programming',
      url: res.url || '',
    });
    setModalError('');
    setIsModalOpen(true);
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    setModalError('');

    if (!formData.title.trim() || !formData.url.trim() || !formData.description.trim()) {
      setModalError('Title, description, and URL are required.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        const updated = await updateResource(editingId, formData);
        setResources(prev => prev.map(r => (r.id === editingId ? { ...r, ...updated } : r)));
        showSuccess(`Resource "${updated.title}" updated successfully! ✨`);
      } else {
        const created = await createResource(formData);
        setResources(prev => [created, ...prev]);
        showSuccess(`Resource "${created.title}" added to MySQL! 🎉`);
      }
      setIsModalOpen(false);
      setFormData(EMPTY_RESOURCE_FORM);
      setEditingId(null);
    } catch (err) {
      setModalError(err.message || 'Failed to save resource.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteResource(deleteTarget.id);
      setResources(prev => prev.filter(r => r.id !== deleteTarget.id));
      showSuccess(`Resource "${deleteTarget.title}" was removed from MySQL.`);
      setDeleteTarget(null);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to delete resource.');
    } finally {
      setDeleting(false);
    }
  }

  const filteredResources = resources.filter(r => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (r.title && r.title.toLowerCase().includes(q)) ||
      (r.description && r.description.toLowerCase().includes(q)) ||
      (r.category && r.category.toLowerCase().includes(q))
    );
  });

  return (
    <section className="career-section">
      {/* Top Bar */}
      <div className="profile-top-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
        <div className="page-nav-buttons" style={{ display: 'flex', gap: '10px' }}>
          <button className="back-btn" onClick={() => setPage('home')}>
            <ArrowLeft size={16} /> Back to Home
          </button>
          <button className="back-btn" onClick={() => setPage(canManageResources ? 'admin-dashboard' : 'dashboard')}>
            📊 Dashboard
          </button>
        </div>

        {canManageResources && (
          <button
            className="btn-primary"
            onClick={handleOpenAddModal}
            style={{ padding: '8px 18px', fontSize: '13.5px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <Plus size={16} /> Contribute Resource
          </button>
        )}
      </div>

      {/* Main Heading */}
      <div className="career-heading" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(59, 130, 246, 0.12)', border: '1px solid rgba(59, 130, 246, 0.25)', color: '#60a5fa', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 600, marginBottom: '8px' }}>
          <BookOpen size={13} /> CURATED KNOWLEDGE BASE
        </div>
        <h1 style={{ fontSize: '28px', color: '#f8fafc', margin: '4px 0 8px 0' }}>Learning Resources & Portals</h1>
        <p style={{ color: '#94a3b8', fontSize: '15px' }}>
          Explore vetted documentation, practice sandboxes, and learning guides stored in MySQL database.
        </p>
      </div>

      {/* Alerts */}
      {successMessage && (
        <div className="auth-alert success" style={{ marginBottom: '20px' }}>
          <CheckCircle2 size={18} />
          <span>{successMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div className="auth-alert error" style={{ marginBottom: '20px' }}>
          <AlertCircle size={18} />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '20px', backdropFilter: 'blur(16px)', marginBottom: '28px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Search Bar */}
        <div style={{ position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          <input
            type="text"
            placeholder="Search resources by topic, keyword, or language (e.g. React, Spring Boot, DSA)..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '12px 16px 12px 46px',
              background: 'rgba(15, 23, 42, 0.6)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '10px',
              color: '#f8fafc',
              fontSize: '14px',
              outline: 'none',
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Category Filter Pills */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              style={{
                background: activeCategory === cat ? 'linear-gradient(135deg, #2563eb, #1d4ed8)' : 'rgba(15, 23, 42, 0.6)',
                border: activeCategory === cat ? '1px solid #3b82f6' : '1px solid rgba(255, 255, 255, 0.08)',
                color: activeCategory === cat ? '#ffffff' : '#94a3b8',
                padding: '6px 14px',
                borderRadius: '20px',
                fontSize: '12.5px',
                fontWeight: activeCategory === cat ? 600 : 400,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Resources Cards Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'rgba(15, 23, 42, 0.6)', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <div style={{ fontSize: '28px', marginBottom: '8px' }}>⏳</div>
          <h4 style={{ color: '#e2e8f0', margin: 0 }}>Querying learning resources from MySQL...</h4>
        </div>
      ) : filteredResources.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '50px 20px', background: 'rgba(15, 23, 42, 0.6)', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <BookOpen size={40} color="#64748b" style={{ margin: '0 auto 12px auto' }} />
          <h4 style={{ color: '#f8fafc', margin: '0 0 6px 0' }}>No matching resources found</h4>
          <p style={{ color: '#94a3b8', fontSize: '13.5px', margin: 0 }}>
            Try searching a different term or select another category filter.
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
          {filteredResources.map(res => (
            <div
              key={res.id}
              style={{
                background: 'rgba(15, 23, 42, 0.75)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '16px',
                padding: '22px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '16px',
                backdropFilter: 'blur(12px)',
                transition: 'transform 0.2s ease, border-color 0.2s ease',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ fontSize: '11px', color: '#60a5fa', background: 'rgba(59, 130, 246, 0.12)', padding: '2px 8px', borderRadius: '10px', fontWeight: 600 }}>
                    {res.category || 'General'}
                  </span>
                  {canManageResources && (
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(res)}
                        style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', padding: '4px' }}
                        title="Edit resource"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(res)}
                        style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', padding: '4px' }}
                        title="Delete resource"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}
                </div>

                <h3 style={{ fontSize: '17px', color: '#f8fafc', fontWeight: 700, margin: '0 0 8px 0' }}>
                  {res.title}
                </h3>
                <p style={{ color: '#94a3b8', fontSize: '13.5px', lineHeight: 1.5, margin: 0 }}>
                  {res.description}
                </p>
              </div>

              <div>
                <a
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    width: '100%',
                    padding: '9px',
                    fontSize: '13px',
                    textDecoration: 'none',
                  }}
                >
                  Visit Learning Portal <ExternalLink size={14} />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal (Admin only) */}
      {canManageResources && isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(3, 7, 18, 0.8)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ background: '#0b1329', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '16px', maxWidth: '520px', width: '100%', padding: '28px', boxShadow: '0 20px 50px rgba(0,0,0,0.6)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '18px', color: '#f8fafc', margin: 0 }}>
                {editingId ? 'Edit Resource' : 'Contribute New Resource'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {modalError && (
              <div className="auth-alert error" style={{ marginBottom: '16px' }}>
                <AlertCircle size={16} />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label>Resource Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Official React Documentation"
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label>Category *</label>
                <select
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                >
                  {CATEGORIES.filter(c => c !== 'All').map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label>URL / Destination Link *</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={formData.url}
                  onChange={e => setFormData({ ...formData, url: e.target.value })}
                  required
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label>Brief Description *</label>
                <textarea
                  rows="3"
                  placeholder="What makes this study material or documentation valuable?"
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={submitting}
                >
                  {submitting ? 'Saving to MySQL...' : editingId ? 'Save Changes' : 'Add Resource'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal (Admin only) */}
      {canManageResources && deleteTarget && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(3, 7, 18, 0.8)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ background: '#0b1329', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '16px', maxWidth: '440px', width: '100%', padding: '24px' }}>
            <h3 style={{ fontSize: '18px', color: '#f8fafc', margin: '0 0 10px 0' }}>Confirm Deletion</h3>
            <p style={{ color: '#94a3b8', fontSize: '14px', margin: '0 0 20px 0', lineHeight: 1.5 }}>
              Are you sure you want to remove <strong>"{deleteTarget.title}"</strong> from the MySQL database? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                style={{ background: '#ef4444', color: '#ffffff', border: 'none', borderRadius: '8px', padding: '8px 16px', fontSize: '13.5px', fontWeight: 600, cursor: 'pointer' }}
              >
                {deleting ? 'Deleting...' : 'Delete Resource'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Resources;
