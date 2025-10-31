import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchUserFromToken, selectAuth } from '../features/auth/authSlice';

const ProtectedRoute = () => {
  const { user, status } = useAppSelector(selectAuth);
  const dispatch = useAppDispatch();
  const location = useLocation();

  useEffect(() => {
    if (user || status === 'loading') return;
    const token = localStorage.getItem('token');
    if (token) {
      void dispatch(fetchUserFromToken(Number(token)));
    }
  }, [dispatch, status, user]);

  if (status === 'loading' || status === 'idle') {
    return (
      <div className="app-loading">
        <div className="spinner" aria-label="Đang tải thông tin người dùng" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
