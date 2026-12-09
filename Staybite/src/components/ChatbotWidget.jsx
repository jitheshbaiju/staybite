import { useState, useRef, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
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
    sendMessage,
    openConfirmedChat,
    refreshChats,
  } = useChat()

  const { currentUser, isAuthenticated, authLoading } = useAuth()
  const { pathname } = useLocation()
  const [viewMode, setViewMode] = useState('chat') // 'chat' | 'list'
  const messagesEndRef = useRef(null)

  const totalUnread = isAuthenticated
    ? conversations.reduce((sum, conversation) => {
        const isHost =
          conversation.hostEmail?.toLowerCase() === currentUser?.email?.toLowerCase()
        return sum + (isHost ? conversation.unreadByHost || 0 : conversation.unreadByCustomer || 0)
      }, 0)
    : 0

  // Auto-scroll to latest message
  useEffect(() => {
    if (isWidgetOpen && viewMode === 'chat') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [activeConversation?.messages, isWidgetOpen, viewMode])

  useEffect(() => {
    if (activeConversationId !== 'conv-bot') setViewMode('chat')
  }, [activeConversationId])

  const handleLauncherClick = () => {
    if (isWidgetOpen) {
      closeWidget()
    } else {
      selectConversation('conv-bot')
      setViewMode('chat')
      openWidget()
    }
  }

  const handleSendMessage = (text) => {
    sendMessage({
      conversationId: activeConversation?.id || activeConversationId,
      senderType: 'customer',
      senderName: currentUser?.name || 'Guest',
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

  if (!isAuthenticated || authLoading || ['/chat', '/chat/'].includes(pathname)) return null

  return (
    <div className="chatbot-widget-root" aria-live="polite">

      {/* ── Floating Launcher Button ───────────────────────────────────── */}
      <button
        type="button"
        className={`chatbot-floating-launcher${isWidgetOpen ? ' launcher-active' : ''}`}
        onClick={handleLauncherClick}
        aria-label={isWidgetOpen ? 'Close StayBite Chat' : 'Open StayBite Chatbot'}
        title="StayBite Chatbot and confirmed host chats"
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
        {isAuthenticated && totalUnread > 0 && !isWidgetOpen && (
          <span className="launcher-unread-badge" aria-label={`${totalUnread} unread messages`}>
            {totalUnread > 9 ? '9+' : totalUnread}
          </span>
        )}

        {/* Pulse ring animation (only shown when closed) */}
        {!isWidgetOpen && <span className="launcher-pulse-ring" />}
      </button>

      {isWidgetOpen && (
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
              <ChatList
                onSelectConversation={handleSelectConversationFromList}
                onOpenDirectMessage={async (target) => {
                  await openConfirmedChat(target)
                  setViewMode('chat')
                }}
              />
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
                onBack={() => {
                  setViewMode('list')
                  refreshChats()
                }}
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
                      isCurrentUser={
                        activeConversation?.hostEmail?.toLowerCase() ===
                        currentUser?.email?.toLowerCase()
                          ? msg.senderType === 'host'
                          : msg.senderType === 'customer'
                      }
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

              <ChatInput
                onSendMessage={handleSendMessage}
                isBot={activeConversation?.type === 'bot'}
                placeholder={
                  activeConversation?.type === 'bot'
                    ? 'Ask StayBite Bot a question…'
                    : `Message ${activeConversation?.hostName || 'Host'}…`
                }
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
