// src/components/orders/OrdersScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { Order } from '../../types';

type OrdersScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Orders'>;

type Props = {
  navigation: OrdersScreenNavigationProp;
};

const MOCK_ORDERS: Order[] = [
  {
    id: '1',
    userId: '1',
    pizzas: [
      {
        id: '1',
        name: 'Pizza Personalizada',
        ingredients: [
          { id: '1', name: 'Masa Tradicional', category: 'dough', price: 2.00, available: true },
          { id: '5', name: 'Mozzarella', category: 'cheese', price: 2.00, available: true },
          { id: '7', name: 'Pepperoni', category: 'meat', price: 3.00, available: true },
        ],
        size: 'medium',
        price: 15.00
      }
    ],
    total: 17.50,
    status: 'delivered',
    createdAt: new Date('2024-01-15')
  },
  {
    id: '2',
    userId: '1',
    pizzas: [
      {
        id: '2',
        name: 'Pizza Vegetariana',
        ingredients: [
          { id: '1', name: 'Masa Tradicional', category: 'dough', price: 2.00, available: true },
          { id: '5', name: 'Mozzarella', category: 'cheese', price: 2.00, available: true },
          { id: '9', name: 'Champiñones', category: 'vegetable', price: 1.50, available: true },
          { id: '10', name: 'Pimientos', category: 'vegetable', price: 1.50, available: true },
        ],
        size: 'large',
        price: 18.00
      }
    ],
    total: 20.50,
    status: 'preparing',
    createdAt: new Date('2024-01-16')
  }
];

const getStatusColor = (status: Order['status']) => {
  switch (status) {
    case 'received': return '#3498db';
    case 'preparing': return '#f39c12';
    case 'ready': return '#2ecc71';
    case 'delivered': return '#27ae60';
    default: return '#7f8c8d';
  }
};

const getStatusText = (status: Order['status']) => {
  switch (status) {
    case 'received': return 'Recibido';
    case 'preparing': return 'En Preparación';
    case 'ready': return 'Listo';
    case 'delivered': return 'Entregado';
    default: return status;
  }
};

const OrdersScreen: React.FC<Props> = ({ navigation }) => {
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    // Simular refresh
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const renderOrder = ({ item }: { item: Order }) => (
    <TouchableOpacity style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <Text style={styles.orderId}>Orden #{item.id}</Text>
        <View style={[
          styles.statusBadge,
          { backgroundColor: getStatusColor(item.status) }
        ]}>
          <Text style={styles.statusText}>
            {getStatusText(item.status)}
          </Text>
        </View>
      </View>

      <Text style={styles.orderDate}>
        {item.createdAt.toLocaleDateString('es-ES', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })}
      </Text>

      <View style={styles.pizzasList}>
        {item.pizzas.map((pizza, index) => (
          <View key={index} style={styles.pizzaItem}>
            <Text style={styles.pizzaName}>{pizza.name}</Text>
            <Text style={styles.pizzaIngredients}>
              {pizza.ingredients.map(ing => ing.name).join(', ')}
            </Text>
            <Text style={styles.pizzaPrice}>${pizza.price.toFixed(2)}</Text>
          </View>
        ))}
      </View>

      <View style={styles.orderFooter}>
        <Text style={styles.totalText}>Total: ${item.total.toFixed(2)}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mis Pedidos</Text>

      <FlatList
        data={orders}
        renderItem={renderOrder}
        keyExtractor={item => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#e74c3c']}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.ordersList}
      />

      <TouchableOpacity 
        style={styles.newOrderButton}
        onPress={() => navigation.navigate('PizzaBuilder')}
      >
        <Text style={styles.newOrderButtonText}>Nueva Orden</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 15,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 20,
    textAlign: 'center',
  },
  ordersList: {
    paddingBottom: 80,
  },
  orderCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  orderDate: {
    fontSize: 12,
    color: '#7f8c8d',
    marginBottom: 12,
  },
  pizzasList: {
    marginBottom: 12,
  },
  pizzaItem: {
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#ecf0f1',
  },
  pizzaName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 2,
  },
  pizzaIngredients: {
    fontSize: 12,
    color: '#7f8c8d',
    marginBottom: 4,
  },
  pizzaPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#e74c3c',
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  totalText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  newOrderButton: {
    position: 'absolute',
    bottom: 20,
    left: 15,
    right: 15,
    backgroundColor: '#e74c3c',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  newOrderButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default OrdersScreen;