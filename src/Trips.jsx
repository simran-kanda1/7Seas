// Trips.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { tripHelpers, customerHelpers } from './firestoreHelpers';
import TripDetailModal from './TripDetailModal';
import './Trips.css';

const Trips = () => {
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [filteredTrips, setFilteredTrips] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [showTripModal, setShowTripModal] = useState(false);

  useEffect(() => {
    // Subscribe to trips in real-time
    const unsubscribeTrips = tripHelpers.subscribeToTrips((tripData) => {
      setTrips(tripData);
      setLoading(false);
    });

    // Subscribe to customers to get customer names
    const unsubscribeCustomers = customerHelpers.subscribeToCustomers((customerData) => {
      setCustomers(customerData);
    });

    return () => {
      unsubscribeTrips();
      unsubscribeCustomers();
    };
  }, []);

  useEffect(() => {
    // Filter trips based on search term and status filter
    let filtered = trips;

    // Apply search filter
    if (searchTerm.trim() !== '') {
      filtered = filtered.filter(trip => {
        const customer = customers.find(c => c.id === trip.customerId);
        const customerName = customer?.name || trip.customerName || '';
        
        return (
          trip.destination?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          trip.notes?.toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
    }

    // Apply status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(trip => trip.status === filterStatus);
    }

    setFilteredTrips(filtered);
  }, [searchTerm, filterStatus, trips, customers]);

  const handleTripClick = (trip) => {
    setSelectedTrip(trip);
    setShowTripModal(true);
  };

  const getCustomerName = (trip) => {
    const customer = customers.find(c => c.id === trip.customerId);
    return customer?.name || trip.customerName || 'Unknown Customer';
  };

  const formatDate = (date) => {
    if (!date) return '';
    const d = date.toDate ? date.toDate() : new Date(date);
    return d.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatDateRange = (startDate, endDate) => {
    const start = formatDate(startDate);
    const end = formatDate(endDate);
    
    if (!end || start === end) return start;
    return `${start} - ${end}`;
  };

  const getTripStatusIcon = (status) => {
    switch (status) {
      case 'planning':
        return '📋';
      case 'confirmed':
        return '✅';
      case 'completed':
        return '🏁';
      case 'cancelled':
        return '❌';
      default:
        return '✈️';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'planning':
        return 'planning';
      case 'confirmed':
        return 'confirmed';
      case 'completed':
        return 'completed';
      case 'cancelled':
        return 'cancelled';
      default:
        return 'planning';
    }
  };

  if (loading) {
    return (
      <div className="trips-page">
        <div className="trips-loading-state">
          <div className="trips-loading-spinner"></div>
          <p>Loading trips...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="trips-page">
      {/* Header */}
      <div className="trips-header">
        <div className="trips-header-content">
          <div className="trips-header-text">
            <h1 className="trips-page-title">All Trips</h1>
            <p className="trips-page-subtitle">Browse and manage all planned journeys.</p>
          </div>
          <button 
            className="plan-trip-btn"
            onClick={() => navigate('/dashboard/plan-trip')}
          >
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/>
            </svg>
            Plan a Trip
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="trips-controls">
        <div className="trips-overview">
          <div className="trips-count">
            <h2>Trip Overview ({filteredTrips.length})</h2>
          </div>
        </div>
        
        <div className="trips-filter-search">
          <div className="trips-search-container">
            <svg className="trips-search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8"/>
              <path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              type="text"
              placeholder="Search destination or customer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="trips-search-input"
            />
          </div>
          
          <div className="trips-filter-dropdown">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="trips-filter-btn"
            >
              <option value="all">All Trips</option>
              <option value="planning">Planning</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Trip List */}
      <div className="trips-list">
        {filteredTrips.length === 0 ? (
          <div className="trips-empty-state">
            {searchTerm || filterStatus !== 'all' ? (
              <>
                <h3>No trips found</h3>
                <p>Try adjusting your search or filter criteria.</p>
              </>
            ) : (
              <>
                <h3>No trips planned yet</h3>
                <p>Start planning amazing journeys for your customers!</p>
                <button 
                  className="plan-trip-btn"
                  onClick={() => navigate('/dashboard/plan-trip')}
                >
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/>
                  </svg>
                  Plan Your First Trip
                </button>
              </>
            )}
          </div>
        ) : (
          filteredTrips.map((trip) => (
            <div 
              key={trip.id} 
              className="trip-card"
              onClick={() => handleTripClick(trip)}
            >
              <div className="trip-card-header">
                <div className="trip-icon">
                  {getTripStatusIcon(trip.status)}
                </div>
                <div className="trip-main-info">
                  <span className={`trip-status-badge ${getStatusColor(trip.status)}`}>
                    {trip.status || 'planning'}
                  </span>
                </div>
              </div>
              
              <h3 className="trip-destination">{trip.destination}</h3>
              
              <div className="trip-customer">
                <svg className="trip-customer-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                </svg>
                <span>{getCustomerName(trip)}</span>
              </div>
              
              <div className="trip-details">
                <div className="trip-detail-row">
                  <svg className="trip-detail-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                    <line x1="16" y1="2" x2="16" y2="6"/>
                    <line x1="8" y1="2" x2="8" y2="6"/>
                    <line x1="3" y1="10" x2="21" y2="10"/>
                  </svg>
                  <span className="trip-dates">
                    {formatDateRange(trip.departureDate, trip.returnDate)}
                  </span>
                </div>
                
                {trip.budget && (
                  <div className="trip-detail-row">
                    <svg className="trip-detail-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <line x1="12" y1="1" x2="12" y2="23"/>
                      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                    </svg>
                    <span className="trip-budget">${trip.budget.toLocaleString()} Budget</span>
                  </div>
                )}
                
                {trip.travelers && (
                  <div className="trip-detail-row">
                    <svg className="trip-detail-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"/>
                    </svg>
                    <span>{trip.travelers} traveler{trip.travelers !== 1 ? 's' : ''}</span>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Trip Detail Modal */}
      {showTripModal && selectedTrip && (
        <TripDetailModal
          trip={selectedTrip}
          customer={customers.find(c => c.id === selectedTrip.customerId)}
          onClose={() => {
            setShowTripModal(false);
            setSelectedTrip(null);
          }}
        />
      )}
    </div>
  );
};

export default Trips;