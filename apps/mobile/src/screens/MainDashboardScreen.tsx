import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CompositeNavigationProp } from '@react-navigation/native';
import React from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { RootStackParamList, TabParamList } from '../navigation/types';

type DashboardNavigation = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList, 'Dashboard'>,
  NativeStackNavigationProp<RootStackParamList>
>;

type QuickAction = {
  title: string;
  description: string;
  onPress: () => void;
};

export const MainDashboardScreen = () => {
  const navigation = useNavigation<DashboardNavigation>();
  const { user, logout } = useAuth();

  function handleLogout() {
    logout();
  }

  const actions: QuickAction[] = [
    {
      title: 'Stock',
      description: 'Consulta el inventario actual',
      onPress: () => navigation.navigate('Stock'),
    },
    {
      title: 'Nueva renta',
      description: 'Registra una renta con varios productos',
      onPress: () => navigation.navigate('CreateRental'),
    },
    {
      title: 'Rentas en curso',
      description: 'Gestiona entregas y futuras',
      onPress: () => navigation.navigate('RentalsPanel'),
    },
    {
      title: 'Ingresos',
      description: 'Reporte de ingresos por periodo',
      onPress: () => navigation.navigate('IncomeReport'),
    },
    {
      title: 'Gestionar paquetes',
      description: 'Administra los paquetes disponibles',
      onPress: () => navigation.navigate('PackagesManagement'),
    },
    {
      title: 'Nuevo producto',
      description: 'Da de alta un producto',
      onPress: () => navigation.navigate('CreateProduct'),
    },
    {
      title: 'Movimiento',
      description: 'Entrada, salida o ajuste',
      onPress: () => navigation.navigate('CreateMovement'),
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Image source={require('../../assets/icon.png')} style={styles.logo} />
            <View style={styles.titleText}>
              <Text style={styles.title}>Dashboard</Text>
              <Text style={styles.subtitle}>Accesos rápidos</Text>
            </View>
            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
              <Text style={styles.logoutText}>Salir</Text>
            </TouchableOpacity>
          </View>
          {user && (
            <Text style={styles.userGreeting}>Hola, {user.name}</Text>
          )}
        </View>

        <View style={styles.grid}>
          {actions.map((action) => (
            <Pressable key={action.title} style={styles.card} onPress={action.onPress}>
              <Text style={styles.cardTitle}>{action.title}</Text>
              <Text style={styles.cardDescription}>{action.description}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    paddingHorizontal: 16,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  header: {
    paddingVertical: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  titleText: {
    flex: 1,
  },
  userGreeting: {
    color: '#6b7280',
    fontSize: 13,
    marginTop: 4,
    marginLeft: 57,
  },
  logoutBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  logoutText: {
    color: '#6b7280',
    fontSize: 13,
    fontWeight: '500',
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
  subtitle: {
    color: '#6b7280',
    marginTop: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  cardDescription: {
    marginTop: 6,
    color: '#6b7280',
    fontSize: 12,
  },
});
