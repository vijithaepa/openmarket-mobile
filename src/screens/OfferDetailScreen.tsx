import React, { useEffect, useRef, useState } from 'react'
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { offersApi } from '@/api/offers'
import { useChat } from '@/hooks/useChat'
import { OfferStatusBadge } from '@/components/OfferStatusBadge'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { Offer } from '@/types/offer'
import { COLORS } from '@/constants/colors'
import { useAuth } from '@/hooks/useAuth'
import { OffersScreenProps } from '@/navigation/types'

export function OfferDetailScreen({ route }: OffersScreenProps<'OfferDetail'>) {
  const { offerId } = route.params
  const { user } = useAuth()
  const [offer, setOffer] = useState<Offer | null>(null)
  const [loading, setLoading] = useState(true)
  const [counterInput, setCounterInput] = useState('')
  const [msgInput, setMsgInput] = useState('')
  const flatListRef = useRef<FlatList>(null)
  const { messages, sendMessage } = useChat(offerId)

  useEffect(() => {
    offersApi
      .getById(offerId)
      .then(setOffer)
      .finally(() => setLoading(false))
  }, [offerId])

  const doAction = async (action: () => Promise<Offer>) => {
    try {
      const updated = await action()
      setOffer(updated)
    } catch {
      Alert.alert('Error', 'Action failed. Please try again.')
    }
  }

  const send = () => {
    if (!msgInput.trim()) return
    sendMessage(msgInput.trim())
    setMsgInput('')
  }

  if (loading || !offer) return <LoadingSpinner />

  const isSeller = user?.role === 'SELLER'
  const isPending = offer.status === 'PENDING' || offer.status === 'COUNTERED'

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Offer Summary */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.productName}>{offer.product.name}</Text>
            <OfferStatusBadge status={offer.status} />
          </View>
          <Text style={styles.detail}>Buyer: {offer.buyer.fullName}</Text>
          <Text style={styles.detail}>
            Offered: ${offer.offeredPrice.toFixed(2)} × {offer.quantity} {offer.product.unit}
          </Text>
          {offer.counterPrice && (
            <Text style={styles.detail}>Counter: ${offer.counterPrice.toFixed(2)}</Text>
          )}
          {offer.message && (
            <Text style={styles.note}>"{offer.message}"</Text>
          )}
        </View>

        {/* Actions — Seller only, on active offers */}
        {isSeller && isPending && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Actions</Text>
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={[styles.actionBtn, styles.acceptBtn]}
                onPress={() => doAction(() => offersApi.accept(offerId))}
              >
                <Text style={styles.actionBtnText}>Accept</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, styles.rejectBtn]}
                onPress={() => doAction(() => offersApi.reject(offerId))}
              >
                <Text style={styles.actionBtnText}>Reject</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.counterRow}>
              <TextInput
                style={styles.counterInput}
                placeholder="Counter price"
                placeholderTextColor={COLORS.textSecondary}
                keyboardType="decimal-pad"
                value={counterInput}
                onChangeText={setCounterInput}
              />
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() => {
                  const price = parseFloat(counterInput)
                  if (!price) return
                  doAction(() => offersApi.counter(offerId, price)).then(() => setCounterInput(''))
                }}
              >
                <Text style={styles.counterBtnText}>Counter</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Withdraw — Buyer only, on active offer */}
        {!isSeller && isPending && (
          <TouchableOpacity
            style={styles.withdrawButton}
            onPress={() =>
              Alert.alert('Withdraw offer?', '', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Withdraw', style: 'destructive', onPress: () => doAction(() => offersApi.withdraw(offerId)) },
              ])
            }
          >
            <Text style={styles.withdrawButtonText}>Withdraw Offer</Text>
          </TouchableOpacity>
        )}

        {/* Chat */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Chat</Text>
          {messages.length === 0 ? (
            <Text style={styles.noMessages}>No messages yet</Text>
          ) : (
            messages.map((msg) => {
              const isMe = msg.sender.id === user?.id
              return (
                <View
                  key={msg.id}
                  style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleThem]}
                >
                  {!isMe && <Text style={styles.bubbleSender}>{msg.sender.fullName}</Text>}
                  <Text style={styles.bubbleText}>{msg.content}</Text>
                </View>
              )
            })
          )}
        </View>
      </ScrollView>

      {/* Message Input */}
      <View style={styles.inputBar}>
        <TextInput
          style={styles.msgInput}
          placeholder="Type a message…"
          placeholderTextColor={COLORS.textSecondary}
          value={msgInput}
          onChangeText={setMsgInput}
          returnKeyType="send"
          onSubmitEditing={send}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={send}>
          <Text style={styles.sendBtnText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, gap: 12 },
  card: { backgroundColor: COLORS.surface, borderRadius: 12, padding: 16 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  productName: { fontSize: 17, fontWeight: '700', color: COLORS.text, flex: 1, marginRight: 8 },
  detail: { fontSize: 14, color: COLORS.text, marginBottom: 4 },
  note: { fontSize: 13, color: COLORS.textSecondary, fontStyle: 'italic', marginTop: 6 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 12 },
  actionRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  actionBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  acceptBtn: { backgroundColor: COLORS.accepted },
  rejectBtn: { backgroundColor: COLORS.error },
  actionBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  counterRow: { flexDirection: 'row', gap: 8 },
  counterInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
  },
  counterBtn: { backgroundColor: COLORS.countered, paddingHorizontal: 18, borderRadius: 10, justifyContent: 'center' },
  counterBtnText: { color: '#fff', fontWeight: '600' },
  withdrawButton: {
    backgroundColor: '#fee2e2',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
  },
  withdrawButtonText: { color: COLORS.error, fontWeight: '600' },
  noMessages: { color: COLORS.textSecondary, textAlign: 'center', paddingVertical: 16 },
  bubble: { maxWidth: '80%', borderRadius: 12, padding: 10, marginBottom: 8 },
  bubbleMe: { alignSelf: 'flex-end', backgroundColor: COLORS.primaryLight },
  bubbleThem: { alignSelf: 'flex-start', backgroundColor: COLORS.background },
  bubbleSender: { fontSize: 11, color: COLORS.textSecondary, marginBottom: 2 },
  bubbleText: { fontSize: 14, color: COLORS.text },
  inputBar: {
    flexDirection: 'row',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
    gap: 8,
  },
  msgInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
    backgroundColor: COLORS.background,
  },
  sendBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 18, borderRadius: 20, justifyContent: 'center' },
  sendBtnText: { color: '#fff', fontWeight: '600' },
})
