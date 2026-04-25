import React, { useEffect, useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Film, User, LogOut } from 'lucide-react';
import { authService } from '../../services/authService';
import { Button } from '../common/Button';
import { cn } from '../../utils/cn';

export const Header = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Basic setup to get user initially
    setUser(authService.getCurrentUser());
    
    // We can use a custom event to update header when user logs in/out
    const handleAuthChange = () => {
      setUser(authService.getCurrentUser());
    };
    
    window.addEventListener('auth_changed', handleAuthChange);
    return () => window.removeEventListener('auth_changed', handleAuthChange);
  }, []);

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  const navItemClass = ({ isActive }) => cn(
    "px-3 py-2 text-sm font-medium transition-colors",
    isActive ? "text-primary border-b-2 border-primary" : "text-slate-600 hover:text-primary"
  );

  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md shadow-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-primary">
          <Film className="h-6 w-6" />
          <span className="text-xl font-bold tracking-tight">MovieHub</span>
        </Link>

        <nav className="hidden md:flex items-center gap-2">
          <NavLink to="/" className={navItemClass} end>Trang chủ</NavLink>
          <NavLink to="/movies" className={navItemClass}>Phim</NavLink>
          {user && (
            <NavLink to="/my-bookings" className={navItemClass}>Vé của tôi</NavLink>
          )}
          {user?.role === 'ADMIN' && (
            <NavLink to="/admin/movies" className={navItemClass}>Quản lý phim</NavLink>
          )}
        </nav>

        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">{user.fullName || user.email}</span>
              </div>
              <Button variant="ghost" size="sm" onClick={handleLogout} className="text-slate-500">
                <LogOut className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Đăng xuất</span>
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login">
                <Button variant="ghost" size="sm">Đăng nhập</Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">Đăng ký</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
