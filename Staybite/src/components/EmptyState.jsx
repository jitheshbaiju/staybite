import { Link } from 'react-router-dom'

export default function EmptyState({
  title = 'No items found',
  description = 'Try adjusting your filters or search terms to find what you need.',
  actionText = 'Browse All Stays',
  actionLink = '/accommodation',
  onAction,
  icon
}) {
  return (
    <div className="empty-state-card">
      <div className="empty-state-icon">
        {icon || (
          <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            <line x1="8" y1="11" x2="14" y2="11"></line>
          </svg>
        )}
      </div>
      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-desc">{description}</p>
      {onAction ? (
        <button type="button" className="btn btn-primary" onClick={onAction}>
          {actionText}
        </button>
      ) : actionLink ? (
        <Link to={actionLink} className="btn btn-primary">
          {actionText}
        </Link>
      ) : null}
    </div>
  )
}
