import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { authService } from '../services/authService';

import HomePage from '../pages/HomePage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import MovieListPage from '../pages/MovieListPage';
import MovieDetailPage from '../pages/MovieDetailPage';
import BookingPage from '../pages/BookingPage';
import BookingResultPage from '../pages/BookingResultPage';
import MyBookingsPage from '../pages/MyBookingsPage';
import AdminMoviePage from '../pages/AdminMoviePage';
import NotFoundPage from '../pages/NotFoundPage';

// Protected Route Component
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const user = authService.getCurrentUser();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && user.role !== 'ADMIN') {
    return <Navigate to="/" replace />;
  }

  return children;
};

export const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/movies" element={<MovieListPage />} />
      <Route path="/movies/:id" element={<MovieDetailPage />} />
      
      <Route 
        path="/booking/:movieId" 
        element={
          <ProtectedRoute>
            <BookingPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/booking-result/:bookingId" 
        element={
          <ProtectedRoute>
            <BookingResultPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/my-bookings" 
        element={
          <ProtectedRoute>
            <MyBookingsPage />
          </ProtectedRoute>
        } 
      />
      
      <Route 
        path="/admin/movies" 
        element={
          <ProtectedRoute requireAdmin={true}>
            <AdminMoviePage />
          </ProtectedRoute>
        } 
      />
      
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
