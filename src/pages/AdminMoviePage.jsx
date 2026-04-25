import React, { useEffect, useState } from 'react';
import { PageContainer } from '../components/layout/PageContainer';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Modal } from '../components/common/Modal';
import { Loading } from '../components/common/Loading';
import { movieService } from '../services/movieService';
import { formatCurrency } from '../utils/formatCurrency';
import { Plus, Edit2, Trash2 } from 'lucide-react';

const INITIAL_FORM = {
  title: '',
  description: '',
  genre: '',
  duration: '',
  price: '',
  rating: '',
  posterUrl: '',
  ageLimit: 'C13',
  releaseDate: ''
};

const AdminMoviePage = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');

  const fetchMovies = async () => {
    try {
      const data = await movieService.getMovies();
      setMovies(data);
    } catch (error) {
      console.error('Failed to fetch movies', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovies();
  }, []);

  const handleOpenAdd = () => {
    setFormData(INITIAL_FORM);
    setEditingId(null);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (movie) => {
    setFormData(movie);
    setEditingId(movie.id);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa phim này?')) {
      try {
        await movieService.deleteMovie(id);
        fetchMovies();
      } catch (error) {
        alert('Lỗi khi xóa phim');
      }
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    // Validation
    if (!formData.title) return setFormError('Vui lòng nhập tên phim');
    if (Number(formData.price) <= 0) return setFormError('Giá vé phải > 0');
    if (Number(formData.duration) <= 0) return setFormError('Thời lượng phải > 0');
    if (Number(formData.rating) < 0 || Number(formData.rating) > 10) return setFormError('Rating từ 0-10');

    try {
      if (editingId) {
        await movieService.updateMovie(editingId, {
          ...formData,
          price: Number(formData.price),
          duration: Number(formData.duration),
          rating: Number(formData.rating)
        });
      } else {
        await movieService.createMovie({
          ...formData,
          price: Number(formData.price),
          duration: Number(formData.duration),
          rating: Number(formData.rating)
        });
      }
      setIsModalOpen(false);
      fetchMovies();
    } catch (error) {
      setFormError('Lỗi khi lưu phim');
    }
  };

  return (
    <PageContainer>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Quản lý Phim</h1>
        <Button onClick={handleOpenAdd}>
          <Plus className="w-4 h-4 mr-2" /> Thêm phim mới
        </Button>
      </div>

      {loading ? (
        <Loading />
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-sm border-b border-slate-200">
                  <th className="p-4 font-semibold w-16">Poster</th>
                  <th className="p-4 font-semibold">Tên phim</th>
                  <th className="p-4 font-semibold">Thể loại</th>
                  <th className="p-4 font-semibold text-center">Giá vé</th>
                  <th className="p-4 font-semibold text-center">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {movies.map((movie) => (
                  <tr key={movie.id} className="hover:bg-slate-50/50">
                    <td className="p-4">
                      <img src={movie.posterUrl} alt={movie.title} className="w-12 h-16 object-cover rounded shadow-sm" />
                    </td>
                    <td className="p-4 font-bold text-slate-900">{movie.title}</td>
                    <td className="p-4 text-slate-600">{movie.genre}</td>
                    <td className="p-4 font-semibold text-primary text-center">{formatCurrency(movie.price)}</td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleOpenEdit(movie)} className="text-blue-600 hover:bg-blue-50 hover:border-blue-200">
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleDelete(movie.id)} className="text-red-600 hover:bg-red-50 hover:border-red-200">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? 'Cập nhật phim' : 'Thêm phim mới'}
      >
        {formError && (
          <div className="mb-4 p-3 bg-error/10 text-error text-sm rounded-md border border-error/20">
            {formError}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto p-1">
          <Input label="Tên phim" name="title" value={formData.title} onChange={handleChange} required />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Thể loại" name="genre" value={formData.genre} onChange={handleChange} required />
            <Input label="Ngày khởi chiếu (YYYY-MM-DD)" name="releaseDate" type="date" value={formData.releaseDate} onChange={handleChange} required />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Input label="Thời lượng (phút)" name="duration" type="number" value={formData.duration} onChange={handleChange} required />
            <Input label="Giá vé" name="price" type="number" value={formData.price} onChange={handleChange} required />
            <Input label="Rating (0-10)" name="rating" type="number" step="0.1" value={formData.rating} onChange={handleChange} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Giới hạn tuổi" name="ageLimit" value={formData.ageLimit} onChange={handleChange} placeholder="VD: C13, C16, C18" required />
            <Input label="URL Poster" name="posterUrl" value={formData.posterUrl} onChange={handleChange} required />
          </div>
          <div className="flex flex-col">
            <label className="block text-sm font-medium text-slate-700 mb-1">Mô tả</label>
            <textarea 
              name="description" 
              className="flex w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent" 
              rows={4}
              value={formData.description}
              onChange={handleChange}
              required
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Hủy</Button>
            <Button type="submit">{editingId ? 'Cập nhật' : 'Thêm mới'}</Button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  );
};

export default AdminMoviePage;
