import React, { useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createProduct } from '../api/products';
import { getErrorMessage } from '../api/errors';

export const CreateProductScreen = () => {
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      Alert.alert('Nombre requerido', 'Ingresa el nombre del producto');
      return;
    }

    try {
      setSubmitting(true);
      const trimmedPhotoUrl = photoUrl.trim();
      await createProduct({
        name: trimmedName,
        sku: sku.trim() || undefined,
        photoUrl: trimmedPhotoUrl.length ? trimmedPhotoUrl : undefined,
      });
      Alert.alert('Producto creado', 'El producto fue registrado satisfactoriamente');
      setName('');
      setSku('');
      setPhotoUrl('');
    } catch (error) {
      Alert.alert('Error', getErrorMessage(error, 'No se pudo crear el producto'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.form}>
          <View style={styles.titleRow}>
            <Image source={require('../../assets/icon.png')} style={styles.logo} />
            <Text style={styles.title}>Alta de producto</Text>
          </View>
          <Text style={styles.subtitle}>Registra nuevos modelos de sillas o mesas</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Nombre</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Silla Tiffany"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>SKU</Text>
            <TextInput
              style={styles.input}
              value={sku}
              onChangeText={setSku}
              placeholder="SKU opcional"
              autoCapitalize="characters"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Foto (URL)</Text>
            <TextInput
              style={styles.input}
              value={photoUrl}
              onChangeText={setPhotoUrl}
              placeholder="https://..."
              autoCapitalize="none"
              autoCorrect={false}
            />
            {photoUrl.trim().length ? (
              <Image source={{ uri: photoUrl.trim() }} style={styles.photoPreview} />
            ) : null}
          </View>

          <Pressable style={[styles.button, submitting && styles.buttonDisabled]} onPress={handleSubmit} disabled={submitting}>
            <Text style={styles.buttonText}>{submitting ? 'Guardando...' : 'Crear producto'}</Text>
          </Pressable>
        </View>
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
  form: {
    marginTop: 32,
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
    marginBottom: 24,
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
  photoPreview: {
    marginTop: 10,
    width: 160,
    height: 160,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
  },
  button: {
    backgroundColor: '#2563eb',
    borderRadius: 10,
    paddingVertical: 14,
    marginTop: 12,
  },
  buttonText: {
    textAlign: 'center',
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
});
