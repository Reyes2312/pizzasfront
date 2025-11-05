// src/components/catalog/CatalogScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ScrollView,
  StatusBar,
  Animated,
  TextInput,
  Alert,
  Dimensions
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { Ingredient } from '../../types';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';

type CatalogScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Catalog'>;

type Props = {
  navigation: CatalogScreenNavigationProp;
};

const { width } = Dimensions.get('window');

const CATEGORIES = [
  { id: 'all', name: 'Todos', icon: '🍕', color: '#e74c3c' },
  { id: 'dough', name: 'Masas', icon: '🥖', color: '#8B4513' },
  { id: 'sauce', name: 'Salsas', icon: '🍅', color: '#c0392b' },
  { id: 'cheese', name: 'Quesos', icon: '🧀', color: '#f39c12' },
  { id: 'meat', name: 'Carnes', icon: '🥓', color: '#e74c3c' },
  { id: 'vegetable', name: 'Verduras', icon: '🥬', color: '#27ae60' },
  { id: 'premium', name: 'Premium', icon: '⭐', color: '#9b59b6' },
];

// Importar todas las imágenes necesarias
const IMAGES = {
  // Masas
  pizzacustom1: require('../../../assets/masa-tradiconal.png'),
  icon: require('../../../assets/Masa-Integral.png'),
  favicon: require('../../../assets/Masa-Sin-Gluten.png'),
  
  // Salsas
  manzana: require('../../../assets/manzana.png'),
  salsabbq: require('../../../assets/salsabbq.png'),
  mayonesa: require('../../../assets/mayonesa.png'),
  
  // Quesos
  mozzarrella: require('../../../assets/Mozzarella.png'),
  quesoazulymiel: require('../../../assets/quesoazulymiel.png'),
  quesoparmesano: require('../../../assets/quesoparmesano.png'),
  
  // Carnes
  peperoni: require('../../../assets/peperoni.png'),
  jamonypina: require('../../../assets/jamonypina.png'),
  tocino: require('../../../assets/tocino.png'),
  puerko: require('../../../assets/puerko.png'),
  pollobbq: require('../../../assets/pollobbq.png'),
  huevojalapeno: require('../../../assets/huevojalapeno.png'),

  // Verduras
  champinones: require('../../../assets/champinones.png'),
  gomitas: require('../../../assets/gomitas.png'),
  
  // Premium
  nutella: require('../../../assets/nutella.png'),
  caviar: require('../../../assets/Caviar.png'),
  Langosta: require('../../../assets/Langosta.png'),
  trufa: require('../../../assets/trufa.png'),
};

const MOCK_INGREDIENTS: Ingredient[] = [
  //  Masas
  { 
    id: '1', 
    name: 'Masa Tradicional', 
    category: 'dough', 
    price: 2.00, 
    available: true,
    description: 'Masa clásica italiana',
    image: IMAGES.pizzacustom1,
    popularity: 95
  },
  { 
    id: '2', 
    name: 'Masa Integral', 
    category: 'dough', 
    price: 2.50, 
    available: true,
    description: 'Masa con harina integral',
    image: IMAGES.icon,
    popularity: 75
  },
  { 
    id: '3', 
    name: 'Masa Sin Gluten', 
    category: 'dough', 
    price: 3.00, 
    available: true,
    description: 'Ideal para celíacos',
    image: IMAGES.favicon,
    popularity: 60
  },

  //  Salsas
  { 
    id: '4', 
    name: 'Salsa de Tomate', 
    category: 'sauce', 
    price: 1.00, 
    available: true,
    description: 'Salsa tradicional italiana',
    image: IMAGES.manzana,
    popularity: 90
  },
  { 
    id: '5', 
    name: 'Salsa Barbacoa', 
    category: 'sauce', 
    price: 1.50, 
    available: true,
    description: 'Salsa ahumada BBQ',
    image: IMAGES.salsabbq,
    popularity: 70
  },
  { 
    id: '6', 
    name: 'Salsa Blanca', 
    category: 'sauce', 
    price: 1.50, 
    available: true,
    description: 'Salsa cremosa',
    image: IMAGES.mayonesa,
    popularity: 65
  },

  //  Quesos
  { 
    id: '7', 
    name: 'Mozzarella', 
    category: 'cheese', 
    price: 2.00, 
    available: true,
    description: 'Queso fresco italiano',
    image: IMAGES.mozzarrella,
    popularity: 98
  },
  { 
    id: '8', 
    name: 'Parmesano', 
    category: 'cheese', 
    price: 2.50, 
    available: true,
    description: 'Queso añejo italiano',
    image: IMAGES.quesoparmesano,
    popularity: 80
  },
  { 
    id: '9', 
    name: 'Queso Azul y Miel', 
    category: 'cheese', 
    price: 3.00, 
    available: true,
    description: 'Queso azul fuerte con miel',
    image: IMAGES.quesoazulymiel,
    popularity: 45
  },

  //  Carnes
  { 
    id: '10', 
    name: 'Pepperoni', 
    category: 'meat', 
    price: 3.00, 
    available: true,
    description: 'Salame picante italiano',
    image: IMAGES.peperoni,
    popularity: 92
  },
  { 
    id: '11', 
    name: 'Jamón y Piña', 
    category: 'meat', 
    price: 2.50, 
    available: true,
    description: 'Jamón con piña tropical',
    image: IMAGES.jamonypina,
    popularity: 78
  },
  { 
    id: '12', 
    name: 'Pollo BBQ', 
    category: 'meat', 
    price: 3.00, 
    available: true,
    description: 'Pollo a la parrilla con salsa BBQ',
    image: IMAGES.pollobbq,
    popularity: 72
  },
  { 
    id: '13', 
    name: 'Tocino', 
    category: 'meat', 
    price: 2.50, 
    available: true,
    description: 'Tocino crujiente y sabroso',
    image: IMAGES.tocino,
    popularity: 85
  },
  { 
    id: '14', 
    name: 'Puerko Especial', 
    category: 'meat', 
    price: 3.00, 
    available: true,
    description: 'Carne de cerdo al estilo dulce-salado',
    image: IMAGES.puerko,
    popularity: 68
  },

  //  Verduras
  { 
    id: '15', 
    name: 'Champiñones', 
    category: 'vegetable', 
    price: 1.50, 
    available: true,
    description: 'Champiñones frescos',
    image: IMAGES.champinones,
    popularity: 68
  },
  { 
    id: '16', 
    name: 'Huevo con Jalapeño', 
    category: 'vegetable', 
    price: 1.50, 
    available: true,
    description: 'Huevo con jalapeño picante',
    image: IMAGES.huevojalapeno,
    popularity: 65
  },
  { 
    id: '17', 
    name: 'Gomitas Dulces', 
    category: 'vegetable', 
    price: 1.00, 
    available: true,
    description: 'Decoración dulce de gomitas',
    image: IMAGES.gomitas,
    popularity: 70
  },

  //  Premium
  { 
    id: '18', 
    name: 'Trufa', 
    category: 'premium', 
    price: 5.00, 
    available: true,
    description: 'Trufa negra fresca',
    image: IMAGES.trufa,
    popularity: 40
  },
  { 
    id: '19', 
    name: 'Caviar', 
    category: 'premium', 
    price: 8.00, 
    available: true,
    description: 'Caviar premium',
    image: IMAGES.caviar,
    popularity: 25
  },
  { 
    id: '20', 
    name: 'Langosta', 
    category: 'premium', 
    price: 7.00, 
    available: true,
    description: 'Langosta fresca',
    image: IMAGES.Langosta,
    popularity: 35
  },
];

const CatalogScreen: React.FC<Props> = ({ navigation }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [ingredients, setIngredients] = useState<Ingredient[]>(MOCK_INGREDIENTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'popularity'>('name');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filteredIngredients = ingredients.filter(ing => {
    const matchesCategory = selectedCategory === 'all' || ing.category === selectedCategory;
    const matchesSearch = ing.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         ing.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const sortedIngredients = [...filteredIngredients].sort((a, b) => {
    switch (sortBy) {
      case 'price':
        return a.price - b.price;
      case 'popularity':
        return (b.popularity || 0) - (a.popularity || 0);
      case 'name':
      default:
        return a.name.localeCompare(b.name);
    }
  });

  const toggleAvailability = (id: string) => {
    setIngredients(prev => prev.map(ing => 
      ing.id === id ? { ...ing, available: !ing.available } : ing
    ));
  };

  const getCategoryStats = () => {
    const stats: { [key: string]: number } = {};
    CATEGORIES.forEach(cat => {
      if (cat.id !== 'all') {
        stats[cat.id] = ingredients.filter(ing => ing.category === cat.id && ing.available).length;
      }
    });
    return stats;
  };

  const categoryStats = getCategoryStats();

  const renderIngredientImage = (item: Ingredient) => (
    <Image 
      source={item.image} 
      style={viewMode === 'grid' ? styles.ingredientImageGrid : styles.ingredientImageList}
      resizeMode="contain"
    />
  );

  const renderIngredientGrid = ({ item }: { item: Ingredient }) => (
    <TouchableOpacity 
      style={[
        styles.ingredientCard,
        styles.ingredientCardGrid,
        !item.available && styles.ingredientCardDisabled
      ]}
      onPress={() => toggleAvailability(item.id)}
      onLongPress={() => {
        Alert.alert(
          item.name,
          `${item.description}\n\nPrecio: $${item.price.toFixed(2)}\nPopularidad: ${item.popularity}%`,
          [{ text: 'OK' }]
        );
      }}
    >
      <View style={styles.ingredientHeader}>
        {renderIngredientImage(item)}
        <TouchableOpacity 
          style={[
            styles.availabilityToggle,
            { backgroundColor: item.available ? '#2ecc71' : '#e74c3c' }
          ]}
        >
          <Ionicons 
            name={item.available ? "checkmark" : "close"} 
            size={16} 
            color="#fff" 
          />
        </TouchableOpacity>
      </View>
      
      <Text style={styles.ingredientName} numberOfLines={2}>{item.name}</Text>
      <Text style={styles.ingredientDescription} numberOfLines={2}>
        {item.description}
      </Text>
      
      <View style={styles.ingredientFooter}>
        <Text style={styles.ingredientPrice}>${item.price.toFixed(2)}</Text>
        <View style={styles.popularityBadge}>
          <Ionicons name="flame" size={12} color="#e74c3c" />
          <Text style={styles.popularityText}>{item.popularity}%</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderIngredientList = ({ item }: { item: Ingredient }) => (
    <TouchableOpacity 
      style={[
        styles.ingredientCard,
        styles.ingredientCardList,
        !item.available && styles.ingredientCardDisabled
      ]}
      onPress={() => toggleAvailability(item.id)}
    >
      <View style={styles.ingredientListLeft}>
        {renderIngredientImage(item)}
        <View style={styles.ingredientListInfo}>
          <Text style={styles.ingredientName}>{item.name}</Text>
          <Text style={styles.ingredientDescription} numberOfLines={1}>
            {item.description}
          </Text>
        </View>
      </View>
      
      <View style={styles.ingredientListRight}>
        <Text style={styles.ingredientPrice}>${item.price.toFixed(2)}</Text>
        <View style={styles.popularityBadge}>
          <Ionicons name="flame" size={12} color="#e74c3c" />
          <Text style={styles.popularityText}>{item.popularity}%</Text>
        </View>
        <TouchableOpacity 
          style={[
            styles.availabilityToggle,
            { backgroundColor: item.available ? '#2ecc71' : '#e74c3c' }
          ]}
        >
          <Ionicons 
            name={item.available ? "checkmark" : "close"} 
            size={16} 
            color="#fff" 
          />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#5B0A0A" barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.title}>Catálogo de Ingredientes</Text>
          <Text style={styles.subtitle}>Personaliza tu experiencia pizza</Text>
        </View>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {/* Barra de búsqueda y filtros */}
        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#7f8c8d" />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar ingredientes..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={20} color="#7f8c8d" />
              </TouchableOpacity>
            )}
          </View>
          
          <View style={styles.controlsRow}>
            <View style={styles.sortContainer}>
              <Text style={styles.controlLabel}>Ordenar por:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <TouchableOpacity 
                  style={[styles.sortButton, sortBy === 'name' && styles.sortButtonActive]}
                  onPress={() => setSortBy('name')}
                >
                  <Text style={[styles.sortText, sortBy === 'name' && styles.sortTextActive]}>
                    Nombre
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.sortButton, sortBy === 'price' && styles.sortButtonActive]}
                  onPress={() => setSortBy('price')}
                >
                  <Text style={[styles.sortText, sortBy === 'price' && styles.sortTextActive]}>
                    Precio
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.sortButton, sortBy === 'popularity' && styles.sortButtonActive]}
                  onPress={() => setSortBy('popularity')}
                >
                  <Text style={[styles.sortText, sortBy === 'popularity' && styles.sortTextActive]}>
                    Popularidad
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
            
            <View style={styles.viewToggle}>
              <TouchableOpacity 
                style={[styles.viewButton, viewMode === 'grid' && styles.viewButtonActive]}
                onPress={() => setViewMode('grid')}
              >
                <Ionicons name="grid" size={20} color={viewMode === 'grid' ? '#fff' : '#7f8c8d'} />
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.viewButton, viewMode === 'list' && styles.viewButtonActive]}
                onPress={() => setViewMode('list')}
              >
                <Ionicons name="list" size={20} color={viewMode === 'list' ? '#fff' : '#7f8c8d'} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Categorías */}
        <Text style={styles.sectionTitle}>Categorías</Text>
        <ScrollView 
          horizontal={true}
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesContainer}
        >
          {CATEGORIES.map(category => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryButton,
                selectedCategory === category.id && styles.categoryButtonSelected
              ]}
              onPress={() => setSelectedCategory(category.id)}
            >
              <View style={[
                styles.categoryIcon,
                { backgroundColor: category.color }
              ]}>
                <Text style={styles.categoryEmoji}>{category.icon}</Text>
              </View>
              <Text style={[
                styles.categoryText,
                selectedCategory === category.id && styles.categoryTextSelected
              ]}>
                {category.name}
              </Text>
              {category.id !== 'all' && (
                <Text style={styles.categoryCount}>
                  {categoryStats[category.id] || 0}
                </Text>
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Contador de resultados */}
        <View style={styles.resultsInfo}>
          <Text style={styles.resultsText}>
            {sortedIngredients.length} ingrediente{sortedIngredients.length !== 1 ? 's' : ''} encontrado{sortedIngredients.length !== 1 ? 's' : ''}
          </Text>
        </View>

        {/* Lista de ingredientes */}
        {sortedIngredients.length > 0 ? (
          <FlatList
            data={sortedIngredients}
            renderItem={viewMode === 'grid' ? renderIngredientGrid : renderIngredientList}
            keyExtractor={item => item.id}
            scrollEnabled={false}
            numColumns={viewMode === 'grid' ? 2 : 1}
            key={viewMode}
            contentContainerStyle={styles.ingredientsContainer}
          />
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🍕</Text>
            <Text style={styles.emptyTitle}>No se encontraron ingredientes</Text>
            <Text style={styles.emptyText}>
              Intenta con otros términos de búsqueda o selecciona otra categoría
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Botón flotante */}
      <TouchableOpacity 
        style={styles.floatingButton}
        onPress={() => navigation.navigate('PizzaBuilder')}
      >
        <View style={styles.floatingButtonContent}>
          <FontAwesome5 name="pizza-slice" size={20} color="#fff" />
          <Text style={styles.floatingButtonText}>Crear Pizza</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#5B0A0A',
    paddingTop: 50,
    paddingBottom: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
  },
  body: {
    flex: 1,
    padding: 15,
  },
  searchSection: {
    marginBottom: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: '#2c3e50',
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sortContainer: {
    flex: 1,
  },
  controlLabel: {
    fontSize: 12,
    color: '#7f8c8d',
    marginBottom: 5,
    fontWeight: '600',
  },
  sortButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  sortButtonActive: {
    backgroundColor: '#e74c3c',
    borderColor: '#e74c3c',
  },
  sortText: {
    fontSize: 12,
    color: '#7f8c8d',
    fontWeight: '500',
  },
  sortTextActive: {
    color: '#fff',
  },
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 4,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  viewButton: {
    padding: 8,
    borderRadius: 8,
  },
  viewButtonActive: {
    backgroundColor: '#e74c3c',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 15,
  },
  categoriesContainer: {
    marginBottom: 20,
  },
  categoryButton: {
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderRadius: 15,
    marginRight: 10,
    borderWidth: 2,
    borderColor: 'transparent',
    minWidth: 80,
  },
  categoryButtonSelected: {
    borderColor: '#e74c3c',
    backgroundColor: '#fff5f5',
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 5,
  },
  categoryEmoji: {
    fontSize: 18,
  },
  categoryText: {
    fontSize: 12,
    color: '#7f8c8d',
    fontWeight: '500',
    textAlign: 'center',
  },
  categoryTextSelected: {
    color: '#e74c3c',
    fontWeight: 'bold',
  },
  categoryCount: {
    fontSize: 10,
    color: '#7f8c8d',
    marginTop: 2,
  },
  resultsInfo: {
    marginBottom: 15,
  },
  resultsText: {
    fontSize: 14,
    color: '#7f8c8d',
    fontStyle: 'italic',
  },
  ingredientsContainer: {
    paddingBottom: 100,
  },
  ingredientCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  ingredientCardGrid: {
    flex: 1,
    margin: 5,
    padding: 15,
    maxWidth: (width - 40) / 2,
  },
  ingredientCardList: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    marginBottom: 10,
  },
  ingredientCardDisabled: {
    opacity: 0.6,
  },
  ingredientHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  ingredientImageGrid: {
    width: 60,
    height: 60,
    borderRadius: 10,
  },
  ingredientImageList: {
    width: 40,
    height: 40,
    borderRadius: 8,
    marginRight: 15,
  },
  availabilityToggle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ingredientName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 4,
  },
  ingredientDescription: {
    fontSize: 12,
    color: '#7f8c8d',
    marginBottom: 10,
    lineHeight: 16,
  },
  ingredientFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ingredientListLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  ingredientListInfo: {
    flex: 1,
  },
  ingredientListRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ingredientPrice: {
    fontSize: 16,
    color: '#e74c3c',
    fontWeight: 'bold',
    marginRight: 10,
  },
  popularityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff5f5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 10,
  },
  popularityText: {
    fontSize: 10,
    color: '#e74c3c',
    fontWeight: 'bold',
    marginLeft: 2,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 14,
    color: '#7f8c8d',
    textAlign: 'center',
    lineHeight: 20,
  },
  floatingButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#e74c3c',
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingVertical: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  floatingButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  floatingButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default CatalogScreen;