import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fetchProducts } from '../api/products';
import { cancelRentalItem, fetchRentals, markRentalItemReturned } from '../api/rentals';
import { Product, Rental, RentalItem } from '../api/types';
import { getErrorMessage } from '../api/errors';
import { shareRentalPDF, shareToWhatsApp } from '../utils/pdfGenerator';

type FilterType = 'ongoing' | 'future' | 'history';

type RentalWithMeta = {
  rental: Rental;
  isFuture: boolean;
  isOngoing: boolean;
  isHistory: boolean;
  activeItems: RentalItem[];
};

export const RentalsPanelScreen = () => {
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>('ongoing');
  const [query, setQuery] = useState('');
  const [selectedRental, setSelectedRental] = useState<Rental | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [rentalsData, productsData] = await Promise.all([fetchRentals(), fetchProducts()]);
      setRentals(rentalsData);
      setProducts(productsData);
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudieron cargar las rentas'));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  const productMap = useMemo(() => new Map(products.map((product) => [product.id, product])), [products]);
  const todayKey = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const normalizedQuery = query.trim().toLowerCase();

  const rentalsWithMeta = useMemo(() => {
    return rentals.map((rental) => {
      const rentalDateKey = rental.rentalDate.slice(0, 10);
      const returnDateKey = rental.returnDate.slice(0, 10);
      const isFuture = rentalDateKey > todayKey;
      const isOngoing = rentalDateKey <= todayKey && returnDateKey >= todayKey;
      const activeItems = rental.items.filter((item) => !item.returnedAt && !item.cancelledAt);
      const isHistory = activeItems.length === 0;
      return { rental, isFuture, isOngoing, isHistory, activeItems };
    });
  }, [rentals, todayKey]);

  const filteredRentals = useMemo(() => {
    return rentalsWithMeta.filter(({ rental, isFuture, isOngoing, isHistory, activeItems }) => {
      if (filter === 'history') {
        if (!isHistory) {
          return false;
        }
      } else {
        if (activeItems.length === 0) {
          return false;
        }

        if (filter === 'future') {
          if (!isFuture) {
            return false;
          }
        } else if (!isOngoing) {
          return false;
        }
      }

      if (!normalizedQuery) {
        return true;
      }

      const productNames = rental.items
        .map((item) => productMap.get(item.productId)?.name ?? '')
        .join(' ')
        .trim();
      const haystack = `${rental.customerName} ${rental.customerPhone} ${productNames}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [filter, normalizedQuery, productMap, rentalsWithMeta]);

  const handleReturnItem = async (itemId: string) => {
    try {
      await markRentalItemReturned(itemId);
      await loadData();
      setSelectedRental(null);
      Alert.alert('Renta entregada', 'El producto fue marcado como entregado');
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err, 'No se pudo marcar el producto como entregado'));
    }
  };

  const handleCancelItem = async (itemId: string) => {
    try {
      await cancelRentalItem(itemId);
      await loadData();
      setSelectedRental(null);
      Alert.alert('Renta cancelada', 'El producto fue cancelado');
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err, 'No se pudo cancelar el producto'));
    }
  };

  const handleGeneratePDF = async (rental: Rental) => {
    try {
      await shareRentalPDF(rental);
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err, 'No se pudo generar el PDF'));
    }
  };

  const handleShareWhatsApp = async (rental: Rental) => {
    try {
      await shareToWhatsApp(rental, rental.customerPhone);
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err, 'No se pudo compartir por WhatsApp'));
    }
  };

  const formatDate = (value: string) => new Date(value).toLocaleDateString();

  const getProductName = (productId: string) => productMap.get(productId)?.name ?? 'Producto';

  const renderItem = ({ item }: { item: RentalWithMeta }) => {
    const { rental, isFuture, isHistory, activeItems } = item;
    const productNames = rental.items.map((rentalItem) => getProductName(rentalItem.productId));
    const summary = rental.package ? rental.package.name : productNames.slice(0, 2).join(', ');
    const extraCount = productNames.length - 2;
    const itemsTotal = rental.items.reduce((sum, line) => sum + line.itemAmount, 0);
    const totalAmount = itemsTotal + rental.shippingAmount;
    const badgeLabel = isHistory ? 'Concluida' : isFuture ? 'Futura' : 'En curso';

    return (
      <Pressable style={styles.card} onPress={() => setSelectedRental(rental)}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleContainer}>
            <Text style={styles.cardTitle}>{summary}{!rental.package && extraCount > 0 ? ` +${extraCount}` : ''}</Text>
            {rental.package && <Text style={styles.packageBadge}>📦 Paquete</Text>}
          </View>
          <Text style={[styles.badge, isHistory ? styles.badgeHistory : isFuture ? styles.badgeFuture : styles.badgeOngoing]}>
            {badgeLabel}
          </Text>
        </View>
        <Text style={styles.customer}>{rental.customerName}</Text>
        <Text style={styles.detail}>Tel: {rental.customerPhone}</Text>
        <View style={styles.row}>
          <Text style={styles.detail}>Renta: {formatDate(rental.rentalDate)}</Text>
          <Text style={styles.detail}>Entrega: {formatDate(rental.returnDate)}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.detail}>
            {isHistory ? `Productos: ${rental.items.length}` : `Productos activos: ${activeItems.length}`}
          </Text>
          <Text style={styles.amount}>$ {totalAmount}</Text>
        </View>
        <Text style={styles.tapHint}>Toca para detalles</Text>
      </Pressable>
    );
  };

  const selectedMeta = selectedRental
    ? rentalsWithMeta.find((entry) => entry.rental.id === selectedRental.id)
    : undefined;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Image source={require('../../assets/icon.png')} style={styles.logo} />
          <Text style={styles.title}>Panel de rentas</Text>
        </View>
        <Text style={styles.subtitle}>En curso y a futuro</Text>
      </View>

      <View style={styles.filters}>
        <Pressable
          style={[styles.filterPill, filter === 'ongoing' && styles.filterPillActive]}
          onPress={() => setFilter('ongoing')}
        >
          <Text style={[styles.filterText, filter === 'ongoing' && styles.filterTextActive]}>En curso</Text>
        </Pressable>
        <Pressable
          style={[styles.filterPill, filter === 'future' && styles.filterPillActive]}
          onPress={() => setFilter('future')}
        >
          <Text style={[styles.filterText, filter === 'future' && styles.filterTextActive]}>A futuro</Text>
        </Pressable>
        <Pressable
          style={[styles.filterPill, filter === 'history' && styles.filterPillActive]}
          onPress={() => setFilter('history')}
        >
          <Text style={[styles.filterText, filter === 'history' && styles.filterTextActive]}>Concluidas</Text>
        </Pressable>
      </View>

      <TextInput
        style={styles.searchInput}
        value={query}
        onChangeText={setQuery}
        placeholder="Buscar por cliente o producto"
        autoCapitalize="none"
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={filteredRentals}
        keyExtractor={(entry) => entry.rental.id}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={loadData} />}
        ListEmptyComponent={loading ? <ActivityIndicator /> : <Text style={styles.empty}>No hay rentas</Text>}
        contentContainerStyle={filteredRentals.length === 0 ? styles.emptyContainer : undefined}
      />

      <Modal
        visible={!!selectedRental}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedRental(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Detalle de renta</Text>
              <Pressable onPress={() => setSelectedRental(null)}>
                <Text style={styles.modalClose}>Cerrar</Text>
              </Pressable>
            </View>
            {selectedRental ? (
              <View>
                <Text style={styles.modalLabel}>Cliente</Text>
                <Text style={styles.modalValue}>{selectedRental.customerName}</Text>

                <Text style={styles.modalLabel}>Teléfono</Text>
                <Text style={styles.modalValue}>{selectedRental.customerPhone}</Text>

                <Text style={styles.modalLabel}>Dirección</Text>
                <Text style={styles.modalValue}>{selectedRental.customerAddress}</Text>

                {selectedRental.package && (
                  <>
                    <Text style={styles.modalLabel}>Paquete</Text>
                    <View style={styles.packageInfo}>
                      <Text style={styles.packageName}>📦 {selectedRental.package.name}</Text>
                      <Text style={styles.packageDescription}>{selectedRental.package.description}</Text>
                      <Text style={styles.packageCapacity}>👥 {selectedRental.package.capacity} personas</Text>
                    </View>
                  </>
                )}

                <View style={styles.modalRow}>
                  <View style={styles.modalColumn}>
                    <Text style={styles.modalLabel}>Renta</Text>
                    <Text style={styles.modalValue}>{formatDate(selectedRental.rentalDate)}</Text>
                  </View>
                  <View style={styles.modalColumn}>
                    <Text style={styles.modalLabel}>Entrega</Text>
                    <Text style={styles.modalValue}>{formatDate(selectedRental.returnDate)}</Text>
                  </View>
                </View>

                <Text style={styles.modalLabel}>Productos</Text>
                {selectedRental.items.map((item) => {
                  const isCancelled = !!item.cancelledAt;
                  const isReturned = !!item.returnedAt;
                  const canCancel = (selectedMeta?.isFuture ?? false) && !isCancelled && !isReturned;
                  const canReturn = !(selectedMeta?.isFuture ?? false) && !isCancelled && !isReturned;
                  return (
                    <View key={item.id} style={styles.modalItemRow}>
                      <View style={styles.modalItemInfo}>
                        <Text style={styles.modalValue}>{getProductName(item.productId)}</Text>
                        <Text style={styles.modalSmall}>Cantidad: {item.quantity}</Text>
                        <Text style={styles.modalSmall}>Monto: $ {item.itemAmount}</Text>
                        {isReturned ? <Text style={styles.statusDelivered}>Entregado</Text> : null}
                        {isCancelled ? <Text style={styles.statusCancelled}>Cancelado</Text> : null}
                      </View>
                      <View style={styles.modalItemActions}>
                        {canReturn ? (
                          <Pressable style={styles.modalPrimary} onPress={() => handleReturnItem(item.id)}>
                            <Text style={styles.modalPrimaryText}>Entregar</Text>
                          </Pressable>
                        ) : null}
                        {canCancel ? (
                          <Pressable style={styles.modalDanger} onPress={() => handleCancelItem(item.id)}>
                            <Text style={styles.modalDangerText}>Cancelar</Text>
                          </Pressable>
                        ) : null}
                      </View>
                    </View>
                  );
                })}

                <View style={styles.modalRow}>
                  <View style={styles.modalColumn}>
                    <Text style={styles.modalLabel}>Envío</Text>
                    <Text style={styles.modalValue}>$ {selectedRental.shippingAmount}</Text>
                  </View>
                  <View style={styles.modalColumn}>
                    <Text style={styles.modalLabel}>Total</Text>
                    <Text style={styles.modalValue}>
                      $ {selectedRental.items.reduce((sum, line) => sum + line.itemAmount, 0) + selectedRental.shippingAmount}
                    </Text>
                  </View>
                </View>

                {/* Botones de compartir */}
                <View style={styles.shareButtons}>
                  <TouchableOpacity
                    style={[styles.shareButton, styles.pdfButton]}
                    onPress={() => handleGeneratePDF(selectedRental)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.shareButtonText}>📄 Generar PDF</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.shareButton, styles.whatsappButton]}
                    onPress={() => handleShareWhatsApp(selectedRental)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.shareButtonText}>💬 WhatsApp</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : null}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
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
  filters: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: '#d1d5db',
    marginRight: 8,
  },
  filterPillActive: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  filterText: {
    fontWeight: '600',
    color: '#111827',
  },
  filterTextActive: {
    color: '#fff',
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
    marginBottom: 6,
  },
  cardTitleContainer: {
    flex: 1,
    marginRight: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  packageBadge: {
    fontSize: 11,
    color: '#0f766e',
    fontWeight: '600',
    marginTop: 2,
  },
  badge: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 9999,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  badgeOngoing: {
    backgroundColor: '#dcfce7',
    color: '#16a34a',
  },
  badgeFuture: {
    backgroundColor: '#e0f2fe',
    color: '#0284c7',
  },
  badgeHistory: {
    backgroundColor: '#e2e8f0',
    color: '#475569',
  },
  customer: {
    fontWeight: '600',
    marginBottom: 4,
  },
  detail: {
    color: '#4b5563',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  amount: {
    fontWeight: '700',
    color: '#0f172a',
  },
  tapHint: {
    marginTop: 10,
    color: '#64748b',
    fontSize: 12,
  },
  empty: {
    textAlign: 'center',
    marginTop: 24,
    color: '#6b7280',
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  modalClose: {
    color: '#2563eb',
    fontWeight: '600',
  },
  modalLabel: {
    fontSize: 12,
    textTransform: 'uppercase',
    color: '#6b7280',
    marginTop: 8,
  },
  modalValue: {
    fontSize: 15,
    color: '#111827',
    marginTop: 2,
  },
  packageInfo: {
    backgroundColor: '#f0fdf4',
    borderRadius: 8,
    padding: 12,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  packageName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#166534',
    marginBottom: 4,
  },
  packageDescription: {
    fontSize: 13,
    color: '#15803d',
    marginBottom: 4,
  },
  packageCapacity: {
    fontSize: 12,
    color: '#16a34a',
    fontWeight: '600',
  },
  modalSmall: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  modalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
    marginTop: 12,
  },
  modalColumn: {
    flex: 1,
  },
  modalItemRow: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#f8fafc',
  },
  modalItemInfo: {
    marginBottom: 8,
  },
  modalItemActions: {
    flexDirection: 'row',
    gap: 8,
  },
  modalPrimary: {
    backgroundColor: '#16a34a',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalPrimaryText: {
    color: '#fff',
    fontWeight: '700',
  },
  modalDanger: {
    backgroundColor: '#dc2626',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalDangerText: {
    color: '#fff',
    fontWeight: '700',
  },
  statusDelivered: {
    marginTop: 6,
    color: '#16a34a',
    fontWeight: '600',
  },
  statusCancelled: {
    marginTop: 6,
    color: '#dc2626',
    fontWeight: '600',
  },
  shareButtons: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 12,
  },
  shareButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  pdfButton: {
    backgroundColor: '#dc2626',
  },
  whatsappButton: {
    backgroundColor: '#25D366',
  },
  shareButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15,
  },
});
