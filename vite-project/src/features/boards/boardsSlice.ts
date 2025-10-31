import { createAsyncThunk, createSlice, createSelector, type PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import { boardsApi } from '../../api/boardsApi';
import type { RootState } from '../../store';
import type { Board, BoardFilter, SaveBoardPayload } from '../../types/board';
import { logout } from '../auth/authSlice';

interface BoardsState {
  items: Board[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error?: string;
  filter: BoardFilter;
}

const initialState: BoardsState = {
  items: [],
  status: 'idle',
  filter: 'workspace',
};

export const fetchBoards = createAsyncThunk<Board[], number>('boards/fetchBoards', async (ownerId) => {
  try {
    const boards = await boardsApi.getBoards(ownerId);
    return boards;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return [];
    }
    throw error;
  }
});

export const createBoard = createAsyncThunk<
  Board,
  { ownerId: number; data: SaveBoardPayload },
  { rejectValue: string }
>('boards/createBoard', async ({ ownerId, data }, { rejectWithValue }) => {
  try {
    const board = await boardsApi.createBoard(ownerId, data);
    return board;
  } catch {
    return rejectWithValue('Unable to create a new board.');
  }
});

export const updateBoard = createAsyncThunk<
  Board,
  { id: number; changes: Partial<SaveBoardPayload> },
  { rejectValue: string }
>('boards/updateBoard', async ({ id, changes }, { rejectWithValue }) => {
  try {
    const board = await boardsApi.updateBoard(id, changes);
    return board;
  } catch {
    return rejectWithValue('Unable to update this board.');
  }
});

export const deleteBoard = createAsyncThunk<number, number, { rejectValue: string }>(
  'boards/deleteBoard',
  async (boardId, { rejectWithValue }) => {
    try {
      await boardsApi.deleteBoard(boardId);
      return boardId;
    } catch {
      return rejectWithValue('Unable to delete this board.');
    }
  },
);

const boardsSlice = createSlice({
  name: 'boards',
  initialState,
  reducers: {
    setBoardFilter(state, action: PayloadAction<BoardFilter>) {
      state.filter = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBoards.pending, (state) => {
        state.status = 'loading';
        state.error = undefined;
      })
      .addCase(fetchBoards.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchBoards.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Unable to load boards.';
      })
      .addCase(createBoard.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateBoard.fulfilled, (state, action) => {
        const index = state.items.findIndex((board) => board.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(deleteBoard.fulfilled, (state, action) => {
        state.items = state.items.filter((board) => board.id !== action.payload);
      })
      .addCase(logout, () => initialState);
  },
});

export const { setBoardFilter } = boardsSlice.actions;

export const selectBoardsState = (state: RootState) => state.boards;
const selectBoardItems = (state: RootState) => state.boards.items;

export const selectWorkspaceBoards = createSelector([selectBoardItems], (boards) =>
  boards.filter((board) => !board.isClosed),
);

export const selectStarredBoards = createSelector([selectBoardItems], (boards) =>
  boards.filter((board) => board.isStarred && !board.isClosed),
);

export const selectClosedBoards = createSelector([selectBoardItems], (boards) =>
  boards.filter((board) => board.isClosed),
);

export const selectActiveBoards = (state: RootState) => {
  switch (state.boards.filter) {
    case 'starred':
      return selectStarredBoards(state);
    case 'closed':
      return selectClosedBoards(state);
    default:
      return selectWorkspaceBoards(state);
  }
};

export default boardsSlice.reducer;
