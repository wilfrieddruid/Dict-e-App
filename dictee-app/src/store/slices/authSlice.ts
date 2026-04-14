import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../../services/api.service';

// ── Types ────────────────────────────────────────

export interface User {
  userId:            string;
  email:             string;
  username:          string;
  avatarUrl:         string | null;
  totalXp:           number;
  currentLevel:      number;
  coins:             number;
  streakDays:        number;
  preferredLanguage: string;
}

interface AuthState {
  user:            User | null;
  accessToken:     string | null;
  refreshToken:    string | null;
  isLoading:       boolean;
  isAuthenticated: boolean;
  error:           string | null;
}

// ── État initial ─────────────────────────────────

const initialState: AuthState = {
  user:            null,
  accessToken:     null,
  refreshToken:    null,
  isLoading:       false,
  isAuthenticated: false,
  error:           null,
};

// ── Thunks ───────────────────────────────────────

// export const login = createAsyncThunk(
//   'auth/login',
//   async (
//     payload: { email: string; password: string },
//     { rejectWithValue }
//   ) => {
//     try {
//       const { data } = await api.post('/auth/login', payload);
//       await AsyncStorage.setItem('accessToken',  data.accessToken);
//       await AsyncStorage.setItem('refreshToken', data.refreshToken);
//       await AsyncStorage.setItem('user', JSON.stringify(data.user));
//       return data;
//     } catch (error: any) {
//       return rejectWithValue(
//         error.response?.data?.message ?? 'Erreur de connexion'
//       );
//     }
//   },
// );

export const login = createAsyncThunk(
  'auth/login',
  async (
    payload: { email: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      const { data } = await api.post('/auth/login', payload);

      console.log('📦 Données login reçues:', {
        hasAccessToken:  !!data.accessToken,
        hasRefreshToken: !!data.refreshToken,
        hasUser:         !!data.user,
        tokenStart:      data.accessToken?.substring(0, 30),
      });

      // Stockage direct
      await AsyncStorage.setItem('accessToken',  data.accessToken);
      await AsyncStorage.setItem('refreshToken', data.refreshToken);
      await AsyncStorage.setItem('user', JSON.stringify(data.user));

      // Vérification immédiate
      const stored = await AsyncStorage.getItem('accessToken');
      console.log('💾 Token bien stocké:', !!stored, stored?.substring(0, 30));

      return data;
    } catch (error: any) {
      console.log('❌ Erreur login:', error.response?.data);
      return rejectWithValue(
        error.response?.data?.message ?? 'Erreur de connexion'
      );
    }
  },
);

export const register = createAsyncThunk(
  'auth/register',
  async (
    payload: { email: string; username: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      const { data } = await api.post('/auth/register', payload);
      await AsyncStorage.setItem('accessToken',  data.accessToken);
      await AsyncStorage.setItem('refreshToken', data.refreshToken);
      await AsyncStorage.setItem('user', JSON.stringify(data.user));
      return data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ?? "Erreur d'inscription"
      );
    }
  },
);

export const loadStoredAuth = createAsyncThunk(
  'auth/loadStored',
  async () => {
    try {
      const [accessToken, refreshToken, userStr] = await Promise.all([
        AsyncStorage.getItem('accessToken'),
        AsyncStorage.getItem('refreshToken'),
        AsyncStorage.getItem('user'),
      ]);
      const user = userStr ? JSON.parse(userStr) : null;
      return { accessToken, refreshToken, user };
    } catch {
      return { accessToken: null, refreshToken: null, user: null };
    }
  },
);

export const logout = createAsyncThunk('auth/logout', async () => {
  await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'user']);
});

// ── Slice ────────────────────────────────────────

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
    updateUser(state, action: PayloadAction<Partial<User>>) {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
  },
  extraReducers: (builder) => {

    // LOGIN
    builder
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error     = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading      = false;
        state.isAuthenticated = true;
        state.user           = action.payload.user;
        state.accessToken    = action.payload.accessToken;
        state.refreshToken   = action.payload.refreshToken;
        state.error          = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error     = action.payload as string;
      });

    // REGISTER
    builder
      .addCase(register.pending, (state) => {
        state.isLoading = true;
        state.error     = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.isLoading      = false;
        state.isAuthenticated = true;
        state.user           = action.payload.user;
        state.accessToken    = action.payload.accessToken;
        state.refreshToken   = action.payload.refreshToken;
        state.error          = null;
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.error     = action.payload as string;
      });

    // LOAD STORED
    builder
      .addCase(loadStoredAuth.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(loadStoredAuth.fulfilled, (state, action) => {
        const { accessToken, refreshToken, user } = action.payload;
        state.isLoading = false;
        if (accessToken && user) {
          state.accessToken    = accessToken;
          state.refreshToken   = refreshToken;
          state.user           = user;
          state.isAuthenticated = true;
        }
      })
      .addCase(loadStoredAuth.rejected, (state) => {
        state.isLoading = false;
      });

    // LOGOUT
    builder.addCase(logout.fulfilled, (state) => {
      state.user            = null;
      state.accessToken     = null;
      state.refreshToken    = null;
      state.isAuthenticated = false;
      state.error           = null;
    });
  },
});

export const { clearError, updateUser } = authSlice.actions;
export default authSlice.reducer;