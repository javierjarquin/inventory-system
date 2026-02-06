import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { CreateMovementScreen } from '../screens/CreateMovementScreen';
import { CreateProductScreen } from '../screens/CreateProductScreen';
import { CreateRentalScreen } from '../screens/CreateRentalScreen';
import { MainDashboardScreen } from '../screens/MainDashboardScreen';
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

export const AppNavigator = () => (
  <NavigationContainer>
    <RootStack.Navigator>
      <RootStack.Screen name="Tabs" component={TabsNavigator} options={{ headerShown: false }} />
      <RootStack.Screen name="CreateProduct" component={CreateProductScreen} options={{ title: 'Nuevo producto' }} />
      <RootStack.Screen name="CreateMovement" component={CreateMovementScreen} options={{ title: 'Movimiento' }} />
      <RootStack.Screen name="CreateRental" component={CreateRentalScreen} options={{ title: 'Nueva renta' }} />
      <RootStack.Screen
        name="ProductMovements"
        component={ProductMovementsScreen}
        options={({ route }) => ({
          title: route.params.productName,
          headerTitle: () => <HeaderTitle title={route.params.productName} />,
        })}
      />
    </RootStack.Navigator>
  </NavigationContainer>
);

const styles = StyleSheet.create({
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
