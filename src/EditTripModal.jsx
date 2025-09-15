// EditTripModal.jsx
import React, { useState, useEffect } from 'react';
import { tripHelpers, customerHelpers } from './firestoreHelpers';
import './Modal.css';
import './PlanTrip.css';

const EditTripModal = ({ trip, onClose, onSuccess }) => {
  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const [customerSearchTerm, setCustomerSearchTerm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    destination: '',
    customerId: '',
    customerName: '',
    departureDate: '',
    returnDate: '',
    travelers: 1,
    budget: '',
    type: 'leisure',
    status: 'planning',
    notes: '',
    itinerary: []
  });

  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // Initialize form data with trip data
  useEffect(() => {
    if (trip) {
      const formatDate = (date) => {
        if (!date) return '';
        const d = date.toDate ? date.toDate() : new Date(date);
        return d.toISOString().split('T')[0];
      };

      setFormData({
        destination: trip.destination || '',
        customerId: trip.customerId || '',
        customerName: trip.customerName || '',
        departureDate: formatDate(trip.departureDate),
        returnDate: formatDate(trip.returnDate),
        travelers: trip.travelers || 1,
        budget: trip.budget || '',
        type: trip.type || 'leisure',
        status: trip.status || 'planning',
        notes: trip.notes || '',
        itinerary: trip.itinerary || []
      });
    }
  }, [trip]);

  useEffect(() => {
    // Load customers for selection
    const unsubscribe = customerHelpers.subscribeToCustomers((customerData) => {
      setCustomers(customerData);
      
      // Set selected customer if we have a customerId
      if (formData.customerId) {
        const customer = customerData.find(c => c.id === formData.customerId);
        if (customer) {
          setSelectedCustomer(customer);
        }
      }
    });

    return () => unsubscribe();
  }, [formData.customerId]);

  useEffect(() => {
    // Filter customers based on search term
    if (customerSearchTerm.trim() === '') {
      setFilteredCustomers(customers.slice(0, 10));
    } else {
      const filtered = customers.filter(customer =>
        customer.name?.toLowerCase().includes(customerSearchTerm.toLowerCase()) ||
        customer.email?.toLowerCase().includes(customerSearchTerm.toLowerCase())
      ).slice(0, 10);
      setFilteredCustomers(filtered);
    }
  }, [customerSearchTerm, customers]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleCustomerSearch = (e) => {
    const value = e.target.value;
    setCustomerSearchTerm(value);
    setShowCustomerDropdown(true);
    
    if (!value.trim()) {
      setSelectedCustomer(null);
      setFormData(prev => ({
        ...prev,
        customerId: '',
        customerName: ''
      }));
    }
  };

  const selectCustomer = (customer) => {
    setSelectedCustomer(customer);
    setCustomerSearchTerm('');
    setShowCustomerDropdown(false);
    setFormData(prev => ({
      ...prev,
      customerId: customer.id,
      customerName: customer.name
    }));
  };

  const removeSelectedCustomer = () => {
    setSelectedCustomer(null);
    setCustomerSearchTerm('');
    setFormData(prev => ({
      ...prev,
      customerId: '',
      customerName: ''
    }));
  };

  const addItineraryItem = () => {
    setFormData(prev => ({
      ...prev,
      itinerary: [
        ...prev.itinerary,
        { day: prev.itinerary.length + 1, activities: '' }
      ]
    }));
  };

  const updateItineraryItem = (index, activities) => {
    setFormData(prev => ({
      ...prev,
      itinerary: prev.itinerary.map((item, i) => 
        i === index ? { ...item, activities } : item
      )
    }));
  };

  const removeItineraryItem = (index) => {
    setFormData(prev => ({
      ...prev,
      itinerary: prev.itinerary
        .filter((_, i) => i !== index)
        .map((item, i) => ({ ...item, day: i + 1 }))
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.destination.trim()) {
      newErrors.destination = 'Destination is required';
    }
    
    if (!formData.customerId) {
      newErrors.customer = 'Please select a customer';
    }
    
    if (!formData.departureDate) {
      newErrors.departureDate = 'Departure date is required';
    }
    
    if (!formData.returnDate) {
      newErrors.returnDate = 'Return date is required';
    }
    
    if (formData.departureDate && formData.returnDate) {
      const departure = new Date(formData.departureDate);
      const returnDate = new Date(formData.returnDate);
      
      if (returnDate <= departure) {
        newErrors.returnDate = 'Return date must be after departure date';
      }
    }
    
    if (!formData.travelers || formData.travelers < 1) {
      newErrors.travelers = 'Number of travelers must be at least 1';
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
      // Prepare trip data
      const tripData = {
        ...formData,
        departureDate: new Date(formData.departureDate),
        returnDate: new Date(formData.returnDate),
        budget: formData.budget ? parseFloat(formData.budget) : null,
        travelers: parseInt(formData.travelers),
        itinerary: formData.itinerary.filter(item => item.activities.trim() !== '')
      };
      
      const result = await tripHelpers.updateTrip(trip.id, tripData);
      
      if (result.success) {
        onSuccess();
      } else {
        setErrors({ submit: result.error });
      }
    } catch (error) {
      setErrors({ submit: 'An error occurred while updating the trip' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getInitials = (name) => {
    return name
      ? name.split(' ').map(n => n[0]).join('').toUpperCase()
      : 'U';
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container large" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Edit Trip</h2>
          <button className="modal-close" onClick={onClose}>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
        
        <div className="modal-content">
          {errors.submit && (
            <div className="plan-trip-error-message">{errors.submit}</div>
          )}

          <form onSubmit={handleSubmit} className="plan-trip-form">
            {/* Trip Details Section */}
            <div className="plan-trip-section">
              <h3 className="plan-trip-section-title">
                <svg className="plan-trip-section-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                </svg>
                Trip Details
              </h3>
              
              <div className="plan-trip-form-row">
                <div className="plan-trip-form-group">
                  <label className="plan-trip-form-label required">Destination</label>
                  <input
                    type="text"
                    name="destination"
                    value={formData.destination}
                    onChange={handleInputChange}
                    className={`plan-trip-form-input ${errors.destination ? 'error' : ''}`}
                    placeholder="e.g., Paris, France"
                  />
                  {errors.destination && <span className="plan-trip-field-error">{errors.destination}</span>}
                </div>
                
                <div className="plan-trip-form-group">
                  <label className="plan-trip-form-label">Trip Type</label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className="plan-trip-form-select"
                  >
                    <option value="leisure">Leisure</option>
                    <option value="business">Business</option>
                    <option value="adventure">Adventure</option>
                    <option value="cultural">Cultural</option>
                    <option value="romantic">Romantic</option>
                    <option value="family">Family</option>
                  </select>
                </div>
              </div>

              <div className="plan-trip-form-row">
                <div className="plan-trip-form-group">
                  <label className="plan-trip-form-label">Trip Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="plan-trip-form-select"
                  >
                    <option value="planning">Planning</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                
                <div className="plan-trip-form-group">
                  <label className="plan-trip-form-label">Budget (USD)</label>
                  <input
                    type="number"
                    name="budget"
                    value={formData.budget}
                    onChange={handleInputChange}
                    className="plan-trip-form-input"
                    placeholder="e.g., 5000"
                    min="0"
                    step="100"
                  />
                </div>
              </div>
              
              <div className="plan-trip-form-row">
                <div className="plan-trip-form-group">
                  <label className="plan-trip-form-label required">Departure Date</label>
                  <input
                    type="date"
                    name="departureDate"
                    value={formData.departureDate}
                    onChange={handleInputChange}
                    className={`plan-trip-form-input ${errors.departureDate ? 'error' : ''}`}
                  />
                  {errors.departureDate && <span className="plan-trip-field-error">{errors.departureDate}</span>}
                </div>
                
                <div className="plan-trip-form-group">
                  <label className="plan-trip-form-label required">Return Date</label>
                  <input
                    type="date"
                    name="returnDate"
                    value={formData.returnDate}
                    onChange={handleInputChange}
                    className={`plan-trip-form-input ${errors.returnDate ? 'error' : ''}`}
                  />
                  {errors.returnDate && <span className="plan-trip-field-error">{errors.returnDate}</span>}
                </div>
              </div>
              
              <div className="plan-trip-form-row">
                <div className="plan-trip-form-group">
                  <label className="plan-trip-form-label required">Number of Travelers</label>
                  <input
                    type="number"
                    name="travelers"
                    value={formData.travelers}
                    onChange={handleInputChange}
                    className={`plan-trip-form-input ${errors.travelers ? 'error' : ''}`}
                    min="1"
                    max="20"
                  />
                  {errors.travelers && <span className="plan-trip-field-error">{errors.travelers}</span>}
                </div>
              </div>
            </div>

            {/* Customer Selection Section */}
            <div className="plan-trip-section">
              <h3 className="plan-trip-section-title">
                <svg className="plan-trip-section-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                </svg>
                Customer Selection
              </h3>
              
              {!selectedCustomer ? (
                <div className="plan-trip-form-group">
                  <label className="plan-trip-form-label required">Select Customer</label>
                  <div className="customer-selection">
                    <input
                      type="text"
                      value={customerSearchTerm}
                      onChange={handleCustomerSearch}
                      onFocus={() => setShowCustomerDropdown(true)}
                      className={`plan-trip-form-input customer-search-input ${errors.customer ? 'error' : ''}`}
                      placeholder="Search customers by name or email..."
                    />
                    <svg className="customer-search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <circle cx="11" cy="11" r="8"/>
                      <path d="m21 21-4.35-4.35"/>
                    </svg>
                    
                    {showCustomerDropdown && filteredCustomers.length > 0 && (
                      <div className="customer-dropdown">
                        {filteredCustomers.map((customer) => (
                          <div
                            key={customer.id}
                            className="customer-option"
                            onClick={() => selectCustomer(customer)}
                          >
                            <div className="customer-option-avatar">
                              {getInitials(customer.name)}
                            </div>
                            <div className="customer-option-info">
                              <div className="customer-option-name">
                                {customer.name}
                                {customer.status === 'vip' && ' 👑'}
                              </div>
                              <div className="customer-option-email">{customer.email}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  {errors.customer && <span className="plan-trip-field-error">{errors.customer}</span>}
                </div>
              ) : (
                <div className="selected-customer">
                  <div className="selected-customer-avatar">
                    {getInitials(selectedCustomer.name)}
                  </div>
                  <div className="selected-customer-info">
                    <div className="selected-customer-name">
                      {selectedCustomer.name}
                      {selectedCustomer.status === 'vip' && ' 👑'}
                    </div>
                    <div className="selected-customer-email">{selectedCustomer.email}</div>
                  </div>
                  <button
                    type="button"
                    className="remove-customer-btn"
                    onClick={removeSelectedCustomer}
                  >
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
                    </svg>
                  </button>
                </div>
              )}
            </div>

            {/* Itinerary Section */}
            <div className="plan-trip-section">
              <h3 className="plan-trip-section-title">
                <svg className="plan-trip-section-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                </svg>
                Itinerary
              </h3>
              
              <div className="itinerary-builder">
                <div className="itinerary-list">
                  {formData.itinerary.map((item, index) => (
                    <div key={index} className="itinerary-item">
                      <div className="itinerary-day-number">{item.day}</div>
                      <div className="itinerary-activities">
                        <input
                          type="text"
                          value={item.activities}
                          onChange={(e) => updateItineraryItem(index, e.target.value)}
                          placeholder={`Day ${item.day} activities...`}
                        />
                      </div>
                      <button
                        type="button"
                        className="remove-itinerary-btn"
                        onClick={() => removeItineraryItem(index)}
                      >
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
                
                <button
                  type="button"
                  className="add-itinerary-btn"
                  onClick={addItineraryItem}
                >
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/>
                  </svg>
                  Add Day to Itinerary
                </button>
              </div>
            </div>

            {/* Trip Notes Section */}
            <div className="plan-trip-section">
              <h3 className="plan-trip-section-title">
                <svg className="plan-trip-section-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                </svg>
                Additional Notes
              </h3>
              
              <div className="plan-trip-form-row single">
                <div className="plan-trip-form-group">
                  <label className="plan-trip-form-label">Trip Notes</label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    className="plan-trip-form-textarea"
                    placeholder="Add any special requirements, preferences, or additional information about this trip..."
                    rows="4"
                  />
                </div>
              </div>
            </div>
          </form>
        </div>
        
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
            {isSubmitting ? 'Updating...' : 'Update Trip'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditTripModal;