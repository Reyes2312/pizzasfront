// src/components/builder/PizzaBuilderScreen.tsx
import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Alert,
  Image,
  Animated,
  Dimensions,
  StatusBar,
  Easing,
  Platform
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { Ingredient, Pizza } from '../../types';
import { Ionicons } from '@expo/vector-icons';

type PizzaBuilderScreenNavigationProp = StackNavigationProp<RootStackParamList, 'PizzaBuilder'>;

type Props = {
  navigation: PizzaBuilderScreenNavigationProp;
};

const { width } = Dimensions.get('window');
const HORIZONTAL_PADDING = 30; // coincide con styles.scrollContent paddingHorizontal + margins
const GAP = 8;
const COLUMNS = 3;
const ITEM_TOTAL_MARGIN = GAP * 2; // left + right margin
const ITEM_WIDTH = Math.floor((width - HORIZONTAL_PADDING - (GAP * (COLUMNS + 1))) / COLUMNS);

// --- Mapas y utilidades fuera del componente para evitar recalculos ---
const INGREDIENT_COLORS: { [key: string]: string } = {
  'Pepperoni': '#e74c3c',
  'Jamón': '#f5b7b1',
  'Tocino': '#8b4513',
  'Champiñones': '#a1887f',
  'Piña': '#f1c40f',
  'Manzana': '#e74c3c',
  'Gomitas': '#e84393',
  'Huevo con Jalapeño': '#27ae60',
  'Jamón y Piña': '#f5b7b1',
  'Queso Azul con Miel': '#3498db',
  'Puerco': '#8b4513',
  'Mayonesa': '#f8f9fa',
  'Nutella': '#8b4513',
  'Pollo BBQ': '#d35400'
};

const INGREDIENT_IMAGES: { [key: string]: any } = {
  'Champiñones': require('../../../assets/champinones.png'),
  'Jamón': require('../../../assets/jamonypina.png'),
  'Pepperoni': require('../../../assets/peperoni.png'),
  'Tocino': require('../../../assets/tocino.png'),
  'Gomitas': require('../../../assets/gomitas.png'),
  'Manzana': require('../../../assets/manzana.png'),
  'Huevo con Jalapeño': require('../../../assets/huevojalapeno.png'),
  'Jamón y Piña': require('../../../assets/jamonypina.png'),
  'Queso Azul con Miel': require('../../../assets/quesoazulymiel.png'),
  'Puerco': require('../../../assets/puerko.png'),
  'Mayonesa': require('../../../assets/mayonesa.png'),
  'Nutella': require('../../../assets/nutella.png'),
  'Piña': require('../../../assets/jamonypina.png'),
  'Pollo BBQ': require('../../../assets/pollobbq.png'),
};

const PIZZA_BASE_IMAGES: { [key: string]: any } = {
  'pepperoni': require('../../../assets/PIZZAPEPERONI.png'),
  'hawaiana': require('../../../assets/PIZZAHAWAIANA.png'),
  'suprema': require('../../../assets/PIZZASUPREMA.png'),
  'vegetariana': require('../../../assets/PIZZAVEGETARIANA.png'),
  'carnivora': require('../../../assets/PIZZACARNIVORA.png'),
  'custom': require('../../../assets/pizzacostum.png')
};

const getIngredientColor = (name: string) => INGREDIENT_COLORS[name] || '#95a5a6';
const getIngredientImage = (name: string) => INGREDIENT_IMAGES[name];

const PizzaBuilderScreen: React.FC<Props> = ({ navigation }) => {
  const [selectedIngredients, setSelectedIngredients] = useState<Ingredient[]>([]);
  const [selectedPizzaType, setSelectedPizzaType] = useState<'custom' | string>('custom');
  const [selectedSize, setSelectedSize] = useState<'small' | 'medium' | 'large'>('medium');
  const [activeCategory, setActiveCategory] = useState('all');
  const [newIngredient, setNewIngredient] = useState<Ingredient | null>(null);
  const [ingredientPulse, setIngredientPulse] = useState<string | null>(null);

  // Animaciones
  const pizzaScaleAnim = useRef(new Animated.Value(1)).current;
  const buttonScaleAnims = useRef<Map<string, Animated.Value>>(new Map()).current;

  const allIngredients: Ingredient[] = useMemo(() => ([
    { id: '9', name: 'Pepperoni', category: 'meat', price: 3.00, available: true },
    { id: '10', name: 'Jamón', category: 'meat', price: 2.50, available: true },
    { id: '12', name: 'Tocino', category: 'meat', price: 2.50, available: true },
    { id: '20', name: 'Puerco', category: 'meat', price: 3.50, available: true },
    { id: '21', name: 'Pollo BBQ', category: 'meat', price: 3.00, available: true },
    { id: '13', name: 'Champiñones', category: 'vegetable', price: 1.50, available: true },
    { id: '22', name: 'Piña', category: 'fruit', price: 2.00, available: true },
    { id: '23', name: 'Manzana', category: 'fruit', price: 2.00, available: true },
    { id: '24', name: 'Jamón y Piña', category: 'special', price: 4.00, available: true },
    { id: '25', name: 'Huevo con Jalapeño', category: 'special', price: 3.50, available: true },
    { id: '26', name: 'Queso Azul con Miel', category: 'special', price: 4.50, available: true },
    { id: '27', name: 'Gomitas', category: 'dessert', price: 2.50, available: true },
    { id: '28', name: 'Nutella', category: 'dessert', price: 3.50, available: true },
    { id: '29', name: 'Mayonesa', category: 'sauce', price: 1.00, available: true },
  ]), []);

  const categories = useMemo(() => ([
    { id: 'all', name: 'Todos' },
    { id: 'meat', name: 'Carnes' },
    { id: 'vegetable', name: 'Verduras' },
    { id: 'fruit', name: 'Frutas' },
    { id: 'special', name: 'Especiales' },
    { id: 'dessert', name: 'Postres' },
  ]), []);

  const sizeMultipliers = { small: 0.8, medium: 1.0, large: 1.3 };
  const sizePrices = { small: 0, medium: 2, large: 4 };

  const filteredIngredients = activeCategory === 'all'
    ? allIngredients
    : allIngredients.filter(ing => ing.category === activeCategory);

  useEffect(() => {
    if (newIngredient) {
      Animated.sequence([
        Animated.timing(pizzaScaleAnim, { toValue: 1.05, duration: 140, useNativeDriver: true }),
        Animated.timing(pizzaScaleAnim, { toValue: 1, duration: 160, useNativeDriver: true })
      ]).start();

      setTimeout(() => setNewIngredient(null), 900);
    }
  }, [newIngredient]);

  const addIngredient = (ingredient: Ingredient) => {
    const btnAnim = buttonScaleAnims.get(ingredient.id) || new Animated.Value(1);
    buttonScaleAnims.set(ingredient.id, btnAnim);

    Animated.sequence([
      Animated.timing(btnAnim, { toValue: 0.88, duration: 90, useNativeDriver: true }),
      Animated.timing(btnAnim, { toValue: 1, duration: 160, useNativeDriver: true })
    ]).start();

    setSelectedIngredients(prev => [...prev, ingredient]);
    setNewIngredient(ingredient);
    setIngredientPulse(ingredient.id);
    setTimeout(() => setIngredientPulse(null), 700);

    if (selectedPizzaType !== 'custom') setSelectedPizzaType('custom');
  };

  const removeIngredient = (ingredientId: string) => {
    setSelectedIngredients(prev => prev.filter(ing => ing.id !== ingredientId));
  };

  const clearPizza = () => {
    setSelectedIngredients([]);
    setSelectedPizzaType('custom');
    setSelectedSize('medium');
    setNewIngredient(null);
  };

  const getBasePrice = () => 8.00;
  const getPizzaPrice = () => {
    const basePrice = getBasePrice();
    const ingredientsPrice = selectedIngredients.reduce((total, ing) => total + ing.price, 0);
    const sizePrice = sizePrices[selectedSize];
    return (basePrice + ingredientsPrice + sizePrice) * sizeMultipliers[selectedSize];
  };

  const getPizzaName = () => {
    const count = selectedIngredients.length;
    if (count === 0) return 'Pizza Personalizada';
    if (count <= 3) return 'Pizza Simple';
    if (count <= 6) return 'Pizza Especial';
    return 'Pizza Supreme';
  };

  const handleAddToCart = () => {
    if (selectedIngredients.length === 0) {
      Alert.alert('Pizza Incompleta', '¡Agrega al menos un ingrediente para crear tu pizza!');
      return;
    }

    Alert.alert(
      '¡Delicioso!',
      `Tu "${getPizzaName()}" ha sido agregada al carrito\nTotal: $${getPizzaPrice().toFixed(2)}`,
      [
        { text: 'Seguir Creando', style: 'cancel' },
        { text: 'Ver Carrito', onPress: () => navigation.navigate('Cart') }
      ]
    );
  };

  // --- Subcomponent: Ingrediente animado en la pizza (distribución circular) ---
  const AnimatedIngredientView: React.FC<{
    ingredient: Ingredient;
    index: number;
    total: number;
    pizzaSize: { width: number; height: number };
    isNew: boolean;
  }> = ({ ingredient, index, total, pizzaSize, isNew }) => {
    const scaleAnim = useRef(new Animated.Value(isNew ? 0 : 1)).current;
    const opacityAnim = useRef(new Animated.Value(isNew ? 0 : 1)).current;
    const bounceAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      if (isNew) {
        Animated.sequence([
          Animated.parallel([
            Animated.spring(scaleAnim, { toValue: 1, friction: 8, tension: 40, useNativeDriver: true }),
            Animated.timing(opacityAnim, { toValue: 1, duration: 260, useNativeDriver: true })
          ]),
          Animated.sequence([
            Animated.timing(bounceAnim, { toValue: -8, duration: 120, easing: Easing.out(Easing.ease), useNativeDriver: true }),
            Animated.timing(bounceAnim, { toValue: 0, duration: 140, easing: Easing.bounce, useNativeDriver: true })
          ])
        ]).start();
      }
    }, [isNew]);

    const getIngredientPosition = () => {
      if (total === 0) return { left: 0, top: 0 };
      const angle = (index / Math.max(total, 1)) * 2 * Math.PI;
      const radius = pizzaSize.width * 0.36;
      const centerX = pizzaSize.width / 2;
      const centerY = pizzaSize.height / 2;
      const randomOffset = (index % 2 === 0 ? 1 : -1) * (Math.random() * 8);

      return {
        left: centerX + (radius + randomOffset) * Math.cos(angle) - 12,
        top: centerY + (radius + randomOffset) * Math.sin(angle) - 12,
      };
    };

    const position = getIngredientPosition();
    const ingredientImage = getIngredientImage(ingredient.name);

    return (
      <Animated.View
        style={[
          styles.animatedIngredient,
          { left: position.left, top: position.top, transform: [{ scale: scaleAnim }, { translateY: bounceAnim }], opacity: opacityAnim }
        ]}
      >
        <View style={[styles.ingredientVisual, { backgroundColor: getIngredientColor(ingredient.name) }]}> 
          {ingredientImage ? (
            <Image source={ingredientImage} style={styles.ingredientVisualImage} resizeMode="contain" />
          ) : (
            <View style={styles.ingredientFallback}>
              <Text style={styles.ingredientFallbackText}>{ingredient.name.charAt(0)}</Text>
            </View>
          )}
        </View>
      </Animated.View>
    );
  };

  // --- Vista principal de la pizza (imagen + ingredientes superpuestos) ---
  const PizzaVisualization: React.FC<{
    ingredients: Ingredient[];
    size: 'small' | 'medium' | 'large';
    pizzaType: string;
    newIngredient: Ingredient | null;
  }> = ({ ingredients, size, pizzaType, newIngredient }) => {
    const getSizeDimensions = () => {
      switch (size) {
        case 'small': return { width: 140, height: 140 };
        case 'medium': return { width: 160, height: 160 };
        case 'large': return { width: 180, height: 180 };
        default: return { width: 160, height: 160 };
      }
    };

    const { width: pizzaWidth, height: pizzaHeight } = getSizeDimensions();
    const pizzaSize = { width: pizzaWidth, height: pizzaHeight };

    const baseImage = PIZZA_BASE_IMAGES[pizzaType] || PIZZA_BASE_IMAGES['custom'];

    return (
      <Animated.View style={[styles.pizzaContainer, { width: pizzaWidth, height: pizzaHeight, transform: [{ scale: pizzaScaleAnim }] }]}>
        <Image source={baseImage} style={[styles.pizzaImage, { width: pizzaWidth, height: pizzaHeight, borderRadius: pizzaWidth / 2 }]} resizeMode="cover" />

        {pizzaType === 'custom' && (
          <View style={styles.ingredientsOverlay} pointerEvents="none">
            {ingredients.map((ingredient, i) => (
              <AnimatedIngredientView
                key={`${ingredient.id}-${i}`}
                ingredient={ingredient}
                index={i}
                total={ingredients.length}
                pizzaSize={pizzaSize}
                isNew={newIngredient?.id === ingredient.id}
              />
            ))}
          </View>
        )}
      </Animated.View>
    );
  };

  // --- Componente: botón de ingrediente en grid ---
  const IngredientButton: React.FC<{ item: Ingredient }> = ({ item }) => {
    const isSelected = selectedIngredients.some(ing => ing.id === item.id);
    const image = getIngredientImage(item.name);
    const scaleAnim = buttonScaleAnims.get(item.id) || new Animated.Value(1);

    return (
      <Animated.View style={{ transform: [{ scale: scaleAnim }], width: ITEM_WIDTH }}>
        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.ingredientButton, isSelected && styles.ingredientSelected]}
          onPress={() => isSelected ? removeIngredient(item.id) : addIngredient(item)}
          disabled={!item.available}
        >
          <View style={styles.ingredientIcon}>
            {image ? (
              <Image source={image} style={styles.ingredientImage} resizeMode="contain" />
            ) : (
              <View style={styles.ingredientFallback}><Text style={styles.ingredientFallbackText}>{item.name.charAt(0)}</Text></View>
            )}
          </View>

          <Text style={[styles.ingredientName, isSelected && styles.ingredientSelectedText]} numberOfLines={1} ellipsizeMode="tail">{item.name}</Text>

          <View style={styles.rowBetween}>
            <Text style={[styles.ingredientPrice, isSelected && styles.ingredientSelectedText]}>+${item.price.toFixed(2)}</Text>
            <View style={[styles.selectionIndicator, isSelected && styles.selectionIndicatorActive]}>
              <Ionicons name={isSelected ? 'checkmark' : 'add'} size={16} color={isSelected ? '#e74c3c' : '#fff'} />
            </View>
          </View>

        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderIngredient = ({ item }: { item: Ingredient }) => <IngredientButton item={item} />;

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#5B0A0A" barStyle="light-content" />

      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.title}>Creador de Pizza</Text>
          <Text style={styles.subtitle}>Diseña tu pizza perfecta</Text>
        </View>
      </View>

      <ScrollView style={styles.body} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        <View style={styles.pizzaSection}>
          <Text style={styles.sectionTitle}>Tu Pizza</Text>
          <View style={styles.pizzaPreviewContainer}>
            <PizzaVisualization ingredients={selectedIngredients} size={selectedSize} pizzaType={selectedPizzaType} newIngredient={newIngredient} />

            <View style={styles.pizzaInfo}>
              <Text style={styles.pizzaName}>{getPizzaName()}</Text>
              <Text style={styles.pizzaDescription}>{selectedIngredients.length} ingredientes seleccionados</Text>

              <View style={styles.ingredientsListContainer}>
                <ScrollView showsVerticalScrollIndicator={false}>
                  {selectedIngredients.map((ingredient) => (
                    <View key={ingredient.id} style={[styles.selectedIngredient, ingredientPulse === ingredient.id && styles.pulsingIngredient]}>
                      {getIngredientImage(ingredient.name) ? (
                        <Image source={getIngredientImage(ingredient.name)} style={styles.selectedIngredientImage} resizeMode="contain" />
                      ) : (
                        <View style={styles.selectedIngredientFallback}><Text style={styles.selectedIngredientFallbackText}>{ingredient.name.charAt(0)}</Text></View>
                      )}

                      <View style={styles.selectedIngredientInfo}>
                        <Text numberOfLines={1} style={styles.selectedIngredientName}>{ingredient.name}</Text>
                        <Text style={styles.selectedIngredientPrice}>+${ingredient.price.toFixed(2)}</Text>
                      </View>

                      <TouchableOpacity onPress={() => removeIngredient(ingredient.id)} style={styles.removeButton}>
                        <Ionicons name="close" size={18} color="#e74c3c" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tamaño de Pizza</Text>
          <View style={styles.sizeSelector}>
            {(['small', 'medium', 'large'] as const).map((sz) => (
              <TouchableOpacity
                key={sz}
                style={[styles.sizeButton, selectedSize === sz && styles.sizeButtonSelected]}
                onPress={() => setSelectedSize(sz)}
              >
                <View style={[styles.sizeIcon, selectedSize === sz && styles.sizeIconSelected]}>
                  <Ionicons name="pizza" size={28} color={selectedSize === sz ? '#fff' : '#e74c3c'} />
                </View>
                <Text style={[styles.sizeText, selectedSize === sz && styles.sizeTextSelected]}>{sz === 'small' ? 'Chica' : sz === 'medium' ? 'Mediana' : 'Grande'}</Text>
                <Text style={[styles.sizePrice, selectedSize === sz && styles.sizePriceSelected]}>+${sizePrices[sz].toFixed(2)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.ingredientsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Ingredientes Disponibles</Text>
            <View>
              <Text style={styles.ingredientsCount}>{selectedIngredients.length} seleccionados</Text>
            </View>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesContent} style={styles.categoriesContainer}>
            {categories.map(cat => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.categoryButton, activeCategory === cat.id && styles.categoryButtonSelected]}
                onPress={() => setActiveCategory(cat.id)}
                activeOpacity={0.8}
              >
                <Text style={[styles.categoryText, activeCategory === cat.id && styles.categoryTextSelected]} numberOfLines={1} ellipsizeMode="tail">{cat.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.ingredientsGridContainer}>
            <FlatList
              data={filteredIngredients}
              renderItem={renderIngredient}
              keyExtractor={item => item.id}
              numColumns={COLUMNS}
              scrollEnabled={false}
              columnWrapperStyle={{ justifyContent: 'space-between' }}
              contentContainerStyle={styles.ingredientsGrid}
            />
          </View>
        </View>

        <View style={styles.spacer} />
      </ScrollView>

      <View style={styles.actionBar}>
        <View style={styles.priceContainer}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalPrice}>${getPizzaPrice().toFixed(2)}</Text>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.clearButton} onPress={clearPizza}>
            <Ionicons name="trash-outline" size={22} color="#7f8c8d" />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.addToCartButton, selectedIngredients.length === 0 && styles.addToCartButtonDisabled]} onPress={handleAddToCart} disabled={selectedIngredients.length === 0} activeOpacity={0.9}>
            <Ionicons name="cart" size={20} color="#fff" />
            <Text style={styles.addToCartText}>Agregar al Carrito</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: { backgroundColor: '#5B0A0A', paddingTop: Platform.OS === 'android' ? 30 : 50, paddingBottom: 18, borderBottomLeftRadius: 22, borderBottomRightRadius: 22 },
  headerContent: { paddingHorizontal: 20 },
  title: { fontSize: 26, fontWeight: '700', color: '#fff', marginBottom: 4 },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.95)' },
  body: { flex: 1 },
  scrollContent: { padding: 15, paddingBottom: 160 },

  pizzaSection: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 3 },
  pizzaPreviewContainer: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  pizzaContainer: { position: 'relative', alignItems: 'center', justifyContent: 'center' },
  pizzaImage: { borderWidth: 3, borderColor: '#f0e6d2' },
  ingredientsOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  animatedIngredient: { position: 'absolute', width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  ingredientVisual: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.18, shadowRadius: 2, elevation: 3 },
  ingredientVisualImage: { width: 18, height: 18 },
  ingredientFallback: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#3498db', alignItems: 'center', justifyContent: 'center' },
  ingredientFallbackText: { color: '#fff', fontSize: 10, fontWeight: '700' },

  pizzaInfo: { flex: 1, marginLeft: 12, maxWidth: width * 0.48 },
  pizzaName: { fontSize: 18, fontWeight: '700', color: '#2c3e50', marginBottom: 6 },
  pizzaDescription: { fontSize: 13, color: '#7f8c8d', marginBottom: 12 },

  ingredientsListContainer: { maxHeight: 120 },
  selectedIngredient: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8f9fa', paddingVertical: 8, paddingHorizontal: 10, borderRadius: 10, marginBottom: 8, minHeight: 44 },
  selectedIngredientImage: { width: 24, height: 24, marginRight: 10 },
  selectedIngredientFallback: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#3498db', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  selectedIngredientFallbackText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  selectedIngredientInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  selectedIngredientName: { fontSize: 14, color: '#2c3e50', fontWeight: '600', flex: 1, marginRight: 8 },
  selectedIngredientPrice: { fontSize: 12, color: '#e74c3c', fontWeight: '700' },
  pulsingIngredient: { backgroundColor: '#fff5f5' },
  removeButton: { padding: 6, marginLeft: 8 },

  section: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 3 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#2c3e50', marginBottom: 8 },

  sizeSelector: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  sizeButton: { flex: 1, alignItems: 'center', backgroundColor: '#f8f9fa', padding: 14, borderRadius: 12, borderWidth: 1, borderColor: 'transparent', marginHorizontal: 4 },
  sizeButtonSelected: { backgroundColor: '#e74c3c', borderColor: '#e74c3c' },
  sizeIcon: { alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  sizeText: { fontSize: 14, fontWeight: '700', color: '#2c3e50' },
  sizeTextSelected: { color: '#fff' },
  sizePrice: { fontSize: 12, color: '#7f8c8d', fontWeight: '600' },
  sizePriceSelected: { color: '#fff' },

  ingredientsSection: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 3, minHeight: 260 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  ingredientsCount: { fontSize: 14, color: '#7f8c8d', fontWeight: '600' },

  categoriesContainer: { marginBottom: 12 },
  categoriesContent: { paddingHorizontal: 4 },
  categoryButton: { width: 96, height: 40, backgroundColor: '#f8f9fa', paddingHorizontal: 8, paddingVertical: 8, borderRadius: 20, marginRight: 8, borderWidth: 1, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  categoryButtonSelected: { backgroundColor: '#e74c3c', borderColor: '#e74c3c' },
  categoryText: { fontSize: 14, fontWeight: '700', color: '#2c3e50' },
  categoryTextSelected: { color: '#fff' },

  ingredientsGridContainer: { flex: 1 },
  ingredientsGrid: { paddingBottom: 10 },

  ingredientButton: { alignItems: 'center', backgroundColor: '#fff', padding: 10, borderRadius: 12, margin: GAP, borderWidth: 1, borderColor: '#f0f0f0', minHeight: 140, justifyContent: 'space-between' },
  ingredientSelected: { backgroundColor: '#e74c3c' },
  ingredientIcon: { width: 90, height: 90, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  ingredientImage: { width: 74, height: 74 },
  ingredientName: { fontSize: 13, fontWeight: '700', color: '#2c3e50', textAlign: 'center' },
  ingredientSelectedText: { color: '#fff' },
  ingredientPrice: { fontSize: 12, color: '#e74c3c', fontWeight: '700' },
  selectionIndicator: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#bdc3c7', alignItems: 'center', justifyContent: 'center' },
  selectionIndicatorActive: { backgroundColor: '#fff' },

  rowBetween: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 },

  spacer: { height: 110 },
  actionBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', padding: 14, borderTopWidth: 1, borderTopColor: '#ecf0f1', shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 10 },
  priceContainer: { alignItems: 'center', marginBottom: 8 },
  totalLabel: { fontSize: 14, color: '#7f8c8d', marginBottom: 2 },
  totalPrice: { fontSize: 26, fontWeight: '800', color: '#e74c3c' },
  actionButtons: { flexDirection: 'row', alignItems: 'center' },
  clearButton: { width: 52, height: 52, backgroundColor: '#f8f9fa', borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  addToCartButton: { flex: 1, flexDirection: 'row', backgroundColor: '#e74c3c', borderRadius: 26, padding: 14, alignItems: 'center', justifyContent: 'center' },
  addToCartButtonDisabled: { backgroundColor: '#bdc3c7' },
  addToCartText: { color: '#fff', fontSize: 15, fontWeight: '800', marginLeft: 10 },
});

export default PizzaBuilderScreen;
