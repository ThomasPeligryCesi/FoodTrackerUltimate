import { ClerkProvider } from '@clerk/clerk-expo'
import { tokenCache } from '@clerk/clerk-expo/token-cache'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { MealsProvider } from './context/meals-context'

export default function RootLayout() {
  return (
    <ClerkProvider tokenCache={tokenCache}>
      <MealsProvider>
        <Stack>
          <Stack.Screen name="(main)" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        </Stack>
        <StatusBar style="auto" />
      </MealsProvider>
    </ClerkProvider>
  )
}
