// src/components/cart/CartScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  Alert,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { Pizza } from '../../types';
import { Ionicons } from '@expo/vector-icons'; 

type CartScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Cart'>;

type Props = {
  navigation: CartScreenNavigationProp;
};

const MOCK_CART_ITEMS: Pizza[] = [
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
];

const CartScreen: React.FC<Props> = ({ navigation }) => {
  const [cartItems, setCartItems] = useState<Pizza[]>(MOCK_CART_ITEMS);

  const total = cartItems.reduce((sum, item) => sum + item.price, 0);
  const deliveryFee = 2.50;
  const finalTotal = total + deliveryFee;

  const removeFromCart = (pizzaId: string) => {
    setCartItems(prev => prev.filter(item => item.id !== pizzaId));
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      Alert.alert('Error', 'El carrito está vacío');
      return;
    }

    Alert.alert(
      'Confirmar Pedido',
      `Total: $${finalTotal.toFixed(2)}\n¿Deseas proceder al pago?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Confirmar', 
          onPress: () => {
            Alert.alert('Éxito', 'Pedido realizado correctamente');
            setCartItems([]);
            navigation.navigate('Orders');
          }
        }
      ]
    );
  };

  const renderCartItem = ({ item }: { item: Pizza }) => (
    <View style={styles.cartItem}>
      <Image 
        source={require('../../../assets/pizza.png')} // 
        style={styles.pizzaImage}
      />
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemIngredients}>
          {item.ingredients.map(ing => ing.name).join(', ')}
        </Text>
        <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
      </View>
      <TouchableOpacity 
        style={styles.removeButton}
        onPress={() => removeFromCart(item.id)}
      >
        <Ionicons name="trash-outline" size={22} color="#fff" />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mi Carrito</Text>

      {cartItems.length === 0 ? (
        <View style={styles.emptyCart}>
          <Text style={styles.emptyCartText}>Tu carrito está vacío</Text>
          <TouchableOpacity 
            style={styles.shopButton}
            onPress={() => navigation.navigate('PizzaBuilder')}
          >
            <Text style={styles.shopButtonText}>Construir Pizza</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={cartItems}
            renderItem={renderCartItem}
            keyExtractor={item => item.id}
            style={styles.cartList}
          />

          <View style={styles.summary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryText}>Subtotal:</Text>
              <Text style={styles.summaryText}>${total.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryText}>Delivery:</Text>
              <Text style={styles.summaryText}>${deliveryFee.toFixed(2)}</Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalText}>Total:</Text>
              <Text style={styles.totalText}>${finalTotal.toFixed(2)}</Text>
            </View>
          </View>

          <TouchableOpacity 
            style={styles.checkoutButton}
            onPress={handleCheckout}
          >
            <Text style={styles.checkoutButtonText}>Pagar con Stripe</Text>
          </TouchableOpacity>
        </>
      )}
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
  cartList: {
    flex: 1,
  },
  cartItem: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  pizzaImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    marginRight: 10,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  itemIngredients: {
    fontSize: 12,
    color: '#7f8c8d',
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#e74c3c',
    marginTop: 3,
  },
  removeButton: {
    backgroundColor: '#e74c3c',
    padding: 10,
    borderRadius: 8,
  },
  summary: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryText: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#ecf0f1',
    paddingTop: 8,
    marginTop: 4,
  },
  totalText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  checkoutButton: {
    backgroundColor: '#e74c3c',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  checkoutButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  emptyCart: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyCartText: {
    fontSize: 18,
    color: '#7f8c8d',
    marginBottom: 20,
  },
  shopButton: {
    backgroundColor: '#e74c3c',
    padding: 15,
    borderRadius: 8,
    paddingHorizontal: 30,
  },
  shopButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default CartScreen;
