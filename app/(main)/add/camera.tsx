import CameraScreen from '../../components/camera-component'
import { View, StyleSheet } from 'react-native'

export default function CameraPage() {
  return (
    <View style={styles.container}>
      <CameraScreen />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
})
