import React, { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Product } from '../api/types';

interface ProductPickerProps {
  products: Product[];
  value?: string;
  label?: string;
  placeholder?: string;
  onChange: (productId: string) => void;
}

export const ProductPicker: React.FC<ProductPickerProps> = ({
  products,
  value,
  label,
  placeholder = 'Selecciona un producto',
  onChange,
}) => {
  const [visible, setVisible] = useState(false);
  const sortedProducts = useMemo(
    () => [...products].sort((a, b) => a.name.localeCompare(b.name)),
    [products],
  );
  const selectedProduct = useMemo(
    () => sortedProducts.find((product) => product.id === value),
    [sortedProducts, value],
  );

  const handleSelect = (productId: string) => {
    onChange(productId);
    setVisible(false);
  };

  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <Pressable style={styles.selector} onPress={() => setVisible(true)}>
        <Text style={styles.selectorText}>{selectedProduct?.name ?? placeholder}</Text>
      </Pressable>

      <Modal visible={visible} animationType="slide" onRequestClose={() => setVisible(false)}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Selecciona un producto</Text>
          <Pressable onPress={() => setVisible(false)}>
            <Text style={styles.closeText}>Cerrar</Text>
          </Pressable>
        </View>
        <FlatList
          data={sortedProducts}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Pressable style={styles.option} onPress={() => handleSelect(item.id)}>
              <Text style={styles.optionTitle}>{item.name}</Text>
              <Text style={styles.optionSubtitle}>{item.sku ?? 'Sin SKU'}</Text>
            </Pressable>
          )}
        />
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontWeight: '600',
    marginBottom: 4,
  },
  selector: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#fff',
  },
  selectorText: {
    color: '#111827',
  },
  modalHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  closeText: {
    color: '#2563eb',
    fontWeight: '600',
  },
  option: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  optionSubtitle: {
    color: '#6b7280',
    marginTop: 2,
  },
});
