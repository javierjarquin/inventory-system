import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fetchPackages } from '../api/packages';
import { createRental } from '../api/rentals';
import { fetchStock } from '../api/stock';
import { Package, PaymentMethod, StockRecord } from '../api/types';
import { DateInput } from '../components/DateInput';
import { PackagePicker } from '../components/PackagePicker';
import { ProductPicker } from '../components/ProductPicker';
import { getErrorMessage } from '../api/errors';

type DraftItem = {
  productId: string;
  quantity: number;
  itemAmount: number;
};

export const CreateRentalScreen = () => {
  const [packages, setPackages] = useState<Package[]>([]);
  const [selectedPackageId, setSelectedPackageId] = useState<string>('');
  const [products, setProducts] = useState<StockRecord[]>([]);
  const [productId, setProductId] = useState<string>('');
  const [itemQuantity, setItemQuantity] = useState('');
  const [itemAmount, setItemAmount] = useState('');
  const [items, setItems] = useState<DraftItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [rentalDate, setRentalDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [shippingAmount, setShippingAmount] = useState('');
  const [depositAmount, setDepositAmount] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const productMap = useMemo(() => new Map(products.map((product) => [product.id, product])), [products]);
  const selectedProduct = useMemo(() => productMap.get(productId), [productMap, productId]);

  const loadProducts = useCallback(async () => {
    try {
      setLoadingProducts(true);
      const data = await fetchStock();
      setProducts(data.filter((product) => product.isActive));
    } catch (error) {
      Alert.alert('Error', getErrorMessage(error, 'No se pudieron cargar los productos activos'));
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  const loadPackages = useCallback(async () => {
    try {
      const data = await fetchPackages();
      setPackages(data);
    } catch (error) {
      Alert.alert('Error', getErrorMessage(error, 'No se pudieron cargar los paquetes'));
    }
  }, []);

  const handlePackageSelect = useCallback(
    (packageId: string) => {
      const pkg = packages.find((p) => p.id === packageId);
      if (!pkg) return;

      setSelectedPackageId(packageId);

      // Auto-llenar items con los productos del paquete
      const newItems: DraftItem[] = pkg.items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        itemAmount: 0, // El usuario puede ajustar después
      }));

      setItems(newItems);

      // Sugerir el precio del paquete como monto total
      Alert.alert(
        'Paquete seleccionado',
        `Se agregaron los productos del "${pkg.name}". Precio sugerido: $${pkg.price}. Puedes ajustar los montos individuales.`,
      );
    },
    [packages],
  );

  useFocusEffect(
    useCallback(() => {
      loadProducts();
      loadPackages();
    }, [loadProducts, loadPackages]),
  );

  const handleAddItem = () => {
    if (!productId) {
      Alert.alert('Producto requerido', 'Selecciona un producto');
      return;
    }

    const parsedQuantity = Math.trunc(Number(itemQuantity));
    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
      Alert.alert('Cantidad inválida', 'Ingresa una cantidad válida');
      return;
    }

    const parsedAmount = Math.trunc(Number(itemAmount));
    if (!Number.isFinite(parsedAmount) || parsedAmount < 0) {
      Alert.alert('Monto inválido', 'Ingresa un monto válido');
      return;
    }

    if (items.some((item) => item.productId === productId)) {
      Alert.alert('Producto duplicado', 'Ese producto ya fue agregado');
      return;
    }

    setItems((prev) => [
      ...prev,
      {
        productId,
        quantity: parsedQuantity,
        itemAmount: parsedAmount,
      },
    ]);

    setProductId('');
    setItemQuantity('');
    setItemAmount('');
  };

  const handleRemoveItem = (removeId: string) => {
    setItems((prev) => prev.filter((item) => item.productId !== removeId));
  };

  const itemsTotal = items.reduce((sum, item) => sum + item.itemAmount, 0);
  const parsedShipping = Math.trunc(Number(shippingAmount));
  const shippingValue = Number.isFinite(parsedShipping) ? parsedShipping : 0;
  const totalAmount = itemsTotal + shippingValue;

  const parsedDeposit = Math.trunc(Number(depositAmount));
  const depositValue = Number.isFinite(parsedDeposit) && parsedDeposit > 0 ? parsedDeposit : 0;
  const parsedPayment = Math.trunc(Number(paymentAmount));
  const paymentValue = Number.isFinite(parsedPayment) && parsedPayment > 0 ? parsedPayment : 0;
  const balance = totalAmount - paymentValue;

  const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
    { value: 'CASH', label: 'Efectivo' },
    { value: 'TRANSFER', label: 'Transferencia' },
    { value: 'CARD', label: 'Tarjeta' },
    { value: 'DEPOSIT', label: 'Depósito' },
  ];

  const handleSubmit = async () => {
    if (items.length === 0) {
      Alert.alert('Productos requeridos', 'Agrega al menos un producto');
      return;
    }

    const trimmedName = customerName.trim();
    const trimmedAddress = customerAddress.trim();
    const trimmedPhone = customerPhone.trim();
    const trimmedRentalDate = rentalDate.trim();
    const trimmedReturnDate = returnDate.trim();

    if (!trimmedName) {
      Alert.alert('Cliente requerido', 'Ingresa el nombre del cliente');
      return;
    }

    if (!trimmedAddress) {
      Alert.alert('Dirección requerida', 'Ingresa la dirección del cliente');
      return;
    }

    if (!trimmedPhone) {
      Alert.alert('Teléfono requerido', 'Ingresa el número de teléfono');
      return;
    }

    if (!trimmedRentalDate) {
      Alert.alert('Fecha requerida', 'Ingresa la fecha de renta (YYYY-MM-DD)');
      return;
    }

    if (!trimmedReturnDate) {
      Alert.alert('Fecha requerida', 'Ingresa la fecha de entrega (YYYY-MM-DD)');
      return;
    }

    const rentalDateValue = new Date(trimmedRentalDate);
    const returnDateValue = new Date(trimmedReturnDate);
    if (Number.isNaN(rentalDateValue.getTime()) || Number.isNaN(returnDateValue.getTime())) {
      Alert.alert('Fechas inválidas', 'Usa el formato YYYY-MM-DD');
      return;
    }

    if (returnDateValue < rentalDateValue) {
      Alert.alert('Fechas inválidas', 'La fecha de entrega debe ser posterior a la renta');
      return;
    }

    if (!Number.isFinite(parsedShipping) || parsedShipping < 0) {
      Alert.alert('Monto inválido', 'Ingresa un monto de envío válido');
      return;
    }

    try {
      setSubmitting(true);
      await createRental({
        customerName: trimmedName,
        customerAddress: trimmedAddress,
        customerPhone: trimmedPhone,
        rentalDate: trimmedRentalDate,
        returnDate: trimmedReturnDate,
        shippingAmount: parsedShipping,
        packageId: selectedPackageId || undefined,
        items,
        depositAmount: depositValue || undefined,
        initialPayment: paymentValue > 0
          ? { amount: paymentValue, paymentMethod, notes: paymentNotes.trim() || undefined }
          : undefined,
      });

      Alert.alert('Renta registrada', 'La renta fue guardada correctamente');
      setSelectedPackageId('');
      setItems([]);
      setProductId('');
      setItemQuantity('');
      setItemAmount('');
      setCustomerName('');
      setCustomerAddress('');
      setCustomerPhone('');
      setRentalDate('');
      setReturnDate('');
      setShippingAmount('');
      setDepositAmount('');
      setPaymentAmount('');
      setPaymentMethod('CASH');
      setPaymentNotes('');
    } catch (error) {
      Alert.alert('Error', getErrorMessage(error, 'No se pudo registrar la renta'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.titleRow}>
            <Image source={require('../../assets/icon.png')} style={styles.logo} />
            <Text style={styles.title}>Rentas</Text>
          </View>
          <Text style={styles.subtitle}>Registra una nueva renta</Text>

          {packages.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Paquetes</Text>
              <Text style={styles.sectionSubtitle}>Selecciona un paquete predefinido o agrega productos individuales</Text>
              <PackagePicker
                packages={packages}
                selectedId={selectedPackageId}
                onSelect={handlePackageSelect}
              />
            </>
          )}

          <Text style={styles.sectionTitle}>Productos individuales</Text>
          <ProductPicker
            products={products}
            value={productId}
            label="Producto"
            placeholder={loadingProducts ? 'Cargando...' : 'Selecciona un producto'}
            onChange={setProductId}
          />

          {selectedProduct && (
            <View style={styles.stockIndicator}>
              <Text style={styles.stockLabel}>Stock disponible:</Text>
              <Text style={[styles.stockValue, selectedProduct.stock === 0 && styles.stockZero]}>
                {selectedProduct.stock} {selectedProduct.unit}
              </Text>
            </View>
          )}

          <View style={styles.field}>
            <Text style={styles.label}>Cantidad</Text>
            <TextInput
              style={styles.input}
              value={itemQuantity}
              onChangeText={setItemQuantity}
              keyboardType="numeric"
              placeholder="0"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Monto del producto</Text>
            <TextInput
              style={styles.input}
              value={itemAmount}
              onChangeText={setItemAmount}
              keyboardType="numeric"
              placeholder="0"
            />
          </View>

          <Pressable style={styles.addButton} onPress={handleAddItem}>
            <Text style={styles.addButtonText}>Agregar producto</Text>
          </Pressable>

          {items.length ? (
            <View style={styles.itemsList}>
              {items.map((item) => {
                const product = productMap.get(item.productId);
                return (
                  <View key={item.productId} style={styles.itemRow}>
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemTitle}>{product?.name ?? 'Producto'}</Text>
                      <Text style={styles.itemDetail}>Cantidad: {item.quantity}</Text>
                    </View>
                    <View style={styles.itemRight}>
                      <Text style={styles.itemAmount}>$ {item.itemAmount}</Text>
                      <Pressable onPress={() => handleRemoveItem(item.productId)}>
                        <Text style={styles.removeText}>Eliminar</Text>
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </View>
          ) : (
            <Text style={styles.emptyText}>Aún no agregas productos</Text>
          )}

          <View style={styles.field}>
            <Text style={styles.label}>Envío</Text>
            <TextInput
              style={styles.input}
              value={shippingAmount}
              onChangeText={setShippingAmount}
              keyboardType="numeric"
              placeholder="0"
            />
          </View>

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>$ {totalAmount}</Text>
          </View>

          <Text style={styles.sectionTitle}>Pago</Text>
          <Text style={styles.sectionSubtitle}>Configura el depósito de garantía y anticipo</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Depósito de garantía</Text>
            <TextInput
              style={styles.input}
              value={depositAmount}
              onChangeText={setDepositAmount}
              keyboardType="numeric"
              placeholder="0 (opcional)"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Anticipo / Pago inicial</Text>
            <TextInput
              style={styles.input}
              value={paymentAmount}
              onChangeText={setPaymentAmount}
              keyboardType="numeric"
              placeholder="0 (opcional)"
            />
          </View>

          {paymentValue > 0 && (
            <>
              <Text style={styles.label}>Método de pago</Text>
              <View style={styles.methodRow}>
                {PAYMENT_METHODS.map((m) => (
                  <Pressable
                    key={m.value}
                    style={[styles.methodChip, paymentMethod === m.value && styles.methodChipActive]}
                    onPress={() => setPaymentMethod(m.value)}
                  >
                    <Text style={[styles.methodChipText, paymentMethod === m.value && styles.methodChipTextActive]}>
                      {m.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Notas del pago (opcional)</Text>
                <TextInput
                  style={styles.input}
                  value={paymentNotes}
                  onChangeText={setPaymentNotes}
                  placeholder="Ej. Pagó con billete de 500"
                />
              </View>
            </>
          )}

          <View style={styles.summaryBox}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total de renta</Text>
              <Text style={styles.summaryValue}>$ {totalAmount}</Text>
            </View>
            {depositValue > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Depósito de garantía</Text>
                <Text style={styles.summaryValue}>$ {depositValue}</Text>
              </View>
            )}
            {paymentValue > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Anticipo</Text>
                <Text style={[styles.summaryValue, { color: '#16a34a' }]}>- $ {paymentValue}</Text>
              </View>
            )}
            <View style={[styles.summaryRow, styles.summaryRowTotal]}>
              <Text style={styles.summaryTotalLabel}>Saldo pendiente</Text>
              <Text style={[styles.summaryTotalValue, balance <= 0 && { color: '#16a34a' }]}>
                $ {Math.max(balance, 0)}
              </Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Cliente</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Nombre del cliente</Text>
            <TextInput
              style={styles.input}
              value={customerName}
              onChangeText={setCustomerName}
              placeholder="Nombre y apellido"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Dirección</Text>
            <TextInput
              style={styles.input}
              value={customerAddress}
              onChangeText={setCustomerAddress}
              placeholder="Dirección completa"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Teléfono</Text>
            <TextInput
              style={styles.input}
              value={customerPhone}
              onChangeText={setCustomerPhone}
              placeholder="Ej. 55 1234 5678"
              keyboardType="phone-pad"
            />
          </View>

          <DateInput
            label="Fecha de renta"
            value={rentalDate}
            onChange={setRentalDate}
          />

          <DateInput
            label="Fecha de entrega"
            value={returnDate}
            onChange={setReturnDate}
            minDate={rentalDate}
          />

          <Pressable style={[styles.button, submitting && styles.buttonDisabled]} onPress={handleSubmit} disabled={submitting}>
            <Text style={styles.buttonText}>{submitting ? 'Guardando...' : 'Registrar renta'}</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  logo: {
    width: 45,
    height: 45,
    marginRight: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
  },
  subtitle: {
    color: '#6b7280',
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
    color: '#111827',
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 12,
  },
  stockIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  stockLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#166534',
    marginRight: 8,
  },
  stockValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#16a34a',
  },
  stockZero: {
    color: '#dc2626',
  },
  field: {
    marginBottom: 16,
  },
  label: {
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#fff',
  },
  addButton: {
    backgroundColor: '#0f766e',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 16,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  itemsList: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  itemInfo: {
    flex: 1,
  },
  itemRight: {
    alignItems: 'flex-end',
  },
  itemTitle: {
    fontWeight: '600',
    color: '#111827',
  },
  itemDetail: {
    color: '#64748b',
    marginTop: 2,
  },
  itemAmount: {
    fontWeight: '700',
    color: '#0f172a',
  },
  removeText: {
    color: '#dc2626',
    marginTop: 4,
    fontWeight: '600',
  },
  emptyText: {
    color: '#6b7280',
    marginBottom: 16,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 16,
  },
  totalLabel: {
    fontWeight: '700',
    color: '#111827',
  },
  totalValue: {
    fontWeight: '700',
    color: '#111827',
  },
  button: {
    backgroundColor: '#0f766e',
    paddingVertical: 14,
    borderRadius: 10,
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 16,
  },
  methodRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
    marginTop: 6,
  },
  methodChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#fff',
  },
  methodChipActive: {
    backgroundColor: '#0f766e',
    borderColor: '#0f766e',
  },
  methodChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  methodChipTextActive: {
    color: '#fff',
  },
  summaryBox: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  summaryRowTotal: {
    borderTopWidth: 1,
    borderTopColor: '#86efac',
    marginTop: 8,
    paddingTop: 10,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#374151',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  summaryTotalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },
  summaryTotalValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#dc2626',
  },
});
