import React from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import { CreateMovementScreen } from '../screens/CreateMovementScreen';
import { CreateProductScreen } from '../screens/CreateProductScreen';
import { CreateRentalScreen } from '../screens/CreateRentalScreen';
import { IncomeReportScreen } from '../screens/IncomeReportScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { MainDashboardScreen } from '../screens/MainDashboardScreen';
import { PackageFormScreen } from '../screens/PackageFormScreen';
import { PackagesManagementScreen } from '../screens/PackagesManagementScreen';
import { ProductMovementsScreen } from '../screens/ProductMovementsScreen';
import { RentalsPanelScreen } from '../screens/RentalsPanelScreen';
import { StockDashboardScreen } from '../screens/StockDashboardScreen';
import { RootStackParamList, TabParamList } from './types';

const RootStack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();
const logoSource = require('../../assets/icon.png');

const HeaderTitle: React.FC<{ title: string }> = ({ title }) => (
  <View style={styles.headerTitle}>
    <Image source={logoSource} style={styles.headerLogo} />
    <Text style={styles.headerText}>{title}</Text>
  </View>
);

const TabsNavigator = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarLabelStyle: { fontSize: 12 },
    }}
  >
    <Tab.Screen
      name="Dashboard"
      component={MainDashboardScreen}
      options={{ tabBarLabel: 'Inicio' }}
    />
    <Tab.Screen
      name="Stock"
      component={StockDashboardScreen}
      options={{ tabBarLabel: 'Stock' }}
    />
    <Tab.Screen
      name="RentalsPanel"
      component={RentalsPanelScreen}
      options={{ tabBarLabel: 'Rentas' }}
    />
  </Tab.Navigator>
);

export const AppNavigator = () => {
  const { token, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <RootStack.Navigator>
        {token ? (
          <>
            <RootStack.Screen name="Tabs" component={TabsNavigator} options={{ headerShown: false }} />
            <RootStack.Screen name="CreateProduct" component={CreateProductScreen} options={{ title: 'Nuevo producto' }} />
            <RootStack.Screen name="CreateMovement" component={CreateMovementScreen} options={{ title: 'Movimiento' }} />
            <RootStack.Screen name="CreateRental" component={CreateRentalScreen} options={{ title: 'Nueva renta' }} />
            <RootStack.Screen name="IncomeReport" component={IncomeReportScreen} options={{ title: 'Reporte de ingresos' }} />
            <RootStack.Screen name="PackagesManagement" component={PackagesManagementScreen} options={{ title: 'Gestión de Paquetes' }} />
            <RootStack.Screen
              name="PackageForm"
              component={PackageFormScreen}
              options={({ route }) => ({
                title: route.params?.package ? 'Editar Paquete' : 'Nuevo Paquete',
              })}
            />
            <RootStack.Screen
              name="ProductMovements"
              component={ProductMovementsScreen}
              options={({ route }) => ({
                title: route.params.productName,
                headerTitle: () => <HeaderTitle title={route.params.productName} />,
              })}
            />
          </>
        ) : (
          <RootStack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
  },
  headerTitle: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerLogo: {
    width: 45,
    height: 45,
    marginRight: 8,
  },
  headerText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#111827',
  },
});
