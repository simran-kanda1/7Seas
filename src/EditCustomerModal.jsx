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
    preferences: {
      travelStyle: '',
      budget: '',
      interests: []
    },
    passport: {
      number: '',
      country: '',
      expiryDate: '',
      issueDate: ''
    },
    paymentInfo: {
      type: '',
      cardNumber: '',
      expiryDate: '',
      holderName: ''
    },
    notes: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  // Initialize form data with customer data
  useEffect(() => {
    if (customer) {
      setFormData({
        name: customer.name || '',
        email: customer.email || '',
        phone: customer.phone || '',
        location: customer.location || '',
        status: customer.status || 'active',
        preferences: {
          travelStyle: customer.preferences?.travelStyle || '',
          budget: customer.preferences?.budget || '',
          interests: customer.preferences?.interests || []
        },
        passport: {
          number: customer.passport?.number || '',
          country: customer.passport?.country || '',
          expiryDate: customer.passport?.expiryDate || '',
          issueDate: customer.passport?.issueDate || ''
        },
        paymentInfo: {
          type: customer.paymentInfo?.type || '',
          cardNumber: customer.paymentInfo?.cardNumber || '',
          expiryDate: customer.paymentInfo?.expiryDate || '',
          holderName: customer.paymentInfo?.holderName || ''
        },
        notes: customer.notes || ''
      });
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

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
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

          {/* Passport Information */}
          <div className="form-section">
            <h3 className="section-title">Passport Information</h3>
            <div className="form-row">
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
              
              <div className="form-group">
                <label className="form-label">Issuing Country</label>
                <input
                  type="text"
                  name="passport.country"
                  value={formData.passport.country}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Enter issuing country"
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
                />
              </div>
            </div>
          </div>

          {/* Payment Information */}
          <div className="form-section">
            <h3 className="section-title">Payment Information</h3>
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