import React from 'react'
import { useSelector } from 'react-redux'
import { RootState } from '@/store/store'
import { AuthNavigator } from './AuthNavigator'
import { AppNavigator } from './AppNavigator'

export function RootNavigator() {
  const isAuthenticated = useSelector((s: RootState) => s.auth.isAuthenticated)
  return isAuthenticated ? <AppNavigator /> : <AuthNavigator />
}
