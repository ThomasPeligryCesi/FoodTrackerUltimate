import { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';

// ─── Types ────────────────────────────────────────────────────────────────────

type Nutriments = {
  'energy-kcal_100g'?: number;
  fat_100g?: number;
  'saturated-fat_100g'?: number;
  carbohydrates_100g?: number;
  sugars_100g?: number;
  proteins_100g?: number;
  salt_100g?: number;
  fiber_100g?: number;
};

type Product = {
  code: string;
  product_name?: string;
  product_name_fr?: string;
  product_name_en?: string;
  brands?: string;
  image_url?: string;
  nutriscore_grade?: 'a' | 'b' | 'c' | 'd' | 'e';
  nutriments?: Nutriments;
};

type FetchState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'not_found' }
  | { status: 'success'; product: Product };

// ─── Helpers ──────────────────────────────────────────────────────────────────

const NUTRISCORE_COLORS: Record<string, string> = {
  a: '#038141',
  b: '#85bb2f',
  c: '#fecb02',
  d: '#ee8100',
  e: '#e63e11',
};

function getProductName(p: Product): string {
  return p.product_name_fr || p.product_name || p.product_name_en || 'Produit inconnu';
}

function fmt(value: number | undefined, unit = 'g'): string {
  if (value === undefined || value === null) return '—';
  return `${value.toFixed(1)} ${unit}`;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function NutriscoreBadge({ grade }: { grade: string }) {
  const color = NUTRISCORE_COLORS[grade.toLowerCase()] ?? '#aaa';
  return (
    <View style={[styles.scoreBadge, { backgroundColor: color }]}>
      <Text style={styles.scoreBadgeLabel}>Nutri-Score</Text>
      <Text style={styles.scoreBadgeLetter}>{grade.toUpperCase()}</Text>
    </View>
  );
}

function NutrimentRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.nutriRow}>
      <Text style={styles.nutriLabel}>{label}</Text>
      <Text style={styles.nutriValue}>{value}</Text>
    </View>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

type Props = {
  barcode: string;
  onPress?: () => void;
};

export function FoodCard({ barcode, onPress }: Props) {
  const [state, setState] = useState<FetchState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });

    const fields = 'code,product_name,product_name_fr,product_name_en,brands,nutriments,image_url,nutriscore_grade';
    const url = `https://fr.openfoodfacts.org/api/v2/product/${barcode}.json?fields=${fields}`;

    fetch(url)
      .then(r => r.json())
      .then(data => {
        if (cancelled) return;
        if (data.status === 0 || !data.product) {
          setState({ status: 'not_found' });
        } else {
          setState({ status: 'success', product: data.product as Product });
        }
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'error', message: 'Impossible de charger le produit.' });
      });

    return () => { cancelled = true; };
  }, [barcode]);

  if (state.status === 'loading') {
    return (
      <View style={[styles.card, styles.centered]}>
        <ActivityIndicator size="small" color="#0a7ea4" />
        <Text style={styles.loadingText}>Chargement…</Text>
      </View>
    );
  }

  if (state.status === 'error') {
    return (
      <View style={[styles.card, styles.centered]}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorText}>{state.message}</Text>
        <Text style={styles.barcodeHint}>{barcode}</Text>
      </View>
    );
  }

  if (state.status === 'not_found') {
    return (
      <View style={[styles.card, styles.centered]}>
        <Text style={styles.errorIcon}>🔍</Text>
        <Text style={styles.errorText}>Produit introuvable</Text>
        <Text style={styles.barcodeHint}>{barcode}</Text>
      </View>
    );
  }

  const { product } = state;
  const name = getProductName(product);
  const n = product.nutriments ?? {};

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={onPress ? 0.7 : 1}>
      {/* Header: image + name + brand + nutriscore */}
      <View style={styles.header}>
        {product.image_url ? (
          <Image source={{ uri: product.image_url }} style={styles.thumbnail} resizeMode="contain" />
        ) : (
          <View style={[styles.thumbnail, styles.thumbnailPlaceholder]}>
            <Text style={styles.thumbnailPlaceholderText}>🍽</Text>
          </View>
        )}

        <View style={styles.headerInfo}>
          <Text style={styles.productName} numberOfLines={2}>{name}</Text>
          {product.brands ? (
            <Text style={styles.brand} numberOfLines={1}>{product.brands.split(',')[0].trim()}</Text>
          ) : null}
          <Text style={styles.barcodeHint}>{barcode}</Text>
        </View>

        {product.nutriscore_grade ? (
          <NutriscoreBadge grade={product.nutriscore_grade} />
        ) : null}
      </View>

      {/* Separator */}
      <View style={styles.divider} />

      {/* Nutriments table */}
      <Text style={styles.nutriTitle}>Pour 100 g</Text>
      <View style={styles.nutriTable}>
        <NutrimentRow label="Énergie" value={fmt(n['energy-kcal_100g'], 'kcal')} />
        <NutrimentRow label="Protéines" value={fmt(n.proteins_100g)} />
        <NutrimentRow label="Glucides" value={fmt(n.carbohydrates_100g)} />
        <NutrimentRow label="  dont sucres" value={fmt(n.sugars_100g)} />
        <NutrimentRow label="Lipides" value={fmt(n.fat_100g)} />
        <NutrimentRow label="  dont saturés" value={fmt(n['saturated-fat_100g'])} />
        {n.fiber_100g !== undefined && (
          <NutrimentRow label="Fibres" value={fmt(n.fiber_100g)} />
        )}
        <NutrimentRow label="Sel" value={fmt(n.salt_100g)} />
      </View>
    </TouchableOpacity>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  centered: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 6,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  thumbnail: {
    width: 70,
    height: 70,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
  },
  thumbnailPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  thumbnailPlaceholderText: {
    fontSize: 28,
  },
  headerInfo: {
    flex: 1,
    gap: 3,
  },
  productName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1a1a1a',
    lineHeight: 20,
  },
  brand: {
    fontSize: 13,
    color: '#555',
    fontWeight: '500',
  },
  barcodeHint: {
    fontSize: 11,
    color: '#aaa',
    fontFamily: 'monospace' as const,
    marginTop: 2,
  },

  // Nutriscore badge
  scoreBadge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    alignItems: 'center',
    minWidth: 48,
  },
  scoreBadgeLabel: {
    fontSize: 8,
    color: '#fff',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  scoreBadgeLetter: {
    fontSize: 22,
    fontWeight: '900',
    color: '#fff',
    lineHeight: 26,
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginVertical: 12,
  },

  // Nutriments
  nutriTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  nutriTable: {
    gap: 5,
  },
  nutriRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 3,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  nutriLabel: {
    fontSize: 13,
    color: '#444',
  },
  nutriValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1a1a1a',
  },

  // States
  loadingText: {
    fontSize: 13,
    color: '#888',
  },
  errorIcon: {
    fontSize: 28,
  },
  errorText: {
    fontSize: 13,
    color: '#c0392b',
    fontWeight: '600',
  },
});
