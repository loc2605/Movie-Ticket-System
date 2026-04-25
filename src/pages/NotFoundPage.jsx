import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { PageContainer } from '../components/layout/PageContainer';
import { Film } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <PageContainer className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-6">
        <Film className="w-12 h-12 text-slate-400" />
      </div>
      <h1 className="text-4xl font-bold text-slate-900 mb-2">404</h1>
      <h2 className="text-2xl font-semibold text-slate-700 mb-6">Không tìm thấy trang</h2>
      <p className="text-slate-500 mb-8 max-w-md">
        Trang bạn đang tìm kiếm có thể đã bị xóa, thay đổi tên hoặc tạm thời không có sẵn.
      </p>
      <Link to="/">
        <Button size="lg">Quay về trang chủ</Button>
      </Link>
    </PageContainer>
  );
};

export default NotFoundPage;
