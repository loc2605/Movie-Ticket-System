import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { Button } from '../components/common/Button';
import { Loading } from '../components/common/Loading';
import { EmptyState } from '../components/common/EmptyState';
import { movieService } from '../services/movieService';
import { bookingService } from '../services/bookingService';
import { authService } from '../services/authService';
import { formatCurrency } from '../utils/formatCurrency';
import { cn } from '../utils/cn';
import { Ticket, AlertCircle } from 'lucide-react';

const SEAT_ROWS = ['A', 'B', 'C', 'D', 'E'];
const SEATS_PER_ROW = 8;

const BookingPage = () => {
  const { movieId } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedSeats, setSelectedSeats] = useState([]);
  
  // Mock booked seats for demo
  const [bookedSeats] = useState(['A3', 'A4', 'C5', 'C6', 'D1', 'D2']);

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        const data = await movieService.getMovieById(movieId);
        setMovie(data);
      } catch (err) {
        setError('Không thể tải thông tin phim');
      } finally {
        setLoading(false);
      }
    };
    fetchMovie();
  }, [movieId]);

  const toggleSeat = (seatId) => {
    if (bookedSeats.includes(seatId)) return;
    
    setSelectedSeats(prev => {
      if (prev.includes(seatId)) {
        return prev.filter(s => s !== seatId);
      } else {
        return [...prev, seatId];
      }
    });
  };

  const handleCreateBooking = async () => {
    if (selectedSeats.length === 0) return;
    
    const user = authService.getCurrentUser();
    if (!user) {
      navigate('/login');
      return;
    }

    setBookingLoading(true);
    try {
      const totalPrice = selectedSeats.length * movie.price;
      const response = await bookingService.createBooking({
        movieId: movie.id,
        movieTitle: movie.title,
        userId: user.id,
        seats: selectedSeats,
        totalPrice: totalPrice,
      });
      
      navigate(`/booking-result/${response.id}`);
    } catch (err) {
      setError('Có lỗi xảy ra khi tạo booking. Vui lòng thử lại.');
      setBookingLoading(false);
    }
  };

  if (loading) return <Loading fullScreen />;
  if (error || !movie) return (
    <PageContainer>
      <EmptyState title="Lỗi" description={error || "Không tìm thấy phim"} />
    </PageContainer>
  );

  const totalPrice = selectedSeats.length * movie.price;

  return (
    <PageContainer>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Seat Selector */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h2 className="text-xl font-bold text-slate-900 mb-8 flex items-center">
            <Ticket className="w-5 h-5 mr-2 text-primary" />
            Chọn ghế
          </h2>

          <div className="mb-12 overflow-x-auto pb-4">
            <div className="min-w-[600px]">
              {/* Screen */}
              <div className="relative mb-12 flex justify-center">
                <div className="w-3/4 h-8 bg-gradient-to-b from-slate-300 to-transparent rounded-t-full opacity-50"></div>
                <div className="absolute top-2 text-slate-400 font-semibold tracking-[0.5em] text-sm">MÀN HÌNH</div>
              </div>

              {/* Seats */}
              <div className="flex flex-col items-center gap-4">
                {SEAT_ROWS.map(row => (
                  <div key={row} className="flex items-center gap-4">
                    <span className="w-6 font-bold text-slate-400 text-center">{row}</span>
                    <div className="flex gap-2 sm:gap-3">
                      {Array.from({ length: SEATS_PER_ROW }).map((_, idx) => {
                        const seatNum = idx + 1;
                        const seatId = `${row}${seatNum}`;
                        const isBooked = bookedSeats.includes(seatId);
                        const isSelected = selectedSeats.includes(seatId);

                        return (
                          <button
                            key={seatId}
                            disabled={isBooked}
                            onClick={() => toggleSeat(seatId)}
                            className={cn(
                              "w-8 h-8 sm:w-10 sm:h-10 rounded-t-lg rounded-b-sm font-medium text-xs sm:text-sm transition-all relative group",
                              isBooked 
                                ? "bg-slate-200 text-slate-400 cursor-not-allowed" 
                                : isSelected 
                                  ? "bg-primary text-white shadow-md shadow-primary/30 -translate-y-1" 
                                  : "bg-white border-2 border-primary/30 text-slate-700 hover:border-primary hover:bg-primary/5"
                            )}
                          >
                            <span className="absolute inset-0 flex items-center justify-center">{seatNum}</span>
                            {!isBooked && !isSelected && (
                              <div className="absolute bottom-1 w-1/2 left-1/4 h-1 bg-primary/20 rounded-full group-hover:bg-primary/40"></div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    <span className="w-6 font-bold text-slate-400 text-center">{row}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Seat Legend */}
          <div className="flex flex-wrap justify-center gap-6 pt-6 border-t border-slate-100">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <div className="w-6 h-6 border-2 border-primary/30 rounded-t bg-white"></div>
              <span>Ghế trống</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <div className="w-6 h-6 bg-primary rounded-t shadow-sm"></div>
              <span>Ghế đang chọn</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <div className="w-6 h-6 bg-slate-200 rounded-t"></div>
              <span>Ghế đã đặt</span>
            </div>
          </div>
        </div>

        {/* Right: Booking Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 sticky top-24">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Thông tin đặt vé</h2>
            
            <div className="flex gap-4 mb-6 pb-6 border-b border-slate-100">
              <img src={movie.posterUrl} alt={movie.title} className="w-20 h-28 object-cover rounded-md shadow-sm" />
              <div>
                <h3 className="font-bold text-lg leading-tight mb-1">{movie.title}</h3>
                <p className="text-slate-500 text-sm mb-2">{movie.ageLimit} • {movie.duration} phút</p>
                <div className="text-primary font-semibold">{formatCurrency(movie.price)} / vé</div>
              </div>
            </div>

            <div className="space-y-4 mb-6">
              <div className="flex justify-between items-start">
                <span className="text-slate-500">Ghế đã chọn:</span>
                <div className="text-right font-medium max-w-[150px]">
                  {selectedSeats.length > 0 
                    ? selectedSeats.join(', ')
                    : <span className="text-slate-400 italic">Chưa chọn ghế</span>
                  }
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Số lượng:</span>
                <span className="font-medium">{selectedSeats.length} vé</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 mb-8">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-slate-900">Tổng tiền:</span>
                <span className="text-2xl font-bold text-secondary">{formatCurrency(totalPrice)}</span>
              </div>
            </div>

            {selectedSeats.length === 0 && (
              <div className="flex items-start gap-2 text-amber-600 bg-amber-50 p-3 rounded-md mb-4 text-sm">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <p>Vui lòng chọn ít nhất 1 ghế để tiếp tục đặt vé.</p>
              </div>
            )}

            <Button 
              className="w-full h-12 text-lg font-bold shadow-lg shadow-primary/20" 
              onClick={handleCreateBooking}
              disabled={selectedSeats.length === 0}
              isLoading={bookingLoading}
            >
              Thanh toán ngay
            </Button>
          </div>
        </div>
      </div>
    </PageContainer>
  );
};

export default BookingPage;
