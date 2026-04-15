import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { Offer } from '@/types/offer'
import { OfferStatusBadge } from './OfferStatusBadge'
import { COLORS } from '@/constants/colors'

interface Props {
  offer: Offer
  onPress: () => void
  role: 'SELLER' | 'BUYER'
}

export function OfferCard({ offer, onPress, role }: Props) {
  const activePrice = offer.counterPrice ?? offer.offeredPrice

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.header}>
        <Text style={styles.productName} numberOfLines={1}>
          {offer.product.name}
        </Text>
        <OfferStatusBadge status={offer.status} />
      </View>
      <View style={styles.row}>
        <View>
          <Text style={styles.label}>{role === 'SELLER' ? 'From buyer' : 'Your offer'}</Text>
          <Text style={styles.party}>
            {role === 'SELLER' ? offer.buyer.fullName : `${offer.quantity} × ${offer.product.unit}`}
          </Text>
        </View>
        <View style={styles.priceBlock}>
          <Text style={styles.price}>${activePrice.toFixed(2)}</Text>
          {offer.counterPrice && offer.counterPrice !== offer.offeredPrice && (
            <Text style={styles.originalPrice}>orig. ${offer.offeredPrice.toFixed(2)}</Text>
          )}
        </View>
      </View>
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
    marginBottom: 12,
  },
  productName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
    marginRight: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  label: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  party: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
  },
  priceBlock: {
    alignItems: 'flex-end',
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
  },
  originalPrice: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textDecorationLine: 'line-through',
  },
})
