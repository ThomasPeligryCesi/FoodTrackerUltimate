import { Stack } from 'expo-router'

export default function MainLayout() {
  return (
    <Stack>
      <Stack.Screen name="(home)" options={{ headerShown: false }} />
      <Stack.Screen
        name="[id]"
        options={{
          headerStyle: { backgroundColor: '#fff' },
          headerTitleStyle: { fontWeight: '700', color: '#1a1a1a' },
          headerShadowVisible: false,
          headerTintColor: '#0a7ea4',
        }}
      />
    </Stack>
  )
}
