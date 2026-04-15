import React, { useEffect, useState } from 'react'
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { productsApi } from '@/api/products'
import { offersApi } from '@/api/offers'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { Product } from '@/types/product'
import { COLORS } from '@/constants/colors'
import { useAuth } from '@/hooks/useAuth'
import { ProductsScreenProps } from '@/navigation/types'

export function ProductDetailScreen({ route }: ProductsScreenProps<'ProductDetail'>) {
  const { productId } = route.params
  const { user } = useAuth()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [offerPrice, setOfferPrice] = useState('')
  const [offerQty, setOfferQty] = useState('1')
  const [offerNote, setOfferNote] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    productsApi
      .getById(productId)
      .then(setProduct)
      .finally(() => setLoading(false))
  }, [productId])

  const submitOffer = async () => {
    const price = parseFloat(offerPrice)
    const qty = parseInt(offerQty, 10)
    if (!price || !qty) {
      Alert.alert('Invalid offer', 'Enter a valid price and quantity')
      return
    }
    setSubmitting(true)
    try {
      await offersApi.create(productId, { offeredPrice: price, quantity: qty, message: offerNote || undefined })
      Alert.alert('Offer sent!', 'The seller will be notified.')
      setOfferPrice('')
      setOfferQty('1')
      setOfferNote('')
    } catch {
      Alert.alert('Error', 'Could not send offer. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading || !product) return <LoadingSpinner />

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.name}>{product.name}</Text>
          {product.category && <Text style={styles.category}>{product.category}</Text>}
          {product.description && (
            <Text style={styles.description}>{product.description}</Text>
          )}
          <View style={styles.priceRow}>
            <Text style={styles.price}>${product.askingPrice.toFixed(2)}</Text>
            <Text style={styles.unit}>/ {product.unit}</Text>
          </View>
          <Text style={styles.availability}>
            {product.quantity} {product.unit}s available
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Seller</Text>
          <Text style={styles.farmerName}>{product.seller.fullName}</Text>
          {product.seller.phone && (
            <Text style={styles.farmerPhone}>{product.seller.phone}</Text>
          )}
        </View>

        {user?.role === 'BUYER' && product.status === 'ACTIVE' && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Make an Offer</Text>
            <TextInput
              style={styles.input}
              placeholder={`Your price (asking $${product.askingPrice.toFixed(2)})`}
              placeholderTextColor={COLORS.textSecondary}
              keyboardType="decimal-pad"
              value={offerPrice}
              onChangeText={setOfferPrice}
            />
            <TextInput
              style={styles.input}
              placeholder="Quantity"
              placeholderTextColor={COLORS.textSecondary}
              keyboardType="number-pad"
              value={offerQty}
              onChangeText={setOfferQty}
            />
            <TextInput
              style={[styles.input, styles.inputMultiline]}
              placeholder="Message (optional)"
              placeholderTextColor={COLORS.textSecondary}
              multiline
              value={offerNote}
              onChangeText={setOfferNote}
            />
            <TouchableOpacity
              style={[styles.button, submitting && styles.buttonDisabled]}
              onPress={submitOffer}
              disabled={submitting}
            >
              <Text style={styles.buttonText}>{submitting ? 'Sending…' : 'Send Offer'}</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, gap: 12 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
  },
  name: { fontSize: 22, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  category: {
    alignSelf: 'flex-start',
    fontSize: 12,
    color: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginBottom: 10,
  },
  description: { fontSize: 14, color: COLORS.textSecondary, marginBottom: 12, lineHeight: 20 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  price: { fontSize: 28, fontWeight: '800', color: COLORS.primary },
  unit: { fontSize: 14, color: COLORS.textSecondary },
  availability: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
  sectionTitle: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  farmerName: { fontSize: 16, fontWeight: '600', color: COLORS.text },
  farmerPhone: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.text,
    marginBottom: 10,
  },
  inputMultiline: { height: 80, textAlignVertical: 'top' },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: '600' },
})
