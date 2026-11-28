import { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import StayCard from '../components/StayCard'
import EmptyState from '../components/EmptyState'

const ALL_FACILITIES = [
  'High-Speed Wi-Fi',
  '3 Times Homestyle Food',
  'Attached Washroom',
  'Daily Housekeeping',
  'Automatic Washing Machine',
  '24/7 Power Backup',
  'Air Conditioning',
  'CCTV Surveillance',
  'RO Drinking Water'
]

export default function Accommodation() {
  const { stays } = useApp()
  const [searchParams, setSearchParams] = useSearchParams()

  // State initialized from URL query params if present
  const [searchTerm, setSearchTerm] = useState(searchParams.get('location') || '')
  const [selectedType, setSelectedType] = useState(searchParams.get('type') || 'All')
  const [selectedGender, setSelectedGender] = useState('All')
  const [maxBudget, setMaxBudget] = useState(searchParams.get('maxBudget') || '')
  const [selectedFacilities, setSelectedFacilities] = useState([])
  const [sortBy, setSortBy] = useState('default')

  // Handle facility toggle
  const toggleFacility = (facility) => {
    setSelectedFacilities((prev) =>
      prev.includes(facility) ? prev.filter((f) => f !== facility) : [...prev, facility]
    )
  }

  // Clear all filters
  const resetFilters = () => {
    setSearchTerm('')
    setSelectedType('All')
    setSelectedGender('All')
    setMaxBudget('')
    setSelectedFacilities([])
    setSortBy('default')
    setSearchParams({})
  }

  // Filter & sort logic
  const filteredStays = useMemo(() => {
    return stays
      .filter((stay) => {
        // Search term (name or location or city)
        if (searchTerm.trim()) {
          const term = searchTerm.toLowerCase()
          const matches =
            stay.name.toLowerCase().includes(term) ||
            stay.location.toLowerCase().includes(term) ||
            (stay.city && stay.city.toLowerCase().includes(term))
          if (!matches) return false
        }

        // Type filter
        if (selectedType !== 'All' && stay.type !== selectedType) {
          return false
        }

        // Gender filter
        if (selectedGender !== 'All') {
          if (stay.gender && stay.gender !== 'Any' && stay.gender !== selectedGender) {
            return false
          }
        }

        // Budget filter
        if (maxBudget && stay.rent > Number(maxBudget)) {
          return false
        }

        // Facilities filter
        if (selectedFacilities.length > 0) {
          const hasAll = selectedFacilities.every((fac) =>
            stay.facilities?.some((f) => f.toLowerCase().includes(fac.toLowerCase()))
          )
          if (!hasAll) return false
        }

        return true
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.rent - b.rent
        if (sortBy === 'price-high') return b.rent - a.rent
        if (sortBy === 'rating') return b.rating - a.rating
        return 0
      })
  }, [stays, searchTerm, selectedType, selectedGender, maxBudget, selectedFacilities, sortBy])

  return (
    <div className="page-container">
      {/* Page Header */}
      <div className="page-header-banner">
        <div className="section-tag">VERIFIED HOUSING</div>
        <h1 className="page-title">Find Affordable Stays & Rooms</h1>
        <p className="page-desc">
          Browse verified PGs, hostels, shared flats, and apartments with zero broker commission.
        </p>
      </div>

      <div className="listing-layout-grid">
        {/* Filters Sidebar */}
        <aside className="filters-sidebar">
          <div className="filters-header">
            <h3 className="filters-title">Filter Options</h3>
            <button type="button" className="clear-filter-btn" onClick={resetFilters}>
              Reset All
            </button>
          </div>

          {/* Search by location */}
          <div className="filter-group">
            <label className="filter-label">Search Location or Name</label>
            <input
              type="text"
              className="filter-input"
              placeholder="e.g. Koramangala, HSR"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Accommodation Type */}
          <div className="filter-group">
            <label className="filter-label">Accommodation Type</label>
            <div className="filter-options-list">
              {['All', 'PG', 'Hostel', 'Shared Room', 'Single Room', 'House', 'Apartment'].map((type) => (
                <label key={type} className="filter-radio-row">
                  <input
                    type="radio"
                    name="accType"
                    checked={selectedType === type}
                    onChange={() => setSelectedType(type)}
                  />
                  <span>{type}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Gender Preference */}
          <div className="filter-group">
            <label className="filter-label">Gender Preference</label>
            <div className="filter-options-list">
              {['All', 'Boys', 'Girls', 'Unisex'].map((g) => (
                <label key={g} className="filter-radio-row">
                  <input
                    type="radio"
                    name="genderPref"
                    checked={selectedGender === g}
                    onChange={() => setSelectedGender(g)}
                  />
                  <span>{g === 'All' ? 'Any Gender' : g}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Monthly Budget */}
          <div className="filter-group">
            <div className="filter-label-row">
              <label className="filter-label">Max Budget (₹/mo)</label>
              <span className="filter-value-display">
                {maxBudget ? `Up to ₹${Number(maxBudget).toLocaleString()}` : 'Any'}
              </span>
            </div>
            <select
              value={maxBudget}
              onChange={(e) => setMaxBudget(e.target.value)}
              className="filter-select"
            >
              <option value="">Any Monthly Budget</option>
              <option value="6000">Up to ₹6,000</option>
              <option value="8000">Up to ₹8,000</option>
              <option value="10000">Up to ₹10,000</option>
              <option value="15000">Up to ₹15,000</option>
              <option value="20000">Up to ₹20,000</option>
            </select>
          </div>

          {/* Facilities Checkboxes */}
          <div className="filter-group">
            <label className="filter-label">Amenities & Facilities</label>
            <div className="facilities-check-grid">
              {ALL_FACILITIES.map((fac) => (
                <label key={fac} className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={selectedFacilities.includes(fac)}
                    onChange={() => toggleFacility(fac)}
                  />
                  <span>{fac}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Listings Content */}
        <main className="listing-main-content">
          {/* Top Bar: Count & Sorting */}
          <div className="listing-controls-bar">
            <span className="results-count">
              Showing <strong>{filteredStays.length}</strong> {filteredStays.length === 1 ? 'property' : 'properties'}
            </span>

            <div className="sort-wrapper">
              <label htmlFor="stay-sort" className="sort-label">Sort by:</label>
              <select
                id="stay-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="sort-select"
              >
                <option value="default">Recommended</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>

          {/* Stays Grid or Empty State */}
          {filteredStays.length > 0 ? (
            <div className="cards-grid">
              {filteredStays.map((stay) => (
                <StayCard key={stay.id} stay={stay} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No Accommodations Found"
              description="No properties matched your current filters. Try relaxing your budget or clearing facility selections."
              actionText="Reset All Filters"
              onAction={resetFilters}
            />
          )}
        </main>
      </div>
    </div>
  )
}
