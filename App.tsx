import 'react-native-url-polyfill/auto'
import { registerRootComponent } from 'expo'
import React, { useEffect, useState } from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { Provider, useDispatch } from 'react-redux'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { StatusBar } from 'expo-status-bar'
import { store, AppDispatch } from '@/store/store'
import { setCredentials } from '@/store/authSlice'
import { RootNavigator } from '@/navigation/RootNavigator'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { AuthResponse } from '@/types/auth'

function AppInner() {
  const [hydrated, setHydrated] = useState(false)
  const dispatch = useDispatch<AppDispatch>()

  useEffect(() => {
    AsyncStorage.getItem('auth')
      .then((raw) => {
        if (raw) {
          const saved: AuthResponse = JSON.parse(raw)
          dispatch(setCredentials(saved))
        }
      })
      .finally(() => setHydrated(true))
  }, [dispatch])

  if (!hydrated) return <LoadingSpinner />

  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      <RootNavigator />
    </NavigationContainer>
  )
}

function App() {
  return (
    <Provider store={store}>
      <AppInner />
    </Provider>
  )
}

registerRootComponent(App)
