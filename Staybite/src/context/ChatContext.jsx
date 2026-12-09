import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { getBotReply } from '../data/ChatbotReplies'
import { useAuth } from './AuthContext'
import { useApp } from './AppContext'
import { apiRequest } from '../services/api'

const ChatContext = createContext(null)

const BOT_CONVERSATION = {
  id: 'conv-bot',
  type: 'bot',
  title: 'StayBite Assistant (24/7 FAQ Bot)',
  hostName: 'StayBite Assistant',
  hostEmail: 'bot@staybite.in',
  customerName: 'Customer',
  customerEmail: '',
  online: true,
  lastActive: 'Always online',
  unreadByCustomer: 0,
  unreadByHost: 0,
  lastMessage: 'Welcome to StayBite! How can I help you today?',
  lastUpdated: new Date().toISOString(),
  messages: [
    {
      id: 'msg-b1',
      senderType: 'bot',
      senderName: 'StayBite Bot',
      text: "Welcome to StayBite! Ask me about stays, homemade food, delivery charges, or order tracking. Direct host chat becomes available after your order or booking is confirmed.",
      timestamp: '10:00 AM',
    },
  ],
}

export function ChatProvider({ children }) {
  const { currentUser, isAuthenticated } = useAuth()
  const { stays, stayBookings, foodOrders, refreshUserActivity, showToast } = useApp()
  const [botConversation, setBotConversation] = useState(BOT_CONVERSATION)
  const [hostConversations, setHostConversations] = useState([])
  const [activeConversationId, setActiveConversationId] = useState('conv-bot')
  const [isWidgetOpen, setIsWidgetOpen] = useState(false)

  const loadChats = useCallback(async () => {
    if (!isAuthenticated || !currentUser) return
    try {
      const [list] = await Promise.all([apiRequest('/chats/'), refreshUserActivity()])
      setHostConversations(Array.isArray(list) ? list : [])
    } catch (err) {
      console.error('Failed to load chats:', err)
    }
  }, [isAuthenticated, currentUser, refreshUserActivity])

  useEffect(() => {
    if (!isAuthenticated || !currentUser) return
    let active = true
    Promise.all([apiRequest('/chats/'), refreshUserActivity()])
      .then(([list]) => {
        if (active) setHostConversations(Array.isArray(list) ? list : [])
      })
      .catch((err) => {
        if (active) console.error('Failed to load chats:', err)
      })
    return () => {
      active = false
    }
  }, [isAuthenticated, currentUser, refreshUserActivity])

  const authorizedConversations =
    isAuthenticated && currentUser
      ? hostConversations.filter(
          (conversation) =>
            conversation.customerEmail?.toLowerCase() === currentUser.email?.toLowerCase() ||
            conversation.hostEmail?.toLowerCase() === currentUser.email?.toLowerCase()
        )
      : []
  const conversations = [botConversation, ...authorizedConversations]
  const resolvedActiveConversationId = conversations.some(
    (conversation) => conversation.id === activeConversationId
  )
    ? activeConversationId
    : 'conv-bot'

  const openWidget = () => setIsWidgetOpen(true)
  const closeWidget = () => setIsWidgetOpen(false)
  const toggleWidget = () => setIsWidgetOpen((prev) => !prev)

  const markAsRead = useCallback(
    async (convId, readerType = 'customer') => {
      if (convId === 'conv-bot') {
        setBotConversation((prev) =>
          prev.unreadByCustomer === 0 ? prev : { ...prev, unreadByCustomer: 0 }
        )
        return
      }

      const target = hostConversations.find((c) => c.id === convId)
      const hasUnread =
        target && (readerType === 'host' ? target.unreadByHost > 0 : target.unreadByCustomer > 0)
      if (!hasUnread) return

      setHostConversations((prev) =>
        prev.map((c) => {
          if (c.id !== convId) return c
          return readerType === 'customer'
            ? { ...c, unreadByCustomer: 0 }
            : { ...c, unreadByHost: 0 }
        })
      )

      try {
        await apiRequest(`/chats/${convId}/read/`, {
          method: 'POST',
          body: { readerType },
        })
      } catch (err) {
        console.error('Failed to mark chat as read:', err)
      }
    },
    [hostConversations]
  )

  const selectConversation = useCallback(
    (convId) => {
      setActiveConversationId(convId)
      const conversation = hostConversations.find((item) => item.id === convId)
      const isHost = conversation?.hostEmail?.toLowerCase() === currentUser?.email?.toLowerCase()
      markAsRead(convId, isHost ? 'host' : 'customer')
    },
    [hostConversations, currentUser, markAsRead]
  )

  const startChatWithHost = async ({ orderId, bookingId }, { openWidget = true } = {}) => {
    if (!isAuthenticated || currentUser?.role !== 'Customer') {
      showToast('Direct host chat is available to customers after confirmation.', 'info')
      return null
    }
    try {
      const conv = await apiRequest('/chats/start/', {
        method: 'POST',
        body: {
          orderId: orderId || null,
          bookingId: bookingId || null,
        },
      })

      setHostConversations((prev) => {
        const exists = prev.some((c) => c.id === conv.id)
        if (exists) return prev.map((c) => (c.id === conv.id ? conv : c))
        return [conv, ...prev]
      })

      setActiveConversationId(conv.id)
      if (openWidget) setIsWidgetOpen(true)
      return conv
    } catch (err) {
      console.error('Failed to start chat:', err)
      showToast(err.message || 'Direct chat is not available for this order or booking.', 'error')
      return null
    }
  }

  const confirmedChatTargets =
    isAuthenticated && currentUser?.role === 'Customer'
      ? [
          ...stayBookings
            .filter(
              (booking) =>
                booking.status === 'Accepted' &&
                booking.ownerEmail &&
                booking.customerEmail?.toLowerCase() === currentUser.email?.toLowerCase()
            )
            .map((booking) => ({
              key: `stay-${booking.id}`,
              type: 'stay',
              bookingId: booking.id,
              hostName:
                stays.find((stay) => stay.id === booking.stayId)?.owner?.name || 'Stay Owner',
              hostEmail: booking.ownerEmail,
              referenceName: booking.stayName,
            })),
          ...foodOrders
            .filter(
              (order) =>
                ['Accepted', 'Preparing', 'Ready for Delivery', 'Delivered'].includes(order.status) &&
                order.cookEmail &&
                order.customerEmail?.toLowerCase() === currentUser.email?.toLowerCase()
            )
            .map((order) => {
              const firstItem = order.items?.[0]
              return {
                key: `food-${order.id}`,
                type: 'food',
                orderId: order.id,
                hostName: firstItem?.cookName || 'Home Cook',
                hostEmail: order.cookEmail,
                foodItem: firstItem,
                referenceName:
                  order.items?.map((item) => `${item.quantity}x ${item.name}`).join(', ') ||
                  'Food order',
              }
            }),
        ]
      : []

  const openConfirmedChat = async (target, { openWidget = true } = {}) => {
    const existing = authorizedConversations.find((conversation) =>
      target.bookingId
        ? conversation.bookingId === target.bookingId
        : conversation.orderId === target.orderId
    )
    if (existing) {
      selectConversation(existing.id)
      if (openWidget) setIsWidgetOpen(true)
      return existing
    }
    return startChatWithHost(target, { openWidget })
  }

  const sendMessage = async ({ conversationId, senderType, senderName, text, foodContext }) => {
    if (!text?.trim()) return

    if (conversationId === 'conv-bot') {
      const now = new Date()
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      const userMsg = {
        id: `msg-${Date.now()}`,
        senderType: senderType || 'customer',
        senderName: senderName || 'You',
        text: text.trim(),
        timestamp: timeStr,
        foodContext: foodContext || null,
      }

      setBotConversation((prev) => ({
        ...prev,
        lastMessage: userMsg.text,
        lastUpdated: now.toISOString(),
        messages: [...prev.messages, userMsg],
      }))

      setTimeout(() => {
        const botText = getBotReply(text)
        const botMsg = {
          id: `msg-bot-${Date.now()}`,
          senderType: 'bot',
          senderName: 'StayBite Bot',
          text: botText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
        setBotConversation((prev) => ({
          ...prev,
          lastMessage: botText,
          lastUpdated: new Date().toISOString(),
          messages: [...prev.messages, botMsg],
        }))
      }, 450)
      return
    }

    if (!isAuthenticated) {
      showToast('Please sign in to use direct host chat.', 'info')
      return
    }

    try {
      const res = await apiRequest(`/chats/${conversationId}/messages/`, {
        method: 'POST',
        body: {
          text: text.trim(),
          senderType: senderType || 'customer',
          foodContext: foodContext || null,
        },
      })
      if (res?.conversation) {
        setHostConversations((prev) =>
          prev.map((c) => (c.id === conversationId ? res.conversation : c))
        )
      }
    } catch (err) {
      console.error('Failed to send message:', err)
      showToast(err.message || 'Message could not be sent.', 'error')
    }
  }

  const replyAsHost = async ({ conversationId, text, hostName = 'Home Cook' }) => {
    await sendMessage({
      conversationId,
      senderType: 'host',
      senderName: hostName,
      text,
    })
  }

  const activeConversation =
    conversations.find((c) => c.id === resolvedActiveConversationId) || conversations[0]

  return (
    <ChatContext.Provider
      value={{
        conversations,
        confirmedChatTargets,
        activeConversationId: resolvedActiveConversationId,
        activeConversation,
        isWidgetOpen,
        openWidget,
        closeWidget,
        toggleWidget,
        selectConversation,
        startChatWithHost,
        openConfirmedChat,
        sendMessage,
        replyAsHost,
        markAsRead,
        refreshChats: loadChats,
      }}
    >
      {children}
    </ChatContext.Provider>
  )
}

export function useChat() {
  const context = useContext(ChatContext)
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider')
  }
  return context
}
