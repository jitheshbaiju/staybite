import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useChat } from '../context/ChatContext'
import { useAuth } from '../context/AuthContext'
import ChatHeader from './ChatHeader'
import ChatMessage from './ChatMessage'
import ChatInput from './ChatInput'
import ChatList from './ChatList'

export default function ChatbotWidget() {
  const {
    conversations,
    activeConversation,
    activeConversationId,
    isWidgetOpen,
    openWidget,
    closeWidget,
    selectConversation,
    sendMessage
  } = useChat()

  const { currentUser, isAuthenticated } = useAuth()
  const [viewMode, setViewMode] = useState('chat') // 'chat' | 'list'
  const [guestPromptVisible, setGuestPromptVisible] = useState(false)
  const messagesEndRef = useRef(null)

  // Determine role-based access:
  // Customers & Home Cooks can use the widget; Property Owners and Admins too.
  // Guests (not logged in) cannot.
  const canUseChat = isAuthenticated && !!currentUser

  // Calculate unread count (only relevant for logged-in users)
  const totalUnread = canUseChat
    ? conversations.reduce((sum, c) => sum + (c.unreadByCustomer || 0), 0)
    : 0

  // Hide guest prompt automatically when user is now authenticated or widget opens
  // We derive this at render time instead of using effects to avoid cascading renders.
  const shouldShowGuestPrompt = !canUseChat && guestPromptVisible && !isWidgetOpen

  // Auto-scroll to latest message
  useEffect(() => {
    if (isWidgetOpen && viewMode === 'chat') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [activeConversation?.messages, isWidgetOpen, viewMode])

  const handleLauncherClick = () => {
    if (!canUseChat) {
      // Toggle the guest prompt tooltip
      setGuestPromptVisible((prev) => !prev)
      return
    }
    // Toggle chat window open/closed
    if (isWidgetOpen) {
      closeWidget()
    } else {
      openWidget()
    }
  }

  const handleCloseGuestPrompt = () => setGuestPromptVisible(false)

  const handleSendMessage = (text) => {
    if (!canUseChat) return
    sendMessage({
      conversationId: activeConversationId,
      senderType: 'customer',
      senderName: currentUser?.name || 'Customer',
      text
    })
  }

  const handleSelectConversationFromList = (convId) => {
    selectConversation(convId)
    setViewMode('chat')
  }

  const handleCloseWidget = () => {
    closeWidget()
    // Do NOT clear messages, do NOT log out, just close the window.
  }

  return (
    <div className="chatbot-widget-root" aria-live="polite">

      {/* ── Floating Launcher Button ───────────────────────────────────── */}
      <button
        type="button"
        className={`chatbot-floating-launcher${isWidgetOpen ? ' launcher-active' : ''}`}
        onClick={handleLauncherClick}
        aria-label={
          canUseChat
            ? isWidgetOpen ? 'Close StayBite Chat' : 'Open StayBite Chat'
            : 'Login required to chat'
        }
        title={
          canUseChat
            ? 'StayBite Chat & Host Messenger'
            : 'Login or Register to chat'
        }
      >
        <div className="launcher-icon-inner">
          {/* Chat bubble icon */}
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </div>

        {/* Unread badge — only for logged-in users */}
        {canUseChat && totalUnread > 0 && !isWidgetOpen && (
          <span className="launcher-unread-badge" aria-label={`${totalUnread} unread messages`}>
            {totalUnread > 9 ? '9+' : totalUnread}
          </span>
        )}

        {/* Pulse ring animation (only shown when closed) */}
        {!isWidgetOpen && <span className="launcher-pulse-ring" />}
      </button>

      {/* ── Guest Login Prompt Tooltip ─────────────────────────────────── */}
      {shouldShowGuestPrompt && (
        <div className="guest-login-prompt" role="dialog" aria-modal="false" aria-label="Login required">
          <button
            type="button"
            className="guest-prompt-close"
            onClick={handleCloseGuestPrompt}
            aria-label="Close prompt"
          >
            &times;
          </button>

          <div className="guest-prompt-icon">🔒</div>
          <p className="guest-prompt-title">Login Required</p>
          <p className="guest-prompt-desc">
            Please Login or Register to use StayBite Chat.
          </p>

          <div className="guest-prompt-actions">
            <Link to="/login" className="btn btn-primary guest-auth-btn" onClick={handleCloseGuestPrompt}>
              Login
            </Link>
            <Link to="/register" className="btn btn-outline guest-auth-btn" onClick={handleCloseGuestPrompt}>
              Register
            </Link>
          </div>
        </div>
      )}

      {/* ── Floating Chat Window (only for logged-in users) ────────────── */}
      {canUseChat && isWidgetOpen && (
        <div className="chatbot-window-box" role="dialog" aria-modal="true" aria-label="StayBite Chat">

          {viewMode === 'list' ? (
            /* ── Conversations List View ── */
            <div className="chat-window-list-view">
              <div className="chat-list-top-bar">
                <div className="chat-list-top-left">
                  <span className="chat-window-brand-icon">💬</span>
                  <div>
                    <span className="chat-window-brand">StayBite Chat</span>
                    <span className="chat-window-brand-sub">Select a conversation</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="chat-close-btn"
                  onClick={handleCloseWidget}
                  aria-label="Close chat window"
                  title="Close chat"
                >
                  &times;
                </button>
              </div>
              <ChatList onSelectConversation={handleSelectConversationFromList} />
            </div>

          ) : (
            /* ── Active Chat View ── */
            <div className="chat-window-chat-view">
              {/* Header with close × button */}
              <ChatHeader
                title={activeConversation?.title || activeConversation?.hostName || 'StayBite Chat'}
                subtitle={activeConversation?.lastActive}
                online={activeConversation?.online}
                showBack={true}
                onBack={() => setViewMode('list')}
                onClose={handleCloseWidget}
                foodContext={activeConversation?.foodItem}
              />

              {/* Messages Body */}
              <div className="chat-messages-scroll-area">
                {activeConversation?.messages && activeConversation.messages.length > 0 ? (
                  activeConversation.messages.map((msg) => (
                    <ChatMessage
                      key={msg.id}
                      message={msg}
                      isCurrentUser={msg.senderType === 'customer'}
                    />
                  ))
                ) : (
                  <div className="chat-empty-state">
                    <span className="empty-chat-icon">💬</span>
                    <p className="empty-chat-title">No messages yet</p>
                    <p className="empty-chat-subtitle">
                      Ask about food availability, ingredients, delivery, or order status!
                    </p>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input (blocked for Property Owners on host chats) */}
              {currentUser?.role === 'Property Owner' && activeConversation?.type === 'host' ? (
                <div className="chat-role-blocked-notice">
                  🔒 Property Owners cannot send messages to food hosts.
                </div>
              ) : (
                <ChatInput
                  onSendMessage={handleSendMessage}
                  isBot={activeConversation?.type === 'bot'}
                  placeholder={
                    activeConversation?.type === 'bot'
                      ? 'Ask StayBite Bot a question…'
                      : `Message ${activeConversation?.hostName || 'Food Host'}…`
                  }
                />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
