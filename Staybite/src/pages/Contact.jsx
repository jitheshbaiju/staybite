import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { apiRequest } from '../services/api'

const FAQS = [
  {
    q: 'How does StayBite eliminate brokerage for accommodation?',
    a: 'StayBite directly connects students and renters with property owners. There are no middleman brokers or agencies involved. You negotiate and pay directly to the property owner.'
  },
  {
    q: 'How do I know if the homemade food is hygienic and safe?',
    a: 'Every home cook on StayBite goes through a verification process. Cooks prepare food in standard home kitchens using everyday fresh ingredients, pure oils, and no artificial commercial chemicals.'
  },
  {
    q: 'Can I request customized meals (e.g. Jain food, less oil, less spicy)?',
    a: 'Yes! Add special cooking instructions when placing an order. For general questions, use the chatbot; direct host chat is available after your order is accepted.'
  },
  {
    q: 'How do I register as a Home Cook or Property Owner?',
    a: 'Simply click "Register" on the top navigation bar, select "Home Cook" or "Property Owner" as your role, and fill in your basic details. You can immediately access your dashboard to post listings.'
  }
]

export default function Contact() {
  const { currentUser, isAuthenticated } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [category, setCategory] = useState('Feedback')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [openFaq, setOpenFaq] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setSubmitError('')
    try {
      await apiRequest('/feedback/', {
        method: 'POST',
        auth: isAuthenticated,
        body: {
          name: name || currentUser?.name || '',
          email: email || currentUser?.email || '',
          phone: phone || currentUser?.phone || '',
          category,
          subject,
          message,
        },
      })
      setSubmitted(true)
    } catch (err) {
      setSubmitError(err.message || 'Your message could not be submitted. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const toggleFaq = (idx) => {
    setOpenFaq(openFaq === idx ? null : idx)
  }

  return (
    <div className="page-container contact-page">
      {/* Banner */}
      <div className="page-header-banner text-center max-w-800 mx-auto">
        <div className="section-tag text-teal">GET IN TOUCH</div>
        <h1 className="page-title">We'd Love to Hear From You</h1>
        <p className="page-desc">
          Have questions about a PG, room booking, or homemade food orders? Our team and community support are here to assist.
        </p>
      </div>

      <div className="contact-main-grid mt-4">
        {/* Contact Form */}
        <div className="contact-form-card">
          <h3 className="section-card-title">Send Us a Direct Message</h3>
          <p className="contact-form-sub mb-3">
            Fill out the form below and we will get back to you within 24 hours.
          </p>

          {submitted ? (
            <div className="alert-box alert-success contact-success-box">
              <div className="success-check-circle">✓</div>
              <h4 className="font-bold text-lg mb-1">Message Submitted Successfully!</h4>
              <p>
                Thank you, <strong>{name}</strong>. Your {category.toLowerCase()} about "
                <em>{subject || 'General inquiry'}</em>" has been recorded for the StayBite support team.
              </p>
              <button
                type="button"
                className="btn btn-outline btn-sm mt-3"
                onClick={() => {
                  setSubmitted(false)
                  setName('')
                  setEmail('')
                  setPhone('')
                  setCategory('Feedback')
                  setSubject('')
                  setMessage('')
                }}
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="contact-form">
              <div className="form-grid-2col">
                <div className="form-group">
                  <label className="form-label">Your Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Priya Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="e.g. priya@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-grid-2col">
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input
                    type="tel"
                    className="form-control"
                    placeholder="+91 98765 00000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Message Type</label>
                  <select
                    className="form-control"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option>Complaint</option>
                    <option>Feedback</option>
                    <option>General Inquiry</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Subject</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Booking inquiry or Food partner"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                />
              </div>

              {submitError && <div className="alert-box alert-error">{submitError}</div>}

              <div className="form-group">
                <label className="form-label">Your Message</label>
                <textarea
                  className="form-control"
                  rows="4"
                  placeholder="How can we help you? (e.g. feedback, listing verification, food delivery query)"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                ></textarea>
              </div>

              <button type="submit" className="btn btn-primary btn-lg w-full" disabled={submitting}>
                {submitting ? 'Submitting…' : 'Submit Message'}
              </button>
            </form>
          )}
        </div>

        {/* Contact Info Sidebar */}
        <div className="contact-info-sidebar">
          <div className="info-block-card">
            <h3 className="section-card-title">StayBite Help Center</h3>

            <div className="contact-channel-item">
              <div className="channel-icon bg-navy-light">📍</div>
              <div>
                <strong>Headquarters Address</strong>
                <p>StayBite Technology Hub, 100 Feet Road, Koramangala 4th Block, Bangalore, Karnataka - 560034</p>
              </div>
            </div>

            <div className="contact-channel-item">
              <div className="channel-icon bg-teal-light">📞</div>
              <div>
                <strong>Customer & Host Support</strong>
                <p>+91 80 4123 4567 (Mon-Sat, 9 AM - 8 PM)</p>
                <p>WhatsApp Help: +91 98765 00000</p>
              </div>
            </div>

            <div className="contact-channel-item">
              <div className="channel-icon bg-orange-light">✉️</div>
              <div>
                <strong>Direct Email Inquiries</strong>
                <p>General: support@staybite.demo</p>
                <p>Partnerships: cooks-hosts@staybite.demo</p>
              </div>
            </div>

            <div className="office-hours-pill mt-3">
              <span>🕒 Support Available 7 Days a Week</span>
            </div>
          </div>
        </div>
      </div>

      {/* Frequently Asked Questions Accordion */}
      <section className="faq-section mt-5">
        <div className="text-center mb-4">
          <div className="section-tag">COMMON QUERIES</div>
          <h2 className="section-title">Frequently Asked Questions</h2>
        </div>

        <div className="faq-accordion-list max-w-800 mx-auto">
          {FAQS.map((faq, idx) => (
            <div key={idx} className={`faq-card ${openFaq === idx ? 'open' : ''}`}>
              <button
                type="button"
                className="faq-question-btn"
                onClick={() => toggleFaq(idx)}
              >
                <span>{faq.q}</span>
                <span className="faq-toggle-icon">{openFaq === idx ? '−' : '+'}</span>
              </button>
              {openFaq === idx && (
                <div className="faq-answer-body">
                  <p>{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
