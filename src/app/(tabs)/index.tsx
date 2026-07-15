import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { Link, useNavigation } from 'expo-router';
import { Plus, AlertCircle } from 'lucide-react-native';
import { Colors } from '@/constants/theme';
import { BalanceCard } from '@/components/BalanceCard';
import { TransactionItem } from '@/components/TransactionItem';
import { getTransacciones, getCategorias, deleteTransaccion, getCuotas, Transaccion, Categoria, Cuota } from '@/db/operations';
import { useStore } from '@/store/useStore';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const [transactions, setTransactions] = useState<Transaccion[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [totalDebt, setTotalDebt] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const { balance, setBalance } = useStore();
  const [income, setIncome] = useState(0);
  const [expenses, setExpenses] = useState(0);
  const navigation = useNavigation();

  const loadData = async () => {
    const [txs, cats, cuotasList] = await Promise.all([
      getTransacciones(),
      getCategorias(),
      getCuotas()
    ]);
    
    setCategorias(cats);
    setTransactions(txs);
    
    // Calculate total debt from installments
    const debt = cuotasList.reduce((acc, cuota) => {
      const remaining = cuota.cantidad_cuotas - cuota.cuotas_pagadas;
      return acc + (remaining > 0 ? remaining * cuota.valor_cuota : 0);
    }, 0);
    setTotalDebt(debt);
    
    let inc = 0;
    let exp = 0;
    txs.forEach(t => {
      if (t.tipo === 'ingreso') inc += t.monto;
      else exp += t.monto;
    });
    
    setIncome(inc);
    setExpenses(exp);
    setBalance(inc - exp);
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

  const getCategoryName = (id: number) => {
    const cat = categorias.find(c => c.id === id);
    if (cat) return cat.nombre;
    if (id === 2) return 'Comida';
    if (id === 3) return 'Transporte';
    return 'Otros';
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

  // Process data for Expense Breakdown
  const expensesByCategory: Record<number, number> = {};
  transactions.filter(t => t.tipo === 'gasto').forEach(t => {
    expensesByCategory[t.categoria_id] = (expensesByCategory[t.categoria_id] || 0) + t.monto;
  });

  const expenseBreakdown = Object.keys(expensesByCategory).map(key => {
    const catId = Number(key);
    return {
      catId,
      name: getCategoryName(catId),
      amount: expensesByCategory[catId],
      percentage: expenses === 0 ? 0 : (expensesByCategory[catId] / expenses) * 100,
      color: ['#00E5FF', '#FF1744', '#FFD600', '#D500F9', '#00E676'][catId % 5] 
    };
  }).sort((a, b) => b.amount - a.amount);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView 
        style={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.dark.accent} />}
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>Hola,</Text>
          <Text style={styles.name}>Bienvenido de vuelta</Text>
        </View>

        <BalanceCard balance={balance} income={income} expenses={expenses} />

        {totalDebt > 0 && (
          <View style={styles.debtAlert}>
            <AlertCircle color={Colors.dark.warning || '#FFD600'} size={20} style={styles.debtIcon} />
            <Text style={styles.debtText}>
              Tienes una deuda pendiente en cuotas de <Text style={styles.debtAmount}>${totalDebt.toLocaleString('es-AR')}</Text>
            </Text>
          </View>
        )}

        {/* Expense Breakdown Visualizer */}
        {expenseBreakdown.length > 0 && (
          <View style={styles.breakdownContainer}>
            <Text style={styles.sectionTitle}>Distribución de Gastos</Text>
            
            <View style={styles.barTrackContainer}>
              {expenseBreakdown.map((item, index) => (
                <View 
                  key={index} 
                  style={[styles.barSegment, { width: `${item.percentage}%`, backgroundColor: item.color }]} 
                />
              ))}
            </View>

            <View style={styles.breakdownLegend}>
              {expenseBreakdown.map((item, index) => (
                <View key={index} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                  <Text style={styles.legendText}>{item.name} ({Math.round(item.percentage)}%)</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={styles.transactionsHeader}>
          <Text style={styles.sectionTitle}>Transacciones Recientes</Text>
          <Link href="/transactions" asChild>
            <TouchableOpacity>
              <Text style={styles.seeAll}>Ver todas</Text>
            </TouchableOpacity>
          </Link>
        </View>

        <View style={styles.transactionsList}>
          {transactions.slice(0, 5).map((tx) => (
            <TransactionItem 
              key={tx.id} 
              transaction={tx} 
              iconName={getIconForCategory(tx.categoria_id)} 
              onLongPress={() => handleDelete(tx.id)}
            />
          ))}
          {transactions.length === 0 && (
            <Text style={styles.emptyText}>No hay transacciones aún.</Text>
          )}
        </View>
      </ScrollView>
      
      <Link href="/add-transaction" asChild>
        <TouchableOpacity style={styles.fab}>
          <Plus color="#000" size={32} />
        </TouchableOpacity>
      </Link>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
  },
  header: {
    marginTop: 24,
    marginBottom: 8,
  },
  greeting: {
    color: Colors.dark.textSecondary,
    fontSize: 16,
    fontWeight: '500',
  },
  name: {
    color: Colors.dark.text,
    fontSize: 24,
    fontWeight: 'bold',
  },
  debtAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3D3D0022', // Subtle yellow/warning tint
    borderWidth: 1,
    borderColor: '#FFD60055',
    padding: 12,
    borderRadius: 12,
    marginTop: 16,
  },
  debtIcon: {
    marginRight: 8,
  },
  debtText: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
    flex: 1,
  },
  debtAmount: {
    color: '#FFD600',
    fontWeight: 'bold',
  },
  breakdownContainer: {
    marginTop: 16,
    padding: 20,
    backgroundColor: Colors.dark.backgroundElement,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#ffffff1a',
  },
  barTrackContainer: {
    flexDirection: 'row',
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    marginTop: 16,
    backgroundColor: '#ffffff11',
  },
  barSegment: {
    height: '100%',
  },
  breakdownLegend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 8,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  legendText: {
    color: Colors.dark.textSecondary,
    fontSize: 12,
  },
  transactionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 16,
  },
  sectionTitle: {
    color: Colors.dark.text,
    fontSize: 18,
    fontWeight: '700',
  },
  seeAll: {
    color: Colors.dark.accent,
    fontSize: 14,
    fontWeight: '600',
  },
  transactionsList: {
    paddingBottom: 100,
  },
  emptyText: {
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    marginTop: 24,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.dark.accent,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: Colors.dark.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  }
});
