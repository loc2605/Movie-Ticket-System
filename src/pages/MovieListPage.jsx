import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Loading } from '../components/common/Loading';
import { EmptyState } from '../components/common/EmptyState';
import { Pagination } from '../components/common/Pagination';
import { movieService } from '../services/movieService';
import { formatCurrency } from '../utils/formatCurrency';
import { Search, Filter, Clock } from 'lucide-react';
import { authService } from '../services/authService';

const GENRES = ['Tất cả', 'Hành động', 'Viễn tưởng', 'Phiêu lưu', 'Tội phạm', 'Hồi hộp', 'Kịch tính', 'Tâm lý', 'Tình cảm', 'Gia đình', 'Chiến tranh', 'Lịch sử', 'Hài', 'Hoạt hình', 'Trinh thám'];
const ITEMS_PER_PAGE = 8;

const MovieListPage = () => {
  const [movies, setMovies] = useState([]);
  const [filteredMovies, setFilteredMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('Tất cả');
  const [currentPage, setCurrentPage] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const data = await movieService.getMovies();
        setMovies(data);
        setFilteredMovies(data);
      } catch (error) {
        console.error('Failed to fetch movies', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMovies();
  }, []);

  useEffect(() => {
    let result = movies;

    if (searchTerm) {
      result = result.filter(m => m.title.toLowerCase().includes(searchTerm.toLowerCase()));
    }

    if (selectedGenre !== 'Tất cả') {
      result = result.filter(m => m.genre.includes(selectedGenre));
    }

    setFilteredMovies(result);
    setCurrentPage(1); // Reset to first page when filters change
  }, [searchTerm, selectedGenre, movies]);

  const handleBookTicket = (movieId) => {
    const user = authService.getCurrentUser();
    if (user) {
      navigate(`/booking/${movieId}`);
    } else {
      navigate('/login');
    }
  };

  // Pagination calculations
  const totalPages = Math.ceil(filteredMovies.length / ITEMS_PER_PAGE);
  const indexOfLastItem = currentPage * ITEMS_PER_PAGE;
  const indexOfFirstItem = indexOfLastItem - ITEMS_PER_PAGE;
  const currentMovies = filteredMovies.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <PageContainer>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h1 className="text-3xl font-bold text-slate-900">Danh sách phim</h1>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input 
              placeholder="Tìm kiếm phim..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 w-full"
            />
          </div>
          <div className="relative w-full sm:w-48">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <select 
              className="flex h-10 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
            >
              {GENRES.map(genre => (
                <option key={genre} value={genre}>{genre}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <Loading text="Đang tải danh sách phim..." />
      ) : filteredMovies.length === 0 ? (
        <EmptyState 
          title="Không tìm thấy phim nào" 
          description="Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc thể loại khác."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {currentMovies.map(movie => (
              <div key={movie.id} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                <div className="aspect-[2/3] relative">
                  <img 
                    src={movie.posterUrl} 
                    alt={movie.title} 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 right-2 bg-slate-900/80 backdrop-blur text-white text-xs font-bold px-2 py-1 rounded">
                    {movie.ageLimit}
                  </div>
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-bold text-lg leading-tight truncate mr-2" title={movie.title}>{movie.title}</h3>
                    <span className="text-secondary font-bold whitespace-nowrap text-sm mt-1">★ {movie.rating}</span>
                  </div>
                  <p className="text-xs text-slate-500 mb-2 truncate">{movie.genre}</p>
                  <div className="flex items-center text-xs text-slate-500 mb-4">
                    <Clock className="w-3 h-3 mr-1" />
                    <span>{movie.duration} phút</span>
                  </div>
                  
                  <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="font-bold text-primary">{formatCurrency(movie.price)}</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 mt-4">
                    <Button variant="outline" size="sm" onClick={() => navigate(`/movies/${movie.id}`)}>
                      Chi tiết
                    </Button>
                    <Button variant="primary" size="sm" onClick={() => handleBookTicket(movie.id)}>
                      Đặt vé
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <Pagination 
            currentPage={currentPage} 
            totalPages={totalPages} 
            onPageChange={setCurrentPage} 
          />
        </>
      )}
    </PageContainer>
  );
};

export default MovieListPage;
