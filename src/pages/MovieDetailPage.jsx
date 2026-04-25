import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { Button } from '../components/common/Button';
import { Loading } from '../components/common/Loading';
import { EmptyState } from '../components/common/EmptyState';
import { movieService } from '../services/movieService';
import { authService } from '../services/authService';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import { Clock, Calendar, Star, Ticket, ArrowLeft } from 'lucide-react';

const MovieDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        const data = await movieService.getMovieById(id);
        setMovie(data);
      } catch (err) {
        setError('Không thể tải thông tin phim');
      } finally {
        setLoading(false);
      }
    };
    fetchMovie();
  }, [id]);

  const handleBookTicket = () => {
    const user = authService.getCurrentUser();
    if (user) {
      navigate(`/booking/${movie.id}`);
    } else {
      navigate('/login');
    }
  };

  if (loading) return <Loading fullScreen />;
  
  if (error || !movie) return (
    <PageContainer>
      <EmptyState 
        title="Không tìm thấy phim" 
        description="Phim này có thể đã bị xóa hoặc không tồn tại."
        action={
          <Button onClick={() => navigate('/movies')} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại danh sách
          </Button>
        }
      />
    </PageContainer>
  );

  return (
    <PageContainer>
      <button 
        onClick={() => navigate('/movies')}
        className="flex items-center text-slate-500 hover:text-primary mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2" /> Quay lại
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 p-6 lg:p-8">
          {/* Poster */}
          <div className="md:col-span-1 rounded-xl overflow-hidden shadow-md">
            <img 
              src={movie.posterUrl} 
              alt={movie.title} 
              className="w-full h-auto object-cover aspect-[2/3]"
            />
          </div>

          {/* Info */}
          <div className="md:col-span-2 flex flex-col">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="bg-primary/10 text-primary font-bold px-3 py-1 rounded text-sm">
                {movie.ageLimit}
              </span>
              <div className="flex items-center text-secondary font-bold bg-secondary/10 px-3 py-1 rounded text-sm">
                <Star className="w-4 h-4 mr-1 fill-current" />
                {movie.rating} / 10
              </div>
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
              {movie.title}
            </h1>
            
            <p className="text-slate-600 mb-8 leading-relaxed">
              {movie.description}
            </p>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-8 p-6 bg-slate-50 rounded-xl">
              <div>
                <p className="text-slate-500 text-sm mb-1">Thể loại</p>
                <p className="font-semibold text-slate-900">{movie.genre}</p>
              </div>
              <div>
                <p className="text-slate-500 text-sm mb-1">Thời lượng</p>
                <p className="font-semibold text-slate-900 flex items-center">
                  <Clock className="w-4 h-4 mr-1.5 text-slate-400" />
                  {movie.duration} phút
                </p>
              </div>
              <div>
                <p className="text-slate-500 text-sm mb-1">Khởi chiếu</p>
                <p className="font-semibold text-slate-900 flex items-center">
                  <Calendar className="w-4 h-4 mr-1.5 text-slate-400" />
                  {formatDate(movie.releaseDate)}
                </p>
              </div>
            </div>

            <div className="mt-auto flex flex-col sm:flex-row items-center gap-4 bg-slate-900 p-6 rounded-xl text-white">
              <div className="flex-1 w-full text-center sm:text-left">
                <p className="text-slate-400 text-sm mb-1">Giá vé</p>
                <p className="text-3xl font-bold text-secondary">{formatCurrency(movie.price)}</p>
              </div>
              <Button 
                size="lg" 
                className="w-full sm:w-auto px-8" 
                onClick={handleBookTicket}
              >
                <Ticket className="w-5 h-5 mr-2" />
                Đặt vé ngay
              </Button>
            </div>
          </div>
        </div>
      </div>
    </PageContainer>
  );
};

export default MovieDetailPage;
