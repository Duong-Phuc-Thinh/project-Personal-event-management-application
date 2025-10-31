import { Columns3, Star, Archive, Settings, LogOut } from 'lucide-react';
import type { JSX } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { selectBoardsState, setBoardFilter } from '../features/boards/boardsSlice';
import type { BoardFilter } from '../types/board';
import { logout } from '../features/auth/authSlice';

interface SidebarProps {
  boards: Array<{ id: string; title: string }>;
  activeBoardId?: string;
}

export default function Sidebar({ boards, activeBoardId }: SidebarProps) {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { filter } = useAppSelector(selectBoardsState);

  const filterButtons: Array<{ id: BoardFilter; label: string; icon: JSX.Element }> = [
    { id: 'workspace', label: 'Boards', icon: <Columns3 size={16} /> },
    { id: 'starred', label: 'Starred Boards', icon: <Star size={16} /> },
    { id: 'closed', label: 'Closed Boards', icon: <Archive size={16} /> },
  ];

  const handleFilterClick = (nextFilter: BoardFilter) => {
    dispatch(setBoardFilter(nextFilter));
    navigate('/dashboard');
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login', { replace: true });
  };

  return (
    <aside className="dashboard-sidebar">
      <Link to="/dashboard" className="sidebar-logo" aria-label="Go to dashboard">
        <span className="sidebar-logo__badge">T</span>
        <span className="sidebar-logo__text">Trello</span>
      </Link>

      <div className="sidebar-section">
        <p className="sidebar-section__title">Your Workspaces</p>
        <nav className="sidebar-nav">
          {filterButtons.map((button) => (
            <button
              key={button.id}
              type="button"
              className={`sidebar-nav__item${filter === button.id ? ' active' : ''}`}
              onClick={() => handleFilterClick(button.id)}
            >
              {button.icon}
              {button.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-section__title">Your boards</p>
        <nav className="sidebar-board-list">
          {boards.map((board) => (
            <NavLink
              key={board.id}
              to={`/boards/${board.id}`}
              className={({ isActive }) => {
                const isCurrent = isActive || activeBoardId === board.id;
                return `sidebar-board-list__item${
                  isCurrent ? ' sidebar-board-list__item--active active' : ''
                }`;
              }}
            >
              <span className="sidebar-board-list__avatar">{board.title.charAt(0)}</span>
              <span className="sidebar-board-list__title">{board.title}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="sidebar-section sidebar-section--secondary">
        <nav className="sidebar-nav">
          <a className="sidebar-nav__item" href="#">
            <Settings size={16} />
            Settings
          </a>
          <button type="button" className="sidebar-nav__item sidebar-nav__item--danger" onClick={handleLogout}>
            <LogOut size={16} />
            Sign out
          </button>
        </nav>
      </div>
    </aside>
  );
}
