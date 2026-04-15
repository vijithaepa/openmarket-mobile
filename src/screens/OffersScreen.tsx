import React, { useCallback, useEffect, useState } from 'react'
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native'
import { offersApi } from '@/api/offers'
import { OfferCard } from '@/components/OfferCard'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { Offer } from '@/types/offer'
import { COLORS } from '@/constants/colors'
import { useAuth } from '@/hooks/useAuth'
import { OffersScreenProps } from '@/navigation/types'

export function OffersScreen({ navigation }: OffersScreenProps<'OffersList'>) {
  const { user } = useAuth()
  const [offers, setOffers] = useState<Offer[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(async () => {
    const data =
      user?.role === 'SELLER'
        ? await offersApi.list({ size: 50 })
        : await offersApi.myOffers({ size: 50 })
    setOffers(data.content)
  }, [user?.role])

  useEffect(() => {
    load().finally(() => setLoading(false))
  }, [load])

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }, [load])

  if (loading) return <LoadingSpinner />

  return (
    <View style={styles.container}>
      <FlatList
        data={offers}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <OfferCard
            offer={item}
            role={user!.role}
            onPress={() => navigation.navigate('OfferDetail', { offerId: item.id })}
          />
        )}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
        ListEmptyComponent={
          <Text style={styles.empty}>
            {user?.role === 'SELLER' ? 'No incoming offers yet' : 'You have no offers yet'}
          </Text>
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  list: { paddingVertical: 8 },
  empty: { textAlign: 'center', color: COLORS.textSecondary, marginTop: 60, fontSize: 15 },
})
