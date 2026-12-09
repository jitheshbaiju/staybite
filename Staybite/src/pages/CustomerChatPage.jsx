import { useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useChat } from '../context/ChatContext'
import { useAuth } from '../context/AuthContext'
import ChatHeader from '../components/ChatHeader'
import ChatMessage from '../components/ChatMessage'
import ChatInput from '../components/ChatInput'
import ChatList from '../components/ChatList'

export default function CustomerChatPage() {
  const {
    activeConversation,
    activeConversationId,
    selectConversation,
    sendMessage,
    refreshChats,
    openConfirmedChat,
  } = useChat()

  const { currentUser } = useAuth()
  const messagesEndRef = useRef(null)
  const initialized = useRef(false)

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true
      selectConversation('conv-bot')
    }
  }, [selectConversation])

  useEffect(() => {
    refreshChats()
  }, [refreshChats])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeConversation?.messages?.length])

  const handleSendMessage = (text) => {
    sendMessage({
      conversationId: activeConversation?.id || activeConversationId,
      senderType: 'customer',
      senderName: currentUser?.name || 'Customer',
      text
    })
  }

  const isHost =
    activeConversation?.hostEmail?.toLowerCase() === currentUser?.email?.toLowerCase()

  return (
    <div className="page-container customer-chat-page">
      {/* Header Banner */}
      <div className="page-header-banner mb-3">
        <div className="section-tag text-teal">COMMUNICATION CENTER</div>
        <h1 className="page-title">StayBite Messages &amp; Host Chat</h1>
        <p className="page-desc">
          Ask the chatbot anything. Direct host chats open only after an order or stay booking is confirmed.
        </p>
      </div>

      <div className="customer-chat-layout-grid">
        {/* Left: Conversations & Hosts List */}
        <aside className="customer-chat-sidebar">
          <ChatList
            onSelectConversation={selectConversation}
            onOpenDirectMessage={async (target) => {
              const conversation = await openConfirmedChat(target, { openWidget: false })
              if (conversation) selectConversation(conversation.id)
            }}
          />
        </aside>

        {/* Right: Active Chat Window */}
        <main className="customer-chat-main-window">
          {activeConversation ? (
            <div className="active-chat-full-card">
              <ChatHeader
                title={activeConversation.title || activeConversation.hostName}
                subtitle={activeConversation.lastActive}
                online={activeConversation.online}
                foodContext={activeConversation.foodItem}
              />

              <div className="customer-chat-messages-area">
                {activeConversation.messages && activeConversation.messages.length > 0 ? (
                  activeConversation.messages.map((msg) => (
                    <ChatMessage
                      key={msg.id}
                      message={msg}
                      isCurrentUser={isHost ? msg.senderType === 'host' : msg.senderType === 'customer'}
                    />
                  ))
                ) : (
                  <div className="chat-empty-state">
                    <span className="empty-chat-icon">💬</span>
                    <p className="empty-chat-title">No messages yet</p>
                    <p className="empty-chat-subtitle">
                      Ask your questions regarding food, spice preferences, or delivery!
                    </p>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <ChatInput
                onSendMessage={handleSendMessage}
                isBot={activeConversation.type === 'bot'}
                placeholder={
                  activeConversation.type === 'bot'
                    ? 'Ask StayBite Assistant a question...'
                    : `Message ${activeConversation.hostName}...`
                }
              />
            </div>
          ) : (
            <div className="no-chat-selected-card">
              <span className="no-chat-icon">💬</span>
              <h3>No Conversation Selected</h3>
              <p>Select a host from the list or ask a question to our automated bot.</p>
              <Link to="/food" className="btn btn-primary mt-3">
                Browse Homemade Food
              </Link>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
