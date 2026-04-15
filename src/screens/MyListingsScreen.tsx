import React, { useCallback, useEffect, useState } from 'react'
import {
  Alert,
  FlatList,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { productsApi } from '@/api/products'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { Product, ProductRequest } from '@/types/product'
import { COLORS } from '@/constants/colors'

export function MyListingsScreen() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editTarget, setEditTarget] = useState<Product | null>(null)
  const [form, setForm] = useState<Partial<ProductRequest>>({})
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    const data = await productsApi.myListings({ size: 50 })
    setProducts(data.content)
  }, [])

  useEffect(() => {
    load().finally(() => setLoading(false))
  }, [load])

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }, [load])

  const openCreate = () => {
    setEditTarget(null)
    setForm({})
    setShowForm(true)
  }

  const openEdit = (product: Product) => {
    setEditTarget(product)
    setForm({
      name: product.name,
      description: product.description,
      category: product.category,
      askingPrice: product.askingPrice,
      unit: product.unit,
      quantity: product.quantity,
    })
    setShowForm(true)
  }

  const saveProduct = async () => {
    if (!form.name || !form.askingPrice || !form.unit || !form.quantity) {
      Alert.alert('Missing fields', 'Name, price, unit, and quantity are required')
      return
    }
    setSaving(true)
    try {
      const payload = form as ProductRequest
      if (editTarget) {
        const updated = await productsApi.update(editTarget.id, payload)
        setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
      } else {
        const created = await productsApi.create(payload)
        setProducts((prev) => [created, ...prev])
      }
      setShowForm(false)
    } catch {
      Alert.alert('Error', 'Could not save product')
    } finally {
      setSaving(false)
    }
  }

  const withdraw = (product: Product) => {
    Alert.alert('Withdraw listing?', product.name, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Withdraw',
        style: 'destructive',
        onPress: async () => {
          await productsApi.withdraw(product.id)
          setProducts((prev) => prev.filter((p) => p.id !== product.id))
        },
      },
    ])
  }

  if (loading) return <LoadingSpinner />

  return (
    <View style={styles.container}>
      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.rowInfo}>
              <Text style={styles.rowName}>{item.name}</Text>
              <Text style={styles.rowPrice}>
                ${item.askingPrice.toFixed(2)} / {item.unit} · {item.quantity} left
              </Text>
            </View>
            <View style={styles.rowActions}>
              <TouchableOpacity onPress={() => openEdit(item)} style={styles.editBtn}>
                <Text style={styles.editBtnText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => withdraw(item)} style={styles.withdrawBtn}>
                <Text style={styles.withdrawBtnText}>Withdraw</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No listings yet</Text>}
      />

      <TouchableOpacity style={styles.fab} onPress={openCreate}>
        <Text style={styles.fabText}>+ New Listing</Text>
      </TouchableOpacity>

      <Modal visible={showForm} animationType="slide" presentationStyle="pageSheet">
        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          <Text style={styles.formTitle}>{editTarget ? 'Edit Listing' : 'New Listing'}</Text>
          {(
            [
              { key: 'name', label: 'Product Name', placeholder: 'e.g. Organic Tomatoes' },
              { key: 'category', label: 'Category', placeholder: 'e.g. Vegetables' },
              { key: 'description', label: 'Description', placeholder: 'Optional' },
              { key: 'unit', label: 'Unit', placeholder: 'e.g. kg, lb, bunch' },
            ] as const
          ).map(({ key, label, placeholder }) => (
            <View key={key}>
              <Text style={styles.fieldLabel}>{label}</Text>
              <TextInput
                style={styles.input}
                placeholder={placeholder}
                placeholderTextColor={COLORS.textSecondary}
                value={String(form[key] ?? '')}
                onChangeText={(v) => setForm((f) => ({ ...f, [key]: v }))}
              />
            </View>
          ))}
          <Text style={styles.fieldLabel}>Asking Price ($)</Text>
          <TextInput
            style={styles.input}
            placeholder="0.00"
            placeholderTextColor={COLORS.textSecondary}
            keyboardType="decimal-pad"
            value={form.askingPrice != null ? String(form.askingPrice) : ''}
            onChangeText={(v) => setForm((f) => ({ ...f, askingPrice: parseFloat(v) || undefined }))}
          />
          <Text style={styles.fieldLabel}>Quantity</Text>
          <TextInput
            style={styles.input}
            placeholder="0"
            placeholderTextColor={COLORS.textSecondary}
            keyboardType="number-pad"
            value={form.quantity != null ? String(form.quantity) : ''}
            onChangeText={(v) => setForm((f) => ({ ...f, quantity: parseInt(v, 10) || undefined }))}
          />
          <View style={styles.formButtons}>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowForm(false)}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.saveBtn, saving && styles.buttonDisabled]}
              onPress={saveProduct}
              disabled={saving}
            >
              <Text style={styles.saveBtnText}>{saving ? 'Saving…' : 'Save'}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  list: { paddingVertical: 8, paddingBottom: 90 },
  row: {
    backgroundColor: COLORS.surface,
    marginHorizontal: 16,
    marginVertical: 5,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowInfo: { flex: 1 },
  rowName: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  rowPrice: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  rowActions: { flexDirection: 'row', gap: 8 },
  editBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: COLORS.primary },
  editBtnText: { fontSize: 12, color: COLORS.primary, fontWeight: '600' },
  withdrawBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: '#fee2e2' },
  withdrawBtnText: { fontSize: 12, color: COLORS.error, fontWeight: '600' },
  empty: { textAlign: 'center', color: COLORS.textSecondary, marginTop: 60, fontSize: 15 },
  fab: {
    position: 'absolute',
    bottom: 24,
    alignSelf: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 24,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  fabText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  form: { padding: 24, paddingTop: 40 },
  formTitle: { fontSize: 22, fontWeight: '700', color: COLORS.text, marginBottom: 24 },
  fieldLabel: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 6, marginTop: 4 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.text,
    marginBottom: 4,
  },
  formButtons: { flexDirection: 'row', gap: 12, marginTop: 20 },
  cancelBtn: { flex: 1, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 10, paddingVertical: 14, alignItems: 'center' },
  cancelBtnText: { fontSize: 15, color: COLORS.text, fontWeight: '600' },
  saveBtn: { flex: 1, backgroundColor: COLORS.primary, borderRadius: 10, paddingVertical: 14, alignItems: 'center' },
  saveBtnText: { fontSize: 15, color: '#fff', fontWeight: '600' },
  buttonDisabled: { opacity: 0.6 },
})
