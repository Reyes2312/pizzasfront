// src/components/admin/screens/SalesHistoryScreen.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Platform
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

const { height } = Dimensions.get("window");

const years = ["2023", "2024", "2025"];
const months = [
  "Enero","Febrero","Marzo","Abril","Mayo","Junio",
  "Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"
];

const dummySales = [
  { id: "1", fecha:"2024-11-01", cliente:"Juan Pérez", total:420 },
  { id: "2", fecha:"2024-11-01", cliente:"María López", total:250 },
  { id: "3", fecha:"2024-11-02", cliente:"Carlos Díaz", total:320 },
  { id: "4", fecha:"2024-10-28", cliente:"Ana Torres", total:280 },
  { id: "5", fecha:"2023-06-10", cliente:"Pedro Reyes", total:190 },
];

export default function SalesHistoryScreen() {
  const navigation = useNavigation();

  const [year,setYear] = useState<string | null>(null);
  const [month,setMonth] = useState<string | null>(null);
  const [day,setDay] = useState<string | null>(null);

  const filteredSales = dummySales.filter(sale => {
    const [yr, mn, dy] = sale.fecha.split("-");

    if (year && yr !== year) return false;
    if (month && months[parseInt(mn)-1] !== month) return false;
    if (day && dy !== day) return false;

    return true;
  });

  const onChangeYear = (val:string)=>{
    setYear(val);
    setMonth(null);
    setDay(null);
  };

  const onChangeMonth = (val:string)=>{
    setMonth(val);
    setDay(null);
  };

  const onChangeDay = (val:string)=>{
    setDay(val);
  };

  const daysAvailable = ()=>{
    if(!year || !month) return [];
    const list = dummySales.filter(s=>{
      const [yr,mn] = s.fecha.split("-");
      return yr===year && months[parseInt(mn)-1]===month;
    }).map(s=> s.fecha.split("-")[2]);
    return [...new Set(list)];
  };

  return(
    <View style={styles.container}>

      {/* HEADER igual estilo Admin */}
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <TouchableOpacity onPress={()=>navigation.goBack()} style={styles.headerIconBtn}>
            <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={{width:40}}/>
        </View>

        <View style={styles.logoContainer}>
          <Text style={styles.headerTitle}>Historial de Ventas</Text>
        </View>
      </View>

      <ScrollView style={{padding:20}} showsVerticalScrollIndicator={false}>

        <Text style={styles.filterLabel}>Año</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom:15}}>
          {years.map(y=>(
            <TouchableOpacity key={y} onPress={()=>onChangeYear(y)}
              style={[styles.filterBtn, year===y && styles.filterActive]}>
              <Text style={[styles.filterText, year===y && styles.filterTextActive]}>{y}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.filterLabel}>Mes</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom:15}}>
          {months.map(m=>(
            <TouchableOpacity key={m} onPress={()=>onChangeMonth(m)}
              style={[styles.filterBtn, month===m && styles.filterActive]}>
              <Text style={[styles.filterText, month===m && styles.filterTextActive]}>{m}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.filterLabel}>Día</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom:15}}>
          {daysAvailable().map(d=>(
            <TouchableOpacity key={d} onPress={()=>onChangeDay(d)}
              style={[styles.filterBtn, day===d && styles.filterActive]}>
              <Text style={[styles.filterText, day===d && styles.filterTextActive]}>{d}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={{marginTop:10}}>
          {filteredSales.length === 0 ? (
            <Text style={{color:"#7F8C8D", textAlign:"center", marginTop:20}}>
              No hay resultados para el filtro seleccionado.
            </Text>
          ):(
            filteredSales.map(s=>(
              <View key={s.id} style={styles.saleRow}>
                <Ionicons name="receipt-outline" size={20} color="#5B0A0A" />
                <View style={{flex:1, marginLeft:12}}>
                  <Text style={styles.saleCliente}>{s.cliente}</Text>
                  <Text style={styles.saleFecha}>{s.fecha}</Text>
                </View>
                <Text style={styles.saleTotal}>${s.total}</Text>
              </View>
            ))
          )}
        </View>

      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container:{ flex:1, backgroundColor:"#fff" },

  header:{
    backgroundColor:"#5B0A0A",
    height: height * 0.22,
    justifyContent:"flex-end",
    paddingBottom:20,
    borderBottomLeftRadius:30,
    borderBottomRightRadius:30,
    shadowColor:"#000",
    shadowOffset:{width:0,height:4},
    shadowOpacity:0.3,
    shadowRadius:12,
    elevation:8,
    paddingHorizontal:20
  },
  headerTopRow:{
    position:'absolute',
    top: Platform.OS === 'ios' ? 50 : 38,
    left:16,
    right:16,
    flexDirection:'row',
    justifyContent:'space-between'
  },
  headerIconBtn:{
    padding:8,
    borderRadius:12,
    backgroundColor:'rgba(255,255,255,0.18)',
    borderWidth:1,
    borderColor:'rgba(255,255,255,0.28)'
  },
  logoContainer:{
    alignItems:"center"
  },
  headerTitle:{
    color:"#FFFFFF",
    fontSize:24,
    fontWeight:"bold",
    letterSpacing:0.5
  },

  filterLabel:{
    fontSize:16,
    fontWeight:"bold",
    color:"#2C3E50",
    marginBottom:6
  },
  filterBtn:{
    paddingVertical:6,
    paddingHorizontal:14,
    borderRadius:20,
    backgroundColor:"#E6E6E6",
    marginRight:8
  },
  filterActive:{
    backgroundColor:"#5B0A0A"
  },
  filterText:{
    fontSize:13,
    fontWeight:"600",
    color:"#2C3E50"
  },
  filterTextActive:{
    color:"#fff"
  },
  saleRow:{
    flexDirection:"row",
    alignItems:"center",
    backgroundColor:"#fff",
    padding:14,
    borderRadius:14,
    marginBottom:8,
    borderWidth:1,
    borderColor:"#F0F0F0",
  },
  saleCliente:{
    fontSize:15,
    fontWeight:"600",
    color:"#2C3E50"
  },
  saleFecha:{
    fontSize:12,
    color:"#7F8C8D"
  },
  saleTotal:{
    fontWeight:"bold",
    color:"#e74c3c",
    fontSize:15
  }
});
