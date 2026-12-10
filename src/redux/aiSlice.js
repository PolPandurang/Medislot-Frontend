import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const SYMPTOM_CHECK_URL = 'https://medislot-backend-mtn7.onrender.com/api/ai/symptom-check';

export const checkSymptoms = createAsyncThunk(
  'ai/checkSymptoms',
  async ({ symptoms, duration, severity, additionalInfo }, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        SYMPTOM_CHECK_URL,
        {
          symptoms,
          duration,
          severity,
          additionalInfo,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        (typeof error.response?.data === 'string' ? error.response.data : null) ||
        error.message ||
        'Failed to analyze symptoms. Please try again.';
      return rejectWithValue(errorMessage);
    }
  }
);

const aiSlice = createSlice({
  name: 'ai',
  initialState: {
    loading: false,
    error: null,
    result: null,
  },
  reducers: {
    resetSymptomCheck: (state) => {
      state.loading = false;
      state.error = null;
      state.result = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkSymptoms.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(checkSymptoms.fulfilled, (state, action) => {
        state.loading = false;
        state.result = action.payload;
        state.error = null;
      })
      .addCase(checkSymptoms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to analyze symptoms.';
      });
  },
});

export const { resetSymptomCheck } = aiSlice.actions;
export default aiSlice.reducer;
