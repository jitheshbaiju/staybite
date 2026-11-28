import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function SearchBar({ initialMode = 'stays', onSearch }) {
  const [mode, setMode] = useState(initialMode) // 'stays' or 'food'
  const [location, setLocation] = useState('')
  const [type, setType] = useState('All')
  const [budget, setBudget] = useState('')
  const [checkInDate, setCheckInDate] = useState('')
  const navigate = useNavigate()

  const handleSearch = (e) => {
    e.preventDefault()

    if (onSearch) {
      onSearch({ mode, location, type, budget, checkInDate })
      return
    }

    if (mode === 'stays') {
      const params = new URLSearchParams()
      if (location) params.append('location', location)
      if (type && type !== 'All') params.append('type', type)
      if (budget) params.append('maxBudget', budget)
      if (checkInDate) params.append('date', checkInDate)
      navigate(`/accommodation?${params.toString()}`)
    } else {
      const params = new URLSearchParams()
      if (location) params.append('query', location)
      if (type && type !== 'All') params.append('category', type)
      if (budget) params.append('maxPrice', budget)
      navigate(`/food?${params.toString()}`)
    }
  }

  return (
    <div className="searchbar-wrapper">
      {/* Mode Switch Tabs */}
      <div className="searchbar-tabs">
        <button
          type="button"
          className={`search-tab-btn ${mode === 'stays' ? 'active' : ''}`}
          onClick={() => {
            setMode('stays')
            setType('All')
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 10.5L12 3L21 10.5V20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V10.5Z" />
          </svg>
          Find Accommodation
        </button>
        <button
          type="button"
          className={`search-tab-btn ${mode === 'food' ? 'active' : ''}`}
          onClick={() => {
            setMode('food')
            setType('All')
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8h1a4 4 0 0 1 0 8h-1"></path>
            <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path>
            <line x1="6" y1="1" x2="6" y2="4"></line>
            <line x1="10" y1="1" x2="10" y2="4"></line>
            <line x1="14" y1="1" x2="14" y2="4"></line>
          </svg>
          Order Homemade Food
        </button>
      </div>

      {/* Search Input Fields Form */}
      <form onSubmit={handleSearch} className="searchbar-form">
        <div className="searchbar-inputs-grid">
          {/* Location Input */}
          <div className="searchbar-field">
            <label className="field-label">
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              Location / Area
            </label>
            <input
              type="text"
              placeholder={mode === 'stays' ? 'e.g. Koramangala, HSR Layout' : 'e.g. Area or food name'}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="field-input"
            />
          </div>

          {/* Type / Category Selection */}
          <div className="searchbar-field">
            <label className="field-label">
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                <polyline points="2 17 12 22 22 17"></polyline>
                <polyline points="2 12 12 17 22 12"></polyline>
              </svg>
              {mode === 'stays' ? 'Accommodation Type' : 'Meal Category'}
            </label>
            {mode === 'stays' ? (
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="field-input field-select"
              >
                <option value="All">All Property Types</option>
                <option value="PG">Paying Guest (PG)</option>
                <option value="Hostel">Student Hostel</option>
                <option value="Shared Room">Shared Room</option>
                <option value="Single Room">Single Room</option>
                <option value="Apartment">Apartment</option>
                <option value="House">Independent House</option>
              </select>
            ) : (
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="field-input field-select"
              >
                <option value="All">All Meal Categories</option>
                <option value="Breakfast">Breakfast</option>
                <option value="Lunch">Lunch</option>
                <option value="Dinner">Dinner</option>
                <option value="Snacks">Snacks & Beverages</option>
              </select>
            )}
          </div>

          {/* Budget or Check-in Date */}
          {mode === 'stays' ? (
            <div className="searchbar-field">
              <label className="field-label">
                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                Check-in Date
              </label>
              <input
                type="date"
                value={checkInDate}
                onChange={(e) => setCheckInDate(e.target.value)}
                className="field-input"
              />
            </div>
          ) : (
            <div className="searchbar-field">
              <label className="field-label">
                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <line x1="12" y1="1" x2="12" y2="23"></line>
                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                </svg>
                Max Price per meal
              </label>
              <select
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="field-input field-select"
              >
                <option value="">Any Budget</option>
                <option value="80">Under ₹80</option>
                <option value="120">Under ₹120</option>
                <option value="150">Under ₹150</option>
                <option value="200">Under ₹200</option>
              </select>
            </div>
          )}

          {/* Budget field for stays */}
          {mode === 'stays' && (
            <div className="searchbar-field">
              <label className="field-label">
                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <line x1="12" y1="1" x2="12" y2="23"></line>
                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                </svg>
                Max Monthly Rent
              </label>
              <select
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="field-input field-select"
              >
                <option value="">Any Budget</option>
                <option value="6000">Up to ₹6,000 / mo</option>
                <option value="8000">Up to ₹8,000 / mo</option>
                <option value="10000">Up to ₹10,000 / mo</option>
                <option value="15000">Up to ₹15,000 / mo</option>
                <option value="20000">Up to ₹20,000 / mo</option>
              </select>
            </div>
          )}

          {/* Search Action Button */}
          <div className="searchbar-action-col">
            <button type="submit" className="btn btn-search">
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <span>Search {mode === 'stays' ? 'Stays' : 'Food'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
