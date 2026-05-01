import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { api } from '../../api/client'

export const searchHCPs = createAsyncThunk(
  'hcp/search',
  async (query, { rejectWithValue }) => {
    try {
      const res = await api.get('/hcps/search', { params: { q: query } })
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Search failed')
    }
  }
)

export const fetchAllHCPs = createAsyncThunk('hcp/fetchAll', async () => {
  const res = await api.get('/hcps/')
  return res.data
})

const hcpSlice = createSlice({
  name: 'hcp',
  initialState: {
    list: [],
    searchResults: [],
    loading: false,
  },
  reducers: {
    clearSearch(state) {
      state.searchResults = []
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllHCPs.fulfilled, (state, action) => {
        state.list = action.payload
      })
      .addCase(searchHCPs.pending, (state) => {
        state.loading = true
      })
      .addCase(searchHCPs.fulfilled, (state, action) => {
        state.loading = false
        state.searchResults = action.payload
      })
      .addCase(searchHCPs.rejected, (state) => {
        state.loading = false
      })
  },
})

export const { clearSearch } = hcpSlice.actions
export default hcpSlice.reducer
