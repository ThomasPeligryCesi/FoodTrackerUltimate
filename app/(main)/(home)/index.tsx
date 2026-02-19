import { useRouter } from 'expo-router'
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native'
import { useMeals, type Meal } from '../../context/meals-context'

export default function HomeScreen() {
  const { meals } = useMeals()
  const router = useRouter()

  function countLabel(n: number) {
    if (n === 0) return 'Aucun aliment'
    return `${n} aliment${n > 1 ? 's' : ''}`
  }

  function renderMeal({ item }: { item: Meal }) {
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push({ pathname: '/(main)/[id]', params: { id: item.id } })}
        activeOpacity={0.7}
      >
        <View style={styles.cardLeft}>
          <View style={styles.iconWrap}>
            <Text style={styles.icon}>🍽️</Text>
          </View>
          <View>
            <Text style={styles.mealName}>{item.name}</Text>
            <Text style={styles.mealCount}>{countLabel(item.barcodes.length)}</Text>
          </View>
        </View>
        <Text style={styles.chevron}>›</Text>
      </TouchableOpacity>
    )
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={meals}
        keyExtractor={(item) => item.id}
        renderItem={renderMeal}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🥗</Text>
            <Text style={styles.emptyText}>Aucun repas pour l'instant.</Text>
            <Text style={styles.emptyHint}>
              Ajoutez des aliments depuis l'onglet « Ajouter ».
            </Text>
          </View>
        }
      />
    </View>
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
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#e8f4f8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    fontSize: 22,
  },
  mealName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  mealCount: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
  chevron: {
    fontSize: 24,
    color: '#ccc',
    lineHeight: 28,
  },
  separator: {
    height: 10,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 80,
    gap: 10,
  },
  emptyIcon: {
    fontSize: 48,
  },
  emptyText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#aaa',
  },
  emptyHint: {
    fontSize: 13,
    color: '#bbb',
    textAlign: 'center',
    paddingHorizontal: 32,
  },
})
