import { useState } from 'react'
import { QUICK_PROMPTS } from '../data/ChatbotReplies'

export default function ChatInput({ onSendMessage, isBot, placeholder }) {
  const [inputText, setInputText] = useState('')

  const handleSend = (e) => {
    e?.preventDefault()
    if (!inputText.trim()) return
    onSendMessage(inputText)
    setInputText('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleChipClick = (prompt) => {
    onSendMessage(prompt)
  }

  return (
    <div className="chat-input-wrapper">
      {/* Quick Prompts Chips */}
      {isBot && (
        <div className="chat-quick-prompts-bar">
          {QUICK_PROMPTS.map((prompt, idx) => (
            <button
              key={idx}
              type="button"
              className="quick-prompt-chip"
              onClick={() => handleChipClick(prompt)}
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={handleSend} className="chat-form-row">
        <input
          type="text"
          className="chat-text-input"
          placeholder={
            placeholder || (isBot ? 'Ask StayBite Bot a question...' : 'Type a message to food host...')
          }
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button
          type="submit"
          className="chat-send-btn"
          disabled={!inputText.trim()}
          title="Send message"
          aria-label="Send message"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="22" y1="2" x2="11" y2="13"></line>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
          </svg>
        </button>
      </form>
    </div>
  )
}
