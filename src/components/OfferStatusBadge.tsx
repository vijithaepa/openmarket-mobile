import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { OfferStatus } from '@/types/offer'
import { COLORS } from '@/constants/colors'

const STATUS_COLORS: Record<OfferStatus, string> = {
  PENDING: COLORS.pending,
  ACCEPTED: COLORS.accepted,
  REJECTED: COLORS.rejected,
  COUNTERED: COLORS.countered,
  WITHDRAWN: COLORS.withdrawn,
  EXPIRED: COLORS.expired,
}

interface Props {
  status: OfferStatus
}

export function OfferStatusBadge({ status }: Props) {
  const color = STATUS_COLORS[status]
  return (
    <View style={[styles.badge, { backgroundColor: color + '22', borderColor: color }]}>
      <Text style={[styles.text, { color }]}>{status}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
})
