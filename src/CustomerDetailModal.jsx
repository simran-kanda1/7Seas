// CustomerDetailModal.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { tripHelpers } from './firestoreHelpers';
import EditCustomerModal from './EditCustomerModal';
import './Modal.css';

const CustomerDetailModal = ({ customer, onClose, onCustomerUpdate }) => {
  const navigate = useNavigate();
  const [customerTrips, setCustomerTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('info');
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentCustomer, setCurrentCustomer] = useState(customer);
  const [passportExpiryStatus, setPassportExpiryStatus] = useState(null);

  useEffect(() => {
    setCurrentCustomer(customer);
    checkPassportExpiry(customer);
  }, [customer]);

  useEffect(() => {
    console.log('Loading trips for customer:', currentCustomer.id, currentCustomer.name);
    
    // Subscribe to all trips and filter for this customer
    const unsubscribe = tripHelpers.subscribeToTrips((allTrips) => {
      console.log('All trips in database:', allTrips.length);
      console.log('First trip sample:', allTrips[0]);
      
      // Filter trips for this customer
      const customerTrips = allTrips.filter(trip => {
        const matchesId = trip.customerId === currentCustomer.id;
        const matchesName = trip.customerName === currentCustomer.name;
        
        if (matchesId || matchesName) {
          console.log(`✓ Match found: "${trip.destination}" for customer ${currentCustomer.name}`);
        }
        
        return matchesId || matchesName;
      });
      
      console.log(`Found ${customerTrips.length} trips for customer ${currentCustomer.name}:`, customerTrips);
      setCustomerTrips(customerTrips);
      setLoading(false);
    });

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [currentCustomer.id, currentCustomer.name]);

  const checkPassportExpiry = (cust) => {
    if (!cust.passport?.expiryDate) {
      setPassportExpiryStatus(null);
      return;
    }

    const today = new Date();
    const expiry = new Date(cust.passport.expiryDate);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const diffMonths = diffDays / 30;

    if (diffDays < 0) {
      setPassportExpiryStatus({
        level: 'expired',
        message: '⚠️ EXPIRED: This passport has already expired!',
        color: '#EF4444',
        bgColor: '#FEE2E2'
      });
    } else if (diffMonths < 6) {
      setPassportExpiryStatus({
        level: 'critical',
        message: '🔴 ALERT: Passport expires in less than 6 months! Many countries require 6 months validity.',
        color: '#EF4444',
        bgColor: '#FEE2E2'
      });
    } else if (diffMonths < 12) {
      setPassportExpiryStatus({
        level: 'warning',
        message: '🟡 WARNING: Passport expires in less than 1 year.',
        color: '#F59E0B',
        bgColor: '#FEF3C7'
      });
    } else {
      setPassportExpiryStatus(null);
    }
  };

  const handleEditSuccess = () => {
    setShowEditModal(false);
    if (onCustomerUpdate) {
      onCustomerUpdate();
    }
  };

  const handlePlanTrip = () => {
    onClose(); // Close this modal
    navigate('/dashboard/plan-trip'); // Navigate to plan trip page
  };

  const getInitials = (name) => {
    return name
      ? name.split(' ').map(n => n[0]).join('').toUpperCase()
      : 'U';
  };

  const formatDate = (date) => {
    if (!date) return 'Not provided';
    const d = date.toDate ? date.toDate() : new Date(date);
    return d.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const formatCardNumber = (cardNumber) => {
    if (!cardNumber) return 'Not provided';
    return `•••• •••• •••• ${cardNumber.slice(-4)}`;
  };

  const getUpcomingTrips = () => {
    const now = new Date();
    return customerTrips.filter(trip => {
      if (!trip.departureDate) return false;
      const tripDate = trip.departureDate.toDate ? trip.departureDate.toDate() : new Date(trip.departureDate);
      return tripDate >= now;
    });
  };

  const getPastTrips = () => {
    const now = new Date();
    return customerTrips.filter(trip => {
      if (!trip.departureDate) return false;
      const tripDate = trip.departureDate.toDate ? trip.departureDate.toDate() : new Date(trip.departureDate);
      return tripDate < now;
    });
  };

  const upcomingTrips = getUpcomingTrips();
  const pastTrips = getPastTrips();

  return (
    <>
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-container large" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <div className="customer-header-info">
              <div className="customer-avatar large">
                {getInitials(currentCustomer.name)}
                {currentCustomer.status === 'vip' && (
                  <div className="vip-crown">👑</div>
                )}
              </div>
              <div className="customer-header-details">
                <h2 className="modal-title">{currentCustomer.name}</h2>
                <p className="customer-email">{currentCustomer.email}</p>
                <div className="status-badges">
                  {currentCustomer.status === 'vip' && (
                    <span className="status-badge vip">VIP Customer</span>
                  )}
                  {currentCustomer.status === 'active' && (
                    <span className="status-badge active">Active</span>
                  )}
                </div>
              </div>
            </div>
            <button className="modal-close" onClick={onClose}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="tab-navigation">
            <button 
              className={`tab-button ${activeTab === 'info' ? 'active' : ''}`}
              onClick={() => setActiveTab('info')}
            >
              Customer Info
            </button>
            <button 
              className={`tab-button ${activeTab === 'trips' ? 'active' : ''}`}
              onClick={() => setActiveTab('trips')}
            >
              Travel History ({customerTrips.length})
            </button>
          </div>

          <div className="modal-content">
            {activeTab === 'info' && (
              <div className="customer-info-content">
                {/* Passport Expiry Alert - Show at top if exists */}
                {passportExpiryStatus && (
                  <div style={{
                    padding: '1rem',
                    marginBottom: '2rem',
                    borderRadius: '8px',
                    backgroundColor: passportExpiryStatus.bgColor,
                    border: `2px solid ${passportExpiryStatus.color}`,
                    color: passportExpiryStatus.level === 'expired' || passportExpiryStatus.level === 'critical' ? '#991B1B' : '#92400E',
                    fontWeight: '600',
                    fontSize: '0.875rem'
                  }}>
                    {passportExpiryStatus.message}
                  </div>
                )}

                {/* Contact Information */}
                <div className="info-section">
                  <h3 className="section-title">Contact Information</h3>
                  <div className="info-grid">
                    <div className="info-item">
                      <label>Phone Number</label>
                      <span>{currentCustomer.phone || 'Not provided'}</span>
                    </div>
                    <div className="info-item">
                      <label>Location</label>
                      <span>{currentCustomer.location || 'Not provided'}</span>
                    </div>
                    <div className="info-item">
                      <label>Customer Since</label>
                      <span>{formatDate(currentCustomer.createdAt)}</span>
                    </div>
                    <div className="info-item">
                      <label>Last Updated</label>
                      <span>{formatDate(currentCustomer.updatedAt)}</span>
                    </div>
                  </div>
                </div>

                {/* NEW: Address Information */}
                {currentCustomer.address && (currentCustomer.address.street || currentCustomer.address.city) && (
                  <div className="info-section">
                    <h3 className="section-title">Address</h3>
                    <div className="info-grid">
                      {currentCustomer.address.street && (
                        <div className="info-item" style={{ gridColumn: '1 / -1' }}>
                          <label>Street Address</label>
                          <span>{currentCustomer.address.street}</span>
                        </div>
                      )}
                      <div className="info-item">
                        <label>City</label>
                        <span>{currentCustomer.address.city || 'Not provided'}</span>
                      </div>
                      <div className="info-item">
                        <label>State/Province</label>
                        <span>{currentCustomer.address.state || 'Not provided'}</span>
                      </div>
                      <div className="info-item">
                        <label>ZIP/Postal Code</label>
                        <span>{currentCustomer.address.zipCode || 'Not provided'}</span>
                      </div>
                      <div className="info-item">
                        <label>Country</label>
                        <span>{currentCustomer.address.country || 'Not provided'}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Travel Preferences */}
                {currentCustomer.preferences && (
                  <div className="info-section">
                    <h3 className="section-title">Travel Preferences</h3>
                    <div className="info-grid">
                      <div className="info-item">
                        <label>Travel Style</label>
                        <span className="capitalize">{currentCustomer.preferences.travelStyle || 'Not specified'}</span>
                      </div>
                      <div className="info-item">
                        <label>Budget Range</label>
                        <span className="capitalize">{currentCustomer.preferences.budget || 'Not specified'}</span>
                      </div>
                      {/* NEW: Airline Seat Preference */}
                      <div className="info-item">
                        <label>Preferred Airline Seat</label>
                        <span className="capitalize">{currentCustomer.preferences.preferredAirlineSeat || 'Not specified'}</span>
                      </div>
                      {/* NEW: Hotel Room Preference */}
                      <div className="info-item">
                        <label>Preferred Hotel Room</label>
                        <span className="capitalize">{currentCustomer.preferences.preferredHotelRoom || 'Not specified'}</span>
                      </div>
                    </div>
                    {currentCustomer.preferences.interests && currentCustomer.preferences.interests.length > 0 && (
                      <div className="info-item full-width">
                        <label>Interests</label>
                        <div className="interests-display">
                          {currentCustomer.preferences.interests.map(interest => (
                            <span key={interest} className="interest-tag">{interest}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* NEW: Airline Membership Information */}
                {currentCustomer.airlineMembership && (currentCustomer.airlineMembership.airline || currentCustomer.airlineMembership.membershipNumber) && (
                  <div className="info-section">
                    <h3 className="section-title">Airline Membership</h3>
                    <div className="info-grid">
                      <div className="info-item">
                        <label>Preferred Airline</label>
                        <span>{currentCustomer.airlineMembership.airline || 'Not provided'}</span>
                      </div>
                      <div className="info-item">
                        <label>Membership Number</label>
                        <span>{currentCustomer.airlineMembership.membershipNumber || 'Not provided'}</span>
                      </div>
                      <div className="info-item">
                        <label>Membership Tier</label>
                        <span>{currentCustomer.airlineMembership.tier || 'Not provided'}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* ENHANCED: Passport Information */}
                {currentCustomer.passport && (currentCustomer.passport.number || currentCustomer.passport.fullName) && (
                  <div className="info-section">
                    <h3 className="section-title">Passport Information</h3>
                    <div className="info-grid">
                      {currentCustomer.passport.fullName && (
                        <div className="info-item">
                          <label>Full Name (as on Passport)</label>
                          <span>{currentCustomer.passport.fullName}</span>
                        </div>
                      )}
                      <div className="info-item">
                        <label>Passport Number</label>
                        <span>{currentCustomer.passport.number || 'Not provided'}</span>
                      </div>
                      {currentCustomer.passport.dateOfBirth && (
                        <div className="info-item">
                          <label>Date of Birth</label>
                          <span>{currentCustomer.passport.dateOfBirth}</span>
                        </div>
                      )}
                      <div className="info-item">
                        <label>Nationality</label>
                        <span>{currentCustomer.passport.country || 'Not provided'}</span>
                      </div>
                      {currentCustomer.passport.placeOfIssue && (
                        <div className="info-item">
                          <label>Place of Issue</label>
                          <span>{currentCustomer.passport.placeOfIssue}</span>
                        </div>
                      )}
                      {currentCustomer.passport.countryOfIssue && (
                        <div className="info-item">
                          <label>Country of Issue</label>
                          <span>{currentCustomer.passport.countryOfIssue}</span>
                        </div>
                      )}
                      <div className="info-item">
                        <label>Issue Date</label>
                        <span>{currentCustomer.passport.issueDate || 'Not provided'}</span>
                      </div>
                      <div className="info-item">
                        <label>Expiry Date</label>
                        <span style={passportExpiryStatus ? {
                          color: passportExpiryStatus.color,
                          fontWeight: '700'
                        } : {}}>
                          {currentCustomer.passport.expiryDate || 'Not provided'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* ENHANCED: Payment Information */}
                {currentCustomer.paymentInfo && (currentCustomer.paymentInfo.type || currentCustomer.paymentInfo.cardNumber) && (
                  <div className="info-section">
                    <h3 className="section-title">Credit Card Information</h3>
                    <div className="info-grid">
                      <div className="info-item">
                        <label>Card Type</label>
                        <span className="capitalize">{currentCustomer.paymentInfo.type || 'Not provided'}</span>
                      </div>
                      <div className="info-item">
                        <label>Card Number</label>
                        <span>{formatCardNumber(currentCustomer.paymentInfo.cardNumber)}</span>
                      </div>
                      <div className="info-item">
                        <label>Cardholder Name</label>
                        <span>{currentCustomer.paymentInfo.holderName || 'Not provided'}</span>
                      </div>
                      <div className="info-item">
                        <label>Expiry Date</label>
                        <span>{currentCustomer.paymentInfo.expiryDate || 'Not provided'}</span>
                      </div>
                      {currentCustomer.paymentInfo.billingZip && (
                        <div className="info-item">
                          <label>Billing ZIP Code</label>
                          <span>{currentCustomer.paymentInfo.billingZip}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Notes */}
                {currentCustomer.notes && (
                  <div className="info-section">
                    <h3 className="section-title">Notes</h3>
                    <div className="notes-content">
                      {currentCustomer.notes}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'trips' && (
              <div className="trips-content">
                {loading ? (
                  <div className="loading-state">
                    <div className="loading-spinner"></div>
                    <p>Loading travel history...</p>
                  </div>
                ) : (
                  <>
                    {/* Upcoming Trips */}
                    {upcomingTrips.length > 0 && (
                      <div className="trips-section">
                        <h3 className="section-title">Upcoming Trips ({upcomingTrips.length})</h3>
                        <div className="trips-list">
                          {upcomingTrips.map(trip => (
                            <div key={trip.id} className="trip-card upcoming">
                              <div className="trip-header">
                                <h4 className="trip-destination">{trip.destination}</h4>
                                <span className={`trip-status ${trip.status}`}>{trip.status}</span>
                              </div>
                              <div className="trip-details">
                                <div className="trip-dates">
                                  <span>📅 {formatDate(trip.departureDate)}</span>
                                  {trip.returnDate && <span> - {formatDate(trip.returnDate)}</span>}
                                </div>
                                {trip.travelers && (
                                  <div className="trip-travelers">
                                    👥 {trip.travelers} traveler{trip.travelers !== 1 ? 's' : ''}
                                  </div>
                                )}
                                {trip.budget && (
                                  <div className="trip-budget">
                                    💰 ${trip.budget.toLocaleString()}
                                  </div>
                                )}
                              </div>
                              {trip.notes && (
                                <div className="trip-notes">{trip.notes}</div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Past Trips */}
                    {pastTrips.length > 0 && (
                      <div className="trips-section">
                        <h3 className="section-title">Past Trips ({pastTrips.length})</h3>
                        <div className="trips-list">
                          {pastTrips.map(trip => (
                            <div key={trip.id} className="trip-card past">
                              <div className="trip-header">
                                <h4 className="trip-destination">{trip.destination}</h4>
                                <span className="trip-status completed">Completed</span>
                              </div>
                              <div className="trip-details">
                                <div className="trip-dates">
                                  <span>📅 {formatDate(trip.departureDate)}</span>
                                  {trip.returnDate && <span> - {formatDate(trip.returnDate)}</span>}
                                </div>
                                {trip.travelers && (
                                  <div className="trip-travelers">
                                    👥 {trip.travelers} traveler{trip.travelers !== 1 ? 's' : ''}
                                  </div>
                                )}
                                {trip.budget && (
                                  <div className="trip-budget">
                                    💰 ${trip.budget.toLocaleString()}
                                  </div>
                                )}
                              </div>
                              {trip.notes && (
                                <div className="trip-notes">{trip.notes}</div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Empty State */}
                    {customerTrips.length === 0 && (
                      <div className="empty-state">
                        <p>No trips found for this customer.</p>
                        <button 
                          className="btn-primary"
                          onClick={handlePlanTrip}
                        >
                          Plan First Trip
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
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
              Edit Customer
            </button>
          </div>
        </div>
      </div>

      {/* Edit Customer Modal */}
      {showEditModal && (
        <EditCustomerModal
          customer={currentCustomer}
          onClose={() => setShowEditModal(false)}
          onSuccess={handleEditSuccess}
        />
      )}
    </>
  );
};

export default CustomerDetailModal;