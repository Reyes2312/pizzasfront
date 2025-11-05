// src/components/admin/AdminDashboardScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Image,
  StatusBar,
  Modal,
  Dimensions,
  Platform
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

const AdminDashboardScreen = () => {
  const navigation = useNavigation();
  const { logout } = useAuth();
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('all');

  const [dailyOrders] = useState([
    { id: '1', customer: 'Juan Pérez', total: 25.50, status: 'preparing', time: '10:30 AM' },
    { id: '2', customer: 'María García', total: 18.00, status: 'received', time: '11:15 AM' },
    { id: '3', customer: 'Carlos López', total: 32.75, status: 'ready', time: '11:45 AM' },
    { id: '4', customer: 'Ana Martínez', total: 22.00, status: 'delivered', time: '12:20 PM' },
  ]);

  const stats = {
    todaySales: 1250.75,
    pendingOrders: 3,
    completedOrders: 15,
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'received': return '#3498db';
      case 'preparing': return '#f39c12';
      case 'ready': return '#2ecc71';
      case 'delivered': return '#27ae60';
      default: return '#7f8c8d';
    }
  };

  const filteredOrders = selectedFilter === "all"
    ? dailyOrders
    : dailyOrders.filter(item => item.status === selectedFilter);

  const renderOrderItem = ({ item }: { item: any }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <Text style={styles.orderId}>Pedido #{item.id}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      <Text style={styles.customerName}>Cliente: {item.customer}</Text>
      <Text style={styles.orderTotal}>Total: ${item.total}</Text>
      <Text style={styles.orderTime}>Hora: {item.time}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#5B0A0A" barStyle="light-content" />

      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <TouchableOpacity onPress={() => setMenuVisible(true)} style={styles.headerIconBtn}>
            <Ionicons name="menu" size={26} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity onPress={logout} style={styles.headerIconBtn}>
            <Ionicons name="log-out-outline" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Image
              source={require('../../../assets/logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.headerTitle}>PizzaSO</Text>
          <Text style={styles.headerSubtitle}>Panel Administrador</Text>
        </View>
      </View>

      {/* BODY */}
      <ScrollView
        style={styles.body}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Estadísticas del Día</Text>

          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Ionicons name="cash-outline" size={22} color="#e74c3c" />
              <Text style={styles.statValue}>${stats.todaySales}</Text>
              <Text style={styles.statLabel}>Ventas Hoy</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="timer-outline" size={22} color="#e74c3c" />
              <Text style={styles.statValue}>{stats.pendingOrders}</Text>
              <Text style={styles.statLabel}>Pendientes</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="checkmark-done-outline" size={22} color="#e74c3c" />
              <Text style={styles.statValue}>{stats.completedOrders}</Text>
              <Text style={styles.statLabel}>Completados</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pedidos del Día</Text>

          {/* FILTROS */}
          <View style={styles.filterContainer}>
            {[
              { key: 'all', label: 'Todos' },
              { key: 'received', label: 'Recibidos' },
              { key: 'preparing', label: 'Preparando' },
              { key: 'ready', label: 'Listos' },
              { key: 'delivered', label: 'Entregados' }
            ].map(opt => (
              <TouchableOpacity
                key={opt.key}
                onPress={() => setSelectedFilter(opt.key)}
                style={[
                  styles.filterBtn,
                  selectedFilter === opt.key && styles.filterBtnActive
                ]}
              >
                <Text style={[
                  styles.filterBtnText,
                  selectedFilter === opt.key && styles.filterBtnTextActive
                ]}>{opt.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {filteredOrders.length === 0 ? (
            <Text style={{ color: '#7F8C8D', marginTop: 12, textAlign: 'center' }}>
              no hay pedidos en este estado
            </Text>
          ) : (
            <FlatList
              data={filteredOrders}
              renderItem={renderOrderItem}
              keyExtractor={(it) => it.id}
              scrollEnabled={false}
              style={{ marginTop: 10 }}
            />
          )}
        </View>
      </ScrollView>

      {/* MENÚ HAMBURGUESA lateral */}
      <Modal visible={menuVisible} transparent animationType="fade">
        <View style={styles.menuOverlay}>
          <TouchableOpacity style={styles.menuBackdrop} activeOpacity={1} onPress={() => setMenuVisible(false)} />
          <View style={styles.menu}>
            <TouchableOpacity
              style={styles.menuCloseFab}
              onPress={() => setMenuVisible(false)}
            >
              <Ionicons name="close" size={20} color="#FFFFFF" />
            </TouchableOpacity>

            <Text style={styles.menuTitle}>Menú Administrador</Text>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => navigation.navigate("ManageIngredients" as never)}
            >
              <View style={styles.menuIconWrap}>
                <Ionicons name="fast-food-outline" size={20} color="#5B0A0A" />
              </View>
              <Text style={styles.menuItemText}>Gestionar Ingredientes</Text>
              <Ionicons name="chevron-forward" size={18} color="#A0A0A0" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => navigation.navigate("SalesHistory" as never)}
            >
              <View style={styles.menuIconWrap}>
                <Ionicons name="receipt-outline" size={20} color="#5B0A0A" />
              </View>
              <Text style={styles.menuItemText}>Historial de Ventas</Text>
              <Ionicons name="chevron-forward" size={18} color="#A0A0A0" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => navigation.navigate("Reports" as never)}
            >
              <View style={styles.menuIconWrap}>
                <Ionicons name="bar-chart-outline" size={20} color="#5B0A0A" />
              </View>
              <Text style={styles.menuItemText}>Reportes</Text>
              <Ionicons name="chevron-forward" size={18} color="#A0A0A0" />
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            <TouchableOpacity style={styles.logoutRow} onPress={logout}>
              <Ionicons name="log-out-outline" size={20} color="#e74c3c" />
              <Text style={styles.logoutText}>Cerrar Sesión</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

/* ====== ESTILOS ====== */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },

  /* Header tipo LoginScreen */
  header: {
    backgroundColor: '#5B0A0A',
    height: height * 0.3, // más alto como tu login
    justifyContent: 'flex-end',
    paddingBottom: 26,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
    paddingHorizontal: 20,
  },
  headerTopRow: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 54 : 44,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  headerIconBtn: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  logoContainer: {
    alignItems: 'center',
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  logo: { width: 50, height: 50, tintColor: '#FFFFFF' },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 15,
    marginTop: 4,
    fontStyle: 'italic',
  },

  /* Body */
  body: { flex: 1 },
  section: { paddingHorizontal: 22, paddingTop: 20 },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 12,
  },

  /* Stats */
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 16,
    alignItems: 'center',
    marginHorizontal: 6,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  statValue: { fontSize: 18, fontWeight: 'bold', color: '#e74c3c', marginTop: 6 },
  statLabel: { fontSize: 12, color: '#7F8C8D', marginTop: 2 },

  /* Orders */
  orderCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    marginHorizontal: 2,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
    alignItems: 'center',
  },
  orderId: { fontSize: 16, fontWeight: 'bold', color: '#2C3E50' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  customerName: { fontSize: 14, color: '#7F8C8D' },
  orderTotal: { fontSize: 14, fontWeight: 'bold', color: '#e74c3c' },
  orderTime: { fontSize: 12, color: '#7F8C8D', marginBottom: 6 },

  /* Menú hamburguesa lateral */
  menuOverlay: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  menuBackdrop: {
    flex: 1, // área oscura que cierra al tocar
  },
  menu: {
    width: width * 0.82, // menú más grande
    backgroundColor: '#FFFFFF',
    height: '100%',
    paddingTop: 54,
    paddingHorizontal: 16,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
    borderLeftWidth: 0,
    // Simulación “glass-like” con contenedor claro y sombras suaves
    shadowColor: '#000',
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 14,
  },
  menuCloseFab: {
    position: 'absolute',
    top: 20,
    right: 16,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#5B0A0A',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 5,
  },
  menuTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 14,
    marginTop: 10,
    paddingLeft: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 12,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#F1F1F1',
    backgroundColor: '#FFFFFF',
  },
  menuIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(91,10,10,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuItemText: {
    flex: 1,
    fontSize: 16,
    color: '#2C3E50',
    fontWeight: '600',
  },
  menuDivider: {
    height: 1,
    backgroundColor: '#ECECEC',
    marginVertical: 12,
  },
  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 8,
  },
  logoutText: {
    marginLeft: 10,
    color: '#e74c3c',
    fontSize: 16,
    fontWeight: '700',
  },
   filterContainer:{
    flexDirection:'row',
    flexWrap:'wrap',
    gap:8,
    marginTop:6
  },
  filterBtn:{
    paddingVertical:6,
    paddingHorizontal:14,
    borderRadius:20,
    backgroundColor:'#E6E6E6'
  },
  filterBtnActive:{
    backgroundColor:'#5B0A0A'
  },
  filterBtnText:{
    fontSize:13,
    fontWeight:'600',
    color:'#2C3E50'
  },
  filterBtnTextActive:{
    color:'#fff'
  }
});

export default AdminDashboardScreen;
