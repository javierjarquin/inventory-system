import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { deletePackage, fetchAllPackages, updatePackage } from '../api/packages';
import { Package } from '../api/types';
import { getErrorMessage } from '../api/errors';
import { RootStackParamList } from '../navigation/types';

export const PackagesManagementScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPackages = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      const data = await fetchAllPackages();
      setPackages(data);
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudieron cargar los paquetes'));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadPackages();
    }, [loadPackages]),
  );

  const handleToggleActive = (pkg: Package) => {
    console.log('handleToggleActive called for package:', pkg.name, 'isActive:', pkg.isActive);
    const action = pkg.isActive ? 'desactivar' : 'activar';
    Alert.alert(
      `¿${action.charAt(0).toUpperCase() + action.slice(1)} paquete?`,
      `¿Estás seguro de ${action} "${pkg.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: () => {
            console.log('Confirmar pressed, updating package...');
            setActionLoading(true);
            updatePackage(pkg.id, { isActive: !pkg.isActive })
              .then((result) => {
                console.log('Update result:', result);
                return loadPackages();
              })
              .then(() => {
                setActionLoading(false);
                Alert.alert('Éxito', `Paquete ${pkg.isActive ? 'desactivado' : 'activado'} correctamente`);
              })
              .catch((err) => {
                console.error('Error updating package:', err);
                setActionLoading(false);
                Alert.alert('Error', getErrorMessage(err, 'No se pudo actualizar el paquete'));
              });
          },
        },
      ],
    );
  };

  const handleDelete = (pkg: Package) => {
    console.log('handleDelete called for package:', pkg.name);
    Alert.alert(
      '¿Eliminar paquete?',
      `¿Estás seguro de eliminar "${pkg.name}"? Esta acción no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            console.log('Eliminar pressed, deleting package...');
            setActionLoading(true);
            deletePackage(pkg.id)
              .then((result) => {
                console.log('Delete result:', result);
                return loadPackages();
              })
              .then(() => {
                setActionLoading(false);
                Alert.alert('Éxito', 'Paquete eliminado correctamente');
              })
              .catch((err) => {
                console.error('Error deleting package:', err);
                setActionLoading(false);
                Alert.alert('Error', getErrorMessage(err, 'No se pudo eliminar el paquete'));
              });
          },
        },
      ],
    );
  };

  const handleEdit = (pkg: Package) => {
    console.log('handleEdit called for package:', pkg.name);
    navigation.navigate('PackageForm', { package: pkg });
  };

  const handleCreate = () => {
    navigation.navigate('PackageForm', {});
  };

  const renderItem = ({ item }: { item: Package }) => {
    return (
      <View style={[styles.card, !item.isActive && styles.cardInactive]}>
        <View style={styles.cardHeader}>
          <View style={styles.titleContainer}>
            <Text style={styles.cardTitle}>{item.name}</Text>
            {!item.isActive && <Text style={styles.inactiveBadge}>Inactivo</Text>}
          </View>
          <Text style={styles.price}>$ {item.price}</Text>
        </View>

        <Text style={styles.capacity}>👥 {item.capacity} personas</Text>
        {item.description && (
          <Text style={styles.description}>{item.description}</Text>
        )}

        <View style={styles.items}>
          <Text style={styles.itemsTitle}>Incluye:</Text>
          {item.items.map((pkgItem) => (
            <Text key={pkgItem.id} style={styles.item}>
              • {pkgItem.quantity} {pkgItem.product.name}
            </Text>
          ))}
        </View>

        <View style={styles.actions}>
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={[styles.button, styles.buttonEdit]}
              onPress={() => handleEdit(item)}
              activeOpacity={0.7}
            >
              <Text style={styles.buttonText}>✏️ Editar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.buttonToggle]}
              onPress={() => handleToggleActive(item)}
              activeOpacity={0.7}
            >
              <Text style={styles.buttonText}>
                {item.isActive ? '⏸️ Desactivar' : '▶️ Activar'}
              </Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={[styles.button, styles.buttonDelete, styles.buttonFullWidth]}
            onPress={() => handleDelete(item)}
            activeOpacity={0.7}
          >
            <Text style={styles.buttonText}>🗑️ Eliminar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Image source={require('../../assets/icon.png')} style={styles.logo} />
          <Text style={styles.title}>Gestión de Paquetes</Text>
        </View>
        <Text style={styles.subtitle}>Administra tus paquetes de renta</Text>
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      <FlatList
        data={packages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={loadPackages} />}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator size="large" color="#0f766e" />
          ) : (
            <Text style={styles.emptyText}>No hay paquetes disponibles</Text>
          )
        }
        contentContainerStyle={packages.length === 0 ? styles.emptyContainer : undefined}
      />

      <TouchableOpacity style={styles.fab} onPress={handleCreate} activeOpacity={0.8}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {actionLoading && (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#0f766e" />
            <Text style={styles.loadingText}>Procesando...</Text>
          </View>
        </View>
      )}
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
  error: {
    color: '#dc2626',
    marginBottom: 8,
    padding: 12,
    backgroundColor: '#fee2e2',
    borderRadius: 8,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  cardInactive: {
    opacity: 0.6,
    borderColor: '#9ca3af',
    backgroundColor: '#f3f4f6',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleContainer: {
    flex: 1,
    marginRight: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  inactiveBadge: {
    fontSize: 11,
    color: '#dc2626',
    fontWeight: '600',
    marginTop: 4,
  },
  price: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f766e',
  },
  capacity: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    color: '#4b5563',
    marginBottom: 12,
  },
  items: {
    backgroundColor: '#f0fdf4',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  itemsTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#166534',
    marginBottom: 6,
  },
  item: {
    fontSize: 13,
    color: '#15803d',
    marginBottom: 2,
  },
  actions: {
    marginTop: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
    minHeight: 44,
  },
  buttonFullWidth: {
    marginHorizontal: 4,
  },
  buttonToggle: {
    backgroundColor: '#6b7280',
  },
  buttonEdit: {
    backgroundColor: '#0f766e',
  },
  buttonDelete: {
    backgroundColor: '#dc2626',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: '#6b7280',
    fontSize: 16,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#0f766e',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  fabText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '300',
    lineHeight: 36,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#111827',
    fontWeight: '600',
  },
});
