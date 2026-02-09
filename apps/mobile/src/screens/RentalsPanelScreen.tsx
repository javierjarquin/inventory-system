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
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fetchProducts } from '../api/products';
import { addPayment, cancelRentalItem, fetchRentals, markRentalItemReturned, updateDeposit } from '../api/rentals';
import { DepositStatus, Payment, PaymentMethod, Product, Rental, RentalItem } from '../api/types';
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
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [newPaymentAmount, setNewPaymentAmount] = useState('');
  const [newPaymentMethod, setNewPaymentMethod] = useState<PaymentMethod>('CASH');
  const [newPaymentNotes, setNewPaymentNotes] = useState('');
  const [submittingPayment, setSubmittingPayment] = useState(false);

  const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
    { value: 'CASH', label: 'Efectivo' },
    { value: 'TRANSFER', label: 'Transferencia' },
    { value: 'CARD', label: 'Tarjeta' },
    { value: 'DEPOSIT', label: 'Depósito' },
  ];

  const DEPOSIT_STATUS_LABELS: Record<DepositStatus, string> = {
    HELD: 'Retenido',
    RETURNED: 'Devuelto',
    DEDUCTED: 'Deducido',
  };

  const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
    CASH: 'Efectivo',
    TRANSFER: 'Transferencia',
    CARD: 'Tarjeta',
    DEPOSIT: 'Depósito',
    PENDING: 'Pendiente',
  };

  const getRentalFinancials = (rental: Rental) => {
    const totalAmount = rental.items.reduce((sum, item) => sum + item.itemAmount, 0) + rental.shippingAmount;
    const totalPaid = (rental.payments ?? []).reduce((sum, p) => sum + p.amount, 0);
    const balance = totalAmount - totalPaid;
    const status: 'PAID' | 'PARTIAL' | 'PENDING' = balance === 0 ? 'PAID' : totalPaid > 0 ? 'PARTIAL' : 'PENDING';
    return { totalAmount, totalPaid, balance, status };
  };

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

  const handleAddPayment = async () => {
    if (!selectedRental) return;
    const amount = Math.trunc(Number(newPaymentAmount));
    if (!Number.isFinite(amount) || amount <= 0) {
      Alert.alert('Monto inválido', 'Ingresa un monto válido mayor a 0');
      return;
    }
    try {
      setSubmittingPayment(true);
      await addPayment(selectedRental.id, {
        amount,
        paymentMethod: newPaymentMethod,
        notes: newPaymentNotes.trim() || undefined,
      });
      setShowPaymentForm(false);
      setNewPaymentAmount('');
      setNewPaymentMethod('CASH');
      setNewPaymentNotes('');
      const [freshRentals] = await Promise.all([fetchRentals(), loadData()]);
      const updated = freshRentals.find((r) => r.id === selectedRental.id);
      if (updated) setSelectedRental(updated);
      Alert.alert('Pago registrado', `Se registró un pago de $${amount}`);
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err, 'No se pudo registrar el pago'));
    } finally {
      setSubmittingPayment(false);
    }
  };

  const handleDepositAction = (action: DepositStatus) => {
    if (!selectedRental) return;
    if (action === 'DEDUCTED') {
      Alert.prompt
        ? Alert.prompt('Razón de deducción', 'Describe por qué se deduce el depósito', async (reason) => {
            if (!reason?.trim()) return;
            try {
              await updateDeposit(selectedRental.id, { status: 'DEDUCTED', deductionReason: reason.trim() });
              Alert.alert('Depósito deducido', 'El depósito fue marcado como deducido');
              await loadData();
              setSelectedRental(null);
            } catch (err) {
              Alert.alert('Error', getErrorMessage(err, 'No se pudo actualizar el depósito'));
            }
          })
        : Alert.alert('Deducir depósito', '¿Deseas deducir el depósito de garantía?', [
            { text: 'Cancelar', style: 'cancel' },
            {
              text: 'Deducir',
              style: 'destructive',
              onPress: async () => {
                try {
                  await updateDeposit(selectedRental.id, { status: 'DEDUCTED', deductionReason: 'Deducción por daños/faltantes' });
                  Alert.alert('Depósito deducido', 'El depósito fue marcado como deducido');
                  await loadData();
                  setSelectedRental(null);
                } catch (err) {
                  Alert.alert('Error', getErrorMessage(err, 'No se pudo actualizar el depósito'));
                }
              },
            },
          ]);
    } else {
      Alert.alert('Devolver depósito', `¿Devolver el depósito de $${selectedRental.depositAmount}?`, [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Devolver',
          onPress: async () => {
            try {
              await updateDeposit(selectedRental.id, { status: 'RETURNED' });
              Alert.alert('Depósito devuelto', 'El depósito fue marcado como devuelto');
              await loadData();
              setSelectedRental(null);
            } catch (err) {
              Alert.alert('Error', getErrorMessage(err, 'No se pudo actualizar el depósito'));
            }
          },
        },
      ]);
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
    const { totalAmount, totalPaid, balance, status } = getRentalFinancials(rental);
    const badgeLabel = isHistory ? 'Concluida' : isFuture ? 'Futura' : 'En curso';
    const paymentLabel = status === 'PAID' ? 'Pagado' : status === 'PARTIAL' ? 'Parcial' : 'Pendiente';

    return (
      <Pressable style={styles.card} onPress={() => { setSelectedRental(rental); setShowPaymentForm(false); }}>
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
        <View style={styles.row}>
          <Text style={[
            styles.paymentBadge,
            status === 'PAID' ? styles.paymentPaid : status === 'PARTIAL' ? styles.paymentPartial : styles.paymentPending,
          ]}>
            {paymentLabel}
          </Text>
          {balance > 0 && <Text style={styles.balanceText}>Saldo: $ {balance}</Text>}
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
              <Pressable onPress={() => { setSelectedRental(null); setShowPaymentForm(false); }}>
                <Text style={styles.modalClose}>Cerrar</Text>
              </Pressable>
            </View>
            {selectedRental ? (
              <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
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

                {/* Resumen financiero */}
                {(() => {
                  const fin = getRentalFinancials(selectedRental);
                  const statusLabel = fin.status === 'PAID' ? 'Pagado' : fin.status === 'PARTIAL' ? 'Parcial' : 'Pendiente';
                  return (
                    <View style={styles.financialBox}>
                      <Text style={styles.financialTitle}>Resumen financiero</Text>
                      <View style={styles.financialRow}>
                        <Text style={styles.financialLabel}>Envío</Text>
                        <Text style={styles.financialValue}>$ {selectedRental.shippingAmount}</Text>
                      </View>
                      <View style={styles.financialRow}>
                        <Text style={styles.financialLabel}>Total</Text>
                        <Text style={styles.financialValue}>$ {fin.totalAmount}</Text>
                      </View>
                      <View style={styles.financialRow}>
                        <Text style={styles.financialLabel}>Pagado</Text>
                        <Text style={[styles.financialValue, { color: '#16a34a' }]}>$ {fin.totalPaid}</Text>
                      </View>
                      <View style={[styles.financialRow, styles.financialRowTotal]}>
                        <Text style={styles.financialTotalLabel}>Saldo</Text>
                        <Text style={[styles.financialTotalValue, fin.balance <= 0 && { color: '#16a34a' }]}>
                          $ {Math.max(fin.balance, 0)}
                        </Text>
                      </View>
                      <Text style={[
                        styles.paymentStatusBadge,
                        fin.status === 'PAID' ? styles.paymentPaid : fin.status === 'PARTIAL' ? styles.paymentPartial : styles.paymentPending,
                      ]}>
                        {statusLabel}
                      </Text>
                    </View>
                  );
                })()}

                {/* Depósito de garantía */}
                {selectedRental.depositAmount > 0 && (
                  <View style={styles.depositBox}>
                    <Text style={styles.depositTitle}>Depósito de garantía</Text>
                    <View style={styles.financialRow}>
                      <Text style={styles.financialLabel}>Monto</Text>
                      <Text style={styles.financialValue}>$ {selectedRental.depositAmount}</Text>
                    </View>
                    <View style={styles.financialRow}>
                      <Text style={styles.financialLabel}>Estado</Text>
                      <Text style={styles.financialValue}>
                        {selectedRental.depositStatus ? DEPOSIT_STATUS_LABELS[selectedRental.depositStatus] : 'Sin estado'}
                      </Text>
                    </View>
                    {selectedRental.depositDeductionReason && (
                      <Text style={styles.depositReason}>Razón: {selectedRental.depositDeductionReason}</Text>
                    )}
                    {selectedRental.depositStatus === 'HELD' && (
                      <View style={styles.depositActions}>
                        <Pressable style={styles.depositReturn} onPress={() => handleDepositAction('RETURNED')}>
                          <Text style={styles.depositActionText}>Devolver</Text>
                        </Pressable>
                        <Pressable style={styles.depositDeduct} onPress={() => handleDepositAction('DEDUCTED')}>
                          <Text style={styles.depositActionText}>Deducir</Text>
                        </Pressable>
                      </View>
                    )}
                  </View>
                )}

                {/* Historial de pagos */}
                {(selectedRental.payments ?? []).length > 0 && (
                  <View style={styles.paymentsSection}>
                    <Text style={styles.financialTitle}>Historial de pagos</Text>
                    {(selectedRental.payments ?? []).map((payment) => (
                      <View key={payment.id} style={styles.paymentRow}>
                        <View>
                          <Text style={styles.paymentAmount}>$ {payment.amount}</Text>
                          <Text style={styles.paymentDetail}>
                            {PAYMENT_METHOD_LABELS[payment.paymentMethod]} - {formatDate(payment.createdAt)}
                          </Text>
                          {payment.notes && <Text style={styles.paymentNotes}>{payment.notes}</Text>}
                        </View>
                      </View>
                    ))}
                  </View>
                )}

                {/* Agregar pago */}
                {getRentalFinancials(selectedRental).balance > 0 && (
                  showPaymentForm ? (
                    <View style={styles.addPaymentForm}>
                      <Text style={styles.financialTitle}>Nuevo pago</Text>
                      <TextInput
                        style={styles.paymentInput}
                        value={newPaymentAmount}
                        onChangeText={setNewPaymentAmount}
                        keyboardType="numeric"
                        placeholder="Monto"
                      />
                      <View style={styles.methodRowModal}>
                        {PAYMENT_METHODS.map((m) => (
                          <Pressable
                            key={m.value}
                            style={[styles.methodChip, newPaymentMethod === m.value && styles.methodChipActive]}
                            onPress={() => setNewPaymentMethod(m.value)}
                          >
                            <Text style={[styles.methodChipText, newPaymentMethod === m.value && styles.methodChipTextActive]}>
                              {m.label}
                            </Text>
                          </Pressable>
                        ))}
                      </View>
                      <TextInput
                        style={styles.paymentInput}
                        value={newPaymentNotes}
                        onChangeText={setNewPaymentNotes}
                        placeholder="Notas (opcional)"
                      />
                      <View style={styles.paymentFormActions}>
                        <Pressable style={styles.paymentFormCancel} onPress={() => setShowPaymentForm(false)}>
                          <Text style={styles.paymentFormCancelText}>Cancelar</Text>
                        </Pressable>
                        <Pressable
                          style={[styles.paymentFormSubmit, submittingPayment && { opacity: 0.7 }]}
                          onPress={handleAddPayment}
                          disabled={submittingPayment}
                        >
                          <Text style={styles.paymentFormSubmitText}>
                            {submittingPayment ? 'Guardando...' : 'Registrar pago'}
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  ) : (
                    <Pressable style={styles.addPaymentButton} onPress={() => setShowPaymentForm(true)}>
                      <Text style={styles.addPaymentButtonText}>+ Agregar pago</Text>
                    </Pressable>
                  )
                )}

                {/* Botones de compartir */}
                <View style={styles.shareButtons}>
                  <TouchableOpacity
                    style={[styles.shareButton, styles.pdfButton]}
                    onPress={() => handleGeneratePDF(selectedRental)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.shareButtonText}>📄 PDF</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.shareButton, styles.whatsappButton]}
                    onPress={() => handleShareWhatsApp(selectedRental)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.shareButtonText}>💬 WhatsApp</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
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
  modalScroll: {
    maxHeight: 500,
  },
  paymentBadge: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 9999,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    overflow: 'hidden',
  },
  paymentPaid: {
    backgroundColor: '#dcfce7',
    color: '#16a34a',
  },
  paymentPartial: {
    backgroundColor: '#fef3c7',
    color: '#d97706',
  },
  paymentPending: {
    backgroundColor: '#fee2e2',
    color: '#dc2626',
  },
  balanceText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#dc2626',
  },
  financialBox: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 12,
    padding: 14,
    marginTop: 14,
  },
  financialTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  financialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  financialRowTotal: {
    borderTopWidth: 1,
    borderTopColor: '#86efac',
    marginTop: 6,
    paddingTop: 8,
  },
  financialLabel: {
    fontSize: 13,
    color: '#374151',
  },
  financialValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
  },
  financialTotalLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  financialTotalValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#dc2626',
  },
  paymentStatusBadge: {
    alignSelf: 'flex-start',
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: 9999,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginTop: 8,
    overflow: 'hidden',
  },
  depositBox: {
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    borderRadius: 12,
    padding: 14,
    marginTop: 12,
  },
  depositTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1e40af',
    marginBottom: 8,
  },
  depositReason: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
    fontStyle: 'italic',
  },
  depositActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  depositReturn: {
    backgroundColor: '#16a34a',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  depositDeduct: {
    backgroundColor: '#dc2626',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  depositActionText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  paymentsSection: {
    marginTop: 12,
  },
  paymentRow: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 6,
  },
  paymentAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  paymentDetail: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  paymentNotes: {
    fontSize: 12,
    color: '#6b7280',
    fontStyle: 'italic',
    marginTop: 2,
  },
  addPaymentButton: {
    backgroundColor: '#0f766e',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
  },
  addPaymentButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  addPaymentForm: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 14,
    marginTop: 12,
  },
  paymentInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#fff',
    marginBottom: 10,
  },
  methodRowModal: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  methodChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#fff',
  },
  methodChipActive: {
    backgroundColor: '#0f766e',
    borderColor: '#0f766e',
  },
  methodChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  methodChipTextActive: {
    color: '#fff',
  },
  paymentFormActions: {
    flexDirection: 'row',
    gap: 8,
  },
  paymentFormCancel: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    alignItems: 'center',
  },
  paymentFormCancelText: {
    fontWeight: '600',
    color: '#374151',
  },
  paymentFormSubmit: {
    flex: 1,
    backgroundColor: '#0f766e',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  paymentFormSubmitText: {
    color: '#fff',
    fontWeight: '700',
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
