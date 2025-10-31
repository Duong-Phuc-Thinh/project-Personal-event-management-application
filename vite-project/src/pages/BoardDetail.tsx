import {
  CheckCircle2,
  Circle,
  Filter,
  MoreHorizontal,
  Pencil,
  Plus,
  Star,
  Table,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import CardDetailModal from '../components/board/CardDetailModal';
import FilterModal from '../components/board/FilterModal';
import ListModal from '../components/board/ListModal';
import TaskModal from '../components/board/TaskModal';
import {
  addBoardLabel,
  createBoardCard,
  createBoardList,
  deleteBoardCard,
  deleteBoardLabel,
  deleteBoardList,
  fetchBoardDetail,
  resetBoardDetail,
  selectBoardDetailState,
  updateBoardCard,
  updateBoardLabel,
  updateBoardList,
} from '../features/boardDetail/boardDetailSlice';
import type { BoardLabel, BoardListCard } from '../types/boardDetail';
import {
  cardMatchesFilters,
  confirmDeletion,
  createDefaultFilters,
  findLabel,
  isDefaultFilters,
  type FilterState,
} from '../components/board/utils';
import '../css/board/index.css';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchBoards, selectBoardsState, updateBoard } from '../features/boards/boardsSlice';
import { selectAuth } from '../features/auth/authSlice';

type ActiveCard = { listId: number; cardId: number } | null;

const hexToRgba = (hex: string, alpha: number): string => {
  let sanitized = hex.trim();
  if (sanitized.startsWith('#')) sanitized = sanitized.slice(1);
  if (sanitized.length === 3) {
    sanitized = sanitized
      .split('')
      .map((char) => char + char)
      .join('');
  }

  if (sanitized.length !== 6) {
    return `rgba(12, 102, 228, ${alpha})`;
  }

  const value = Number.parseInt(sanitized, 16);
  if (Number.isNaN(value)) {
    return `rgba(12, 102, 228, ${alpha})`;
  }

  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const BoardDetail = () => {
  const dispatch = useAppDispatch();
  const { boardId } = useParams<{ boardId: string }>();
  const routeBoardId = boardId ? (boardId.startsWith('board-') ? boardId : `board-${boardId}`) : undefined;
  const numericBoardIdText = boardId ? boardId.replace(/^board-/, '') : undefined;
  const numericBoardId =
    numericBoardIdText && !Number.isNaN(Number(numericBoardIdText)) ? Number(numericBoardIdText) : undefined;
  const { items, status: boardsStatus } = useAppSelector(selectBoardsState);
  const { board: detailBoard, status: detailStatus } = useAppSelector(selectBoardDetailState);
  const { user } = useAppSelector(selectAuth);
  const boardFromStore = useMemo(
    () =>
      items.find(
        (item) => (String(item.id).startsWith('board-') ? String(item.id) : `board-${item.id}`) === routeBoardId,
      ),
    [items, routeBoardId],
  );

  const [listMenuId, setListMenuId] = useState<number | null>(null);
  const [listModalState, setListModalState] = useState<{
    mode: 'create' | 'edit';
    listId?: number;
    initialTitle?: string;
  } | null>(null);
  const [taskModalState, setTaskModalState] = useState<{ listId: number } | null>(null);
  const [activeCard, setActiveCard] = useState<ActiveCard>(null);
  const [filters, setFilters] = useState<FilterState>(createDefaultFilters());
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [isTogglingBoard, setIsTogglingBoard] = useState(false);

  const sidebarBoards = useMemo(
    () =>
      items.map(({ id, title }) => ({
        id: String(id).startsWith('board-') ? String(id) : `board-${id}`,
        title,
      })),
    [items],
  );

  const filteredLists = useMemo(() => {
    if (!detailBoard) return [];
    if (isDefaultFilters(filters)) return detailBoard.lists;
    return detailBoard.lists.map((list) => ({
      ...list,
      cards: list.cards.filter((card) => cardMatchesFilters(card, filters)),
    }));
  }, [detailBoard, filters]);

  useEffect(() => {
    if (!user) return;
    if (boardsStatus === 'idle') {
      void dispatch(fetchBoards(user.id));
    }
  }, [dispatch, boardsStatus, user?.id]);

  useEffect(() => {
    if (!numericBoardId || !boardFromStore) return;
    void dispatch(fetchBoardDetail(numericBoardId));
    return () => {
      dispatch(resetBoardDetail());
    };
  }, [dispatch, numericBoardId, boardFromStore?.id]);

  if (!routeBoardId || !numericBoardId) {
    return <Navigate to="/dashboard" replace />;
  }

  if (!boardFromStore) {
    if (boardsStatus === 'loading' || boardsStatus === 'idle') return null;
    return <Navigate to="/dashboard" replace />;
  }

  if (user && boardFromStore.ownerId !== undefined && boardFromStore.ownerId !== user.id) {
    return <Navigate to="/dashboard" replace />;
  }

  if (!detailBoard) {
    if (detailStatus === 'loading' || detailStatus === 'idle') return null;
    return null;
  }

  const board = detailBoard;
  const isBoardClosed = Boolean(board.isClosed);
  const canEditBoard = !isBoardClosed;
  const statusLabel = isBoardClosed ? 'Closed' : 'Open';

  const handleToggleBoardStatus = async () => {
    if (!numericBoardId) return;
    try {
      setIsTogglingBoard(true);
      await dispatch(updateBoard({ id: numericBoardId, changes: { isClosed: !board.isClosed } })).unwrap();
      await dispatch(fetchBoardDetail(numericBoardId));
      setListMenuId(null);
      setTaskModalState(null);
      setActiveCard(null);
    } catch (error) {
      console.error(error);
    } finally {
      setIsTogglingBoard(false);
    }
  };

  const handleOpenCreateListModal = () => {
    if (!canEditBoard) return;
    setListModalState({ mode: 'create' });
  };

  const handleOpenEditListModal = (listId: number, currentTitle: string) => {
    setListModalState({ mode: 'edit', listId, initialTitle: currentTitle });
    setListMenuId(null);
  };

  const handleSubmitListModal = async (title: string) => {
    if (!numericBoardId || !listModalState) {
      throw new Error('Board context is missing.');
    }

    if (listModalState.mode === 'create') {
      await dispatch(createBoardList({ boardId: numericBoardId, title })).unwrap();
    } else if (listModalState.mode === 'edit' && listModalState.listId) {
      await dispatch(updateBoardList({ id: listModalState.listId, title })).unwrap();
    }

    setListModalState(null);
  };

  const handleCreateCard = async (listId: number, title: string, description?: string) => {
    if (!canEditBoard) return;
    await dispatch(createBoardCard({ listId, title, description })).unwrap();
  };

  const updateCard = (
    listId: number,
    cardId: number,
    updater: (card: BoardListCard) => BoardListCard,
    options?: { targetListId?: number; targetPosition?: number },
  ) => {
    const sourceList = board.lists.find((item) => item.id === listId);
    const currentCard = sourceList?.cards.find((item) => item.id === cardId);
    if (!currentCard) return;

    const nextCard = updater({ ...currentCard });

    void dispatch(
      updateBoardCard({
        id: cardId,
        listId,
        title: nextCard.title,
        description: nextCard.description,
        completed: nextCard.completed,
        labels: nextCard.labels,
        startDate: nextCard.startDate ?? null,
        dueDate: nextCard.dueDate ?? null,
        targetListId: options?.targetListId,
        targetPosition: options?.targetPosition,
      }),
    );
  };

  const handleToggleCardStatus = (listId: number, cardId: number, completed: boolean) => {
    void dispatch(
      updateBoardCard({
        id: cardId,
        listId,
        completed: !completed,
      }),
    );
  };

  const createLabel = (payload: { name: string; color: string }): BoardLabel => {
    const newLabel: BoardLabel = {
      id: `label-${Date.now()}`,
      name: payload.name,
      color: payload.color,
    };
    dispatch(addBoardLabel(newLabel));
    return newLabel;
  };

  const updateLabel = (labelId: string, updates: Partial<BoardLabel>) => {
    dispatch(updateBoardLabel({ id: labelId, changes: updates }));
  };

  const deleteLabelFromBoard = (labelId: string) => {
    dispatch(deleteBoardLabel(labelId));
  };

  const handleDeleteList = async (listId: number) => {
    const confirmed = await confirmDeletion({
      title: 'Delete this list?',
      text: 'All cards inside will be removed.',
      confirmButtonText: 'Yes, delete it!',
    });
    if (!confirmed) return;
    try {
      await dispatch(deleteBoardList(listId)).unwrap();
    } finally {
      if (taskModalState?.listId === listId) setTaskModalState(null);
      setListMenuId((prev) => (prev === listId ? null : prev));
    }
  };

  const handleDeleteCard = async (listId: number, cardId: number) => {
    const confirmed = await confirmDeletion({
      title: 'Delete this card?',
      text: 'This action cannot be undone.',
      confirmButtonText: 'Yes, delete it!',
    });
    if (!confirmed) return;
    await dispatch(deleteBoardCard({ listId, cardId })).unwrap();
    if (activeCard?.listId === listId && activeCard.cardId === cardId) {
      setActiveCard(null);
    }
  };

  return (
    <div className="board-page">
      <Sidebar boards={sidebarBoards} activeBoardId={board.id} />

      <main className="board-page__main">
        <header className="board-page__toolbar">
          <div className="board-page__title">
            <div className="board-page__title-row">
              <h1>{board.title}</h1>
              {board.isStarred ? <Star size={18} className="board-page__star" aria-label="Starred board" /> : null}
            </div>
            <span className="board-page__workspace">{board.workspace}</span>
            <div className={`board-status${isBoardClosed ? ' board-status--closed' : ' board-status--open'}`}>
              <span className="board-status__dot" />
              {statusLabel}
            </div>
          </div>
          <div className="board-page__actions">
            <button type="button" className="board-page__chip" disabled>
              <Table size={16} />
              Table
            </button>
            <button
              type="button"
              className="board-page__chip board-page__chip--danger"
              onClick={handleToggleBoardStatus}
              disabled={isTogglingBoard}
            >
              {isBoardClosed ? <CheckCircle2 size={16} /> : <X size={16} />}
              {isBoardClosed ? 'Reopen board' : 'Close this board'}
            </button>
            <button
              type="button"
              className={`board-page__chip ${!isDefaultFilters(filters) ? 'board-page__chip--active' : ''}`}
              onClick={() => setShowFilterModal(true)}
            >
              <Filter size={16} />
              Filters
            </button>
          </div>
        </header>

        <section
          className="board-canvas"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(9, 30, 66, 0.12) 0%, rgba(9, 30, 66, 0.02) 100%), url('${board.background}')`,
          }}
        >
          {isBoardClosed ? (
            <div className="board-closed-banner" role="status">
              This board is closed. Reopen it to make changes.
            </div>
          ) : null}
          <div className="board-lists">
            {filteredLists.map((list) => {
              return (
                <article className="board-list" key={list.id}>
                  <header className="board-list__header">
                    <h3>{list.title}</h3>
                    <div className="board-list__header-actions">
                      <button
                        type="button"
                        className="board-icon-btn"
                        aria-label="List actions"
                        onClick={() => {
                          if (!canEditBoard) return;
                          setListMenuId((prev) => (prev === list.id ? null : list.id));
                        }}
                        disabled={!canEditBoard}
                      >
                        <MoreHorizontal size={16} />
                      </button>
                      {listMenuId === list.id ? (
                        <div className="board-list__menu-panel">
                          <button
                            type="button"
                            onClick={() => handleOpenEditListModal(list.id, list.title)}
                            disabled={!canEditBoard}
                          >
                            Rename list
                          </button>
                          <button
                            type="button"
                            className="danger"
                            onClick={() => handleDeleteList(list.id)}
                            disabled={!canEditBoard}
                          >
                            Delete list
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </header>

                  <div className="board-list__cards">
                    {list.cards.map((card) => {
                      const cardLabels = card.labels
                        .map((labelId) => findLabel(board.labels, labelId))
                        .filter((label): label is BoardLabel => Boolean(label));
                      const accentLabel = cardLabels[0];
                      const accentStyles = accentLabel
                        ? ({
                            '--card-accent': accentLabel.color,
                            '--card-surface': hexToRgba(accentLabel.color, 0.14),
                          } as CSSProperties)
                        : undefined;
                      const labelBadges = cardLabels.map((label) => (
                        <span
                          key={label.id}
                          className="label-badge"
                          style={{ backgroundColor: label.color }}
                        >
                          {label.name}
                        </span>
                      ));
                      return (
                        <div
                          key={card.id}
                          className={`board-card-item${card.completed ? ' board-card-item--done' : ''}`}
                          style={accentStyles}
                          role="button"
                          tabIndex={0}
                          onClick={() => setActiveCard({ listId: list.id, cardId: card.id })}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              setActiveCard({ listId: list.id, cardId: card.id });
                            }
                          }}
                        >
                          <div className="board-card-item__header">
                            <div
                              className={`board-card-item__labels${
                                labelBadges.length ? '' : ' board-card-item__labels--empty'
                              }`}
                            >
                              {labelBadges}
                            </div>
                            <div className="board-card-item__actions">
                              <button
                                type="button"
                                className="board-icon-btn"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setActiveCard({ listId: list.id, cardId: card.id });
                                }}
                                aria-label="Edit card"
                              >
                                <Pencil size={16} />
                              </button>
                              <button
                                type="button"
                                className="board-icon-btn danger"
                                onClick={async (event) => {
                                  event.stopPropagation();
                                  await handleDeleteCard(list.id, card.id);
                                }}
                                aria-label="Delete card"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>
                          <div className="board-card-item__body">
                            <button
                              type="button"
                              className={`board-card-item__status${card.completed ? ' board-card-item__status--done' : ''}`}
                              onClick={(event) => {
                                event.stopPropagation();
                                handleToggleCardStatus(list.id, card.id, Boolean(card.completed));
                              }}
                              aria-label={card.completed ? 'Mark card as incomplete' : 'Mark card complete'}
                            >
                              {card.completed ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                            </button>
                            <p className="board-card-item__title">{card.title}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    className="board-list__add-card"
                    onClick={() => {
                      if (!canEditBoard) return;
                      setTaskModalState({ listId: list.id });
                    }}
                    disabled={!canEditBoard}
                  >
                    <Plus size={16} />
                    Add a card
                  </button>
                </article>
              );
            })}

            <div className="board-create-list">
              <button
                type="button"
                className="board-create-list__trigger"
                onClick={handleOpenCreateListModal}
                disabled={!canEditBoard}
              >
                <Plus size={16} />
                Add another list
              </button>
            </div>
          </div>
        </section>
      </main>

      {activeCard ? (
        <CardDetailModal
          board={board}
          listId={activeCard.listId}
          cardId={activeCard.cardId}
          onClose={() => setActiveCard(null)}
          onUpdateCard={updateCard}
          onDeleteCard={handleDeleteCard}
          onCreateLabel={createLabel}
          onUpdateLabel={updateLabel}
          onDeleteLabel={deleteLabelFromBoard}
        />
      ) : null}

      {showFilterModal ? (
        <FilterModal
          filters={filters}
          labels={board.labels}
          onApply={(nextFilters) => {
            setFilters({ ...nextFilters });
            setShowFilterModal(false);
          }}
          onClose={() => setShowFilterModal(false)}
        />
      ) : null}

      {listModalState ? (
        <ListModal
          mode={listModalState.mode}
          initialTitle={listModalState.initialTitle}
          onClose={() => setListModalState(null)}
          onSubmit={handleSubmitListModal}
        />
      ) : null}

      {taskModalState ? (
        <TaskModal
          listTitle={board.lists.find((item) => item.id === taskModalState.listId)?.title ?? ''}
          onClose={() => setTaskModalState(null)}
          onSubmit={async ({ title, description }) => {
            await handleCreateCard(taskModalState.listId, title, description);
            setTaskModalState(null);
          }}
        />
      ) : null}
    </div>
  );
};

export default BoardDetail;
