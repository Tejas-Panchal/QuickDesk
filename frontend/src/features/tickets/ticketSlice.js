import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import ticketService from './ticketService';

const initialState = {
  tickets: [],
  pagination: { page: 1, limit: 9, total: 0, totalPages: 1 },
  stats: null,
  agents: [],
  ticket: {},
  categories: [],
  isError: false,
  isSuccess: false,
  isLoading: false,
  message: '',
};

const extractError = (error) =>
  error.response?.data?.message || error.message || error.toString();

export const getCategories = createAsyncThunk('tickets/getCategories', async (_, thunkAPI) => {
  try {
    return await ticketService.getCategories();
  } catch (error) {
    return thunkAPI.rejectWithValue(extractError(error));
  }
});

export const createTicket = createAsyncThunk('tickets/create', async (ticketData, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.user.token;
    return await ticketService.createTicket(ticketData, token);
  } catch (error) {
    return thunkAPI.rejectWithValue(extractError(error));
  }
});

export const getTickets = createAsyncThunk('tickets/getAll', async (params = {}, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.user.token;
    return await ticketService.getTickets(params, token);
  } catch (error) {
    return thunkAPI.rejectWithValue(extractError(error));
  }
});

export const getTicketStats = createAsyncThunk('tickets/getStats', async (_, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.user.token;
    return await ticketService.getTicketStats(token);
  } catch (error) {
    return thunkAPI.rejectWithValue(extractError(error));
  }
});

export const getAgents = createAsyncThunk('tickets/getAgents', async (_, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.user.token;
    return await ticketService.getAgents(token);
  } catch (error) {
    return thunkAPI.rejectWithValue(extractError(error));
  }
});

export const getTicket = createAsyncThunk('tickets/get', async (ticketId, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.user.token;
    return await ticketService.getTicket(ticketId, token);
  } catch (error) {
    return thunkAPI.rejectWithValue(extractError(error));
  }
});

export const updateTicket = createAsyncThunk(
  'tickets/update',
  async ({ ticketId, updateData }, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token;
      return await ticketService.updateTicket(ticketId, updateData, token);
    } catch (error) {
      return thunkAPI.rejectWithValue(extractError(error));
    }
  }
);

export const createCategory = createAsyncThunk(
  'tickets/createCategory',
  async (categoryData, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user.token;
      return await ticketService.createCategory(categoryData, token);
    } catch (error) {
      return thunkAPI.rejectWithValue(extractError(error));
    }
  }
);

export const deleteCategory = createAsyncThunk('tickets/deleteCategory', async (id, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.user.token;
    return await ticketService.deleteCategory(id, token);
  } catch (error) {
    return thunkAPI.rejectWithValue(extractError(error));
  }
});

export const ticketSlice = createSlice({
  name: 'ticket',
  initialState,
  reducers: {
    reset: (state) => {
      state.ticket = {};
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.message = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createTicket.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createTicket.fulfilled, (state) => {
        state.isLoading = false;
        state.isSuccess = true;
      })
      .addCase(createTicket.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(getCategories.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getCategories.fulfilled, (state, action) => {
        state.isLoading = false;
        state.categories = action.payload;
      })
      .addCase(getCategories.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(getTickets.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getTickets.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tickets = Array.isArray(action.payload)
          ? action.payload
          : action.payload.tickets || [];
        if (action.payload?.pagination) {
          state.pagination = action.payload.pagination;
        }
      })
      .addCase(getTickets.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(getTicketStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      })
      .addCase(getAgents.fulfilled, (state, action) => {
        state.agents = action.payload;
      })
      .addCase(getTicket.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getTicket.fulfilled, (state, action) => {
        state.isLoading = false;
        state.ticket = action.payload;
      })
      .addCase(getTicket.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(updateTicket.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.tickets.findIndex((t) => t._id === action.payload._id);
        if (index !== -1) {
          state.tickets[index] = action.payload;
        }
        state.ticket = action.payload;
      })
      .addCase(createCategory.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createCategory.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.categories.push(action.payload);
        state.message = 'Category created successfully';
      })
      .addCase(createCategory.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(deleteCategory.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(deleteCategory.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.categories = state.categories.filter((cat) => cat._id !== action.payload.id);
        state.message = action.payload.message;
      })
      .addCase(deleteCategory.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      });
  },
});

export const { reset } = ticketSlice.actions;
export default ticketSlice.reducer;
