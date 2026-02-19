import { useCameraPermissions, CameraView, BarcodeType } from 'expo-camera';
import { useState } from 'react';
import {
  Button,
  Text,
  View,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useMeals, type Meal } from '../context/meals-context';

const BARCODE_TYPES: BarcodeType[] = [
  'ean13',
  'ean8',
  'upc_a',
  'upc_e',
  'code128',
  'code39',
  'code93',
  'qr',
];

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scannedBarcode, setScannedBarcode] = useState<string | null>(null);
  const [productName, setProductName] = useState<string | null>(null);
  const [productLoading, setProductLoading] = useState(false);
  const [selectedMealId, setSelectedMealId] = useState<string | null>(null);
  const [newMealName, setNewMealName] = useState('');
  const [showNewMealInput, setShowNewMealInput] = useState(false);

  const { meals, addMeal, addBarcodeToMeal } = useMeals();

  if (!permission) {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionView}>
        <Text style={styles.permissionText}>
          L'accès à la caméra est nécessaire pour scanner un code-barres.
        </Text>
        <Button title="Autoriser la caméra" onPress={requestPermission} />
      </View>
    );
  }

  function handleBarCodeScanned({ data }: { type: string; data: string }) {
    if (scannedBarcode) return;
    if (!data || data.trim() === '') return;

    setScannedBarcode(data);
    setSelectedMealId(null);
    setShowNewMealInput(false);
    setNewMealName('');
    setProductName(null);
    setProductLoading(true);

    fetch(
      `https://fr.openfoodfacts.org/api/v2/product/${data}.json?fields=product_name,product_name_fr,product_name_en`
    )
      .then(r => r.json())
      .then(json => {
        if (json.status === 1 && json.product) {
          const p = json.product;
          const name = p.product_name_fr || p.product_name || p.product_name_en || null;
          setProductName(name);
        }
      })
      .catch(() => {})
      .finally(() => setProductLoading(false));
  }

  function handleConfirm() {
    if (!scannedBarcode) return;

    let targetMealId = selectedMealId;

    if (showNewMealInput) {
      if (!newMealName.trim()) return;
      const created = addMeal(newMealName.trim());
      targetMealId = created.id;
    }

    if (!targetMealId) return;

    addBarcodeToMeal(targetMealId, scannedBarcode);
    setScannedBarcode(null);
    setProductName(null);
    setProductLoading(false);
    setSelectedMealId(null);
    setNewMealName('');
    setShowNewMealInput(false);
  }

  function handleCancel() {
    setScannedBarcode(null);
    setProductName(null);
    setProductLoading(false);
    setSelectedMealId(null);
    setNewMealName('');
    setShowNewMealInput(false);
  }

  function renderMealItem({ item }: { item: Meal }) {
    const selected = selectedMealId === item.id;
    return (
      <TouchableOpacity
        style={[styles.mealItem, selected && styles.mealItemSelected]}
        onPress={() => {
          setSelectedMealId(item.id);
          setShowNewMealInput(false);
        }}
      >
        <Text style={[styles.mealItemText, selected && styles.mealItemTextSelected]}>
          {item.name}
        </Text>
        <Text style={styles.mealItemCount}>{item.barcodes.length} article(s)</Text>
      </TouchableOpacity>
    );
  }

  const confirmDisabled = showNewMealInput
    ? newMealName.trim() === ''
    : selectedMealId === null;

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.cameraview}
        facing="back"
        onBarcodeScanned={scannedBarcode ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{ barcodeTypes: BARCODE_TYPES }}
      />

      <Modal visible={!!scannedBarcode} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>

            {/* Product name or loading */}
            {productLoading ? (
              <View style={styles.productHeader}>
                <ActivityIndicator size="small" color="#0a7ea4" />
                <Text style={styles.productLoadingText}>Recherche du produit…</Text>
              </View>
            ) : (
              <View style={styles.productHeader}>
                <Text style={styles.modalTitle} numberOfLines={2}>
                  {productName ?? 'Produit inconnu'}
                </Text>
                <Text style={styles.barcodeText}>{scannedBarcode}</Text>
              </View>
            )}

            <Text style={styles.sectionLabel}>Ajouter à un repas :</Text>
            <FlatList
              data={meals}
              keyExtractor={item => item.id}
              renderItem={renderMealItem}
              style={styles.mealList}
            />

            <TouchableOpacity
              style={[styles.mealItem, showNewMealInput && styles.mealItemSelected]}
              onPress={() => {
                setShowNewMealInput(true);
                setSelectedMealId(null);
              }}
            >
              <Text style={[styles.mealItemText, showNewMealInput && styles.mealItemTextSelected]}>
                + Nouveau repas
              </Text>
            </TouchableOpacity>

            {showNewMealInput && (
              <TextInput
                style={styles.input}
                placeholder="Nom du repas"
                value={newMealName}
                onChangeText={setNewMealName}
                autoFocus
              />
            )}

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
                <Text style={styles.cancelButtonText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmButton, confirmDisabled && styles.confirmButtonDisabled]}
                onPress={handleConfirm}
                disabled={confirmDisabled}
              >
                <Text style={styles.confirmButtonText}>Confirmer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  permissionView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
  },
  permissionText: {
    fontSize: 15,
    color: '#333',
    textAlign: 'center',
  },
  cameraview: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalBox: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 20,
    maxHeight: '80%',
  },
  productHeader: {
    marginBottom: 16,
    gap: 4,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  productLoadingText: {
    fontSize: 14,
    color: '#888',
    marginLeft: 8,
  },
  barcodeText: {
    fontSize: 12,
    color: '#aaa',
    fontFamily: 'monospace',
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  mealList: {
    maxHeight: 200,
  },
  mealItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 8,
  },
  mealItemSelected: {
    borderColor: '#0a7ea4',
    backgroundColor: '#e8f4f8',
  },
  mealItemText: {
    fontSize: 15,
    color: '#333',
  },
  mealItemTextSelected: {
    color: '#0a7ea4',
    fontWeight: '600',
  },
  mealItemCount: {
    fontSize: 12,
    color: '#999',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    fontSize: 15,
    marginTop: 4,
    marginBottom: 8,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#555',
    fontWeight: '600',
  },
  confirmButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#0a7ea4',
    alignItems: 'center',
  },
  confirmButtonDisabled: {
    opacity: 0.4,
  },
  confirmButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});
