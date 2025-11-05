import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
  Alert,
  Image,
  Dimensions,
  Modal
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/AppNavigator';

type PizzaSizeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'PizzaSize'>;

type Props = { 
  navigation: PizzaSizeScreenNavigationProp;
  cartItemCount?: number;
  onAddToCart?: (item: any) => void;
};

const { width, height } = Dimensions.get('window');

type PizzaSize = {
  id: string;
  name: string;
  multiplier: number;
  diameter: number;
  description: string;
};

type PizzaClassic = {
  id: string;
  name: string;
  basePrice: number;
  ingredients: string[];
  image: any;
  badge?: string;
};

const PizzaSizeScreen: React.FC<Props> = ({ navigation, cartItemCount = 0, onAddToCart }) => {
  const [selectedPizza, setSelectedPizza] = useState<PizzaClassic | null>(null);
  const [selectedSize, setSelectedSize] = useState<PizzaSize | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [cartItems, setCartItems] = useState(0);
  
  const imageScaleAnim = useRef(new Animated.Value(1)).current;
  const modalScaleAnim = useRef(new Animated.Value(0.8)).current;
  const modalFadeAnim = useRef(new Animated.Value(0)).current;
  const cartAnim = useRef(new Animated.Value(1)).current;
  const flyingPizzaAnim = useRef(new Animated.Value(0)).current;

  const classicPizzas: PizzaClassic[] = [
    {
      id: 'pepperoni',
      name: 'Peperoni',
      basePrice: 12.0,
      ingredients: [
        'Masa Tradicional',
        'Salsa de Tomate',
        'Queso Mozzarella',
        'Peperoni Premium',
        'Orégano Fresco'
      ],
      image: require('../../../assets/PIZZAPEPERONI.png'),
      badge: '🔥 MÁS POPULAR'
    },
    {
      id: 'hawaiana',
      name: 'Hawaiana',
      basePrice: 11.5,
      ingredients: [
        'Masa Tradicional',
        'Salsa de Tomate',
        'Queso Mozzarella',
        'Jamón Premium',
        'Piña Caramelizada'
      ],
      image: require('../../../assets/PIZZAHAWAIANA.png'),
    },
    {
      id: 'suprema',
      name: 'Suprema',
      basePrice: 13.0,
      ingredients: [
        'Masa Tradicional',
        'Salsa de Tomate',
        'Queso Mozzarella',
        'Jamón',
        'Peperoni',
        'Champiñones',
        'Pimientos'
      ],
      image: require('../../../assets/PIZZASUPREMA.png'),
    },
    {
      id: 'vegetariana',
      name: 'Vegetariana',
      basePrice: 11.0,
      ingredients: [
        'Masa Integral',
        'Salsa de Tomate',
        'Queso Mozzarella',
        'Champiñones',
        'Pimientos',
        'Aceitunas',
        'Cebolla'
      ],
      image: require('../../../assets/PIZZAVEGETARIANA.png'),
      badge: '🌱 SALUDABLE'
    }
  ];

  const pizzaSizes: PizzaSize[] = [
    { 
      id: 'small', 
      name: 'Personal', 
      multiplier: 1, 
      diameter: 100,
      description: '1 persona' 
    },
    { 
      id: 'medium', 
      name: 'Mediana', 
      multiplier: 1.5, 
      diameter: 140,
      description: '2 personas' 
    },
    { 
      id: 'large', 
      name: 'Grande', 
      multiplier: 1.8, 
      diameter: 180,
      description: '3-4 personas' 
    },
    { 
      id: 'family', 
      name: 'Familiar', 
      multiplier: 2.2, 
      diameter: 220,
      description: '5-6 personas' 
    },
  ];

  const totalPrice =
    selectedPizza && selectedSize
      ? (selectedPizza.basePrice * selectedSize.multiplier).toFixed(2)
      : '0.00';

  const handleSelectSize = (size: PizzaSize) => {
    setSelectedSize(size);
    
    Animated.spring(imageScaleAnim, {
      toValue: 0.6 + (size.multiplier * 0.3),
      friction: 6,
      tension: 50,
      useNativeDriver: true,
    }).start();
  };

  const handleSelectPizza = (pizza: PizzaClassic) => {
    setSelectedPizza(pizza);
    setSelectedSize(null);
    imageScaleAnim.setValue(1);
    setModalVisible(true);
    
    Animated.parallel([
      Animated.spring(modalScaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(modalFadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      })
    ]).start();
  };

  const closeModal = () => {
    Animated.parallel([
      Animated.spring(modalScaleAnim, {
        toValue: 0.8,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(modalFadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      })
    ]).start(() => {
      setModalVisible(false);
      setSelectedPizza(null);
      setSelectedSize(null);
      imageScaleAnim.setValue(1);
    });
  };

  const animateAddToCart = () => {
    // Animación del ícono del carrito
    Animated.sequence([
      Animated.timing(cartAnim, {
        toValue: 1.5,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(cartAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      })
    ]).start();

    // Animación de pizza volando (opcional)
    flyingPizzaAnim.setValue(0);
    Animated.timing(flyingPizzaAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  };

  const handleAddToCart = () => {
    if (!selectedPizza) return Alert.alert('Selecciona una pizza primero');
    if (!selectedSize) return Alert.alert('Selecciona un tamaño');
    
    // Crear el item del carrito
    const cartItem = {
      id: `${selectedPizza.id}-${selectedSize.id}-${Date.now()}`,
      name: selectedPizza.name,
      size: selectedSize.name,
      price: parseFloat(totalPrice),
      image: selectedPizza.image,
      ingredients: selectedPizza.ingredients
    };

    // Animación y agregar al carrito
    animateAddToCart();
    setCartItems(prev => prev + 1);
    
    if (onAddToCart) {
      onAddToCart(cartItem);
    }

    Alert.alert(
      '¡Excelente Elección! 🍕',
      `${selectedPizza.name}\nTamaño: ${selectedSize.name}\nTotal: $${totalPrice}`,
      [
        { 
          text: 'Seguir Comprando', 
          style: 'cancel',
          onPress: () => { 
            closeModal();
          } 
        },
        { 
          text: 'Ver Carrito', 
          onPress: () => {
            closeModal();
            navigation.navigate('Cart');
          } 
        },
      ]
    );
  };

  const navigateToCart = () => {
    navigation.navigate('Cart');
  };

  return (
    <View style={styles.container}>
      {/* Header con carrito */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Text style={styles.logo}>PizzaSO</Text>
          <Text style={styles.tagline}>Sabor Original</Text>
        </View>
        
        <TouchableOpacity style={styles.cartContainer} onPress={navigateToCart}>
          <Animated.View style={{ transform: [{ scale: cartAnim }] }}>
            <Image 
              source={require('../../../assets/cart-icon.png')} // Asegúrate de tener este ícono
              style={styles.cartIcon}
            />
          </Animated.View>
          {cartItems > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartItems}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Selección de Pizzas - GRID 2x2 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Elige tu Pizza</Text>
          <Text style={styles.sectionSubtitle}>Toca una pizza para personalizarla</Text>
          
          <View style={styles.pizzasGrid}>
            {classicPizzas.map((pizza, index) => (
              <TouchableOpacity
                key={pizza.id}
                style={styles.pizzaOptionCard}
                onPress={() => handleSelectPizza(pizza)}
              >
                <Image 
                  source={pizza.image} 
                  style={styles.pizzaOptionImage}
                  resizeMode="contain"
                />
                <View style={styles.pizzaOptionInfo}>
                  <Text style={styles.pizzaOptionName}>{pizza.name}</Text>
                  <Text style={styles.pizzaOptionPrice}>${pizza.basePrice.toFixed(2)}</Text>
                  {pizza.badge && (
                    <View style={[
                      styles.badge,
                      pizza.badge.includes('🔥') && styles.badgeHot,
                      pizza.badge.includes('🌱') && styles.badgeHealthy
                    ]}>
                      <Text style={styles.badgeText}>{pizza.badge}</Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Información adicional */}
        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>🍕 Pizzas Clásicas</Text>
          <Text style={styles.infoText}>
            Selecciona tu pizza favorita y personaliza el tamaño según tus necesidades. 
            Todas nuestras pizzas están hechas con ingredientes frescos y de la más alta calidad.
          </Text>
        </View>
      </ScrollView>

      {/* MODAL DE PERSONALIZACIÓN */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="none"
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <Animated.View 
            style={[
              styles.modalContainer,
              {
                opacity: modalFadeAnim,
                transform: [{ scale: modalScaleAnim }]
              }
            ]}
          >
            {/* Header del Modal */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Personalizar Pizza</Text>
              <TouchableOpacity onPress={closeModal} style={styles.closeButton}>
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            {selectedPizza && (
              <ScrollView 
                style={styles.modalContent}
                showsVerticalScrollIndicator={false}
              >
                {/* Información de la Pizza */}
                <View style={styles.pizzaInfoSection}>
                  <View style={styles.pizzaHeader}>
                    <Text style={styles.pizzaName}>{selectedPizza.name}</Text>
                    <Text style={styles.pizzaBasePrice}>Base: ${selectedPizza.basePrice.toFixed(2)}</Text>
                  </View>
                  
                  {/* Vista de la Pizza con Animación */}
                  <View style={styles.pizzaVisualization}>
                    <Animated.View
                      style={[
                        styles.pizzaContainer,
                        { 
                          transform: [{ scale: imageScaleAnim }],
                        }
                      ]}
                    >
                      <Image
                        source={selectedPizza.image}
                        style={styles.pizzaImage}
                        resizeMode="contain"
                      />
                    </Animated.View>
                    
                    {/* Indicador de tamaño actual */}
                    {selectedSize && (
                      <View style={styles.sizeIndicator}>
                        <Text style={styles.sizeIndicatorText}>
                          {selectedSize.name} • {selectedSize.description}
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Ingredientes */}
                  <View style={styles.ingredientsSection}>
                    <Text style={styles.ingredientsTitle}>Ingredientes</Text>
                    <View style={styles.ingredientsList}>
                      {selectedPizza.ingredients.map((ingredient, index) => (
                        <View key={index} style={styles.ingredientItem}>
                          <View style={styles.ingredientDot} />
                          <Text style={styles.ingredientText}>{ingredient}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </View>

                {/* Selección de Tamaño */}
                <View style={styles.sizesSection}>
                  <Text style={styles.sizesTitle}>Selecciona el Tamaño</Text>
                  
                  <View style={styles.sizesGrid}>
                    {pizzaSizes.map((size, index) => (
                      <TouchableOpacity
                        key={size.id}
                        style={[
                          styles.sizeCard,
                          selectedSize?.id === size.id && styles.sizeCardSelected,
                        ]}
                        onPress={() => handleSelectSize(size)}
                      >
                        <View style={styles.sizeVisual}>
                          <View 
                            style={[
                              styles.sizeCircle,
                              { 
                                width: 35 + (index * 10),
                                height: 35 + (index * 10),
                                backgroundColor: selectedSize?.id === size.id ? '#5B0A0A' : '#F8FAFC'
                              }
                            ]} 
                          />
                        </View>
                        
                        <View style={styles.sizeInfo}>
                          <Text style={[
                            styles.sizeName,
                            selectedSize?.id === size.id && styles.sizeNameSelected
                          ]}>
                            {size.name}
                          </Text>
                          <Text style={styles.sizeDescription}>{size.description}</Text>
                          <Text style={styles.sizeMultiplier}>x{size.multiplier}</Text>
                          <Text style={styles.sizePrice}>
                            ${(selectedPizza.basePrice * size.multiplier).toFixed(2)}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Resumen de Precio */}
                <View style={styles.priceSummary}>
                  <View style={styles.priceRow}>
                    <Text style={styles.priceLabel}>Pizza {selectedPizza.name}</Text>
                    <Text style={styles.priceValue}>${selectedPizza.basePrice.toFixed(2)}</Text>
                  </View>
                  {selectedSize && (
                    <View style={styles.priceRow}>
                      <Text style={styles.priceLabel}>Tamaño {selectedSize.name}</Text>
                      <Text style={styles.priceValue}>x{selectedSize.multiplier}</Text>
                    </View>
                  )}
                  <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Total</Text>
                    <Text style={styles.totalValue}>${totalPrice}</Text>
                  </View>
                </View>

                {/* Botones de Acción */}
                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    style={[
                      styles.addToCartButton,
                      (!selectedSize) && styles.addToCartButtonDisabled,
                    ]}
                    disabled={!selectedSize}
                    onPress={handleAddToCart}
                  >
                    <Text style={styles.addToCartText}>
                      🛒 Agregar al Carrito - ${totalPrice}
                    </Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={closeModal}
                  >
                    <Text style={styles.cancelButtonText}>Cancelar</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            )}
          </Animated.View>
        </View>
      </Modal>

      {/* Animación de pizza volando (opcional) */}
      <Animated.View 
        style={[
          styles.flyingPizza,
          {
            opacity: flyingPizzaAnim.interpolate({
              inputRange: [0, 0.5, 1],
              outputRange: [0, 1, 0]
            }),
            transform: [
              {
                translateY: flyingPizzaAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, -100]
                })
              },
              {
                translateX: flyingPizzaAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 100]
                })
              },
              {
                scale: flyingPizzaAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 0.3]
                })
              }
            ]
          }
        ]}
      >
        {selectedPizza && (
          <Image
            source={selectedPizza.image}
            style={styles.flyingPizzaImage}
            resizeMode="contain"
          />
        )}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    backgroundColor: '#5B0A0A',
    paddingTop: 50,
    paddingBottom: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  logoContainer: {
    alignItems: 'flex-start',
  },
  logo: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  cartContainer: {
    position: 'relative',
    padding: 10,
  },
  cartIcon: {
    width: 28,
    height: 28,
    tintColor: '#FFFFFF',
  },
  cartBadge: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: '#FF6B6B',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  section: {
    paddingHorizontal: 20,
    paddingVertical: 25,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#5B0A0A',
    textAlign: 'center',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 25,
  },
  pizzasGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  pizzaOptionCard: {
    width: (width - 60) / 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 15,
    marginBottom: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E8E8E8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  pizzaOptionImage: {
    width: 100,
    height: 100,
    marginBottom: 12,
  },
  pizzaOptionInfo: {
    alignItems: 'center',
  },
  pizzaOptionName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 4,
  },
  pizzaOptionPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5B0A0A',
    marginBottom: 6,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeHot: {
    backgroundColor: '#FF6B6B',
  },
  badgeHealthy: {
    backgroundColor: '#4ECDC4',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  infoSection: {
    backgroundColor: '#F8F9FA',
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 15,
    marginTop: 10,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5B0A0A',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  // Estilos del Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '100%',
    maxHeight: '80%',
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#5B0A0A',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  closeButton: {
    padding: 5,
  },
  closeButtonText: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  modalContent: {
    maxHeight: '100%',
  },
  pizzaInfoSection: {
    padding: 20,
  },
  pizzaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  pizzaName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#5B0A0A',
    flex: 1,
  },
  pizzaBasePrice: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
  pizzaVisualization: {
    alignItems: 'center',
    marginBottom: 20,
  },
  pizzaContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 180,
    height: 180,
    marginBottom: 15,
  },
  pizzaImage: {
    width: '100%',
    height: '100%',
  },
  sizeIndicator: {
    backgroundColor: '#5B0A0A',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  sizeIndicatorText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  ingredientsSection: {
    marginBottom: 20,
  },
  ingredientsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5B0A0A',
    marginBottom: 12,
  },
  ingredientsList: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 15,
  },
  ingredientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ingredientDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#5B0A0A',
    marginRight: 12,
  },
  ingredientText: {
    fontSize: 14,
    color: '#555',
    flex: 1,
  },
  sizesSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sizesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5B0A0A',
    textAlign: 'center',
    marginBottom: 15,
  },
  sizesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  sizeCard: {
    width: (width - 100) / 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E8E8E8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  sizeCardSelected: {
    borderColor: '#5B0A0A',
    backgroundColor: '#FFF5F5',
    shadowColor: '#5B0A0A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  sizeVisual: {
    marginBottom: 10,
  },
  sizeCircle: {
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#E8E8E8',
  },
  sizeInfo: {
    alignItems: 'center',
  },
  sizeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  sizeNameSelected: {
    color: '#5B0A0A',
  },
  sizeDescription: {
    fontSize: 12,
    color: '#666',
    marginBottom: 6,
    textAlign: 'center',
  },
  sizeMultiplier: {
    fontSize: 14,
    color: '#999',
    marginBottom: 4,
  },
  sizePrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#5B0A0A',
  },
  priceSummary: {
    backgroundColor: '#F8F9FA',
    marginHorizontal: 20,
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  priceLabel: {
    fontSize: 16,
    color: '#666',
  },
  priceValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E8E8E8',
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#5B0A0A',
  },
  actionButtons: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  addToCartButton: {
    backgroundColor: '#5B0A0A',
    borderRadius: 15,
    paddingVertical: 18,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#5B0A0A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  addToCartButtonDisabled: {
    backgroundColor: '#CCCCCC',
    shadowColor: '#000',
  },
  addToCartText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  cancelButton: {
    backgroundColor: 'transparent',
    borderRadius: 15,
    paddingVertical: 15,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E8E8E8',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  flyingPizza: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    zIndex: 1000,
  },
  flyingPizzaImage: {
    width: 60,
    height: 60,
  },
});

export default PizzaSizeScreen;