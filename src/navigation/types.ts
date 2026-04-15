import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs'

export type AuthStackParamList = {
  Login: undefined
  Register: undefined
}

export type ProductsStackParamList = {
  ProductsList: undefined
  ProductDetail: { productId: string }
}

export type OffersStackParamList = {
  OffersList: undefined
  OfferDetail: { offerId: string }
}

export type ListingsStackParamList = {
  MyListings: undefined
}

export type TabParamList = {
  ProductsTab: undefined
  OffersTab: undefined
  ListingsTab: undefined
}

export type AuthScreenProps<T extends keyof AuthStackParamList> = NativeStackScreenProps<
  AuthStackParamList,
  T
>

export type ProductsScreenProps<T extends keyof ProductsStackParamList> =
  NativeStackScreenProps<ProductsStackParamList, T>

export type OffersScreenProps<T extends keyof OffersStackParamList> = NativeStackScreenProps<
  OffersStackParamList,
  T
>

export type ListingsScreenProps<T extends keyof ListingsStackParamList> =
  NativeStackScreenProps<ListingsStackParamList, T>
