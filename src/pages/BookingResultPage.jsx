import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { Button } from '../components/common/Button';
import { Loading } from '../components/common/Loading';
import { bookingService } from '../services/bookingService';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import { CheckCircle2, XCircle, Clock, ArrowLeft, Ticket } from 'lucide-react';
import { cn } from '../utils/cn';

const BookingResultPage = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const data = await bookingService.getBookingById(bookingId);
        setBooking(data);
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch booking', error);
        setLoading(false);
      }
    };
    
    fetchBooking();

    // Listen for mock payment event updates
    const handleBookingUpdate = (e) => {
      if (e.detail.id === bookingId) {
        setBooking(prev => ({...prev, status: e.detail.status}));
      }
    };
    
    window.addEventListener('booking_updated', handleBookingUpdate);
    return () => window.removeEventListener('booking_updated', handleBookingUpdate);
  }, [bookingId]);

  if (loading) return <Loading fullScreen />;

  if (!booking) {
    return (
      <PageContainer className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <XCircle className="w-16 h-16 text-error mb-4" />
        <h2 className="text-2xl font-bold mb-2">Không tìm thấy thông tin đặt vé</h2>
        <Button onClick={() => navigate('/')} className="mt-6">Về trang chủ</Button>
      </PageContainer>
    );
  }

  const getStatusConfig = (status) => {
    switch (status) {
      case 'SUCCESS':
        return {
          icon: CheckCircle2,
          color: 'text-success',
          bg: 'bg-success/10',
          title: 'Đặt vé thành công!',
          message: 'Tuyệt vời! Vé của bạn đã được xác nhận. Vui lòng kiểm tra email để nhận mã vé QR.',
        };
      case 'FAILED':
        return {
          icon: XCircle,
          color: 'text-error',
          bg: 'bg-error/10',
          title: 'Thanh toán thất bại',
          message: 'Rất tiếc, giao dịch của bạn không thành công. Vui lòng thử lại với phương thức thanh toán khác.',
        };
      case 'PENDING':
      default:
        return {
          icon: Clock,
          color: 'text-secondary',
          bg: 'bg-secondary/10',
          title: 'Đang xử lý thanh toán...',
          message: 'Hệ thống đang xử lý giao dịch của bạn. Vui lòng không đóng cửa sổ này.',
          isSpinning: true
        };
    }
  };

  const statusConfig = getStatusConfig(booking.status);
  const StatusIcon = statusConfig.icon;

  return (
    <PageContainer className="flex items-center justify-center py-12">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-md border border-slate-100 overflow-hidden">
        {/* Header with status */}
        <div className={cn("p-8 text-center", statusConfig.bg)}>
          <div className="flex justify-center mb-4">
            <StatusIcon className={cn("w-16 h-16", statusConfig.color, statusConfig.isSpinning && "animate-pulse")} />
          </div>
          <h1 className={cn("text-2xl font-bold mb-2", statusConfig.color)}>
            {statusConfig.title}
          </h1>
          <p className="text-slate-600 text-sm">
            {statusConfig.message}
          </p>
        </div>

        {/* Booking Details */}
        <div className="p-8">
          <h3 className="font-bold text-lg mb-4 text-slate-900 border-b pb-2">Chi tiết vé</h3>
          
          <div className="space-y-4 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Mã đặt vé:</span>
              <span className="font-mono font-bold text-slate-900">#{booking.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Ngày đặt:</span>
              <span className="font-medium">{formatDate(booking.createdAt, true)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Phim:</span>
              <span className="font-bold text-primary">{booking.movieTitle}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Ghế ({booking.seats.length}):</span>
              <span className="font-medium">{booking.seats.join(', ')}</span>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-100 flex justify-between items-center">
              <span className="text-base font-bold text-slate-900">Tổng thanh toán:</span>
              <span className="text-xl font-bold text-secondary">{formatCurrency(booking.totalPrice)}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={() => navigate('/movies')}
            >
              <ArrowLeft className="w-4 h-4 mr-2" /> Về trang phim
            </Button>
            <Button 
              variant="primary" 
              className="flex-1"
              onClick={() => navigate('/my-bookings')}
            >
              <Ticket className="w-4 h-4 mr-2" /> Xem vé của tôi
            </Button>
          </div>
        </div>
      </div>
    </PageContainer>
  );
};

export default BookingResultPage;
