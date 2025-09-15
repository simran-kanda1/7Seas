// Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { auth, db } from './firebase';
import CustomerDetailModal from './CustomerDetailModal';
import Customers from './Customers';
import Trips from './Trips';
import PlanTrip from './PlanTrip';
import TripDetailModal from './TripDetailModal';
import './Dashboard.css';
import logo from './logo.png'

const Dashboard = () => {
  const location = useLocation();
  const user = auth.currentUser;
  
  // State management
  const [stats, setStats] = useState({
    totalCustomers: 0,
    vipTravelers: 0,
    totalTrips: 0,
    newCustomers: 0
  });
  const [recentCustomers, setRecentCustomers] = useState([]);
  const [upcomingTrips, setUpcomingTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [initializingData, setInitializingData] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showTripModal, setShowTripModal] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [allCustomers, setAllCustomers] = useState([]);

  const handleCustomerClick = (customer) => {
    setSelectedCustomer(customer);
    setShowCustomerModal(true);
  };

  const handleTripClick = (trip) => {
    console.log('Trip clicked:', trip); // Debug log
    const tripCustomer = allCustomers.find(c => c.id === trip.customerId);
    console.log('Found customer:', tripCustomer); // Debug log
    setSelectedTrip(trip);
    setShowTripModal(true);
  };

  useEffect(() => {
    if (!user) return;

    // Subscribe to customers collection
    const customersQuery = query(
      collection(db, 'customers'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribeCustomers = onSnapshot(customersQuery, (snapshot) => {
      const customers = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setAllCustomers(customers); // Store all customers
      setRecentCustomers(customers.slice(0, 5));
      
      // Calculate stats
      const now = new Date();
      const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      
      setStats(prev => ({
        ...prev,
        totalCustomers: customers.length,
        vipTravelers: customers.filter(c => c.status === 'vip').length,
        newCustomers: customers.filter(c => c.createdAt?.toDate() >= thisMonth).length
      }));
    });

    // Subscribe to trips collection
    const tripsQuery = query(
      collection(db, 'trips'),
      orderBy('departureDate', 'asc'),
      limit(5)
    );

    const unsubscribeTrips = onSnapshot(tripsQuery, (snapshot) => {
      const trips = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setUpcomingTrips(trips);
      setStats(prev => ({
        ...prev,
        totalTrips: trips.length
      }));
      setLoading(false);
    });

    return () => {
      unsubscribeCustomers();
      unsubscribeTrips();
    };
  }, [user]);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const getInitials = (name) => {
    return name
      ? name.split(' ').map(n => n[0]).join('').toUpperCase()
      : 'U';
  };

  const formatDate = (date) => {
    if (!date) return '';
    const d = date.toDate ? date.toDate() : new Date(date);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Dashboard Home Component
  const DashboardHome = () => (
    <>
      <div className="dashboard-page">
        <div className="dashboard-header-section">
          <div className="header-content">
            <div>
              <h1 className="dashboard-main-title">Dashboard</h1>
              <p className="dashboard-subtitle">Welcome to your travel agency command center</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-container">
          <div className="stat-card">
            <div className="stat-icon total-customers">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="8.5" cy="7" r="4"/>
                <path d="M20 8v6M23 11h-6"/>
              </svg>
            </div>
            <div className="stat-content">
              <div className="stat-number">{stats.totalCustomers}</div>
              <div className="stat-label">TOTAL CUSTOMERS</div>
              <div className="stat-change">+{stats.newCustomers} this month</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon vip-travelers">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
            </div>
            <div className="stat-content">
              <div className="stat-number">{stats.vipTravelers}</div>
              <div className="stat-label">VIP TRAVELERS</div>
              <div className="stat-change">Premium members</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon total-trips">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
              </svg>
            </div>
            <div className="stat-content">
              <div className="stat-number">{stats.totalTrips}</div>
              <div className="stat-label">TOTAL TRIPS</div>
              <div className="stat-change">All planned journeys</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon new-customers">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="8.5" cy="7" r="4"/>
                <path d="M20 8v6M23 11h-6"/>
              </svg>
            </div>
            <div className="stat-content">
              <div className="stat-number">{stats.newCustomers}</div>
              <div className="stat-label">NEW CUSTOMERS</div>
              <div className="stat-change">This month</div>
            </div>
          </div>
        </div>

        {/* Content Sections */}
        <div className="dashboard-sections">
          {/* Recent Customers */}
          <div className="dashboard-section">
            <div className="section-header">
              <h2 className="section-title">Recent Customers</h2>
              <Link to="/dashboard/customers" className="view-all-link">
                View All →
              </Link>
            </div>
            <div className="section-content">
              {loading ? (
                <div className="loading-state">Loading customers...</div>
              ) : recentCustomers.length === 0 ? (
                <div className="empty-state">No customers yet</div>
              ) : (
                recentCustomers.map((customer) => (
                  <div 
                    key={customer.id} 
                    className="customer-item"
                    onClick={() => handleCustomerClick(customer)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="customer-avatar">
                      {getInitials(customer.name)}
                    </div>
                    <div className="customer-info">
                      <div className="customer-name">
                        {customer.name}
                        {customer.status === 'vip' && <span className="vip-badge">VIP</span>}
                        {customer.status === 'active' && <span className="active-badge">active</span>}
                      </div>
                      <div className="customer-details">
                        <span className="customer-location">📍 {customer.location}</span>
                        <span className="customer-date">📅 {formatDate(customer.createdAt)}</span>
                      </div>
                    </div>
                    <button className="customer-action">→</button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Upcoming Trips */}
          <div className="dashboard-section">
            <div className="section-header">
              <h2 className="section-title">Upcoming Trips</h2>
              <Link to="/dashboard/trips" className="view-all-link">
                View All →
              </Link>
            </div>
            <div className="section-content">
              {loading ? (
                <div className="loading-state">Loading trips...</div>
              ) : upcomingTrips.length === 0 ? (
                <div className="empty-state">No upcoming trips</div>
              ) : (
                upcomingTrips.map((trip) => (
                  <div 
                    key={trip.id} 
                    className="trip-item"
                    onClick={() => handleTripClick(trip)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="trip-icon">
                      ✈️
                    </div>
                    <div className="trip-info">
                      <div className="trip-destination">
                        {trip.destination}
                        <span className="trip-status planning">planning</span>
                      </div>
                      <div className="trip-details">
                        <span className="trip-customer">👤 {trip.customerName}</span>
                        <span className="trip-date">📅 {formatDate(trip.departureDate)}</span>
                      </div>
                    </div>
                    <button 
                      className="trip-action"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTripClick(trip);
                      }}
                    >
                      →
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Customer Detail Modal */}
      {showCustomerModal && selectedCustomer && (
        <CustomerDetailModal
          customer={selectedCustomer}
          onClose={() => {
            setShowCustomerModal(false);
            setSelectedCustomer(null);
          }}
        />
      )}

      {/* Trip Detail Modal */}
      {showTripModal && selectedTrip && (
        <TripDetailModal
          trip={selectedTrip}
          customer={allCustomers.find(c => c.id === selectedTrip.customerId)}
          onClose={() => {
            setShowTripModal(false);
            setSelectedTrip(null);
          }}
        />
      )}
    </>
  );

  // Other page components
  const CustomersPage = () => <Customers />;

  const PlanTripPage = () => <PlanTrip />;

  const isActiveRoute = (path) => {
    if (path === '/dashboard' && location.pathname === '/dashboard') return true;
    return location.pathname.startsWith(path) && path !== '/dashboard';
  };

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <div className="dashboard-sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <img 
              src={logo} 
              alt="7 Seas Travel Agency Logo" 
              className="logo-image"
            />
          </div>
          <div className="sidebar-brand-text">
            <h2 className="sidebar-title">7 Seas</h2>
            <p className="sidebar-subtitle">Travel Agency CRM</p>
          </div>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-section-title">NAVIGATION</div>
          <nav className="sidebar-nav">
            <Link 
              to="/dashboard" 
              className={`nav-link ${isActiveRoute('/dashboard') ? 'active' : ''}`}
            >
              <svg className="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <rect x="3" y="3" width="7" height="7"/>
                <rect x="14" y="3" width="7" height="7"/>
                <rect x="14" y="14" width="7" height="7"/>
                <rect x="3" y="14" width="7" height="7"/>
              </svg>
              Dashboard
            </Link>

            <Link 
              to="/dashboard/customers" 
              className={`nav-link ${isActiveRoute('/dashboard/customers') ? 'active' : ''}`}
            >
              <svg className="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="8.5" cy="7" r="4"/>
                <path d="M20 8v6M23 11h-6"/>
              </svg>
              Customers
            </Link>

            <Link 
              to="/dashboard/trips" 
              className={`nav-link ${isActiveRoute('/dashboard/trips') ? 'active' : ''}`}
            >
              <svg className="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M8 2v4l-3-3m3 3l3-3"/>
                <path d="M16 22v-4l3 3m-3-3l-3 3"/>
                <rect x="2" y="6" width="20" height="12" rx="2"/>
              </svg>
              Trips
            </Link>

            <Link 
              to="/dashboard/plan-trip" 
              className={`nav-link ${isActiveRoute('/dashboard/plan-trip') ? 'active' : ''}`}
            >
              <svg className="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
              </svg>
              Plan a Trip
            </Link>
          </nav>
        </div>

        <div className="sidebar-user-section">
          <div className="sidebar-section-title">QUICK STATS</div>
          <div className="quick-stats-content">
            <div className="quick-stat-item">
              <div className="quick-stat-icon">👥</div>
              <div className="quick-stat-info">
                <div className="quick-stat-label">Total Customers</div>
                <div className="quick-stat-number">{stats.totalCustomers}</div>
              </div>
            </div>
            <div className="quick-stat-item">
              <div className="quick-stat-icon">✈️</div>
              <div className="quick-stat-info">
                <div className="quick-stat-label">Trips Planned</div>
                <div className="quick-stat-number">{stats.totalTrips}</div>
              </div>
            </div>
            <div className="quick-stat-item">
              <div className="quick-stat-icon">👑</div>
              <div className="quick-stat-info">
                <div className="quick-stat-label">VIP Travelers</div>
                <div className="quick-stat-number">{stats.vipTravelers}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="sidebar-user-section">
          <div className="sidebar-section-title">TRAVEL AGENT</div>
          <div className="sidebar-user">
            <div className="user-info">
              <div className="user-avatar">
                {getInitials(user?.displayName || user?.email || 'User')}
              </div>
              <div className="user-details">
                <h4>{user?.displayName || 'Travel Agent'}</h4>
                <p>Manage your travelers</p>
              </div>
            </div>
            <button onClick={handleSignOut} className="logout-btn">
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="dashboard-main">
        <Routes>
          <Route path="/" element={<DashboardHome />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/trips" element={<Trips />} />
          <Route path="/plan-trip" element={<PlanTrip />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
    </div>
  );
};

export default Dashboard;