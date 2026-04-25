import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Ticket, Film, CreditCard } from 'lucide-react';
import { PageContainer } from '../components/layout/PageContainer';
import { Button } from '../components/common/Button';
import { movieService } from '../services/movieService';
import { Loading } from '../components/common/Loading';
import { formatCurrency } from '../utils/formatCurrency';

const HomePage = () => {
  const [featuredMovies, setFeaturedMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const response = await movieService.getMovies();
        // Get top 3 rated movies
        const sorted = [...response].sort((a, b) => b.rating - a.rating).slice(0, 3);
        setFeaturedMovies(sorted);
      } catch (error) {
        console.error('Failed to fetch movies', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMovies();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <div className="relative bg-primary overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&q=80&w=2000')] bg-cover bg-center opacity-20"></div>
        <div className="container mx-auto px-4 py-24 relative z-10">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              Đặt vé xem phim nhanh chóng
            </h1>
            <p className="text-xl text-slate-200 mb-8 max-w-xl">
              Trải nghiệm rạp chiếu phim tuyệt đỉnh với MovieHub. Chọn ghế tốt nhất, thanh toán an toàn và thưởng thức bộ phim yêu thích của bạn.
            </p>
            <Button size="lg" onClick={() => navigate('/movies')} className="bg-secondary text-primary hover:bg-secondary/90 border-none font-bold text-lg px-8">
              Xem phim ngay
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Featured Movies Section */}
      <PageContainer>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-slate-900">Phim nổi bật</h2>
          <Link to="/movies" className="text-primary hover:underline font-medium flex items-center">
            Xem tất cả <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <Loading />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredMovies.map(movie => (
              <div key={movie.id} className="group relative rounded-xl overflow-hidden shadow-md bg-white transition-transform hover:-translate-y-1">
                <div className="aspect-[2/3] w-full overflow-hidden">
                  <img 
                    src={movie.posterUrl} 
                    alt={movie.title} 
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold px-2 py-1 bg-slate-100 rounded text-slate-600">{movie.ageLimit}</span>
                    <span className="text-secondary font-bold">★ {movie.rating}</span>
                  </div>
                  <h3 className="text-xl font-bold mb-1 truncate text-slate-900">{movie.title}</h3>
                  <p className="text-sm text-slate-500 mb-4">{movie.genre}</p>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-primary">{formatCurrency(movie.price)}</span>
                    <Button size="sm" onClick={() => navigate(`/movies/${movie.id}`)}>
                      Chi tiết
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* How it works Section */}
        <div className="mt-24 mb-12">
          <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">Quy trình đặt vé đơn giản</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { icon: Film, title: 'Chọn phim', desc: 'Duyệt qua danh sách phim đang hot' },
              { icon: Ticket, title: 'Chọn ghế', desc: 'Lựa chọn vị trí ngồi tốt nhất' },
              { icon: CreditCard, title: 'Tạo booking', desc: 'Xác nhận thông tin đặt vé' },
              { icon: ArrowRight, title: 'Thanh toán', desc: 'Hệ thống tự động xử lý thanh toán' }
            ].map((step, idx) => (
              <div key={idx} className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4 relative">
                  <step.icon className="w-8 h-8" />
                  {idx < 3 && <div className="hidden md:block absolute top-1/2 -right-8 w-16 h-0.5 bg-primary/20 -translate-y-1/2"></div>}
                </div>
                <h3 className="text-lg font-bold mb-2 text-slate-900">{step.title}</h3>
                <p className="text-slate-500 text-sm">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </PageContainer>
    </div>
  );
};

export default HomePage;
