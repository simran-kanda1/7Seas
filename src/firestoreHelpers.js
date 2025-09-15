// firestoreHelpers.js
import { 
    collection, 
    addDoc, 
    updateDoc, 
    deleteDoc, 
    doc, 
    getDocs, 
    getDoc,
    query, 
    where, 
    orderBy, 
    limit,
    serverTimestamp,
    onSnapshot
  } from 'firebase/firestore';
  import { db } from './firebase';
  
  // Customer Operations
  export const customerHelpers = {
    // Add a new customer
    async addCustomer(customerData) {
      try {
        const docRef = await addDoc(collection(db, 'customers'), {
          ...customerData,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          status: customerData.status || 'active'
        });
        return { id: docRef.id, success: true };
      } catch (error) {
        console.error('Error adding customer:', error);
        return { success: false, error: error.message };
      }
    },
  
    // Update customer
    async updateCustomer(customerId, updates) {
      try {
        const customerRef = doc(db, 'customers', customerId);
        await updateDoc(customerRef, {
          ...updates,
          updatedAt: serverTimestamp()
        });
        return { success: true };
      } catch (error) {
        console.error('Error updating customer:', error);
        return { success: false, error: error.message };
      }
    },
  
    // Delete customer
    async deleteCustomer(customerId) {
      try {
        await deleteDoc(doc(db, 'customers', customerId));
        return { success: true };
      } catch (error) {
        console.error('Error deleting customer:', error);
        return { success: false, error: error.message };
      }
    },
  
    // Get customer by ID
    async getCustomer(customerId) {
      try {
        const customerDoc = await getDoc(doc(db, 'customers', customerId));
        if (customerDoc.exists()) {
          return { 
            id: customerDoc.id, 
            ...customerDoc.data(),
            success: true 
          };
        } else {
          return { success: false, error: 'Customer not found' };
        }
      } catch (error) {
        console.error('Error getting customer:', error);
        return { success: false, error: error.message };
      }
    },
  
    // Get all customers
    async getAllCustomers() {
      try {
        const querySnapshot = await getDocs(
          query(collection(db, 'customers'), orderBy('createdAt', 'desc'))
        );
        const customers = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        return { customers, success: true };
      } catch (error) {
        console.error('Error getting customers:', error);
        return { success: false, error: error.message };
      }
    },
  
    // Search customers
    async searchCustomers(searchTerm) {
      try {
        const querySnapshot = await getDocs(collection(db, 'customers'));
        const customers = querySnapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter(customer => 
            customer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            customer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            customer.phone?.includes(searchTerm)
          );
        return { customers, success: true };
      } catch (error) {
        console.error('Error searching customers:', error);
        return { success: false, error: error.message };
      }
    },
  
    // Real-time customer subscription
    subscribeToCustomers(callback) {
      const q = query(collection(db, 'customers'), orderBy('createdAt', 'desc'));
      return onSnapshot(q, (snapshot) => {
        const customers = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        callback(customers);
      });
    }
  };
  
  // Trip Operations
  export const tripHelpers = {
    // Add a new trip
    async addTrip(tripData) {
      try {
        const docRef = await addDoc(collection(db, 'trips'), {
          ...tripData,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          status: tripData.status || 'planning'
        });
        return { id: docRef.id, success: true };
      } catch (error) {
        console.error('Error adding trip:', error);
        return { success: false, error: error.message };
      }
    },
  
    // Update trip
    async updateTrip(tripId, updates) {
      try {
        const tripRef = doc(db, 'trips', tripId);
        await updateDoc(tripRef, {
          ...updates,
          updatedAt: serverTimestamp()
        });
        return { success: true };
      } catch (error) {
        console.error('Error updating trip:', error);
        return { success: false, error: error.message };
      }
    },
  
    // Delete trip
    async deleteTrip(tripId) {
      try {
        await deleteDoc(doc(db, 'trips', tripId));
        return { success: true };
      } catch (error) {
        console.error('Error deleting trip:', error);
        return { success: false, error: error.message };
      }
    },
  
    // Get trip by ID
    async getTrip(tripId) {
      try {
        const tripDoc = await getDoc(doc(db, 'trips', tripId));
        if (tripDoc.exists()) {
          return { 
            id: tripDoc.id, 
            ...tripDoc.data(),
            success: true 
          };
        } else {
          return { success: false, error: 'Trip not found' };
        }
      } catch (error) {
        console.error('Error getting trip:', error);
        return { success: false, error: error.message };
      }
    },
  
    // Get trips for a specific customer
    async getCustomerTrips(customerId) {
        try {
          console.log('Getting trips for customer:', customerId); // Debug log
          
          // Try querying by customerId first
          const q1 = query(
            collection(db, 'trips'), 
            where('customerId', '==', customerId),
            orderBy('departureDate', 'desc')
          );
          
          const querySnapshot1 = await getDocs(q1);
          let trips = querySnapshot1.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          
          console.log('Trips found by customerId:', trips.length); // Debug log
          
          // If no trips found by customerId, try getting all trips and filtering
          if (trips.length === 0) {
            console.log('No trips found by customerId, trying all trips...'); // Debug log
            const allTripsQuery = query(collection(db, 'trips'));
            const allTripsSnapshot = await getDocs(allTripsQuery);
            const allTrips = allTripsSnapshot.docs.map(doc => ({
              id: doc.id,
              ...doc.data()
            }));
            
            console.log('All trips in database:', allTrips.length); // Debug log
            console.log('Sample trip data:', allTrips[0]); // Debug log
            
            // Filter by customerId or customerName
            trips = allTrips.filter(trip => {
              const matchesId = trip.customerId === customerId;
              console.log(`Trip ${trip.id}: customerId=${trip.customerId}, matches=${matchesId}`); // Debug log
              return matchesId;
            });
            
            console.log('Filtered trips:', trips.length); // Debug log
          }
          
          return { trips, success: true };
        } catch (error) {
          console.error('Error getting customer trips:', error);
          return { success: false, error: error.message, trips: [] };
        }
      },
  
    // Get upcoming trips
    async getUpcomingTrips(limitCount = 10) {
      try {
        const today = new Date();
        const q = query(
          collection(db, 'trips'),
          where('departureDate', '>=', today),
          orderBy('departureDate', 'asc'),
          limit(limitCount)
        );
        const querySnapshot = await getDocs(q);
        const trips = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        return { trips, success: true };
      } catch (error) {
        console.error('Error getting upcoming trips:', error);
        return { success: false, error: error.message };
      }
    },
  
    // Real-time trips subscription
    subscribeToTrips(callback) {
      const q = query(collection(db, 'trips'), orderBy('departureDate', 'asc'));
      return onSnapshot(q, (snapshot) => {
        const trips = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        callback(trips);
      });
    },
  
    // Subscribe to customer trips
    subscribeToCustomerTrips(customerId, callback) {
        console.log('Subscribing to trips for customer:', customerId); // Debug log
        
        // First try with a direct query
        try {
          const q = query(
            collection(db, 'trips'),
            where('customerId', '==', customerId),
            orderBy('departureDate', 'desc')
          );
          
          return onSnapshot(q, (snapshot) => {
            const trips = snapshot.docs.map(doc => ({
              id: doc.id,
              ...doc.data()
            }));
            console.log('Real-time trips update:', trips.length); // Debug log
            callback(trips);
          }, (error) => {
            console.error('Error in trip subscription:', error);
            // Fallback to all trips and filter
            this.subscribeToAllTripsAndFilter(customerId, callback);
          });
        } catch (error) {
          console.error('Error setting up trip subscription:', error);
          // Fallback to all trips and filter
          return this.subscribeToAllTripsAndFilter(customerId, callback);
        }
      },

      subscribeToAllTripsAndFilter(customerId, callback) {
        console.log('Using fallback method for customer:', customerId); // Debug log
        
        const q = query(collection(db, 'trips'), orderBy('departureDate', 'desc'));
        return onSnapshot(q, (snapshot) => {
          const allTrips = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          
          const customerTrips = allTrips.filter(trip => 
            trip.customerId === customerId
          );
          
          console.log('All trips:', allTrips.length, 'Customer trips:', customerTrips.length); // Debug log
          callback(customerTrips);
        });
      },
    }