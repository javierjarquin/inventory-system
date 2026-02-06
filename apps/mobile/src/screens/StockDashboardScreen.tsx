import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fetchStock } from '../api/stock';
import { StockRecord } from '../api/types';
import { RootStackParamList } from '../navigation/types';
import { getErrorMessage } from '../api/errors';

export const StockDashboardScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [items, setItems] = useState<StockRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStock = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      const data = await fetchStock();
      setItems(data);
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo cargar el stock'));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadStock();
    }, [loadStock]),
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Image source={require('../../assets/icon.png')} style={styles.logo} />
          <Text style={styles.title}>Stock</Text>
        </View>
        <Text style={styles.subtitle}>Toca un producto para ver su kardex</Text>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={loadStock} />}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => navigation.navigate('ProductMovements', { productId: item.id, productName: item.name })}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={[styles.badge, item.isActive ? styles.badgeActive : styles.badgeInactive]}>
                {item.isActive ? 'Activo' : 'Inactivo'}
              </Text>
            </View>
            <Text style={styles.cardStock}>{item.stock} {item.unit}</Text>
            <Text style={styles.cardSku}>{item.sku ?? 'Sin SKU'}</Text>
          </Pressable>
        )}
        ListEmptyComponent={
          loading ? <ActivityIndicator /> : <Text style={styles.emptyText}>No hay productos disponibles</Text>
        }
        contentContainerStyle={items.length === 0 ? styles.emptyContainer : undefined}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FDFDFD',
    paddingHorizontal: 16,
  },
  header: {
    paddingVertical: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 45,
    height: 45,
    marginRight: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    color: '#6b7280',
    marginTop: 4,
  },
  error: {
    color: '#dc2626',
    marginBottom: 8,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  badge: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 9999,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  badgeActive: {
    backgroundColor: '#dcfce7',
    color: '#16a34a',
  },
  badgeInactive: {
    backgroundColor: '#fee2e2',
    color: '#dc2626',
  },
  cardStock: {
    fontSize: 32,
    fontWeight: '700',
    marginTop: 12,
    color: '#0f172a',
  },
  cardSku: {
    marginTop: 6,
    color: '#6b7280',
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: '#6b7280',
  },
});
