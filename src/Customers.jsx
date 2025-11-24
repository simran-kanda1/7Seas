// Customers.jsx
import React, { useState, useEffect } from 'react';
import { customerHelpers, tripHelpers } from './firestoreHelpers';
import AddCustomerModal from './AddCustomerModal';
import CustomerDetailModal from './CustomerDetailModal';
import EditCustomerModal from './EditCustomerModal';
import './Customers.css';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [customerToEdit, setCustomerToEdit] = useState(null);

  useEffect(() => {
    // Subscribe to customers in real-time
    const unsubscribe = customerHelpers.subscribeToCustomers((customerData) => {
      setCustomers(customerData);
      setFilteredCustomers(customerData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    // Filter customers based on search term
    if (searchTerm.trim() === '') {
      setFilteredCustomers(customers);
    } else {
      const filtered = customers.filter(customer =>
        customer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.location?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredCustomers(filtered);
    }
  }, [searchTerm, customers]);

  const handleCustomerClick = async (customer) => {
    setSelectedCustomer(customer);
    setShowDetailModal(true);
  };

  const handleEditClick = (customer, e) => {
    e.stopPropagation(); // Prevent customer detail modal from opening
    setCustomerToEdit(customer);
    setShowEditModal(true);
  };

  const handleEditSuccess = () => {
    setShowEditModal(false);
    setCustomerToEdit(null);
    // Customers will automatically update via real-time subscription
  };

  const getInitials = (name) => {
    return name
      ? name.split(' ').map(n => n[0]).join('').toUpperCase()
      : 'U';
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

  const formatCardNumber = (cardNumber) => {
    if (!cardNumber) return '';
    return `â€¢â€¢â€¢â€¢ â€¢â€¢â€¢â€¢${cardNumber.slice(-4)}`;
  };

  const checkPassportExpiry = (customer) => {
    if (!customer.passport || !customer.passport.expiryDate) {
      return null; // No passport data
    }

    const today = new Date();
    const expiryDate = new Date(customer.passport.expiryDate);
    const diffTime = expiryDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const diffMonths = diffDays / 30;

    if (diffDays < 0) {
      return {
        level: 'expired',
        message: '⚠️ EXPIRED: Passport has expired!',
        className: 'passport-alert-expired'
      };
    } else if (diffMonths < 6) {
      return {
        level: 'critical',
        message: '🔴 ALERT: Passport expires in less than 6 months!',
        className: 'passport-alert-critical'
      };
    } else if (diffMonths < 12) {
      return {
        level: 'warning',
        message: '🟡 WARNING: Passport expires in less than 1 year.',
        className: 'passport-alert-warning'
      };
    }

    return null; // Passport is valid for more than 12 months
  };

  if (loading) {
    return (
      <div className="customers-page">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading customers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="customers-page">
      {/* Header */}
      <div className="customers-header">
        <div className="header-content">
          <div className="header-text">
            <h1 className="page-title">Customer Management</h1>
            <p className="page-subtitle">Manage your travel agency clients</p>
          </div>
          <button 
            className="add-customer-btn"
            onClick={() => setShowAddModal(true)}
          >
            Add New
          </button>
        </div>
      </div>

      {/* Search and Count */}
      <div className="customers-controls">
        <div className="customers-count">
          <h2>All Customers ({filteredCustomers.length})</h2>
        </div>
        <div className="search-container">
          <svg className="search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            type="text"
            placeholder="Search customers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      {/* Customer List */}
      <div className="customers-list">
        {filteredCustomers.length === 0 ? (
          <div className="empty-state">
            {searchTerm ? 
              `No customers found matching "${searchTerm}"` : 
              'No customers yet. Add your first customer to get started!'
            }
          </div>
        ) : (
          filteredCustomers.map((customer) => {
            const passportAlert = checkPassportExpiry(customer);
            
            return (
            <div 
              key={customer.id} 
              className={`customer-card ${passportAlert ? passportAlert.className : ''}`}
              onClick={() => handleCustomerClick(customer)}
            >
              {/* Passport Alert Banner */}
              {passportAlert && (
                <div className={`passport-alert-banner ${passportAlert.className}`}>
                  <svg className="alert-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                  </svg>
                  <span>{passportAlert.message}</span>
                </div>
              )}
              
              <div className="customer-card-content">
                <div className="customer-main-info">
                  <div className="customer-avatar">
                    {getInitials(customer.name)}
                    {customer.status === 'vip' && (
                      <div className="vip-crown">ðŸ‘‘</div>
                    )}
                  </div>
                  <div className="customer-details">
                    <div className="customer-name-row">
                      <h3 className="customer-name">{customer.name}</h3>
                      {customer.status === 'vip' && (
                        <span className="status-badge vip">VIP</span>
                      )}
                      {customer.status === 'active' && (
                        <span className="status-badge active">ACTIVE</span>
                      )}
                    </div>
                    <p className="customer-email">{customer.email}</p>
                    
                    <div className="customer-meta">
                      <div className="meta-item">
                        <svg className="meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                        </svg>
                        <span>{customer.location}</span>
                      </div>
                      
                      <div className="meta-item">
                        <svg className="meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                        </svg>
                        <span>{formatDate(customer.createdAt)}</span>
                      </div>
                      
                      {customer.paymentInfo && customer.paymentInfo.cardNumber && (
                        <div className="meta-item">
                          <svg className="meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
                            <line x1="1" y1="10" x2="23" y2="10"/>
                          </svg>
                          <span>
                            {customer.paymentInfo.type === 'visa' && 'Visa'}
                            {customer.paymentInfo.type === 'mastercard' && 'Mastercard'}
                            {customer.paymentInfo.type === 'amex' && 'Amex'}
                            {!customer.paymentInfo.type && 'Card'}
                            {' '}
                            {formatCardNumber(customer.paymentInfo.cardNumber)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="customer-actions">
                  <button 
                    className="edit-btn"
                    onClick={(e) => handleEditClick(customer, e)}
                  >
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                    </svg>
                    Edit
                  </button>
                </div>
              </div>
            </div>
            );
          })
        )}
      </div>

      {/* Add Customer Modal */}
      {showAddModal && (
        <AddCustomerModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            // Customers will automatically update via real-time subscription
          }}
        />
      )}

      {/* Customer Detail Modal */}
      {showDetailModal && selectedCustomer && (
        <CustomerDetailModal
          customer={selectedCustomer}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedCustomer(null);
          }}
        />
      )}

      {/* Edit Customer Modal */}
      {showEditModal && customerToEdit && (
        <EditCustomerModal
          customer={customerToEdit}
          onClose={() => {
            setShowEditModal(false);
            setCustomerToEdit(null);
          }}
          onSuccess={handleEditSuccess}
        />
      )}
    </div>
  );
};

export default Customers;