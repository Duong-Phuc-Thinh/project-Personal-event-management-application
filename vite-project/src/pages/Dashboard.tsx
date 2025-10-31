import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, ChevronDown, Menu, Share2, Star, Trash2, Upload } from 'lucide-react';
import BoardCard from '../components/BoardCard';
import CreateBoardModal from '../components/CreateBoardModal';
import Sidebar from '../components/Sidebar';
import '../css/dashboard/index.css';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { selectAuth } from '../features/auth/authSlice';
import {
  createBoard,
  deleteBoard,
  fetchBoards,
  selectActiveBoards,
  selectBoardsState,
  selectClosedBoards,
  selectStarredBoards,
  selectWorkspaceBoards,
  setBoardFilter,
  updateBoard,
} from '../features/boards/boardsSlice';
import type { BoardFilter } from '../types/board';
import { confirmDeletion } from '../components/board/utils';

const normaliseBackground = (value: string) =>
  value.startsWith('url(') ? value.slice(4, -1).replace(/['"]/g, '') : value;

const copyByFilter: Record<BoardFilter, { title: string; description: string; empty: string }> = {
  workspace: {
    title: 'Workspace boards',
    description: 'Manage every board inside your workspace.',
    empty: 'You do not have any boards yet. Create your first one!',
  },
  starred: {
    title: 'Starred boards',
    description: 'Quick access to the boards you visit the most.',
    empty: 'No boards have been starred yet.',
  },
  closed: {
    title: 'Closed boards',
    description: 'Closed boards can be reopened whenever you need them again.',
    empty: 'There are no closed boards.',
  },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { user } = useAppSelector(selectAuth);
  const { filter, status, error } = useAppSelector(selectBoardsState);
  const workspaceBoards = useAppSelector(selectWorkspaceBoards);
  const starredBoards = useAppSelector(selectStarredBoards);
  const closedBoards = useAppSelector(selectClosedBoards);
  const filteredBoards = useAppSelector(selectActiveBoards);

  const [isModalOpen, setModalOpen] = useState(false);
  const [editingBoardId, setEditingBoardId] = useState<number | null>(null);

  useEffect(() => {
    if (!user) return;
    void dispatch(fetchBoards(user.id));
  }, [dispatch, user?.id]);

  const toBoardRouteId = (id: string | number) =>
    String(id).startsWith('board-') ? String(id) : `board-${id}`;

  const sidebarBoards = useMemo(
    () => workspaceBoards.map(({ id, title }) => ({ id: toBoardRouteId(id), title })),
    [workspaceBoards],
  );

  const editingBoard = editingBoardId
    ? filteredBoards.find((board) => board.id === editingBoardId) ??
      workspaceBoards.find((board) => board.id === editingBoardId)
    : undefined;

  const isClosedView = filter === 'closed';

  const closeModal = () => {
    setModalOpen(false);
    setEditingBoardId(null);
  };

  const handleOpenBoard = (boardId: string | number) => {
    const routeId = toBoardRouteId(boardId);
    navigate(`/boards/${routeId}`);
  };

  const handleEditBoard = (boardId: string | number) => {
    const numericId =
      typeof boardId === 'string' ? Number(boardId.replace(/^board-/, '')) : Number(boardId);
    if (Number.isNaN(numericId)) return;
    setEditingBoardId(numericId);
    setModalOpen(true);
  };

  const handleCreateBoardClick = () => {
    setEditingBoardId(null);
    setModalOpen(true);
  };

  const handleModalSubmit = async (board: { title: string; color: string; background: string }) => {
    if (!user) return;
    const payload = {
      title: board.title,
      color: board.color,
      background: normaliseBackground(board.background),
    };

    try {
      if (editingBoardId) {
        await dispatch(updateBoard({ id: editingBoardId, changes: payload })).unwrap();
      } else {
        await dispatch(createBoard({ ownerId: user.id, data: payload })).unwrap();
      }
      closeModal();
    } catch (error) {
      console.error(error);
      throw error;
    }
  };

  const handleDeleteBoard = async (boardId: number) => {
    const confirmed = await confirmDeletion({
      title: 'Delete this board?',
      text: 'This action cannot be undone.',
      confirmButtonText: 'Yes, delete it!',
    });
    if (!confirmed) return;
    await dispatch(deleteBoard(boardId));
  };

  const handleMarkClosed = async (boardId: number, nextClosed: boolean) => {
    await dispatch(updateBoard({ id: boardId, changes: { isClosed: nextClosed } })).unwrap();
  };

  const handleToggleStar = async (boardId: number, nextStarred: boolean) => {
    await dispatch(updateBoard({ id: boardId, changes: { isStarred: nextStarred } })).unwrap();
  };

  const renderBoardsGrid = () => {
    if (status === 'loading') {
      return <p className="boards-section__placeholder">Loading boards…</p>;
    }

    if (error) {
      return (
        <p className="boards-section__placeholder boards-section__placeholder--error">
          {error}. Is the JSON server running on port 3000?
        </p>
      );
    }

    if (!filteredBoards.length) {
      return <p className="boards-section__placeholder">{copyByFilter[filter].empty}</p>;
    }

    return filteredBoards.map((board) => (
      <BoardCard
        key={board.id}
        id={board.id}
        title={board.title}
        image={board.background}
        ctaLabel="Edit board"
        onOpen={handleOpenBoard}
        onEdit={handleEditBoard}
        onDelete={() => handleDeleteBoard(board.id)}
        onToggleStar={() => handleToggleStar(board.id, !board.isStarred)}
        isStarred={board.isStarred}
        actions={
          <button
            type="button"
            className="board-card__action"
            onClick={(event) => {
              event.stopPropagation();
              handleMarkClosed(board.id, !board.isClosed);
            }}
          >
            {board.isClosed ? 'Reopen' : 'Close'}
          </button>
        }
      />
    ));
  };

  return (
    <div className="dashboard-layout">
      <Sidebar boards={sidebarBoards} />

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div className="dashboard-header__left">
            <button type="button" className="icon-button" aria-label="Toggle workspace menu">
              <Menu size={18} />
            </button>
            <div>
              <h1>Your Workspaces</h1>
              <p className="dashboard-header__subtitle">{copyByFilter[filter].description}</p>
            </div>
          </div>

          <div className="dashboard-header__actions">
            <button type="button" className="ghost-button">
              <Share2 size={16} />
              Share
            </button>
            <button type="button" className="ghost-button">
              <Upload size={16} />
              Export
            </button>
            <button type="button" className="ghost-button">
              <CalendarDays size={16} />
              This week
              <ChevronDown size={14} />
            </button>
          </div>
        </header>

        <section className="boards-section" data-filter={filter}>
          <div className="boards-section__heading">
            <h2>{copyByFilter[filter].title}</h2>
            {filter === 'starred' ? (
              <div className="boards-section__badge">
                <Star size={14} />
                {filteredBoards.length}
              </div>
            ) : null}
          </div>

          <div className="boards-section__grid">
            {!isClosedView ? (
              <button type="button" className="create-board-card" onClick={handleCreateBoardClick}>
                Create new board
              </button>
            ) : null}
            {renderBoardsGrid()}
          </div>
        </section>

        {filter !== 'closed' && closedBoards.length ? (
          <section className="boards-section boards-section--inline">
            <div className="boards-section__heading">
              <h3>Recently closed</h3>
              <button
                type="button"
                className="ghost-button ghost-button--small"
                onClick={() => dispatch(setBoardFilter('closed'))}
              >
                View all
              </button>
            </div>
            <ul className="closed-board-list">
              {closedBoards.slice(0, 3).map((board) => (
                <li key={board.id} className="closed-board-list__item">
                  <span>{board.title}</span>
                  <div className="closed-board-list__actions">
                    <button type="button" onClick={() => handleMarkClosed(board.id, false)}>
                      Reopen
                    </button>
                    <button type="button" onClick={() => handleDeleteBoard(board.id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </main>

      <CreateBoardModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onCreate={handleModalSubmit}
        initialData={
          editingBoard
            ? {
                title: editingBoard.title,
                color: editingBoard.color,
                background: editingBoard.background,
              }
            : undefined
        }
      />
    </div>
  );
}
