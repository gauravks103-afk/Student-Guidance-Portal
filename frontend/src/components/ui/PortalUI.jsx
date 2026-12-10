import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

export function PageHeader({
  eyebrow,
  eyebrowTone = 'sage',
  eyebrowIcon: EyebrowIcon,
  title,
  description,
  actions,
}) {
  const toneClass =
    eyebrowTone === 'olive'
      ? 'olive'
      : eyebrowTone === 'cream' || eyebrowTone === 'amber'
        ? 'amber'
        : eyebrowTone === 'forest'
          ? 'forest'
          : 'sage';

  return (
    <div className="dashboard-header">
      <div>
        {eyebrow && (
          <span className={`section-eyebrow ${toneClass}`}>
            {EyebrowIcon && <EyebrowIcon size={13} />}
            <span>{eyebrow}</span>
          </span>
        )}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="page-nav-buttons">{actions}</div>}
    </div>
  );
}

export function StatCard({ icon: Icon, tone = 'blue', label, value, meta }) {
  return (
    <div className="dash-stat-card">
      {Icon && (
        <div className={`icon-box ${tone}`}>
          <Icon size={20} />
        </div>
      )}
      <div style={{ minWidth: 0, flex: 1 }}>
        <div className="dash-stat-title">{label}</div>
        <div className="dash-stat-val" title={typeof value === 'string' ? value : undefined}>
          {value}
        </div>
        {meta && <div className="dash-stat-sub">{meta}</div>}
      </div>
    </div>
  );
}

export function AlertBanner({ variant = 'info', message, action }) {
  if (!message) return null;

  const Icon =
    variant === 'success'
      ? CheckCircle2
      : variant === 'error'
        ? AlertCircle
        : Info;

  return (
    <div className={`auth-alert ${variant}`} role={variant === 'error' ? 'alert' : 'status'}>
      <div className="alert-banner-content">
        <Icon size={18} style={{ flexShrink: 0 }} />
        <span>{message}</span>
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, loading = false, action }) {
  return (
    <div className="empty-state-card">
      {loading ? (
        <div className="loading-spinner" aria-hidden="true" />
      ) : (
        Icon && (
          <div className="empty-state-icon-wrap">
            <Icon size={28} />
          </div>
        )
      )}
      {title && <h3>{title}</h3>}
      {description && <p className="empty-state-desc">{description}</p>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}
