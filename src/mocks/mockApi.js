import { mockMovies } from './mockMovies';
import { mockUsers } from './mockUsers';
import { getMockBookings, saveMockBooking, updateMockBooking } from './mockBookings';
import { storage } from '../utils/storage';

const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

// Initialize or update mock movies
let storedMovies = storage.get('movies');
if (!storedMovies) {
  storage.set('movies', mockMovies);
} else {
  // Add any new movies from mockMovies that aren't in storedMovies
  const newMovies = mockMovies.filter(m => !storedMovies.find(sm => sm.id === m.id));
  if (newMovies.length > 0) {
    storedMovies = [...storedMovies, ...newMovies];
    storage.set('movies', storedMovies);
  }
}

// Initialize mock users if not present
if (!storage.get('users')) {
  storage.set('users', mockUsers);
}

export const mockApi = {
  auth: {
    login: async ({ email, password }) => {
      await delay();
      const users = storage.get('users', []);
      const user = users.find(u => u.email === email && u.password === password);
      
      if (!user) {
        throw new Error('Email hoặc mật khẩu không đúng');
      }
      
      const { password: _, ...userWithoutPassword } = user;
      return { data: { user: userWithoutPassword, token: 'mock-jwt-token-123' } };
    },
    register: async (userData) => {
      await delay();
      const users = storage.get('users', []);
      if (users.find(u => u.email === userData.email)) {
        throw new Error('Email đã được sử dụng');
      }
      
      const newUser = {
        id: `u${Date.now()}`,
        ...userData,
        role: 'USER'
      };
      
      storage.set('users', [...users, newUser]);
      console.log('[EVENT PUBLISHED] USER_REGISTERED', newUser);
      
      return { data: { success: true } };
    }
  },
  movies: {
    getAll: async () => {
      await delay();
      return { data: storage.get('movies', []) };
    },
    getById: async (id) => {
      await delay();
      const movies = storage.get('movies', []);
      const movie = movies.find(m => m.id === id);
      if (!movie) throw new Error('Không tìm thấy phim');
      return { data: movie };
    },
    create: async (data) => {
      await delay();
      const movies = storage.get('movies', []);
      const newMovie = { ...data, id: `m${Date.now()}` };
      storage.set('movies', [newMovie, ...movies]);
      return { data: newMovie };
    },
    update: async (id, data) => {
      await delay();
      const movies = storage.get('movies', []);
      const index = movies.findIndex(m => m.id === id);
      if (index === -1) throw new Error('Không tìm thấy phim');
      
      movies[index] = { ...movies[index], ...data };
      storage.set('movies', movies);
      return { data: movies[index] };
    },
    delete: async (id) => {
      await delay();
      const movies = storage.get('movies', []);
      const newMovies = movies.filter(m => m.id !== id);
      storage.set('movies', newMovies);
      return { data: { success: true } };
    }
  },
  bookings: {
    create: async (data) => {
      await delay();
      const booking = {
        ...data,
        id: `b${Date.now()}`,
        status: 'PENDING',
        createdAt: new Date().toISOString()
      };
      
      saveMockBooking(booking);
      console.log('[EVENT PUBLISHED] BOOKING_CREATED', booking);
      
      // Simulate async payment processing
      setTimeout(() => {
        const isSuccess = Math.random() > 0.3; // 70% success rate
        const status = isSuccess ? 'SUCCESS' : 'FAILED';
        updateMockBooking(booking.id, { status });
        
        if (isSuccess) {
          console.log('[EVENT CONSUMED] PAYMENT_COMPLETED');
          console.log(`[NOTIFICATION] Booking #${booking.id} thành công!`);
        } else {
          console.log('[EVENT CONSUMED] BOOKING_FAILED');
        }
        
        // Dispatch event so UI can update
        window.dispatchEvent(new CustomEvent('booking_updated', { detail: { id: booking.id, status } }));
      }, 2000);
      
      return { data: booking };
    },
    getById: async (id) => {
      await delay();
      const bookings = getMockBookings();
      const booking = bookings.find(b => b.id === id);
      if (!booking) throw new Error('Không tìm thấy booking');
      return { data: booking };
    },
    getMyBookings: async (userId) => {
      await delay();
      const bookings = getMockBookings();
      return { data: bookings.filter(b => b.userId === userId) };
    }
  }
};
