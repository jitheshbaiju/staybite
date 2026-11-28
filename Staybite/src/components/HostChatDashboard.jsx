import { useState, useRef, useEffect } from 'react'
import { useChat } from '../context/ChatContext'
import { useAuth } from '../context/AuthContext'
import ChatMessage from './ChatMessage'

const HOST_QUICK_REPLIES = [
  'Yes, this dish is freshly prepared and available today!',
  'We have started cooking your meal now. Warm and fresh!',
  'Your food package is ready for pickup / delivery.',
  'Packed with mild spices, extra chutney and rasam as requested.'
]

export default function HostChatDashboard() {
  const { conversations, replyAsHost, markAsRead } = useChat()
  const { currentUser } = useAuth()
  const [selectedConvId, setSelectedConvId] = useState(null)
  const [replyText, setReplyText] = useState('')
  const messagesEndRef = useRef(null)

  const hostEmail = currentUser?.email || 'cook@staybite.demo'

  // Filter conversations intended for this cook
  const hostConversations = conversations.filter(
    (c) =>
      c.type === 'host' &&
      (!c.hostEmail || c.hostEmail?.toLowerCase() === hostEmail?.toLowerCase() || currentUser?.role === 'Admin')
  )

  const currentConv =
    hostConversations.find((c) => c.id === selectedConvId) || hostConversations[0]

  useEffect(() => {
    if (currentConv?.id) {
      markAsRead(currentConv.id, 'host')
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [currentConv?.id, currentConv?.messages?.length, markAsRead])

  const handleSendReply = (e) => {
    e?.preventDefault()
    if (!replyText.trim() || !currentConv) return

    replyAsHost({
      conversationId: currentConv.id,
      text: replyText.trim(),
      hostName: currentUser?.name || 'Home Cook'
    })
    setReplyText('')
  }

  const handleQuickTemplate = (template) => {
    if (!currentConv) return
    replyAsHost({
      conversationId: currentConv.id,
      text: template,
      hostName: currentUser?.name || 'Home Cook'
    })
  }

  return (
    <div className="host-chat-dashboard-card">
      <div className="host-chat-layout">
        {/* Left Column: Customer Conversations List */}
        <div className="host-chat-sidebar">
          <div className="host-sidebar-header">
            <h4>Customer Inquiries ({hostConversations.length})</h4>
            <span className="text-muted small">Direct customer messages</span>
          </div>

          <div className="host-conversations-list">
            {hostConversations.length > 0 ? (
              hostConversations.map((conv) => {
                const isSelected = currentConv?.id === conv.id
                const unread = conv.unreadByHost || 0

                return (
                  <div
                    key={conv.id}
                    className={`host-conv-item ${isSelected ? 'selected' : ''}`}
                    onClick={() => {
                      setSelectedConvId(conv.id)
                      markAsRead(conv.id, 'host')
                    }}
                  >
                    <div className="host-conv-avatar">
                      {conv.customerName?.charAt(0) || 'C'}
                    </div>
                    <div className="host-conv-meta">
                      <div className="host-conv-top">
                        <span className="customer-name">{conv.customerName}</span>
                        <span className="msg-time">
                          {conv.messages[conv.messages.length - 1]?.timestamp || 'Recent'}
                        </span>
                      </div>

                      {conv.foodItem && (
                        <span className="food-tag-pill">
                          🍲 {conv.foodItem.name}
                        </span>
                      )}

                      <div className="host-conv-bottom">
                        <p className="last-msg-snippet">
                          {conv.lastMessage || 'No messages yet'}
                        </p>
                        {unread > 0 && <span className="unread-pill">{unread}</span>}
                      </div>
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="empty-subtext p-3 text-center">
                No customer inquiries received yet.
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Active Conversation Messages & Reply Box */}
        <div className="host-chat-content">
          {currentConv ? (
            <>
              {/* Header */}
              <div className="host-chat-content-header">
                <div className="header-customer-info">
                  <div className="customer-avatar-badge">
                    {currentConv.customerName?.charAt(0) || 'C'}
                  </div>
                  <div>
                    <h4 className="customer-title">{currentConv.customerName}</h4>
                    <span className="customer-email-sub">{currentConv.customerEmail}</span>
                  </div>
                </div>

                {currentConv.foodItem && (
                  <div className="item-inquiry-box">
                    <span className="inquiry-label">Inquiring About:</span>
                    <strong className="inquiry-item-name">
                      {currentConv.foodItem.name} (₹{currentConv.foodItem.price})
                    </strong>
                  </div>
                )}
              </div>

              {/* Messages Area */}
              <div className="host-chat-messages-scroll">
                {currentConv.messages.map((msg) => (
                  <ChatMessage
                    key={msg.id}
                    message={msg}
                    isCurrentUser={msg.senderType === 'host'}
                  />
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Template Chips for Cooks */}
              <div className="host-quick-replies-strip">
                <span className="quick-label">⚡ Quick Replies:</span>
                <div className="quick-buttons-row">
                  {HOST_QUICK_REPLIES.map((reply, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="quick-reply-pill"
                      onClick={() => handleQuickTemplate(reply)}
                    >
                      {reply}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reply Input Form */}
              <form onSubmit={handleSendReply} className="host-reply-form">
                <input
                  type="text"
                  className="host-reply-input"
                  placeholder={`Reply to ${currentConv.customerName}...`}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                />
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!replyText.trim()}
                >
                  Send Reply
                </button>
              </form>
            </>
          ) : (
            <div className="host-chat-empty-panel">
              <span className="empty-panel-icon">💬</span>
              <h4>Select a customer inquiry</h4>
              <p>Choose any customer conversation from the list to view questions and reply.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
