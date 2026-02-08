import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Package } from '../api/types';

interface PackagePickerProps {
  packages: Package[];
  selectedId?: string;
  onSelect: (packageId: string) => void;
}

export const PackagePicker: React.FC<PackagePickerProps> = ({
  packages,
  selectedId,
  onSelect,
}) => {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.container}>
      {packages.map((pkg) => {
        const isSelected = selectedId === pkg.id;
        return (
          <TouchableOpacity
            key={pkg.id}
            style={[styles.card, isSelected && styles.cardSelected]}
            onPress={() => onSelect(pkg.id)}
            activeOpacity={0.7}
          >
            <View style={styles.header}>
              <Text style={[styles.name, isSelected && styles.nameSelected]}>
                {pkg.name}
              </Text>
              {isSelected && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={styles.capacity}>{pkg.capacity} personas</Text>
            <Text style={styles.price}>$ {pkg.price}</Text>
            {pkg.description && (
              <Text style={styles.description} numberOfLines={2}>
                {pkg.description}
              </Text>
            )}
            <View style={styles.items}>
              {pkg.items.map((item) => (
                <Text key={item.id} style={styles.item}>
                  • {item.quantity} {item.product.name}
                </Text>
              ))}
            </View>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  card: {
    width: 200,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  cardSelected: {
    borderColor: '#0f766e',
    backgroundColor: '#f0fdfa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
  },
  nameSelected: {
    color: '#0f766e',
  },
  checkmark: {
    fontSize: 20,
    color: '#0f766e',
    fontWeight: '700',
  },
  capacity: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  price: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f766e',
    marginBottom: 8,
  },
  description: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
  },
  items: {
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 8,
  },
  item: {
    fontSize: 11,
    color: '#4b5563',
    marginBottom: 2,
  },
});
