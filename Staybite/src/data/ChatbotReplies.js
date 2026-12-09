// Automatic Chatbot Replies & FAQ Knowledge Base for StayBite

export const BOT_FAQS = [
  {
    keywords: ['hello', 'hi', 'hey', 'greetings', 'namaste'],
    reply: 'Welcome to StayBite! Ask me about food availability, delivery charges, stays, or order tracking. Direct host chat is available only after your food order is accepted or your stay booking is accepted.'
  },
  {
    keywords: ['food available', 'available today', 'is food available', 'today menu'],
    reply: "Please select a food host to check today's food availability and daily batch portions. Each home cook prepares fresh limited batches daily!"
  },
  {
    keywords: ['delivery charge', 'delivery cost', 'shipping', 'delivery fee', 'free delivery'],
    reply: "Delivery charges depend on the food host and delivery location. Orders above ₹300 usually enjoy Free Delivery! Self-pickup is always 100% free."
  },
  {
    keywords: ['track', 'order status', 'my order', 'where is my food'],
    reply: "Open 'My Orders' from the top navigation to check your latest live order status (Pending, Accepted, Preparing, Ready, Delivered)."
  },
  {
    keywords: ['contact', 'food host', 'talk to cook', 'chef', 'home cook', 'reach cook'],
    reply: 'I can answer general questions here. Direct chat with a food host becomes available after your order is accepted, and chat with a stay owner becomes available after your booking is accepted.'
  },
  {
    keywords: ['stay', 'accommodation', 'pg', 'hostel', 'room', 'rent'],
    reply: "StayBite offers verified, zero-brokerage PGs, hostels, and shared apartments for students and working professionals. Explore them on the 'Find Stays' page!"
  },
  {
    keywords: ['vegetarian', 'veg', 'non-veg', 'jain', 'halal', 'diet'],
    reply: "Our home cooks prepare both 100% Pure Vegetarian and Non-Vegetarian dishes in separate home cookware. Check the dietary badge on each dish."
  },
  {
    keywords: ['register as cook', 'join cook', 'sell food', 'become a host'],
    reply: "Are you a housewife, home cook, or senior citizen? You can join StayBite for free by registering as a 'Home Cook' to list your dishes and earn from home!"
  },
  {
    keywords: ['hygiene', 'clean', 'safety', 'safe food'],
    reply: "All StayBite home cooks are verified neighborhood residents preparing meals in clean home kitchens using fresh farm ingredients and pure oils with zero commercial preservatives."
  }
]

export const BOT_FALLBACK_REPLY =
  "I couldn't understand your question. Try rephrasing it or use our Contact page for support. Direct host chat is available only after an order or booking is accepted."

export const QUICK_PROMPTS = [
  'Is food available today?',
  'What is the delivery charge?',
  'How can I track my order?',
  'How can I contact the food host?',
  'Are meals 100% homemade and hygienic?'
]

export function getBotReply(userMessage) {
  const normalized = userMessage.trim().toLowerCase()

  for (const faq of BOT_FAQS) {
    for (const kw of faq.keywords) {
      if (normalized.includes(kw)) {
        return faq.reply
      }
    }
  }

  return BOT_FALLBACK_REPLY
}
