import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createMovement } from '../api/movements';
import { fetchProducts } from '../api/products';
import { MovementType, Product } from '../api/types';
import { ProductPicker } from '../components/ProductPicker';
import { getErrorMessage } from '../api/errors';

const MOVEMENT_TYPES: MovementType[] = ['IN', 'OUT', 'ADJUST'];

export const CreateMovementScreen = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [productId, setProductId] = useState<string>('');
  const [movementType, setMovementType] = useState<MovementType>('IN');
  const [quantity, setQuantity] = useState('');
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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

  const handleSubmit = async () => {
    if (!productId) {
      Alert.alert('Producto requerido', 'Selecciona un producto');
      return;
    }

    const parsedQuantity = Math.trunc(Number(quantity));
    if (!Number.isFinite(parsedQuantity) || parsedQuantity === 0) {
      Alert.alert('Cantidad inválida', 'Ingresa un número válido');
      return;
    }

    if ((movementType === 'IN' || movementType === 'OUT') && parsedQuantity < 0) {
      Alert.alert('Cantidad inválida', 'Las entradas y salidas deben ser mayores a 0');
      return;
    }

    try {
      setSubmitting(true);
      const response = await createMovement({
        productId,
        type: movementType,
        quantity: parsedQuantity,
        reference: reference.trim() || undefined,
        notes: notes.trim() || undefined,
      });

      Alert.alert('Movimiento registrado', `Stock actual: ${response.stock}`);
      setQuantity('');
      setReference('');
      setNotes('');
    } catch (error) {
      Alert.alert('Error', getErrorMessage(error, 'No se pudo registrar el movimiento'));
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
            <Text style={styles.title}>Movimientos</Text>
          </View>
          <Text style={styles.subtitle}>Asegura existencias correctas en tiempo real</Text>

          <ProductPicker
            products={products}
            value={productId}
            label="Producto"
            placeholder={loadingProducts ? 'Cargando...' : 'Selecciona un producto'}
            onChange={setProductId}
          />

          <Text style={styles.label}>Tipo</Text>
          <View style={styles.typeContainer}>
            {MOVEMENT_TYPES.map((type) => (
              <Pressable
                key={type}
                style={[styles.typePill, movementType === type && styles.typePillActive]}
                onPress={() => setMovementType(type)}
              >
                <Text style={[styles.typeText, movementType === type && styles.typeTextActive]}>
                  {type === 'IN' ? 'Entrada' : type === 'OUT' ? 'Salida' : 'Ajuste'}
                  </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Cantidad</Text>
            <TextInput
              style={styles.input}
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="numeric"
              placeholder="0"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Referencia</Text>
            <TextInput
              style={styles.input}
              value={reference}
              onChangeText={setReference}
              placeholder="Factura, orden, etc"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Notas</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={4}
              placeholder="Notas opcionales"
            />
          </View>

          <Pressable style={[styles.button, submitting && styles.buttonDisabled]} onPress={handleSubmit} disabled={submitting}>
            <Text style={styles.buttonText}>{submitting ? 'Guardando...' : 'Registrar movimiento'}</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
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
  label: {
    fontWeight: '600',
    marginBottom: 6,
  },
  field: {
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  typeContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  typePill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: '#d1d5db',
    marginRight: 8,
  },
  typePillActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  typeText: {
    fontWeight: '600',
    color: '#1f2937',
  },
  typeTextActive: {
    color: '#fff',
  },
  button: {
    backgroundColor: '#16a34a',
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
