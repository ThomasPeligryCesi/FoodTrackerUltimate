import { useClerk } from '@clerk/clerk-expo'
import { useRouter } from 'expo-router'
import { Text, TouchableOpacity } from 'react-native'

export const OpenCameraButton = () => {
  // Use useClerk() to access the signOut() function
  const router = useRouter()
  
    const openFoodScanner = async () => {
      console.log("Opening camera...")
    try {
      router.push('/(main)/add/camera')
    } catch (err) {
      // See https://clerk.com/docs/guides/development/custom-flows/error-handling
      // for more info on error handling
      console.error(JSON.stringify(err, null, 2))
    }
  }

  return (
    <TouchableOpacity onPress={openFoodScanner}>
    <Text>Scan new food!</Text>
    </TouchableOpacity>
  )
}
  