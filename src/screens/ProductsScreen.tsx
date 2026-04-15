import React, { useCallback, useEffect, useState } from 'react'
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native'
import { productsApi } from '@/api/products'
import { ProductCard } from '@/components/ProductCard'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { Product } from '@/types/product'
import { COLORS } from '@/constants/colors'
import { ProductsScreenProps } from '@/navigation/types'

export function ProductsScreen({ navigation }: ProductsScreenProps<'ProductsList'>) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(1)

  const load = useCallback(async (pageNum = 0) => {
    try {
      const data = await productsApi.list({ page: pageNum, size: 20 })
      setProducts(pageNum === 0 ? data.content : (prev) => [...prev, ...data.content])
      setTotalPages(data.totalPages)
      setPage(pageNum)
    } catch {
      // silently ignore — network errors handled by interceptor
    }
  }, [])

  useEffect(() => {
    load(0).finally(() => setLoading(false))
  }, [load])

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await load(0)
    setRefreshing(false)
  }, [load])

  const onEndReached = useCallback(() => {
    if (page + 1 < totalPages) load(page + 1)
  }, [page, totalPages, load])

  if (loading) return <LoadingSpinner />

  return (
    <View style={styles.container}>
      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
          />
        )}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
        onEndReached={onEndReached}
        onEndReachedThreshold={0.3}
        ListEmptyComponent={<Text style={styles.empty}>No products available</Text>}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  list: { paddingVertical: 8 },
  empty: { textAlign: 'center', color: COLORS.textSecondary, marginTop: 60, fontSize: 15 },
})
