import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { Product } from '@/types/product'
import { COLORS } from '@/constants/colors'

interface Props {
  product: Product
  onPress: () => void
}

export function ProductCard({ product, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.header}>
        <Text style={styles.name} numberOfLines={1}>
          {product.name}
        </Text>
        {product.category && <Text style={styles.category}>{product.category}</Text>}
      </View>
      <Text style={styles.description} numberOfLines={2}>
        {product.description ?? 'No description'}
      </Text>
      <View style={styles.footer}>
        <View>
          <Text style={styles.price}>${product.askingPrice.toFixed(2)}</Text>
          <Text style={styles.unit}>per {product.unit}</Text>
        </View>
        <View style={styles.quantityBadge}>
          <Text style={styles.quantityText}>
            {product.quantity} {product.unit}s available
          </Text>
        </View>
      </View>
      <Text style={styles.farmer}>by {product.farmer.fullName}</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  category: {
    fontSize: 12,
    color: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginLeft: 8,
  },
  description: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  price: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.primary,
  },
  unit: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  quantityBadge: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  quantityText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  farmer: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 8,
  },
})
