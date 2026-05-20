import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { fetchInteractions } from './interactionSlice';

const API_URL = 'http://localhost:8000/api';

export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async (messageText, { getState, dispatch }) => {
    const { chat } = getState();
    const newMessages = [...chat.messages, { role: 'user', content: messageText }];
    
    const response = await axios.post(`${API_URL}/chat`, { messages: newMessages });
    
    // Refresh interactions after AI action
    dispatch(fetchInteractions());
    
    return {
      userMessage: { role: 'user', content: messageText },
      aiMessage: { role: 'assistant', content: response.data.response }
    };
  }
);

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    messages: [
      { role: 'assistant', content: 'Hello! I am your AI CRM Assistant. You can tell me to log an interaction, search for an HCP, or ask for follow-up suggestions.' }
    ],
    status: 'idle',
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(sendMessage.pending, (state, action) => {
        state.status = 'loading';
        // Optimistically add user message (can also be done in component, but doing it here needs access to payload, wait, action.meta.arg has the text)
        state.messages.push({ role: 'user', content: action.meta.arg });
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.messages.push(action.payload.aiMessage);
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
        state.messages.push({ role: 'assistant', content: 'Sorry, I encountered an error communicating with the server.' });
      });
  }
});

export default chatSlice.reducer;
