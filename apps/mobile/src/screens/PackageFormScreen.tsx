import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
import { getErrorMessage } from '../api/errors';
import { createPackage, updatePackage } from '../api/packages';
import { fetchProducts } from '../api/products';
import { Package, Product } from '../api/types';
import { RootStackParamList } from '../navigation/types';

type PackageFormRouteProp = RouteProp<RootStackParamList, 'PackageForm'>;
type PackageFormNavigation = NativeStackNavigationProp<RootStackParamList>;

interface PackageItemForm {
  productId: string;
  productName: string;
  quantity: number;
}

export const PackageFormScreen = () => {
  const navigation = useNavigation<PackageFormNavigation>();
  const route = useRoute<PackageFormRouteProp>();
  const packageToEdit = route.params?.package;
  const isEditMode = !!packageToEdit;

  const [name, setName] = useState(packageToEdit?.name || '');
  const [description, setDescription] = useState(packageToEdit?.description || '');
  const [price, setPrice] = useState(packageToEdit?.price?.toString() || '');
  const [capacity, setCapacity] = useState(packageToEdit?.capacity?.toString() || '');
  const [items, setItems] = useState<PackageItemForm[]>([]);

  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [itemQuantity, setItemQuantity] = useState('1');

  const [loading, setLoading] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    if (packageToEdit?.items) {
      const formItems: PackageItemForm[] = packageToEdit.items.map((item) => ({
        productId: item.productId,
        productName: item.product.name,
        quantity: item.quantity,
      }));
      setItems(formItems);
    }
  }, [packageToEdit]);

  const loadProducts = useCallback(async () => {
    try {
      setLoadingProducts(true);
      const data = await fetchProducts();
      setProducts(data.filter((p) => p.isActive));
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err, 'No se pudieron cargar los productos'));
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleAddItem = () => {
    if (!selectedProductId) {
      Alert.alert('Error', 'Selecciona un producto');
      return;
    }
    const qty = parseInt(itemQuantity, 10);
    if (isNaN(qty) || qty < 1) {
      Alert.alert('Error', 'La cantidad debe ser al menos 1');
      return;
    }

    const product = products.find((p) => p.id === selectedProductId);
    if (!product) return;

    const existingIndex = items.findIndex((item) => item.productId === selectedProductId);
    if (existingIndex >= 0) {
      const updated = [...items];
      updated[existingIndex].quantity += qty;
      setItems(updated);
    } else {
      setItems([...items, { productId: product.id, productName: product.name, quantity: qty }]);
    }

    setItemQuantity('1');
    setSelectedProductId('');
  };

  const handleRemoveItem = (productId: string) => {
    setItems(items.filter((item) => item.productId !== productId));
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'El nombre es requerido');
      return;
    }
    const priceNum = parseInt(price, 10);
    if (isNaN(priceNum) || priceNum < 0) {
      Alert.alert('Error', 'El precio debe ser un número válido');
      return;
    }
    const capacityNum = parseInt(capacity, 10);
    if (isNaN(capacityNum) || capacityNum < 1) {
      Alert.alert('Error', 'La capacidad debe ser al menos 1');
      return;
    }
    if (items.length === 0) {
      Alert.alert('Error', 'Agrega al menos un producto al paquete');
      return;
    }

    try {
      setLoading(true);
      const payload = {
        name: name.trim(),
        description: description.trim() || undefined,
        price: priceNum,
        capacity: capacityNum,
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      };

      if (isEditMode && packageToEdit) {
        await updatePackage(packageToEdit.id, payload);
        Alert.alert('Éxito', 'Paquete actualizado correctamente');
      } else {
        await createPackage(payload);
        Alert.alert('Éxito', 'Paquete creado correctamente');
      }
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err, 'No se pudo guardar el paquete'));
    } finally {
      setLoading(false);
    }
  };

  if (loadingProducts) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#0f766e" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={100}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Image source={require('../../assets/icon.png')} style={styles.logo} />
              <Text style={styles.title}>
                {isEditMode ? 'Editar Paquete' : 'Nuevo Paquete'}
              </Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Nombre *</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Ej: Paquete Básico"
              maxLength={100}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Descripción</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Descripción opcional"
              multiline
              numberOfLines={3}
              maxLength={500}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.section, styles.flex]}>
              <Text style={styles.label}>Precio *</Text>
              <TextInput
                style={styles.input}
                value={price}
                onChangeText={setPrice}
                placeholder="0"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.spacing} />

            <View style={[styles.section, styles.flex]}>
              <Text style={styles.label}>Capacidad (personas) *</Text>
              <TextInput
                style={styles.input}
                value={capacity}
                onChangeText={setCapacity}
                placeholder="0"
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Productos incluidos</Text>

            {items.length > 0 && (
              <View style={styles.itemsList}>
                {items.map((item) => (
                  <View key={item.productId} style={styles.itemCard}>
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemName}>{item.productName}</Text>
                      <Text style={styles.itemQuantity}>Cantidad: {item.quantity}</Text>
                    </View>
                    <Pressable
                      style={styles.removeButton}
                      onPress={() => handleRemoveItem(item.productId)}
                    >
                      <Text style={styles.removeButtonText}>✕</Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.addItemContainer}>
              <Text style={styles.label}>Agregar producto</Text>

              <View style={styles.picker}>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.pickerContent}
                >
                  {products.map((product) => (
                    <Pressable
                      key={product.id}
                      style={[
                        styles.productChip,
                        selectedProductId === product.id && styles.productChipSelected,
                      ]}
                      onPress={() => setSelectedProductId(product.id)}
                    >
                      <Text
                        style={[
                          styles.productChipText,
                          selectedProductId === product.id && styles.productChipTextSelected,
                        ]}
                      >
                        {product.name}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.row}>
                <View style={[styles.section, styles.flex]}>
                  <Text style={styles.label}>Cantidad</Text>
                  <TextInput
                    style={styles.input}
                    value={itemQuantity}
                    onChangeText={setItemQuantity}
                    placeholder="1"
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.spacing} />
                <Pressable
                  style={[styles.addButton, !selectedProductId && styles.addButtonDisabled]}
                  onPress={handleAddItem}
                  disabled={!selectedProductId}
                >
                  <Text style={styles.addButtonText}>+ Agregar</Text>
                </Pressable>
              </View>
            </View>
          </View>

          <View style={styles.actions}>
            <Pressable
              style={[styles.submitButton, loading && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitButtonText}>
                  {isEditMode ? 'Actualizar Paquete' : 'Crear Paquete'}
                </Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 20,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 45,
    height: 45,
    marginRight: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: '#111827',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  spacing: {
    width: 12,
  },
  itemsList: {
    marginBottom: 16,
  },
  itemCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#166534',
  },
  itemQuantity: {
    fontSize: 12,
    color: '#15803d',
    marginTop: 2,
  },
  removeButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#dc2626',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  addItemContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  picker: {
    marginBottom: 12,
  },
  pickerContent: {
    paddingVertical: 4,
  },
  productChip: {
    backgroundColor: '#f3f4f6',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  productChipSelected: {
    backgroundColor: '#0f766e',
    borderColor: '#0f766e',
  },
  productChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
  },
  productChipTextSelected: {
    color: '#fff',
  },
  addButton: {
    backgroundColor: '#0f766e',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 120,
  },
  addButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  actions: {
    marginTop: 24,
  },
  submitButton: {
    backgroundColor: '#0f766e',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
