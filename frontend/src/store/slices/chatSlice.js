import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { api } from '../../api/client'
import { patchForm, setAiFollowups } from './interactionSlice'

export const sendMessage = createAsyncThunk(
  'chat/send',
  async (message, { dispatch, rejectWithValue }) => {
    try {
      const res = await api.post('/chat/', { message })
      const { reply, interaction_data, action } = res.data

      // Any tool that returns interaction_data patches the form
      if (interaction_data) {
        const patch = {}
        const fields = [
          'hcp_name', 'hcp_id', 'interaction_type', 'interaction_date',
          'interaction_time', 'attendees', 'topics_discussed', 'materials_shared',
          'samples_distributed', 'sentiment', 'outcomes', 'follow_up_actions',
        ]
        fields.forEach((f) => {
          if (interaction_data[f] !== undefined && interaction_data[f] !== null) {
            patch[f] = interaction_data[f]
          }
        })
        if (Object.keys(patch).length) dispatch(patchForm(patch))

        if (interaction_data.ai_suggested_followups?.length) {
          dispatch(setAiFollowups(interaction_data.ai_suggested_followups))
        }
      }

      return { reply, action }
    } catch (err) {
      const detail = err.response?.data?.detail || err.message || 'Unknown error'
      console.error('[AI Agent Error]', detail, err)
      return rejectWithValue(detail)
    }
  }
)

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    messages: [
      {
        role: 'assistant',
        content:
          'Hi! I\'m your AI assistant. Use me to log or edit HCP interactions.\n\nTry:\n• "Met Dr. Sharma on 2025-04-19, discussed OncoBoost Phase III efficacy, positive sentiment, shared brochure."\n• "Edit interaction 1 — change sentiment to Negative"\n• "Search for cardiologists in Mumbai"\n• "Suggest follow-ups for interaction 2"\n• "Show interaction history for Dr. Priya Mehta"',
      },
    ],
    loading: false,
    error: null,
  },
  reducers: {
    addUserMessage(state, action) {
      state.messages.push({ role: 'user', content: action.payload })
    },
    clearChat(state) {
      state.messages = [
        {
          role: 'assistant',
          content: 'Chat cleared. How can I help you log an HCP interaction?',
        },
      ]
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendMessage.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.loading = false
        state.messages.push({ role: 'assistant', content: action.payload.reply })
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
        state.messages.push({
          role: 'assistant',
          content: 'Something went wrong. Please try again. (Check browser console for details)',
        })
      })
  },
})

export const { addUserMessage, clearChat } = chatSlice.actions
export default chatSlice.reducer
