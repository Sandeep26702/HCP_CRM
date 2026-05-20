import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

export const saveInteraction = createAsyncThunk(
  'interactions/save',
  async (interactionData) => {
    const response = await axios.post(`${API_URL}/interactions`, interactionData);
    return response.data;
  }
);

export const fetchInteractions = createAsyncThunk(
  'interactions/fetch',
  async () => {
    const response = await axios.get(`${API_URL}/interactions`);
    return response.data;
  }
);

const initialState = {
  list: [],
  status: 'idle',
  error: null,
  currentForm: {
    hcp_name_unlinked: '',
    interaction_type: 'Meeting',
    date_time: new Date().toISOString().slice(0, 16),
    attendees: '',
    topics_discussed: '',
    materials_shared: '',
    sentiment: 'Neutral',
    outcomes: '',
    follow_up_actions: ''
  }
};

const interactionSlice = createSlice({
  name: 'interactions',
  initialState,
  reducers: {
    updateFormField: (state, action) => {
      const { field, value } = action.payload;
      state.currentForm[field] = value;
    },
    resetForm: (state) => {
      state.currentForm = initialState.currentForm;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(saveInteraction.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(saveInteraction.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list.unshift(action.payload);
      })
      .addCase(saveInteraction.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      .addCase(fetchInteractions.fulfilled, (state, action) => {
        state.list = action.payload;
      });
  }
});

export const { updateFormField, resetForm } = interactionSlice.actions;
export default interactionSlice.reducer;
