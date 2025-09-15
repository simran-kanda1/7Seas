// TripDetailModal.jsx
import React, { useState } from 'react';
import CustomerDetailModal from './CustomerDetailModal';
import EditTripModal from './EditTripModal';
import './Modal.css';

const TripDetailModal = ({ trip, customer, onClose }) => {
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const formatDate = (date) => {
    if (!date) return 'Not specified';
    const d = date.toDate ? date.toDate() : new Date(date);
    return d.toLocaleDateString('en-US', { 
      weekday: 'long',
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const formatShortDate = (date) => {
    if (!date) return 'Not specified';
    const d = date.toDate ? date.toDate() : new Date(date);
    return d.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const getTripDuration = () => {
    if (!trip.departureDate || !trip.returnDate) return 'Duration not specified';
    
    const start = trip.departureDate.toDate ? trip.departureDate.toDate() : new Date(trip.departureDate);
    const end = trip.returnDate.toDate ? trip.returnDate.toDate() : new Date(trip.returnDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return `${diffDays} day${diffDays !== 1 ? 's' : ''}`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'planning':
        return { bg: '#DBEAFE', color: '#3B82F6' };
      case 'confirmed':
        return { bg: '#D1FAE5', color: '#10B981' };
      case 'completed':
        return { bg: '#F3F4F6', color: '#6B7280' };
      case 'cancelled':
        return { bg: '#FEE2E2', color: '#EF4444' };
      default:
        return { bg: '#DBEAFE', color: '#3B82F6' };
    }
  };

  const statusColors = getStatusColor(trip.status);

  const getInitials = (name) => {
    return name
      ? name.split(' ').map(n => n[0]).join('').toUpperCase()
      : 'U';
  };

  const handleCustomerClick = () => {
    if (customer) {
      setShowCustomerModal(true);
    }
  };

  const handleEditSuccess = () => {
    setShowEditModal(false);
    // The trip will be updated through real-time subscription
  };

  return (
    <>
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-container large" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <div className="trip-header-info">
              <div className="trip-destination-header">
                <div className="trip-icon-large">
                  ✈️
                </div>
                <div className="trip-header-details">
                  <h2 className="modal-title">{trip.destination}</h2>
                  <div className="trip-header-meta">
                    <span 
                      className="trip-status-badge-large"
                      style={{ 
                        backgroundColor: statusColors.bg,
                        color: statusColors.color 
                      }}
                    >
                      {trip.status || 'planning'}
                    </span>
                    <span className="trip-dates-header">
                      {formatShortDate(trip.departureDate)} - {formatShortDate(trip.returnDate)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <button className="modal-close" onClick={onClose}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>

          <div className="modal-content">
            <div className="trip-info-content">
              {/* Trip Overview */}
              <div className="info-section">
                <h3 className="section-title">Trip Overview</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <label>Destination</label>
                    <span>{trip.destination}</span>
                  </div>
                  <div className="info-item">
                    <label>Trip Type</label>
                    <span className="capitalize">{trip.type || 'Not specified'}</span>
                  </div>
                  <div className="info-item">
                    <label>Duration</label>
                    <span>{getTripDuration()}</span>
                  </div>
                  <div className="info-item">
                    <label>Status</label>
                    <span 
                      className="trip-status-inline"
                      style={{ 
                        backgroundColor: statusColors.bg,
                        color: statusColors.color,
                        padding: '0.25rem 0.5rem',
                        borderRadius: '4px',
                        textTransform: 'capitalize'
                      }}
                    >
                      {trip.status || 'planning'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Travel Details */}
              <div className="info-section">
                <h3 className="section-title">Travel Details</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <label>Departure Date</label>
                    <span>{formatDate(trip.departureDate)}</span>
                  </div>
                  <div className="info-item">
                    <label>Return Date</label>
                    <span>{formatDate(trip.returnDate)}</span>
                  </div>
                  <div className="info-item">
                    <label>Number of Travelers</label>
                    <span>{trip.travelers || 'Not specified'} traveler{trip.travelers !== 1 ? 's' : ''}</span>
                  </div>
                  <div className="info-item">
                    <label>Budget</label>
                    <span style={{ color: '#10B981', fontWeight: '600' }}>
                      {trip.budget ? `$${trip.budget.toLocaleString()}` : 'Not specified'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Customer Information */}
              <div className="info-section">
                <h3 className="section-title">Customer Information</h3>
                {customer ? (
                  <div 
                    className="customer-info-card"
                    onClick={handleCustomerClick}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                      padding: '1rem',
                      border: '1px solid #E5E7EB',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      backgroundColor: '#F9FAFB'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.borderColor = '#F59E0B';
                      e.target.style.backgroundColor = '#FEF3C7';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.borderColor = '#E5E7EB';
                      e.target.style.backgroundColor = '#F9FAFB';
                    }}
                  >
                    <div className="customer-avatar" style={{
                      width: '48px',
                      height: '48px',
                      backgroundColor: '#F59E0B',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontWeight: '700',
                      fontSize: '1rem',
                      position: 'relative'
                    }}>
                      {getInitials(customer.name)}
                      {customer.status === 'vip' && (
                        <div style={{
                          position: 'absolute',
                          top: '-4px',
                          right: '-4px',
                          fontSize: '1rem'
                        }}>👑</div>
                      )}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        marginBottom: '0.25rem'
                      }}>
                        <h4 style={{
                          margin: 0,
                          color: '#1F2937',
                          fontWeight: '600'
                        }}>{customer.name}</h4>
                        {customer.status === 'vip' && (
                          <span style={{
                            backgroundColor: '#F59E0B',
                            color: 'white',
                            fontSize: '0.625rem',
                            fontWeight: '600',
                            padding: '0.125rem 0.375rem',
                            borderRadius: '4px',
                            textTransform: 'uppercase'
                          }}>VIP</span>
                        )}
                      </div>
                      <p style={{
                        margin: 0,
                        color: '#6B7280',
                        fontSize: '0.875rem'
                      }}>{customer.email}</p>
                      <p style={{
                        margin: '0.25rem 0 0',
                        color: '#6B7280',
                        fontSize: '0.875rem'
                      }}>📍 {customer.location}</p>
                    </div>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      color: '#6B7280'
                    }}>
                      <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/>
                      </svg>
                    </div>
                  </div>
                ) : (
                  <div className="info-item">
                    <label>Customer</label>
                    <span>{trip.customerName || 'Unknown Customer'}</span>
                  </div>
                )}
              </div>

              {/* Itinerary */}
              {trip.itinerary && trip.itinerary.length > 0 && (
                <div className="info-section">
                  <h3 className="section-title">Itinerary</h3>
                  <div className="itinerary-list">
                    {trip.itinerary.map((item, index) => (
                      <div key={index} className="itinerary-item" style={{
                        display: 'flex',
                        gap: '1rem',
                        padding: '1rem',
                        border: '1px solid #E5E7EB',
                        borderRadius: '8px',
                        marginBottom: '0.75rem'
                      }}>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '32px',
                          height: '32px',
                          backgroundColor: '#F59E0B',
                          color: 'white',
                          borderRadius: '50%',
                          fontWeight: '600',
                          fontSize: '0.875rem',
                          flexShrink: 0
                        }}>
                          {item.day}
                        </div>
                        <div style={{ flex: 1 }}>
                          <h4 style={{
                            margin: '0 0 0.25rem',
                            color: '#1F2937',
                            fontWeight: '600',
                            fontSize: '0.875rem'
                          }}>Day {item.day}</h4>
                          <p style={{
                            margin: 0,
                            color: '#6B7280',
                            fontSize: '0.875rem',
                            lineHeight: '1.4'
                          }}>{item.activities}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Trip Notes */}
              {trip.notes && (
                <div className="info-section">
                  <h3 className="section-title">Trip Notes</h3>
                  <div className="notes-content">
                    {trip.notes}
                  </div>
                </div>
              )}

              {/* Trip Timestamps */}
              <div className="info-section">
                <h3 className="section-title">Trip Management</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <label>Created</label>
                    <span>{formatDate(trip.createdAt)}</span>
                  </div>
                  <div className="info-item">
                    <label>Last Updated</label>
                    <span>{formatDate(trip.updatedAt)}</span>
                  </div>
                  <div className="info-item">
                    <label>Trip ID</label>
                    <span style={{ 
                      fontFamily: 'monospace', 
                      fontSize: '0.75rem',
                      backgroundColor: '#F3F4F6',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '4px'
                    }}>{trip.id}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
            >
              Close
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={() => setShowEditModal(true)}
            >
              Edit Trip
            </button>
          </div>
        </div>
      </div>

      {/* Customer Detail Modal */}
      {showCustomerModal && customer && (
        <CustomerDetailModal
          customer={customer}
          onClose={() => setShowCustomerModal(false)}
        />
      )}

      {/* Edit Trip Modal */}
      {showEditModal && (
        <EditTripModal
          trip={trip}
          onClose={() => setShowEditModal(false)}
          onSuccess={handleEditSuccess}
        />
      )}
    </>
  );
};

export default TripDetailModal;