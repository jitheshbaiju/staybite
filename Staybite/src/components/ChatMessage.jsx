export default function ChatMessage({ message, isCurrentUser }) {
  if (!message) return null

  const { senderType, senderName, text, timestamp, foodContext } = message

  // System notice
  if (senderType === 'system') {
    return (
      <div className="chat-system-message">
        <span className="system-message-text">{text}</span>
        {foodContext && (
          <span className="system-food-pill">Discussing: {foodContext}</span>
        )}
      </div>
    )
  }

  const isCustomer = senderType === 'customer'
  const isBot = senderType === 'bot'

  return (
    <div
      className={`chat-message-row ${
        isCurrentUser || isCustomer ? 'is-outgoing message-outgoing' : 'is-incoming message-incoming'
      } ${isBot ? 'is-bot' : ''}`}
    >
      {!isCurrentUser && !isCustomer && (
        <div className={`chat-msg-avatar chat-avatar-mini ${isBot ? 'avatar-bot' : 'avatar-host'}`}>
          {isBot ? '🤖' : senderName?.charAt(0) || 'H'}
        </div>
      )}

      <div className="chat-bubble-container">
        <div className="chat-bubble-header">
          <span className="chat-sender-name bubble-sender-name">
            {isCustomer ? 'You' : isBot ? 'StayBite Bot' : `${senderName} (Home Cook)`}
          </span>
          <span className="chat-msg-time bubble-timestamp">{timestamp}</span>
        </div>

        {foodContext && (
          <div className="chat-msg-food-context bubble-food-badge">
            <span>🍲 {foodContext}</span>
          </div>
        )}

        <div className="chat-bubble-body">
          <p className="chat-msg-text bubble-text">{text}</p>
        </div>
      </div>
    </div>
  )
}
