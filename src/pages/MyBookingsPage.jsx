import React, { useEffect, useState } from 'react';
import { PageContainer } from '../components/layout/PageContainer';
import { Loading } from '../components/common/Loading';
import { EmptyState } from '../components/common/EmptyState';
import { bookingService } from '../services/bookingService';
import { authService } from '../services/authService';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import { cn } from '../utils/cn';
import { Ticket, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';

const STATUS_FILTERS = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'PENDING', label: 'Đang xử lý' },
  { value: 'SUCCESS', label: 'Thành công' },
  { value: 'FAILED', label: 'Thất bại' }
];

const MyBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const user = authService.getCurrentUser();
        if (user) {
          const data = await bookingService.getMyBookings(user.id);
          // Sort by newest first
          const sortedData = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          setBookings(sortedData);
          setFilteredBookings(sortedData);
        }
      } catch (error) {
        console.error('Failed to fetch bookings', error);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  useEffect(() => {
    if (filter === 'ALL') {
      setFilteredBookings(bookings);
    } else {
      setFilteredBookings(bookings.filter(b => b.status === filter));
    }
  }, [filter, bookings]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'SUCCESS':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-success/10 text-success">Thành công</span>;
      case 'FAILED':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-error/10 text-error">Thất bại</span>;
      case 'PENDING':
      default:
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-secondary/10 text-secondary">Đang xử lý</span>;
    }
  };

  return (
    <PageContainer>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h1 className="text-3xl font-bold text-slate-900 flex items-center">
          <Ticket className="w-8 h-8 mr-3 text-primary" />
          Vé của tôi
        </h1>

        <div className="flex gap-2 bg-slate-100 p-1 rounded-lg w-full md:w-auto overflow-x-auto">
          {STATUS_FILTERS.map(f => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                "px-4 py-2 text-sm font-medium rounded-md whitespace-nowrap transition-colors",
                filter === f.value 
                  ? "bg-white text-primary shadow-sm" 
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Loading />
      ) : bookings.length === 0 ? (
        <EmptyState 
          title="Chưa có vé nào" 
          description="Bạn chưa thực hiện giao dịch đặt vé nào trên hệ thống."
          action={
            <Button onClick={() => navigate('/movies')}>
              Đặt vé ngay
            </Button>
          }
        />
      ) : filteredBookings.length === 0 ? (
        <div className="text-center py-12 text-slate-500 bg-white rounded-xl border border-slate-100 shadow-sm">
          Không có vé nào phù hợp với bộ lọc hiện tại.
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-sm border-b border-slate-200">
                  <th className="p-4 font-semibold">Mã vé</th>
                  <th className="p-4 font-semibold">Phim</th>
                  <th className="p-4 font-semibold">Ghế</th>
                  <th className="p-4 font-semibold">Ngày đặt</th>
                  <th className="p-4 font-semibold text-right">Tổng tiền</th>
                  <th className="p-4 font-semibold text-center">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 font-mono text-sm text-slate-600">
                      <div 
                        className="cursor-pointer hover:text-primary transition-colors flex items-center gap-1"
                        onClick={() => navigate(`/booking-result/${booking.id}`)}
                        title="Xem chi tiết"
                      >
                        <Search className="w-3 h-3" />
                        #{booking.id}
                      </div>
                    </td>
                    <td className="p-4 font-bold text-slate-900">{booking.movieTitle}</td>
                    <td className="p-4 text-slate-600">{booking.seats.join(', ')}</td>
                    <td className="p-4 text-sm text-slate-600">{formatDate(booking.createdAt, true)}</td>
                    <td className="p-4 font-bold text-primary text-right">{formatCurrency(booking.totalPrice)}</td>
                    <td className="p-4 text-center">{getStatusBadge(booking.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </PageContainer>
  );
};

export default MyBookingsPage;
