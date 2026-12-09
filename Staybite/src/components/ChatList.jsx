import { useChat } from '../context/ChatContext'
import { useAuth } from '../context/AuthContext'

export default function ChatList({ onSelectConversation }) {
  const { conversations, activeConversationId, verifiedHosts, startChatWithHost } = useChat()
  const { currentUser } = useAuth()

  // Filter conversations appropriate for this user
  const myConversations = conversations.filter((c) => {
    if (c.type === 'bot') return true
    if (!currentUser) return false  // guests see nothing
    return (
      c.customerEmail?.toLowerCase() === currentUser.email?.toLowerCase() ||
      c.hostEmail?.toLowerCase() === currentUser.email?.toLowerCase()
    )
  })

  return (
    <div className="chat-list-container">
      {/* Search / Header */}
      <div className="chat-list-header">
        <h3 className="chat-list-title">Messages & Food Hosts</h3>
        <span className="chat-list-sub">Instant FAQ Bot & Direct Cook Chats</span>
      </div>

      {/* Conversations List */}
      <div className="chat-conversations-scroll">
        <div className="chat-list-section-title">ACTIVE CONVERSATIONS</div>

        {myConversations.map((conv) => {
          const isActive = conv.id === activeConversationId
          const isBot = conv.type === 'bot'
          const unread = conv.unreadByCustomer || 0

          return (
            <div
              key={conv.id}
              className={`conversation-item ${isActive ? 'active' : ''}`}
              onClick={() => onSelectConversation(conv.id)}
            >
              <div className={`conv-avatar ${isBot ? 'conv-avatar-bot' : 'conv-avatar-host'}`}>
                {isBot ? '🤖' : conv.hostName?.charAt(0) || 'H'}
                {conv.online && <span className="conv-online-dot"></span>}
              </div>

              <div className="conv-details">
                <div className="conv-top-row">
                  <span className="conv-name">{conv.title || conv.hostName}</span>
                  <span className="conv-time">
                    {conv.messages[conv.messages.length - 1]?.timestamp || 'Recent'}
                  </span>
                </div>

                <div className="conv-bottom-row">
                  <p className="conv-last-msg">
                    {conv.lastMessage?.length > 42
                      ? `${conv.lastMessage.slice(0, 42)}...`
                      : conv.lastMessage || 'Click to open chat'}
                  </p>
                  {unread > 0 && <span className="conv-unread-pill">{unread}</span>}
                </div>
              </div>
            </div>
          )
        })}

        {/* Start conversation with other hosts */}
        <div className="chat-list-section-title mt-3">AVAILABLE FOOD HOSTS</div>
        <div className="available-hosts-list">
          {verifiedHosts.map((host, idx) => (
            <div key={idx} className="available-host-row">
              <div className="host-info-brief">
                <div className="host-small-avatar">{host.name.charAt(0)}</div>
                <div>
                  <h5 className="host-row-name">{host.name}</h5>
                  <p className="host-row-kitchen">{host.kitchenName}</p>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-xs btn-outline"
                onClick={() =>
                  startChatWithHost({
                    hostName: host.name,
                    hostEmail: host.email,
                    customer: currentUser
                  })
                }
              >
                Chat
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
