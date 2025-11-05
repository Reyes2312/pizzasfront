// src/components/admin/screens/ManageIngredientsScreen.tsx
import React, { useState } from "react";
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  FlatList, Image, TextInput, Modal, StatusBar
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function ManageIngredientsScreen({ navigation }: any) {

  const INGREDIENT_IMAGES: any = {
    "Pepperoni": require("../../../../assets/peperoni.png"),
    "Champiñones": require("../../../../assets/champinones.png"),
    "Pollo BBQ": require("../../../../assets/pollobbq.png"),
    "Tocino": require("../../../../assets/tocino.png"),
    "Gomitas": require("../../../../assets/gomitas.png"),
    "Manzana": require("../../../../assets/manzana.png"),
    "Nutella": require("../../../../assets/nutella.png"),
    "Mayonesa": require("../../../../assets/mayonesa.png"),
  };

  const CATEGORIES = [
    { id:"all", name:"Todos" },
    { id:"meat", name:"Carnes" },
    { id:"vegetable", name:"Verduras"},
    { id:"fruit", name:"Frutas"},
    { id:"special", name:"Especiales"},
    { id:"dessert", name:"Postres"},
    { id:"sauce", name:"Salsas"},
  ];

  const [ingredients,setIngredients] = useState([
    {id:"1", name:"Pepperoni", category:"meat", price:3, available:true},
    {id:"2", name:"Champiñones", category:"vegetable", price:1.5, available:true},
    {id:"3", name:"Pollo BBQ", category:"meat", price:3, available:true},
    {id:"4", name:"Tocino", category:"meat", price:2.5, available:true},
    {id:"5", name:"Gomitas", category:"dessert", price:2.5, available:true},
    {id:"6", name:"Manzana", category:"fruit", price:2, available:true},
    {id:"7", name:"Nutella", category:"dessert", price:3.5, available:true},
    {id:"8", name:"Mayonesa", category:"sauce", price:1, available:true},
  ]);

  const [filter,setFilter] = useState("all");
  const [modal,setModal] = useState(false);
  const [editID, setEditID] = useState<string|null>(null);

  const [data,setData] = useState({ name:"", category:"meat", price:"", imageName:"" });

  const filtered = filter==="all"?ingredients:ingredients.filter(i=>i.category===filter);

  const openAdd = ()=>{
    setEditID(null);
    setData({name:"",category:"meat",price:"",imageName:""});
    setModal(true);
  }

  const openEdit = (item:any)=>{
    setEditID(item.id);
    setData({name:item.name,category:item.category,price:item.price.toString(),imageName:item.name});
    setModal(true);
  }

  const save=()=>{
    if(!data.name.trim() || !data.price.trim() || !data.imageName.trim()) return;
    
    if(editID){
      setIngredients(ingredients.map(i=> i.id===editID? {...i,name:data.name,category:data.category,price:parseFloat(data.price)}:i ))
    }else{
      setIngredients([...ingredients,{id:Date.now().toString(), name:data.name, category:data.category, price:parseFloat(data.price), available:true}]);
    }
    setModal(false);
  }

  const remove=(id:string)=>{
    setIngredients(ingredients.filter(i=>i.id!==id));
  }

  const IngredientCard = ({item}:any)=>(  
    <View style={styles.card}>
      {INGREDIENT_IMAGES[item.name]?( <Image source={INGREDIENT_IMAGES[item.name]} style={{width:60,height:60}}/>)
      :(<View style={{width:60,height:60,backgroundColor:"#ccc",borderRadius:30}}/>)}

      <Text style={{fontWeight:"bold",marginTop:6}}>{item.name}</Text>
      <Text style={{color:"#5B0A0A",fontWeight:"bold"}}>${item.price}</Text>

      <View style={{flexDirection:"row", marginTop:5}}>
        <TouchableOpacity onPress={()=>openEdit(item)} style={{marginRight:10}}>
          <Ionicons name="create-outline" color="#2980b9" size={20}/>
        </TouchableOpacity>
        <TouchableOpacity onPress={()=>remove(item.id)}>
          <Ionicons name="trash-outline" color="#e74c3c" size={20}/>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#5B0A0A"/>
      <View style={styles.header}>
        <TouchableOpacity onPress={()=>navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff"/>
        </TouchableOpacity>
        <Text style={styles.title}>Gestionar Ingredientes</Text>
        <View style={{width:24}}/>
      </View>

      <ScrollView contentContainerStyle={{padding:20}}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom:10}}>
          {CATEGORIES.map(c=>(
            <TouchableOpacity key={c.id} onPress={()=>setFilter(c.id)} style={[styles.fbtn, filter===c.id&&styles.activeBtn]}>
              <Text style={[styles.ftext,filter===c.id&&styles.ftextA]}>{c.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <FlatList
          data={filtered}
          renderItem={IngredientCard}
          keyExtractor={(i)=>i.id}
          numColumns={3}
          scrollEnabled={false}
        />

      </ScrollView>

      <TouchableOpacity style={styles.add} onPress={openAdd}>
        <Ionicons name="add" size={26} color="#fff"/>
      </TouchableOpacity>

      {/* MODAL */}
      <Modal visible={modal} transparent animationType="slide">
        <View style={styles.modal}>
          <View style={styles.mbox}>

            <TouchableOpacity onPress={()=>setModal(false)} style={{position:"absolute",top:12,right:12}}>
              <Ionicons name="close" size={26} color="#5B0A0A"/>
            </TouchableOpacity>

            <Text style={styles.modalTitle}>{editID?"Editar Ingrediente":"Nuevo Ingrediente"}</Text>

            <TextInput placeholder="Nombre" style={styles.input} value={data.name} onChangeText={t=>setData({...data,name:t})}/>
            <TextInput placeholder="Precio" style={styles.input} keyboardType="decimal-pad" value={data.price} onChangeText={t=>setData({...data,price:t})}/>

            <Text style={{fontWeight:"bold",color:"#2c3e50",marginBottom:6}}>Seleccionar Imagen:</Text>
            <View style={{flexDirection:"row",flexWrap:"wrap",justifyContent:"center"}}>
              {Object.keys(INGREDIENT_IMAGES).map(key=>(
                <TouchableOpacity key={key} onPress={()=>setData({...data,imageName:key})} style={[ data.imageName===key && styles.selectedImg ]}>
                  <Image source={INGREDIENT_IMAGES[key]} style={{width:60,height:60,margin:6,borderRadius:12}}/>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={styles.saveBtn} onPress={save}>
              <Text style={{color:"#fff",fontWeight:"bold",fontSize:16}}>Guardar</Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container:{flex:1,backgroundColor:"#fff"},
  header:{backgroundColor:"#5B0A0A",paddingTop:45,paddingBottom:12,flexDirection:"row",alignItems:"center",justifyContent:"space-between",paddingHorizontal:20,borderBottomLeftRadius:28,borderBottomRightRadius:28},
  title:{color:"#fff",fontWeight:"bold",fontSize:20,letterSpacing:1},
  fbtn:{paddingVertical:6,paddingHorizontal:14,borderRadius:20,backgroundColor:"#E6E6E6",marginRight:8},
  activeBtn:{backgroundColor:"#5B0A0A"},
  ftext:{color:"#2C3E50",fontWeight:"600"},
  ftextA:{color:"#fff"},
  card:{backgroundColor:"#fff",width:100,alignItems:"center",justifyContent:"center",padding:10,margin:5,borderRadius:14,borderWidth:1,borderColor:"#EEE",shadowColor:"#000",shadowOpacity:.05,shadowOffset:{width:0,height:2}},
  add:{position:"absolute",bottom:20,right:20,backgroundColor:"#5B0A0A",width:62,height:62,borderRadius:31,alignItems:"center",justifyContent:"center",shadowColor:"#000",shadowOpacity:.25,shadowOffset:{width:0,height:4}},
  modal:{flex:1,backgroundColor:"rgba(0,0,0,0.35)",justifyContent:"center",alignItems:"center"},
  mbox:{backgroundColor:"#fff",padding:25,width:"85%",borderRadius:18,shadowColor:"#000",shadowOpacity:.25,shadowOffset:{width:0,height:3}},
  modalTitle:{fontWeight:"bold",color:"#5B0A0A",fontSize:20,textAlign:"center",marginBottom:12},
  input:{borderWidth:1,borderColor:"#ccc",padding:12,borderRadius:10,marginBottom:10,backgroundColor:"#F9F9F9",fontSize:15},
  saveBtn:{backgroundColor:"#5B0A0A",padding:14,borderRadius:12,alignItems:"center",marginTop:8},
  selectedImg:{borderWidth:2,borderColor:"#5B0A0A",borderRadius:14}
});
