import { useLocalSearchParams, Stack } from 'expo-router'
import { View, Text, FlatList, StyleSheet } from 'react-native'
import { useMeals } from '../context/meals-context'
import { FoodCard } from '../components/food-card'

export default function MealDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { meals } = useMeals()
  const meal = meals.find((m) => m.id === id)

  if (!meal) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Repas introuvable.</Text>
      </View>
    )
  }

  return (
    <>
      <Stack.Screen options={{ title: meal.name }} />
      <View style={styles.container}>
        {meal.barcodes.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🛒</Text>
            <Text style={styles.emptyTitle}>Aucun aliment</Text>
            <Text style={styles.emptyHint}>
              Scannez ou recherchez un aliment depuis l'onglet « Ajouter ».
            </Text>
          </View>
        ) : (
          <FlatList
            data={meal.barcodes}
            keyExtractor={(item, index) => `${item}-${index}`}
            renderItem={({ item }) => <FoodCard barcode={item} />}
            contentContainerStyle={styles.list}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        )}
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  list: {
    padding: 16,
  },
  separator: {
    height: 12,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#c0392b',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 32,
  },
  emptyIcon: {
    fontSize: 52,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#aaa',
  },
  emptyHint: {
    fontSize: 13,
    color: '#bbb',
    textAlign: 'center',
  },
})
