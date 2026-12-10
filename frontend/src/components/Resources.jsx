import { useState, useEffect } from 'react';
import {
  BookOpen,
  Search,
  Plus,
  ExternalLink,
  Edit2,
  Trash2,
  X,
  AlertCircle,
} from 'lucide-react';
import {
  getResources,
  createResource,
  updateResource,
  deleteResource,
} from '../services/resourceService';
import { getCurrentStudent } from '../services/authService';
import { PageHeader, AlertBanner, EmptyState } from './ui/PortalUI';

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

function Resources({ isAdmin = false }) {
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
    <section className="career-section page-fade-in">
      <PageHeader
        eyebrow="Curated Knowledge Base"
        eyebrowIcon={BookOpen}
        title="Learning Resources & Portals"
        description="Explore vetted documentation, tutorials, and open practice guides stored in MySQL."
        actions={
          canManageResources && (
            <button type="button" className="btn-primary btn-sm" onClick={handleOpenAddModal}>
              <Plus size={15} /> Contribute Resource
            </button>
          )
        }
      />

      <AlertBanner variant="success" message={successMessage} />
      <AlertBanner variant="error" message={errorMessage} />

      {/* Search & Category Filter Toolbar */}
      <div className="toolbar-card">
        <div className="input-with-icon">
          <Search size={17} className="input-icon" />
          <input
            type="text"
            placeholder="Search resources by topic, keyword, or language (e.g. React, Spring Boot, DSA)..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{ paddingRight: searchQuery ? '40px' : '14px' }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="password-toggle-btn"
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="filter-pills-row">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`filter-pill-btn ${activeCategory === cat ? 'active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Resources Grid */}
      {loading ? (
        <EmptyState loading title="Loading learning resources from MySQL..." />
      ) : filteredResources.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No matching resources found"
          description="Try searching another term or selecting a different category filter."
        />
      ) : (
        <div className="cards-grid-auto">
          {filteredResources.map(res => (
            <div key={res.id} className="academic-card interactive card-flex-col">
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', gap: '8px' }}>
                  <span className="pill-badge blue" style={{ fontSize: '11px' }}>
                    {res.category || 'General'}
                  </span>
                  {canManageResources && (
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(res)}
                        className="btn-ghost-icon"
                        title="Edit resource"
                        aria-label={`Edit ${res.title}`}
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(res)}
                        className="btn-ghost-icon"
                        title="Delete resource"
                        aria-label={`Delete ${res.title}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}
                </div>

                <h3 style={{ fontSize: '17px', marginBottom: '8px' }}>{res.title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '13.5px', lineHeight: 1.55 }}>
                  {res.description}
                </p>
              </div>

              <a
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn feature-btn-resources btn-sm"
                style={{ width: '100%' }}
              >
                Visit Learning Portal <ExternalLink size={14} />
              </a>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal (Admin only) */}
      {canManageResources && isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-card" style={{ maxWidth: '520px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingId ? 'Edit Resource' : 'Contribute New Resource'}</h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="modal-close-btn"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {modalError && (
              <div className="auth-alert error">
                <div className="alert-banner-content">
                  <AlertCircle size={16} />
                  <span>{modalError}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label>Resource Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Official React Documentation"
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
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

              <div className="form-group">
                <label>URL / Destination Link *</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={formData.url}
                  onChange={e => setFormData({ ...formData, url: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Brief Description *</label>
                <textarea
                  rows="3"
                  placeholder="What makes this study material or documentation valuable?"
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </div>

              <div className="modal-actions-row">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? 'Saving to MySQL...' : editingId ? 'Save Changes' : 'Add Resource'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal (Admin only) */}
      {canManageResources && deleteTarget && (
        <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="modal-card" style={{ maxWidth: '440px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ color: 'var(--danger)' }}>Confirm Deletion</h3>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="modal-close-btn"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.55 }}>
              Are you sure you want to remove <strong>&quot;{deleteTarget.title}&quot;</strong> from the MySQL database? This action cannot be undone.
            </p>
            <div className="modal-actions-row">
              <button type="button" className="btn-secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button type="button" className="btn-danger" onClick={handleConfirmDelete} disabled={deleting}>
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
