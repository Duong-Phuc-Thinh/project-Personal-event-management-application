import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { boardsApi } from '../../api/boardsApi';
import { listsApi } from '../../api/listsApi';
import { tasksApi, type TaskEntity } from '../../api/tasksApi';
import type { RootState } from '../../store';
import type {
  BoardCardData,
  BoardLabel,
  BoardList,
  BoardListCard,
  CreateCardPayload,
  CreateListPayload,
  UpdateCardPayload,
  UpdateListPayload,
} from '../../types/boardDetail';

const DEFAULT_LABELS: BoardLabel[] = [
  { id: 'label-done', name: 'Done', color: '#43B47F' },
  { id: 'label-urgent', name: 'Urgent', color: '#FF6B6B' },
  { id: 'label-todo', name: 'Todo', color: '#FFB347' },
  { id: 'label-inprogress', name: 'In-progress', color: '#8C7AE6' },
];

const withDefaultLabels = (labels?: BoardLabel[]) =>
  labels && labels.length ? labels : DEFAULT_LABELS.map((label) => ({ ...label }));

const mapTaskToCard = (task: TaskEntity): BoardListCard => ({
  id: task.id,
  listId: task.listId,
  title: task.title,
  description: task.description ?? '',
  completed: Boolean(task.completed),
  labels: task.labels ?? [],
  startDate: task.startDate ?? null,
  dueDate: task.dueDate ?? null,
});

const createListFromEntity = (entity: listsApi.ListEntity, cards: BoardListCard[] = []): BoardList => ({
  id: entity.id,
  boardId: entity.boardId,
  title: entity.title,
  cards,
});

interface BoardDetailState {
  board: BoardCardData | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error?: string;
}

const initialState: BoardDetailState = {
  board: null,
  status: 'idle',
};

export const fetchBoardDetail = createAsyncThunk<BoardCardData, number>(
  'boardDetail/fetchBoardDetail',
  async (boardId) => {
    const board = await boardsApi.getBoard(boardId);
    const listEntities = await listsApi.getByBoard(boardId);
    const tasks = await tasksApi.getByLists(listEntities.map((list) => list.id));

    const lists = listEntities.map((list) => {
      const cards = tasks.filter((task) => task.listId === list.id).map(mapTaskToCard);
      return createListFromEntity(list, cards);
    });

    return {
      id: board.id,
      title: board.title,
      background: board.background,
      color: board.color,
      workspace: board.workspace,
      ownerId: board.ownerId,
      isStarred: board.isStarred,
      isClosed: board.isClosed,
      labels: withDefaultLabels(board.labels as BoardLabel[] | undefined),
      lists,
    };
  },
);

export const createBoardList = createAsyncThunk<BoardList, CreateListPayload, { rejectValue: string }>(
  'boardDetail/createList',
  async ({ boardId, title }, { rejectWithValue }) => {
    const trimmed = title.trim();
    if (!trimmed) {
      return rejectWithValue('List title is required.');
    }
    try {
      const created = await listsApi.create({ boardId, title: trimmed });
      return createListFromEntity(created, []);
    } catch {
      return rejectWithValue('Unable to create list.');
    }
  },
);

export const updateBoardList = createAsyncThunk<BoardList, UpdateListPayload, { rejectValue: string }>(
  'boardDetail/updateList',
  async ({ id, title }, { rejectWithValue, getState }) => {
    const trimmed = title.trim();
    if (!trimmed) {
      return rejectWithValue('List title is required.');
    }
    try {
      const updated = await listsApi.update(id, { title: trimmed });
      const state = getState() as RootState;
      const existing = state.boardDetail.board?.lists.find((list) => list.id === id);
      const cards = existing?.cards ?? [];
      return createListFromEntity(updated, cards);
    } catch {
      return rejectWithValue('Unable to update list.');
    }
  },
);

export const deleteBoardList = createAsyncThunk<number, number>(
  'boardDetail/deleteList',
  async (listId, { getState }) => {
    const state = getState() as RootState;
    const cards =
      state.boardDetail.board?.lists.find((list) => list.id === listId)?.cards ?? [];
    await Promise.all(cards.map((card) => tasksApi.remove(card.id)));
    await listsApi.remove(listId);
    return listId;
  },
);

export const createBoardCard = createAsyncThunk<BoardListCard, CreateCardPayload, { rejectValue: string }>(
  'boardDetail/createCard',
  async ({ listId, title, description }, { rejectWithValue }) => {
    const trimmed = title.trim();
    if (!trimmed) {
      return rejectWithValue('Task title is required.');
    }
    try {
      const created = await tasksApi.create({
        listId,
        title: trimmed,
        description: description ?? '',
        completed: false,
        labels: [],
        startDate: null,
        dueDate: null,
      });
      return mapTaskToCard(created);
    } catch {
      return rejectWithValue('Unable to create task.');
    }
  },
);

export const updateBoardCard = createAsyncThunk<
  { card: BoardListCard; previousListId: number; targetPosition?: number },
  UpdateCardPayload,
  { rejectValue: string }
>('boardDetail/updateCard', async (payload, { rejectWithValue }) => {
  const { id, listId, targetListId, targetPosition, ...changes } = payload;

  try {
    const updateBody: Partial<tasksApi.TaskEntity> = {
      title: changes.title,
      description: changes.description,
      completed: changes.completed,
      labels: changes.labels,
      startDate: changes.startDate,
      dueDate: changes.dueDate,
    };

    if (typeof targetListId === 'number' && targetListId !== listId) {
      updateBody.listId = targetListId;
    }

    const updated = await tasksApi.update(id, updateBody);

    const nextCard = mapTaskToCard(updated);
    const previousListId = listId;

    return {
      card: nextCard,
      previousListId,
      targetPosition: typeof targetPosition === 'number' ? targetPosition : undefined,
    };
  } catch {
    return rejectWithValue('Unable to update task.');
  }
});

export const deleteBoardCard = createAsyncThunk<{ listId: number; cardId: number }, { listId: number; cardId: number }>(
  'boardDetail/deleteCard',
  async ({ listId, cardId }) => {
    await tasksApi.remove(cardId);
    return { listId, cardId };
  },
);

const boardDetailSlice = createSlice({
  name: 'boardDetail',
  initialState,
  reducers: {
    resetBoardDetail: () => initialState,
    addBoardLabel: (state, action: PayloadAction<BoardLabel>) => {
      if (!state.board) return;
      state.board.labels.push(action.payload);
    },
    updateBoardLabel: (state, action: PayloadAction<{ id: string; changes: Partial<BoardLabel> }>) => {
      if (!state.board) return;
      const target = state.board.labels.find((label) => label.id === action.payload.id);
      if (target) Object.assign(target, action.payload.changes);
    },
    deleteBoardLabel: (state, action: PayloadAction<string>) => {
      if (!state.board) return;
      state.board.labels = state.board.labels.filter((label) => label.id !== action.payload);
      state.board.lists.forEach((list) => {
        list.cards.forEach((card) => {
          card.labels = card.labels.filter((labelId) => labelId !== action.payload);
        });
      });
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBoardDetail.pending, (state) => {
        state.status = 'loading';
        state.error = undefined;
      })
      .addCase(fetchBoardDetail.fulfilled, (state, action: PayloadAction<BoardCardData>) => {
        state.status = 'succeeded';
        state.board = action.payload;
      })
      .addCase(fetchBoardDetail.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Unable to load board detail.';
        state.board = null;
      })
      .addCase(createBoardList.fulfilled, (state, action) => {
        if (!state.board) return;
        state.board.lists.push(action.payload);
      })
      .addCase(updateBoardList.fulfilled, (state, action) => {
        if (!state.board) return;
        const index = state.board.lists.findIndex((list) => list.id === action.payload.id);
        if (index !== -1) {
          const existingCards = state.board.lists[index].cards;
          state.board.lists[index] = { ...action.payload, cards: existingCards };
        }
      })
      .addCase(deleteBoardList.fulfilled, (state, action) => {
        if (!state.board) return;
        state.board.lists = state.board.lists.filter((list) => list.id !== action.payload);
      })
      .addCase(createBoardCard.fulfilled, (state, action) => {
        if (!state.board) return;
        const list = state.board.lists.find((item) => item.id === action.payload.listId);
        if (list) {
          list.cards.push(action.payload);
        }
      })
      .addCase(updateBoardCard.fulfilled, (state, action) => {
        if (!state.board) return;
        const { card, previousListId, targetPosition } = action.payload;
        const previousList = state.board.lists.find((item) => item.id === previousListId);
        const nextList = state.board.lists.find((item) => item.id === card.listId);
        if (!nextList) return;

        if (previousListId !== card.listId && previousList) {
          previousList.cards = previousList.cards.filter((item) => item.id !== card.id);
        }

        let updatedCards = nextList.cards.filter((item) => item.id !== card.id);
        if (typeof targetPosition === 'number') {
          const boundedIndex = Math.max(0, Math.min(targetPosition, updatedCards.length));
          updatedCards.splice(boundedIndex, 0, card);
          nextList.cards = updatedCards;
        } else {
          const existingIndex = nextList.cards.findIndex((item) => item.id === card.id);
          if (existingIndex === -1) {
            nextList.cards.push(card);
          } else {
            nextList.cards[existingIndex] = card;
          }
        }
      })
      .addCase(deleteBoardCard.fulfilled, (state, action) => {
        if (!state.board) return;
        const list = state.board.lists.find((item) => item.id === action.payload.listId);
        if (list) {
          list.cards = list.cards.filter((card) => card.id !== action.payload.cardId);
        }
      });
  },
});

export const { resetBoardDetail, addBoardLabel, updateBoardLabel, deleteBoardLabel } =
  boardDetailSlice.actions;

export const selectBoardDetailState = (state: RootState) => state.boardDetail;
export const selectBoardDetail = (state: RootState) => state.boardDetail.board;

export default boardDetailSlice.reducer;
