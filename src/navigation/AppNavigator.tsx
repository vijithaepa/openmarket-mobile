import React from 'react'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { Ionicons } from '@expo/vector-icons'
import { useSelector } from 'react-redux'

import { ProductsScreen } from '@/screens/ProductsScreen'
import { ProductDetailScreen } from '@/screens/ProductDetailScreen'
import { OffersScreen } from '@/screens/OffersScreen'
import { OfferDetailScreen } from '@/screens/OfferDetailScreen'
import { MyListingsScreen } from '@/screens/MyListingsScreen'

import {
  TabParamList,
  ProductsStackParamList,
  OffersStackParamList,
  ListingsStackParamList,
} from './types'
import { COLORS } from '@/constants/colors'
import { RootState } from '@/store/store'

const Tab = createBottomTabNavigator<TabParamList>()
const ProductsStack = createNativeStackNavigator<ProductsStackParamList>()
const OffersStack = createNativeStackNavigator<OffersStackParamList>()
const ListingsStack = createNativeStackNavigator<ListingsStackParamList>()

function ProductsNavigator() {
  return (
    <ProductsStack.Navigator screenOptions={{ headerTintColor: COLORS.primary }}>
      <ProductsStack.Screen name="ProductsList" component={ProductsScreen} options={{ title: 'Marketplace' }} />
      <ProductsStack.Screen name="ProductDetail" component={ProductDetailScreen} options={{ title: 'Product' }} />
    </ProductsStack.Navigator>
  )
}

function OffersNavigator() {
  return (
    <OffersStack.Navigator screenOptions={{ headerTintColor: COLORS.primary }}>
      <OffersStack.Screen name="OffersList" component={OffersScreen} options={{ title: 'Offers' }} />
      <OffersStack.Screen name="OfferDetail" component={OfferDetailScreen} options={{ title: 'Offer' }} />
    </OffersStack.Navigator>
  )
}

function ListingsNavigator() {
  return (
    <ListingsStack.Navigator screenOptions={{ headerTintColor: COLORS.primary }}>
      <ListingsStack.Screen name="MyListings" component={MyListingsScreen} options={{ title: 'My Listings' }} />
    </ListingsStack.Navigator>
  )
}

export function AppNavigator() {
  const role = useSelector((s: RootState) => s.auth.user?.role)
  const unreadCount = useSelector((s: RootState) => s.notifications.unreadCount)

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            ProductsTab: 'storefront-outline',
            OffersTab: 'pricetags-outline',
            ListingsTab: 'leaf-outline',
          }
          return <Ionicons name={icons[route.name] ?? 'ellipse-outline'} size={size} color={color} />
        },
      })}
    >
      <Tab.Screen name="ProductsTab" component={ProductsNavigator} options={{ title: 'Marketplace' }} />
      <Tab.Screen
        name="OffersTab"
        component={OffersNavigator}
        options={{
          title: 'Offers',
          tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
        }}
      />
      {role === 'SELLER' && (
        <Tab.Screen name="ListingsTab" component={ListingsNavigator} options={{ title: 'My Listings' }} />
      )}
    </Tab.Navigator>
  )
}
