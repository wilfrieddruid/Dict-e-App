// src/store/slices/levelsSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { Level } from '../../types/level.types';
import { levelsService } from '../../services/levels.service';

interface LevelsState {
  levels:     Level[];
  userXp:     number;
  isLoading:  boolean;
  error:      string | null;
}

const initialState: LevelsState = {
  levels:    [],
  userXp:    0,
  isLoading: false,
  error:     null,
};

export const fetchLevels = createAsyncThunk(
  'levels/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await levelsService.getAll();
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message ?? 'Erreur chargement niveaux'
      );
    }
  },
);

const levelsSlice = createSlice({
  name: 'levels',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchLevels.pending, (state) => {
        state.isLoading = true;
        state.error     = null;
      })
      .addCase(fetchLevels.fulfilled, (state, action) => {
        state.isLoading = false;
        state.levels    = action.payload.levels;
        state.userXp    = action.payload.userXp;
      })
      .addCase(fetchLevels.rejected, (state, action) => {
        state.isLoading = false;
        state.error     = action.payload as string;
      });
  },
});

export default levelsSlice.reducer;