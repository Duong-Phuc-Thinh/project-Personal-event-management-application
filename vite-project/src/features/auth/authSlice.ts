import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { authApi, type LoginPayload, type User } from '../../api/authApi';
import type { RootState } from '../../store';

interface AuthState {
  user: User | null;
  status: 'idle' | 'loading' | 'authenticated' | 'error';
  error?: string;
}

const initialState: AuthState = {
  user: null,
  status: 'idle',
};

export const loginUser = createAsyncThunk<User, LoginPayload, { rejectValue: string }>(
  'auth/loginUser',
  async (payload, { rejectWithValue }) => {
    const user = await authApi.login(payload);
    if (!user) {
      return rejectWithValue('Email or password is incorrect.');
    }
    localStorage.setItem('token', String(user.id));
    return user;
  },
);

export const fetchUserFromToken = createAsyncThunk<User, number, { rejectValue: string }>(
  'auth/fetchUserFromToken',
  async (userId, { rejectWithValue }) => {
    try {
      const user = await authApi.getUserById(userId);
      return user;
    } catch {
      localStorage.removeItem('token');
      return rejectWithValue('Unable to verify the current session.');
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.status = 'idle';
      state.error = undefined;
      localStorage.removeItem('token');
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = undefined;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'authenticated';
        state.user = action.payload;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload ?? 'Unable to sign in.';
      })
      .addCase(fetchUserFromToken.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchUserFromToken.fulfilled, (state, action) => {
        state.status = 'authenticated';
        state.user = action.payload;
      })
      .addCase(fetchUserFromToken.rejected, (state, action) => {
        state.status = 'idle';
        state.error = action.payload;
        state.user = null;
      });
  },
});

export const { logout } = authSlice.actions;
export const selectAuth = (state: RootState) => state.auth;
export default authSlice.reducer;
