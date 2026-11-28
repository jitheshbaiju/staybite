export default function ChatHeader({
  title,
  subtitle,
  online,
  onClose,
  onBack,
  showBack,
  foodContext
}) {
  return (
    <div className="chat-header-wrapper">
      {/* Top bar: back / avatar / info / close */}
      <div className="chat-header-main-row">
        <div className="chat-header-left">
          {showBack && (
            <button
              type="button"
              className="chat-back-btn"
              onClick={onBack}
              aria-label="Back to conversations list"
              title="Back"
            >
              ←
            </button>
          )}

          <div className="chat-avatar-badge">
            {title?.includes('Bot') || title?.includes('Assistant') ? (
              '🤖'
            ) : (
              <span className="chat-avatar-letter">{title?.charAt(0) || 'H'}</span>
            )}
          </div>

          <div className="chat-header-text">
            <div className="chat-header-title-row">
              <h4 className="chat-header-title">{title || 'StayBite Chat'}</h4>
              <span
                className={`online-indicator-dot${online ? ' is-online' : ' is-offline'}`}
                title={online ? 'Online now' : 'Offline'}
              />
            </div>
            <span className="chat-header-subtitle">
              {online ? '🟢 Online • Quick replies' : subtitle || '⚫ Offline'}
            </span>
          </div>
        </div>

        {/* × Close button — always visible */}
        <button
          type="button"
          className="chat-close-btn-header"
          onClick={onClose}
          aria-label="Close chat window"
          title="Close chat"
        >
          &times;
        </button>
      </div>

      {/* Food item context banner */}
      {foodContext && (
        <div className="chat-context-banner">
          <span className="context-tag-icon">🍲</span>
          <span className="context-food-text">
            Discussing: <strong>{foodContext.name || foodContext}</strong>
            {foodContext.price && ` (₹${foodContext.price})`}
          </span>
        </div>
      )}
    </div>
  )
}
