import { useUser, useClerk } from '@clerk/clerk-expo'
import { useRouter } from 'expo-router'
import { View, Text, TouchableOpacity, StyleSheet, Image, ScrollView } from 'react-native'
import { useMeals } from '../../context/meals-context'

export default function ProfilScreen() {
  const { user } = useUser()
  const { signOut } = useClerk()
  const { meals } = useMeals()
  const router = useRouter()

  const handleSignOut = async () => {
    try {
      await signOut()
      router.replace('/')
    } catch (err) {
      console.error(err)
    }
  }

  const email = user?.emailAddresses[0]?.emailAddress ?? ''
  const firstName = user?.firstName ?? ''
  const lastName = user?.lastName ?? ''
  const fullName = [firstName, lastName].filter(Boolean).join(' ')
  const initials = firstName[0]?.toUpperCase() ?? email[0]?.toUpperCase() ?? '?'

  const totalFoods = meals.reduce((acc, m) => acc + m.barcodes.length, 0)

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Avatar + name */}
      <View style={styles.avatarSection}>
        {user?.imageUrl ? (
          <Image source={{ uri: user.imageUrl }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarInitials}>{initials}</Text>
          </View>
        )}
        {fullName ? <Text style={styles.name}>{fullName}</Text> : null}
        <Text style={styles.email}>{email}</Text>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{meals.length}</Text>
          <Text style={styles.statLabel}>Repas</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{totalFoods}</Text>
          <Text style={styles.statLabel}>Aliments scannés</Text>
        </View>
      </View>

      {/* Account info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Compte</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoEmoji}>✉️</Text>
            <View style={styles.infoTextWrap}>
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={styles.infoValue} numberOfLines={1}>{email}</Text>
            </View>
          </View>
          {fullName ? (
            <>
              <View style={styles.infoRowDivider} />
              <View style={styles.infoRow}>
                <Text style={styles.infoEmoji}>👤</Text>
                <View style={styles.infoTextWrap}>
                  <Text style={styles.infoLabel}>Nom</Text>
                  <Text style={styles.infoValue}>{fullName}</Text>
                </View>
              </View>
            </>
          ) : null}
          <View style={styles.infoRowDivider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoEmoji}>🔐</Text>
            <View style={styles.infoTextWrap}>
              <Text style={styles.infoLabel}>Identifiant</Text>
              <Text style={styles.infoValue} numberOfLines={1}>
                {user?.id?.slice(0, 20)}…
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Sign out */}
      <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut} activeOpacity={0.8}>
        <Text style={styles.signOutIcon}>🚪</Text>
        <Text style={styles.signOutText}>Se déconnecter</Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { padding: 20, gap: 20, paddingBottom: 40 },
  avatarSection: { alignItems: 'center', paddingVertical: 12, gap: 6 },
  avatar: { width: 88, height: 88, borderRadius: 44, marginBottom: 4 },
  avatarPlaceholder: {
    width: 88, height: 88, borderRadius: 44,
    backgroundColor: '#0a7ea4',
    justifyContent: 'center', alignItems: 'center', marginBottom: 4,
  },
  avatarInitials: { fontSize: 36, fontWeight: '700', color: '#fff' },
  name: { fontSize: 20, fontWeight: '700', color: '#1a1a1a' },
  email: { fontSize: 14, color: '#888' },
  statsRow: {
    backgroundColor: '#fff',
    borderRadius: 14,
    flexDirection: 'row',
    paddingVertical: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  statCard: { flex: 1, alignItems: 'center', gap: 4 },
  statValue: { fontSize: 28, fontWeight: '800', color: '#0a7ea4' },
  statLabel: { fontSize: 12, color: '#888', fontWeight: '600' },
  statDivider: { width: 1, height: 36, backgroundColor: '#eee' },
  section: { gap: 8 },
  sectionTitle: {
    fontSize: 12, fontWeight: '700', color: '#999',
    textTransform: 'uppercase', letterSpacing: 0.8, paddingLeft: 4,
  },
  infoCard: {
    backgroundColor: '#fff', borderRadius: 14, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 3, elevation: 1,
  },
  infoRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 14, paddingHorizontal: 16, gap: 12,
  },
  infoEmoji: { fontSize: 18, width: 24, textAlign: 'center' },
  infoRowDivider: { height: 1, backgroundColor: '#f0f0f0', marginLeft: 52 },
  infoTextWrap: { flex: 1, gap: 1 },
  infoLabel: {
    fontSize: 11, color: '#bbb', fontWeight: '600',
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  infoValue: { fontSize: 14, color: '#1a1a1a', fontWeight: '500' },
  signOutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 15, borderRadius: 12,
    borderWidth: 1.5, borderColor: '#e63e11', backgroundColor: '#fff8f7',
    marginTop: 4,
  },
  signOutIcon: { fontSize: 20 },
  signOutText: { fontSize: 15, fontWeight: '700', color: '#e63e11' },
})
