import { useChat } from '../context/ChatContext'
import { useAuth } from '../context/AuthContext'

export default function ChatList({ onSelectConversation, onOpenDirectMessage }) {
  const {
    conversations,
    activeConversationId,
    confirmedChatTargets,
    openConfirmedChat,
  } = useChat()
  const { currentUser } = useAuth()
  const isCustomer = currentUser?.role === 'Customer'
  const botConversation = conversations.find((conversation) => conversation.type === 'bot')
  const directMessages = isCustomer
    ? confirmedChatTargets
    : conversations
        .filter((conversation) => conversation.type === 'host')
        .map((conversation) => ({
          id: conversation.id,
          conversation,
          hostName: conversation.customerName,
          referenceName:
            conversation.foodItem?.name ||
            (conversation.bookingId ? 'Confirmed stay booking' : 'Confirmed food order'),
        }))

  return (
    <div className="chat-list-container">
      <div className="chat-list-header">
        <h3 className="chat-list-title">StayBite Messages</h3>
        <span className="chat-list-sub">Chatbot and confirmed direct messages</span>
      </div>

      <div className="chat-conversations-scroll">
        <div className="chat-list-section-title">AUTOMATED CHATBOT</div>
        {botConversation && (
          <button
            type="button"
            className={`chat-list-item ${activeConversationId === botConversation.id ? 'active' : ''}`}
            onClick={() => onSelectConversation(botConversation.id)}
          >
            <div className="chat-list-avatar-wrapper">
              <div className="chat-list-avatar">🤖</div>
            </div>
            <div className="chat-list-item-content">
              <div className="chat-list-item-top">
                <span className="chat-list-item-name">StayBite Assistant</span>
                <span className="chat-list-item-time">Always available</span>
              </div>
              <div className="chat-list-item-bottom">
                <p className="chat-list-item-snippet">{botConversation.lastMessage}</p>
              </div>
            </div>
          </button>
        )}

        <div className="chat-list-section-title">
          {isCustomer ? 'CONFIRMED BOOKINGS & ORDERS' : 'CONFIRMED DIRECT MESSAGES'}
        </div>
        {directMessages.length > 0 ? (
          directMessages.map((item) => {
            const conversation = item.conversation
            const isActive = conversation
              ? conversation.id === activeConversationId
              : false
            const hostName = item.hostName || conversation?.hostName || 'Host'
            const referenceName =
              item.referenceName ||
              conversation?.foodItem?.name ||
              (conversation?.bookingId ? 'Stay booking' : 'Food order')
            const unread = isCustomer
              ? conversation?.unreadByCustomer || 0
              : conversation?.unreadByHost || 0
            const handleClick = () => {
              if (conversation) {
                onSelectConversation(conversation.id)
              } else if (onOpenDirectMessage) {
                onOpenDirectMessage(item)
              } else {
                openConfirmedChat(item)
              }
            }

            return (
              <button
                key={item.key || item.id}
                type="button"
                className={`chat-list-item ${isActive ? 'active' : ''}`}
                onClick={handleClick}
              >
                <div className="chat-list-avatar-wrapper">
                  <div className="chat-list-avatar">
                    {hostName.charAt(0).toUpperCase()}
                  </div>
                  {conversation?.online && <span className="chat-list-online-dot" />}
                </div>
                <div className="chat-list-item-content">
                  <div className="chat-list-item-top">
                    <span className="chat-list-item-name">{hostName}</span>
                    <span className="chat-list-item-time">
                      {conversation?.messages?.[conversation.messages.length - 1]?.timestamp ||
                        'Confirmed'}
                    </span>
                  </div>
                  <div className="chat-list-item-bottom">
                    <p className="chat-list-item-snippet">
                      {conversation?.lastMessage || referenceName}
                    </p>
                    {unread > 0 && <span className="chat-unread-count-pill">{unread}</span>}
                  </div>
                </div>
              </button>
            )
          })
        ) : (
          <p className="chat-list-empty">
            {isCustomer
              ? 'No confirmed orders or bookings yet.'
              : 'No confirmed customer chats yet.'}
          </p>
        )}
      </div>
    </div>
  )
}
