import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, Alert } from 'react-native';
import { Colors } from '@/constants/theme';
import { getTransacciones, deleteTransaccion, getCategorias, Transaccion, Categoria } from '@/db/operations';
import { TransactionItem } from '@/components/TransactionItem';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from 'expo-router';

export default function TransactionsScreen() {
  const [transactions, setTransactions] = useState<Transaccion[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();

  const loadData = async () => {
    const [data, cats] = await Promise.all([
      getTransacciones(),
      getCategorias()
    ]);
    setTransactions(data);
    setCategorias(cats);
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadData();
    });
    return unsubscribe;
  }, [navigation]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getIconForCategory = (id: number) => {
    const cat = categorias.find(c => c.id === id);
    if (cat && cat.icono) return cat.icono;
    return 'circle-dollar-sign';
  };

  const handleDelete = (id: number) => {
    Alert.alert(
      'Eliminar Registro',
      '¿Estás seguro que deseas eliminar esta transacción?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Eliminar', 
          style: 'destructive',
          onPress: async () => {
            await deleteTransaccion(id);
            await loadData();
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Historial</Text>
      </View>
      <ScrollView 
        style={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.dark.accent} />}
      >
        <View style={styles.list}>
          {transactions.map((tx) => (
            <TransactionItem 
              key={tx.id} 
              transaction={tx} 
              iconName={getIconForCategory(tx.categoria_id)} 
              onLongPress={() => handleDelete(tx.id)}
            />
          ))}
          {transactions.length === 0 && (
            <Text style={styles.emptyText}>No hay transacciones guardadas. Presiona el botón "+" en Inicio para añadir una.</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#ffffff11',
  },
  title: {
    color: Colors.dark.text,
    fontSize: 24,
    fontWeight: 'bold',
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
  },
  list: {
    paddingTop: 16,
    paddingBottom: 40,
  },
  emptyText: {
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    marginTop: 24,
    lineHeight: 22,
  },
});
