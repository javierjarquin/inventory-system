import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { CreateMovementScreen } from '../screens/CreateMovementScreen';
import { CreateProductScreen } from '../screens/CreateProductScreen';
import { ProductMovementsScreen } from '../screens/ProductMovementsScreen';
import { StockDashboardScreen } from '../screens/StockDashboardScreen';
import { RootStackParamList, TabParamList } from './types';

const RootStack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const TabsNavigator = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarLabelStyle: { fontSize: 12 },
    }}
  >
    <Tab.Screen
      name="Dashboard"
      component={StockDashboardScreen}
      options={{ tabBarLabel: 'Stock' }}
    />
    <Tab.Screen
      name="NewProduct"
      component={CreateProductScreen}
      options={{ tabBarLabel: 'Producto' }}
    />
    <Tab.Screen
      name="Movement"
      component={CreateMovementScreen}
      options={{ tabBarLabel: 'Movimiento' }}
    />
  </Tab.Navigator>
);

export const AppNavigator = () => (
  <NavigationContainer>
    <RootStack.Navigator>
      <RootStack.Screen name="Tabs" component={TabsNavigator} options={{ headerShown: false }} />
      <RootStack.Screen
        name="ProductMovements"
        component={ProductMovementsScreen}
        options={({ route }) => ({
          title: route.params.productName,
        })}
      />
    </RootStack.Navigator>
  </NavigationContainer>
);
