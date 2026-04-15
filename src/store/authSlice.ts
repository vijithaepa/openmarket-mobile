import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { AuthState, AuthResponse } from '@/types/auth'

const initialState: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, { payload }: PayloadAction<AuthResponse>) {
      state.user = payload.user
      state.accessToken = payload.accessToken
      state.refreshToken = payload.refreshToken
      state.isAuthenticated = true
      AsyncStorage.setItem('auth', JSON.stringify(payload))
    },
    updateAccessToken(state, { payload }: PayloadAction<string>) {
      state.accessToken = payload
      AsyncStorage.getItem('auth').then((raw) => {
        if (raw) {
          AsyncStorage.setItem('auth', JSON.stringify({ ...JSON.parse(raw), accessToken: payload }))
        }
      })
    },
    logout(state) {
      state.user = null
      state.accessToken = null
      state.refreshToken = null
      state.isAuthenticated = false
      AsyncStorage.removeItem('auth')
    },
  },
})

export const { setCredentials, updateAccessToken, logout } = authSlice.actions
export default authSlice.reducer
