import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { api } from '../../api/client'
import { format } from 'date-fns'

const today = format(new Date(), 'yyyy-MM-dd')

const initialForm = {
  hcp_id: null,
  hcp_name: '',
  interaction_type: 'Meeting',
  interaction_date: today,
  interaction_time: '',
  attendees: '',
  topics_discussed: '',
  materials_shared: [],
  samples_distributed: [],
  sentiment: 'Neutral',
  outcomes: '',
  follow_up_actions: '',
}

export const submitInteraction = createAsyncThunk(
  'interaction/submit',
  async (formData, { rejectWithValue }) => {
    try {
      const res = await api.post('/interactions/', formData)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to save interaction')
    }
  }
)

export const fetchInteractions = createAsyncThunk(
  'interaction/fetchAll',
  async (hcp_id, { rejectWithValue }) => {
    try {
      const params = hcp_id ? { hcp_id } : {}
      const res = await api.get('/interactions/', { params })
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to fetch interactions')
    }
  }
)

export const fetchMaterials = createAsyncThunk('interaction/fetchMaterials', async () => {
  const res = await api.get('/materials')
  return res.data
})

export const fetchSamples = createAsyncThunk('interaction/fetchSamples', async () => {
  const res = await api.get('/samples')
  return res.data
})

const interactionSlice = createSlice({
  name: 'interaction',
  initialState: {
    form: { ...initialForm },
    list: [],
    materials: [],
    samples: [],
    loading: false,
    submitLoading: false,
    error: null,
    successMessage: null,
    savedInteraction: null,
    aiSuggestedFollowups: [],
  },
  reducers: {
    updateField(state, action) {
      const { field, value } = action.payload
      state.form[field] = value
    },
    patchForm(state, action) {
      state.form = { ...state.form, ...action.payload }
    },
    resetForm(state) {
      state.form = { ...initialForm }
      state.successMessage = null
      state.error = null
      state.savedInteraction = null
      state.aiSuggestedFollowups = []
    },
    setAiFollowups(state, action) {
      state.aiSuggestedFollowups = action.payload
    },
    clearMessages(state) {
      state.successMessage = null
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitInteraction.pending, (state) => {
        state.submitLoading = true
        state.error = null
        state.successMessage = null
      })
      .addCase(submitInteraction.fulfilled, (state, action) => {
        state.submitLoading = false
        state.savedInteraction = action.payload
        state.successMessage = `Interaction logged successfully (ID: ${action.payload.id})`
        state.form = { ...initialForm }
      })
      .addCase(submitInteraction.rejected, (state, action) => {
        state.submitLoading = false
        state.error = action.payload
      })
      .addCase(fetchInteractions.fulfilled, (state, action) => {
        state.list = action.payload
      })
      .addCase(fetchMaterials.fulfilled, (state, action) => {
        state.materials = action.payload
      })
      .addCase(fetchSamples.fulfilled, (state, action) => {
        state.samples = action.payload
      })
  },
})

export const { updateField, patchForm, resetForm, setAiFollowups, clearMessages } = interactionSlice.actions
export default interactionSlice.reducer
