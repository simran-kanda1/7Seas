// EditCustomerModal.jsx
import React, { useState, useEffect } from 'react';
import { customerHelpers } from './firestoreHelpers';
import './Modal.css';

const EditCustomerModal = ({ customer, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    status: 'active',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    },
    preferences: {
      travelStyle: '',
      budget: '',
      interests: [],
      preferredAirlineSeat: '',
      preferredHotelRoom: ''
    },
    airlineMembership: {
      airline: '',
      membershipNumber: '',
      tier: ''
    },
    passport: {
      fullName: '',
      number: '',
      country: '',
      placeOfIssue: '',
      countryOfIssue: '',
      dateOfBirth: '',
      issueDate: '',
      expiryDate: ''
    },
    paymentInfo: {
      type: '',
      cardNumber: '',
      expiryDate: '',
      holderName: '',
      cvv: '',
      billingZip: ''
    },
    notes: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [passportExpiryWarning, setPassportExpiryWarning] = useState('');

  // Initialize form data with customer data
  useEffect(() => {
    if (customer) {
      setFormData({
        name: customer.name || '',
        email: customer.email || '',
        phone: customer.phone || '',
        location: customer.location || '',
        status: customer.status || 'active',
        address: {
          street: customer.address?.street || '',
          city: customer.address?.city || '',
          state: customer.address?.state || '',
          zipCode: customer.address?.zipCode || '',
          country: customer.address?.country || ''
        },
        preferences: {
          travelStyle: customer.preferences?.travelStyle || '',
          budget: customer.preferences?.budget || '',
          interests: customer.preferences?.interests || [],
          preferredAirlineSeat: customer.preferences?.preferredAirlineSeat || '',
          preferredHotelRoom: customer.preferences?.preferredHotelRoom || ''
        },
        airlineMembership: {
          airline: customer.airlineMembership?.airline || '',
          membershipNumber: customer.airlineMembership?.membershipNumber || '',
          tier: customer.airlineMembership?.tier || ''
        },
        passport: {
          fullName: customer.passport?.fullName || '',
          number: customer.passport?.number || '',
          country: customer.passport?.country || '',
          placeOfIssue: customer.passport?.placeOfIssue || '',
          countryOfIssue: customer.passport?.countryOfIssue || '',
          dateOfBirth: customer.passport?.dateOfBirth || '',
          issueDate: customer.passport?.issueDate || '',
          expiryDate: customer.passport?.expiryDate || ''
        },
        paymentInfo: {
          type: customer.paymentInfo?.type || '',
          cardNumber: customer.paymentInfo?.cardNumber || '',
          expiryDate: customer.paymentInfo?.expiryDate || '',
          holderName: customer.paymentInfo?.holderName || '',
          cvv: customer.paymentInfo?.cvv || '',
          billingZip: customer.paymentInfo?.billingZip || ''
        },
        notes: customer.notes || ''
      });

      // Check passport expiry on load
      if (customer.passport?.expiryDate) {
        checkPassportExpiry(customer.passport.expiryDate);
      }
    }
  }, [customer]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [section, field] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [section]: {
          ...prev[section],
          [field]: value
        }
      }));

      // Check passport expiry when date changes
      if (section === 'passport' && field === 'expiryDate') {
        checkPassportExpiry(value);
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const checkPassportExpiry = (expiryDate) => {
    if (!expiryDate) {
      setPassportExpiryWarning('');
      return;
    }

    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const diffMonths = diffDays / 30;

    if (diffDays < 0) {
      setPassportExpiryWarning('⚠️ EXPIRED: This passport has already expired!');
    } else if (diffMonths < 6) {
      setPassportExpiryWarning('🔴 ALERT: Passport expires in less than 6 months! Many countries require 6 months validity.');
    } else if (diffMonths < 12) {
      setPassportExpiryWarning('🟡 WARNING: Passport expires in less than 1 year.');
    } else {
      setPassportExpiryWarning('');
    }
  };

  const handleInterestChange = (interest) => {
    setFormData(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        interests: prev.preferences.interests.includes(interest)
          ? prev.preferences.interests.filter(i => i !== interest)
          : [...prev.preferences.interests, interest]
      }
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }
    
    if (!formData.location.trim()) {
      newErrors.location = 'Location is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const result = await customerHelpers.updateCustomer(customer.id, formData);
      
      if (result.success) {
        onSuccess();
      } else {
        setErrors({ submit: result.error });
      }
    } catch (error) {
      setErrors({ submit: 'An error occurred while updating the customer' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const interestOptions = [
    'beaches', 'culture', 'adventure', 'food', 'history', 'art', 'nature', 
    'photography', 'spa', 'shopping', 'nightlife', 'sports', 'wildlife', 'architecture'
  ];

  const airlineOptions = [
    'American Airlines', 'Delta', 'United', 'Southwest', 'JetBlue', 'Alaska', 
    'Spirit', 'Frontier', 'British Airways', 'Air France', 'Lufthansa', 'Emirates',
    'Qatar Airways', 'Singapore Airlines', 'Cathay Pacific', 'Other'
  ];

  const membershipTiers = [
    'Basic/Standard', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Executive'
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" style={{ maxWidth: '900px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Edit Customer</h2>
          <button className="modal-close" onClick={onClose}>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="modal-content">
          {errors.submit && (
            <div className="error-message">{errors.submit}</div>
          )}
          
          {/* Basic Information */}
          <div className="form-section">
            <h3 className="section-title">Basic Information</h3>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className={`form-input ${errors.name ? 'error' : ''}`}
                  placeholder="Enter full name"
                />
                {errors.name && <span className="field-error">{errors.name}</span>}
              </div>
              
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`form-input ${errors.email ? 'error' : ''}`}
                  placeholder="Enter email address"
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className={`form-input ${errors.phone ? 'error' : ''}`}
                  placeholder="Enter phone number"
                />
                {errors.phone && <span className="field-error">{errors.phone}</span>}
              </div>
              
              <div className="form-group">
                <label className="form-label">Location *</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  className={`form-input ${errors.location ? 'error' : ''}`}
                  placeholder="City, Country"
                />
                {errors.location && <span className="field-error">{errors.location}</span>}
              </div>
            </div>
            
            <div className="form-group">
              <label className="form-label">Customer Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="form-input"
              >
                <option value="active">Active</option>
                <option value="vip">VIP</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Address Information */}
          <div className="form-section">
            <h3 className="section-title">Address Information</h3>
            <div className="form-row">
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Street Address</label>
                <input
                  type="text"
                  name="address.street"
                  value={formData.address.street}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="123 Main Street"
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">City</label>
                <input
                  type="text"
                  name="address.city"
                  value={formData.address.city}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Enter city"
                />
              </div>
              <div className="form-group">
                <label className="form-label">State/Province</label>
                <input
                  type="text"
                  name="address.state"
                  value={formData.address.state}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Enter state/province"
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">ZIP/Postal Code</label>
                <input
                  type="text"
                  name="address.zipCode"
                  value={formData.address.zipCode}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Enter ZIP/postal code"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Country</label>
                <input
                  type="text"
                  name="address.country"
                  value={formData.address.country}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Enter country"
                />
              </div>
            </div>
          </div>

          {/* Travel Preferences */}
          <div className="form-section">
            <h3 className="section-title">Travel Preferences</h3>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Travel Style</label>
                <select
                  name="preferences.travelStyle"
                  value={formData.preferences.travelStyle}
                  onChange={handleInputChange}
                  className="form-input"
                >
                  <option value="">Select travel style</option>
                  <option value="luxury">Luxury</option>
                  <option value="adventure">Adventure</option>
                  <option value="cultural">Cultural</option>
                  <option value="relaxation">Relaxation</option>
                  <option value="budget">Budget</option>
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label">Budget Range</label>
                <select
                  name="preferences.budget"
                  value={formData.preferences.budget}
                  onChange={handleInputChange}
                  className="form-input"
                >
                  <option value="">Select budget range</option>
                  <option value="low">Under $2,000</option>
                  <option value="medium">$2,000 - $5,000</option>
                  <option value="high">$5,000 - $10,000</option>
                  <option value="luxury">$10,000+</option>
                </select>
              </div>
            </div>

            {/* Seat and Room Preferences */}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Preferred Airline Seat</label>
                <select
                  name="preferences.preferredAirlineSeat"
                  value={formData.preferences.preferredAirlineSeat}
                  onChange={handleInputChange}
                  className="form-input"
                >
                  <option value="">Select seat preference</option>
                  <option value="window">Window</option>
                  <option value="aisle">Aisle</option>
                  <option value="middle">Middle</option>
                  <option value="bulkhead">Bulkhead</option>
                  <option value="exit-row">Exit Row</option>
                  <option value="front">Front of Cabin</option>
                  <option value="back">Back of Cabin</option>
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label">Preferred Hotel Room</label>
                <select
                  name="preferences.preferredHotelRoom"
                  value={formData.preferences.preferredHotelRoom}
                  onChange={handleInputChange}
                  className="form-input"
                >
                  <option value="">Select room preference</option>
                  <option value="single">Single Bed</option>
                  <option value="double">Double Bed</option>
                  <option value="queen">Queen Bed</option>
                  <option value="king">King Bed</option>
                  <option value="suite">Suite</option>
                  <option value="smoking">Smoking</option>
                  <option value="non-smoking">Non-Smoking</option>
                  <option value="high-floor">High Floor</option>
                  <option value="low-floor">Low Floor</option>
                  <option value="view">Room with View</option>
                  <option value="accessible">Accessible Room</option>
                </select>
              </div>
            </div>
            
            <div className="form-group">
              <label className="form-label">Interests</label>
              <div className="interests-grid">
                {interestOptions.map(interest => (
                  <label key={interest} className="interest-checkbox">
                    <input
                      type="checkbox"
                      checked={formData.preferences.interests.includes(interest)}
                      onChange={() => handleInterestChange(interest)}
                    />
                    <span className="checkmark"></span>
                    {interest}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Airline Membership Details */}
          <div className="form-section">
            <h3 className="section-title">Airline Membership Details</h3>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Preferred Airline</label>
                <select
                  name="airlineMembership.airline"
                  value={formData.airlineMembership.airline}
                  onChange={handleInputChange}
                  className="form-input"
                >
                  <option value="">Select airline</option>
                  {airlineOptions.map(airline => (
                    <option key={airline} value={airline}>{airline}</option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label">Membership Number</label>
                <input
                  type="text"
                  name="airlineMembership.membershipNumber"
                  value={formData.airlineMembership.membershipNumber}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Enter membership number"
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Membership Tier</label>
                <select
                  name="airlineMembership.tier"
                  value={formData.airlineMembership.tier}
                  onChange={handleInputChange}
                  className="form-input"
                >
                  <option value="">Select tier</option>
                  {membershipTiers.map(tier => (
                    <option key={tier} value={tier}>{tier}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Passport Information */}
          <div className="form-section">
            <h3 className="section-title">Passport Information</h3>
            
            {passportExpiryWarning && (
              <div style={{
                padding: '1rem',
                marginBottom: '1rem',
                borderRadius: '8px',
                backgroundColor: passportExpiryWarning.includes('EXPIRED') ? '#FEE2E2' : 
                                 passportExpiryWarning.includes('ALERT') ? '#FEE2E2' : '#FEF3C7',
                border: `1px solid ${passportExpiryWarning.includes('EXPIRED') ? '#EF4444' : 
                                     passportExpiryWarning.includes('ALERT') ? '#EF4444' : '#F59E0B'}`,
                color: passportExpiryWarning.includes('EXPIRED') ? '#991B1B' : 
                       passportExpiryWarning.includes('ALERT') ? '#991B1B' : '#92400E',
                fontWeight: '600',
                fontSize: '0.875rem'
              }}>
                {passportExpiryWarning}
              </div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Full Name (as on Passport)</label>
                <input
                  type="text"
                  name="passport.fullName"
                  value={formData.passport.fullName}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Full legal name"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Passport Number</label>
                <input
                  type="text"
                  name="passport.number"
                  value={formData.passport.number}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Enter passport number"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Date of Birth</label>
                <input
                  type="date"
                  name="passport.dateOfBirth"
                  value={formData.passport.dateOfBirth}
                  onChange={handleInputChange}
                  className="form-input"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Nationality</label>
                <input
                  type="text"
                  name="passport.country"
                  value={formData.passport.country}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Nationality"
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Place of Issue</label>
                <input
                  type="text"
                  name="passport.placeOfIssue"
                  value={formData.passport.placeOfIssue}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="City/Location of issue"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Country of Issue</label>
                <input
                  type="text"
                  name="passport.countryOfIssue"
                  value={formData.passport.countryOfIssue}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Issuing country"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Issue Date</label>
                <input
                  type="date"
                  name="passport.issueDate"
                  value={formData.passport.issueDate}
                  onChange={handleInputChange}
                  className="form-input"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Expiry Date</label>
                <input
                  type="date"
                  name="passport.expiryDate"
                  value={formData.passport.expiryDate}
                  onChange={handleInputChange}
                  className="form-input"
                  style={passportExpiryWarning ? {
                    borderColor: passportExpiryWarning.includes('EXPIRED') || passportExpiryWarning.includes('ALERT') ? '#EF4444' : '#F59E0B',
                    borderWidth: '2px'
                  } : {}}
                />
              </div>
            </div>
          </div>

          {/* Payment Information */}
          <div className="form-section">
            <h3 className="section-title">Credit Card Information</h3>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Card Type</label>
                <select
                  name="paymentInfo.type"
                  value={formData.paymentInfo.type}
                  onChange={handleInputChange}
                  className="form-input"
                >
                  <option value="">Select card type</option>
                  <option value="visa">Visa</option>
                  <option value="mastercard">Mastercard</option>
                  <option value="amex">American Express</option>
                  <option value="discover">Discover</option>
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label">Card Number</label>
                <input
                  type="text"
                  name="paymentInfo.cardNumber"
                  value={formData.paymentInfo.cardNumber}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Enter card number"
                  maxLength="19"
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Cardholder Name</label>
                <input
                  type="text"
                  name="paymentInfo.holderName"
                  value={formData.paymentInfo.holderName}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Name on card"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Expiry Date</label>
                <input
                  type="month"
                  name="paymentInfo.expiryDate"
                  value={formData.paymentInfo.expiryDate}
                  onChange={handleInputChange}
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">CVV/Security Code</label>
                <input
                  type="text"
                  name="paymentInfo.cvv"
                  value={formData.paymentInfo.cvv}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="CVV"
                  maxLength="4"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Billing ZIP Code</label>
                <input
                  type="text"
                  name="paymentInfo.billingZip"
                  value={formData.paymentInfo.billingZip}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Billing ZIP"
                />
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="form-section">
            <h3 className="section-title">Additional Notes</h3>
            <div className="form-group">
              <label className="form-label">Notes</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                className="form-textarea"
                placeholder="Add any additional notes about this customer..."
                rows="4"
              />
            </div>
          </div>
        </form>
        
        <div className="modal-footer">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            className="btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Updating...' : 'Update Customer'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditCustomerModal;