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
import { fetchProducts } from '../api/products';
import { createRental } from '../api/rentals';
import { Product } from '../api/types';
import { ProductPicker } from '../components/ProductPicker';
import { getErrorMessage } from '../api/errors';

type DraftItem = {
  productId: string;
  quantity: number;
  itemAmount: number;
};

export const CreateRentalScreen = () => {
  const [products, setProducts] = useState<Product[]>([]);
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
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const productMap = useMemo(() => new Map(products.map((product) => [product.id, product])), [products]);

  const loadProducts = useCallback(async () => {
    try {
      setLoadingProducts(true);
      const data = await fetchProducts();
      setProducts(data.filter((product) => product.isActive));
    } catch (error) {
      Alert.alert('Error', getErrorMessage(error, 'No se pudieron cargar los productos activos'));
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProducts();
    }, [loadProducts]),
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
        items,
      });

      Alert.alert('Renta registrada', 'La renta fue guardada correctamente');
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

          <Text style={styles.sectionTitle}>Productos</Text>
          <ProductPicker
            products={products}
            value={productId}
            label="Producto"
            placeholder={loadingProducts ? 'Cargando...' : 'Selecciona un producto'}
            onChange={setProductId}
          />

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

          <View style={styles.field}>
            <Text style={styles.label}>Fecha de renta</Text>
            <TextInput
              style={styles.input}
              value={rentalDate}
              onChangeText={setRentalDate}
              placeholder="YYYY-MM-DD"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Fecha de entrega</Text>
            <TextInput
              style={styles.input}
              value={returnDate}
              onChangeText={setReturnDate}
              placeholder="YYYY-MM-DD"
              autoCapitalize="none"
            />
          </View>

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
});
