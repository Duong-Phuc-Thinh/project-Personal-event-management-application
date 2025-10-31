import './App.css';
import { Navigate, Route, Routes } from 'react-router-dom';
import BoardDetail from './pages/BoardDetail';
import Dashboard from './pages/Dashboard';
import Login from './pages/login';
import Register from './pages/register';
import ProtectedRoute from './components/ProtectedRoute';
import NotFoundPage from './pages/NotFound';

function App() {
  return (
    <Routes>  
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/boards/:boardId" element={<BoardDetail />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
