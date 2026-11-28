import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { getBotReply } from '../data/ChatbotReplies'
import { useAuth } from './AuthContext'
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
      text: "Welcome to StayBite! How can I help you? You can ask about today's homemade food, delivery charges, or chat with our verified home cooks directly.",
      timestamp: '10:00 AM',
    },
  ],
}

export function ChatProvider({ children }) {
  const { currentUser, isAuthenticated } = useAuth()

  const [verifiedHosts, setVerifiedHosts] = useState([])
  const [botConversation, setBotConversation] = useState(BOT_CONVERSATION)
  const [hostConversations, setHostConversations] = useState([])
  const [activeConversationId, setActiveConversationId] = useState('conv-bot')
  const [isWidgetOpen, setIsWidgetOpen] = useState(false)

  useEffect(() => {
    let active = true
    apiRequest('/hosts/', { auth: false })
      .then((list) => {
        if (active && Array.isArray(list)) setVerifiedHosts(list)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const loadChats = useCallback(async () => {
    if (!isAuthenticated || !currentUser || currentUser.role === 'Property Owner') {
      setHostConversations([])
      return
    }
    try {
      const list = await apiRequest('/chats/')
      setHostConversations(Array.isArray(list) ? list : [])
    } catch {
      setHostConversations([])
    }
  }, [isAuthenticated, currentUser])

  useEffect(() => {
    if (!isAuthenticated || !currentUser || currentUser.role === 'Property Owner') return
    let active = true
    apiRequest('/chats/')
      .then((list) => {
        if (active) setHostConversations(Array.isArray(list) ? list : [])
      })
      .catch(() => {
        if (active) setHostConversations([])
      })
    return () => {
      active = false
    }
  }, [isAuthenticated, currentUser])

  const conversations =
    isAuthenticated && currentUser && currentUser.role !== 'Property Owner'
      ? [botConversation, ...hostConversations]
      : [botConversation]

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
      } catch {
        // ignore read sync error
      }
    },
    [hostConversations]
  )

  const selectConversation = (convId) => {
    setActiveConversationId(convId)
    markAsRead(convId, 'customer')
  }

  const startChatWithHost = async ({ hostName, hostEmail, foodItem, orderId }) => {
    if (!isAuthenticated) return null
    try {
      const conv = await apiRequest('/chats/start/', {
        method: 'POST',
        body: {
          hostName,
          hostEmail,
          foodItem: foodItem ? { name: foodItem.name, price: foodItem.price } : null,
          orderId: orderId || null,
        },
      })

      setHostConversations((prev) => {
        const exists = prev.some((c) => c.id === conv.id)
        if (exists) return prev.map((c) => (c.id === conv.id ? conv : c))
        return [conv, ...prev]
      })

      setActiveConversationId(conv.id)
      setIsWidgetOpen(true)
      return conv
    } catch (err) {
      console.error('Failed to start chat:', err)
      return null
    }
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
    conversations.find((c) => c.id === activeConversationId) || conversations[0]

  return (
    <ChatContext.Provider
      value={{
        conversations,
        activeConversationId,
        activeConversation,
        isWidgetOpen,
        openWidget,
        closeWidget,
        toggleWidget,
        selectConversation,
        startChatWithHost,
        sendMessage,
        replyAsHost,
        markAsRead,
        verifiedHosts,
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
