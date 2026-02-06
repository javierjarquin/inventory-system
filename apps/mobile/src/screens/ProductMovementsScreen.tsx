import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fetchMovements } from '../api/movements';
import { InventoryMovement, MovementListMeta } from '../api/types';
import { RootStackParamList } from '../navigation/types';
import { getErrorMessage } from '../api/errors';

const PAGE_SIZE = 20;

type Props = NativeStackScreenProps<RootStackParamList, 'ProductMovements'>;

export const ProductMovementsScreen: React.FC<Props> = ({ route }) => {
  const { productId } = route.params;
  const [items, setItems] = useState<InventoryMovement[]>([]);
  const [meta, setMeta] = useState<MovementListMeta>({ limit: PAGE_SIZE, offset: 0, total: 0 });
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const itemsLengthRef = useRef(0);

  useEffect(() => {
    itemsLengthRef.current = items.length;
  }, [items]);

  const loadMovements = useCallback(
    async (reset = false) => {
      try {
        if (reset) {
          setLoading(true);
        } else {
          setLoadingMore(true);
        }
        const offset = reset ? 0 : itemsLengthRef.current;
        const response = await fetchMovements(productId, { limit: PAGE_SIZE, offset });
        setMeta(response.meta);
        setItems((prev) => (reset ? response.items : [...prev, ...response.items]));
        setError(null);
      } catch (error) {
        setError(getErrorMessage(error, 'No se pudieron cargar los movimientos'));
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [productId],
  );

  useEffect(() => {
    loadMovements(true);
  }, [loadMovements]);

  const canLoadMore = items.length < meta.total;

  const getTypeStyle = (type: InventoryMovement['type']) => {
    switch (type) {
      case 'IN':
        return styles.typeIn;
      case 'OUT':
        return styles.typeOut;
      case 'ADJUST':
        return styles.typeAdjust;
      default:
        return null;
    }
  };

  const renderItem = ({ item }: { item: InventoryMovement }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={[styles.type, getTypeStyle(item.type)]}>{item.type === 'IN' ? 'Entrada' : item.type === 'OUT' ? 'Salida' : 'Ajuste'}</Text>
        <Text style={styles.date}>{new Date(item.createdAt).toLocaleString()}</Text>
      </View>
      <Text style={styles.quantity}>{item.quantity}</Text>
      {item.reference ? <Text style={styles.detail}>Ref: {item.reference}</Text> : null}
      {item.notes ? <Text style={styles.detail}>{item.notes}</Text> : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => loadMovements(true)} />}
        ListEmptyComponent={loading ? <ActivityIndicator /> : <Text style={styles.empty}>No hay movimientos</Text>}
        contentContainerStyle={[
          items.length === 0 ? styles.emptyContainer : undefined,
          { paddingBottom: canLoadMore ? 100 : 16 },
        ]}
      />
      {canLoadMore ? (
        <Pressable style={styles.loadMore} onPress={() => loadMovements(false)} disabled={loadingMore}>
          <Text style={styles.loadMoreText}>{loadingMore ? 'Cargando...' : 'Cargar más'}</Text>
        </Pressable>
      ) : null}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    padding: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  type: {
    fontWeight: '700',
  },
  typeIn: {
    color: '#15803d',
  },
  typeOut: {
    color: '#dc2626',
  },
  typeAdjust: {
    color: '#7c3aed',
  },
  date: {
    color: '#6b7280',
  },
  quantity: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 8,
    color: '#0f172a',
  },
  detail: {
    color: '#475569',
  },
  empty: {
    textAlign: 'center',
    marginTop: 32,
    color: '#6b7280',
  },
  error: {
    color: '#dc2626',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  loadMore: {
    backgroundColor: '#2563eb',
    paddingVertical: 12,
    borderRadius: 9999,
    alignItems: 'center',
    marginTop: 8,
  },
  loadMoreText: {
    color: '#fff',
    fontWeight: '700',
  },
});
