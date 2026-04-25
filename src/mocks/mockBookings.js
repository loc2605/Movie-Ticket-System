import { storage } from '../utils/storage';

const INITIAL_BOOKINGS = [];

export const getMockBookings = () => {
  return storage.get('bookings', INITIAL_BOOKINGS);
};

export const saveMockBooking = (booking) => {
  const bookings = getMockBookings();
  const newBookings = [booking, ...bookings];
  storage.set('bookings', newBookings);
  return newBookings;
};

export const updateMockBooking = (id, data) => {
  const bookings = getMockBookings();
  const index = bookings.findIndex(b => b.id === id);
  if (index !== -1) {
    bookings[index] = { ...bookings[index], ...data };
    storage.set('bookings', bookings);
  }
};
