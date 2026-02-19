import { useState, useEffect } from 'react'
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  Image,
  Modal,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { useRouter } from 'expo-router'
import { useMeals, type Meal } from '../../context/meals-context'

// ─── Types ────────────────────────────────────────────────────────────────────

type SearchProduct = {
  code: string
  product_name?: string
  product_name_fr?: string
  product_name_en?: string
  brands?: string
  image_url?: string
  nutriscore_grade?: string
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const NUTRISCORE_COLORS: Record<string, string> = {
  a: '#038141',
  b: '#85bb2f',
  c: '#fecb02',
  d: '#ee8100',
  e: '#e63e11',
}

function getProductName(p: SearchProduct): string {
  return p.product_name_fr || p.product_name || p.product_name_en || 'Produit sans nom'
}

const SEARCH_FIELDS =
  'code,product_name,product_name_fr,product_name_en,brands,image_url,nutriscore_grade'

// ─── Component ────────────────────────────────────────────────────────────────

export default function AddScreen() {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [results, setResults] = useState<SearchProduct[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<SearchProduct | null>(null)
  const [showMealPicker, setShowMealPicker] = useState(false)
  const [addedMealId, setAddedMealId] = useState<string | null>(null)

  const { meals, addBarcodeToMeal } = useMeals()
  const router = useRouter()

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 500)
    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => {
    if (!debouncedQuery) {
      setResults([])
      return
    }
    let cancelled = false
    setLoading(true)
    const params = new URLSearchParams({
      search_terms: debouncedQuery,
      search_simple: '1',
      action: 'process',
      json: '1',
      fields: SEARCH_FIELDS,
      page_size: '10',
    })
    fetch(`https://fr.openfoodfacts.org/cgi/search.pl?${params}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setResults(Array.isArray(data.products) ? data.products : [])
          setLoading(false)
        }
      })
      .catch(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [debouncedQuery])

  function openMealPicker(product: SearchProduct) {
    setSelectedProduct(product)
    setAddedMealId(null)
    setShowMealPicker(true)
  }

  function confirmAddToMeal(meal: Meal) {
    if (!selectedProduct) return
    addBarcodeToMeal(meal.id, selectedProduct.code)
    setAddedMealId(meal.id)
    setTimeout(() => {
      setShowMealPicker(false)
      setSelectedProduct(null)
      setAddedMealId(null)
    }, 800)
  }

  function renderProduct({ item }: { item: SearchProduct }) {
    const name = getProductName(item)
    const score = item.nutriscore_grade?.toLowerCase()
    return (
      <View style={styles.productCard}>
        {item.image_url ? (
          <Image source={{ uri: item.image_url }} style={styles.productImage} resizeMode="contain" />
        ) : (
          <View style={[styles.productImage, styles.productImageFallback]}>
            <Text style={{ fontSize: 24 }}>🍽</Text>
          </View>
        )}
        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={2}>{name}</Text>
          {item.brands ? (
            <Text style={styles.productBrand} numberOfLines={1}>
              {item.brands.split(',')[0].trim()}
            </Text>
          ) : null}
        </View>
        <View style={styles.productActions}>
          {score && NUTRISCORE_COLORS[score] ? (
            <View style={[styles.scoreChip, { backgroundColor: NUTRISCORE_COLORS[score] }]}>
              <Text style={styles.scoreChipText}>{score.toUpperCase()}</Text>
            </View>
          ) : null}
          <TouchableOpacity style={styles.addBtn} onPress={() => openMealPicker(item)}>
            <Text style={styles.addBtnText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>
    )
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Search bar */}
      <View style={styles.searchRow}>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher un aliment..."
            placeholderTextColor="#bbb"
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
            returnKeyType="search"
            clearButtonMode="while-editing"
          />
          {loading && <ActivityIndicator size="small" color="#0a7ea4" style={{ marginRight: 8 }} />}
        </View>
      </View>

      {!query.trim() ? (
        <View style={styles.scanSection}>
          <TouchableOpacity
            style={styles.scanButton}
            onPress={() => router.push('/(main)/add/camera')}
            activeOpacity={0.8}
          >
            <Text style={styles.scanButtonIcon}>📷</Text>
            <Text style={styles.scanButtonTitle}>Scanner un code-barres</Text>
            <Text style={styles.scanButtonSub}>Pointez la caméra vers le produit</Text>
          </TouchableOpacity>
          <View style={styles.orRow}>
            <View style={styles.orLine} />
            <Text style={styles.orText}>ou recherchez par nom ci-dessus</Text>
            <View style={styles.orLine} />
          </View>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.code}
          renderItem={renderProduct}
          contentContainerStyle={styles.resultsList}
          keyboardShouldPersistTaps="handled"
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={
            !loading ? (
              <View style={styles.emptyResults}>
                <Text style={{ fontSize: 40 }}>🔍</Text>
                <Text style={styles.emptyResultsText}>
                  {debouncedQuery ? `Aucun résultat pour « ${debouncedQuery} »` : ''}
                </Text>
              </View>
            ) : null
          }
        />
      )}

      {/* Meal picker modal */}
      <Modal
        visible={showMealPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowMealPicker(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowMealPicker(false)}
        >
          <View style={styles.modalBox} onStartShouldSetResponder={() => true}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Ajouter à un repas</Text>
            {selectedProduct && (
              <Text style={styles.modalSubtitle} numberOfLines={1}>
                {getProductName(selectedProduct)}
              </Text>
            )}
            <View style={styles.mealList}>
              {meals.map((meal) => {
                const added = addedMealId === meal.id
                return (
                  <TouchableOpacity
                    key={meal.id}
                    style={[styles.mealItem, added && styles.mealItemAdded]}
                    onPress={() => confirmAddToMeal(meal)}
                    disabled={added}
                  >
                    <View>
                      <Text style={[styles.mealItemName, added && styles.mealItemNameAdded]}>
                        {meal.name}
                      </Text>
                      <Text style={styles.mealItemCount}>{meal.barcodes.length} article(s)</Text>
                    </View>
                    <Text style={{ fontSize: 22 }}>{added ? '✅' : '➕'}</Text>
                  </TouchableOpacity>
                )
              })}
            </View>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => { setShowMealPicker(false); setSelectedProduct(null) }}
            >
              <Text style={styles.cancelBtnText}>Annuler</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  searchRow: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  searchIcon: { fontSize: 16, marginRight: 6 },
  searchInput: { flex: 1, fontSize: 15, paddingVertical: 11, color: '#1a1a1a' },
  scanSection: { flex: 1, paddingHorizontal: 24, paddingTop: 32, gap: 24 },
  scanButton: {
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 28,
    alignItems: 'center',
    gap: 8,
    borderWidth: 2,
    borderColor: '#0a7ea4',
    borderStyle: 'dashed',
  },
  scanButtonIcon: { fontSize: 36 },
  scanButtonTitle: { fontSize: 17, fontWeight: '700', color: '#0a7ea4' },
  scanButtonSub: { fontSize: 13, color: '#888' },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  orLine: { flex: 1, height: 1, backgroundColor: '#ddd' },
  orText: { fontSize: 12, color: '#aaa', textAlign: 'center', flexShrink: 1 },
  resultsList: { padding: 16 },
  separator: { height: 10 },
  productCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  productImage: { width: 60, height: 60, borderRadius: 8, backgroundColor: '#f5f5f5' },
  productImageFallback: { justifyContent: 'center', alignItems: 'center' },
  productInfo: { flex: 1, gap: 3 },
  productName: { fontSize: 14, fontWeight: '700', color: '#1a1a1a', lineHeight: 19 },
  productBrand: { fontSize: 12, color: '#888' },
  productActions: { alignItems: 'center', gap: 6 },
  scoreChip: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 3, minWidth: 28, alignItems: 'center' },
  scoreChipText: { color: '#fff', fontWeight: '800', fontSize: 12 },
  addBtn: {
    backgroundColor: '#0a7ea4',
    borderRadius: 20,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBtnText: { color: '#fff', fontSize: 22, fontWeight: '700', lineHeight: 26 },
  emptyResults: { alignItems: 'center', paddingTop: 60, gap: 10 },
  emptyResultsText: { fontSize: 14, color: '#aaa', textAlign: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalBox: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingBottom: 32,
    paddingTop: 12,
  },
  modalHandle: {
    width: 36, height: 4, backgroundColor: '#ddd', borderRadius: 2,
    alignSelf: 'center', marginBottom: 16,
  },
  modalTitle: { fontSize: 17, fontWeight: '700', color: '#1a1a1a', marginBottom: 4 },
  modalSubtitle: { fontSize: 13, color: '#888', marginBottom: 16 },
  mealList: { gap: 8, marginBottom: 12 },
  mealItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: '#fafafa',
  },
  mealItemAdded: { borderColor: '#038141', backgroundColor: '#f0faf4' },
  mealItemName: { fontSize: 15, fontWeight: '600', color: '#1a1a1a' },
  mealItemNameAdded: { color: '#038141' },
  mealItemCount: { fontSize: 12, color: '#aaa', marginTop: 2 },
  cancelBtn: {
    paddingVertical: 14, borderRadius: 10, borderWidth: 1,
    borderColor: '#ddd', alignItems: 'center', marginTop: 4,
  },
  cancelBtnText: { fontSize: 15, color: '#666', fontWeight: '600' },
})
