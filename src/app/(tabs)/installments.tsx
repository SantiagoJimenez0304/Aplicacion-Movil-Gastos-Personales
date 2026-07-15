import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { Colors } from '@/constants/theme';
import { getCuotas, pagarCuota, Cuota } from '@/db/operations';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, Link } from 'expo-router';
import { Plus, CreditCard, CheckCircle2, Edit } from 'lucide-react-native';

export default function InstallmentsScreen() {
  const [cuotas, setCuotas] = useState<Cuota[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();

  const loadData = async () => {
    const data = await getCuotas();
    setCuotas(data);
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

  const handlePagar = async (cuota: Cuota) => {
    if (cuota.cuotas_pagadas >= cuota.cantidad_cuotas) {
      Alert.alert('Info', 'Esta compra ya está totalmente pagada.');
      return;
    }
    
    Alert.alert(
      'Pagar Cuota',
      `¿Deseas registrar el pago de la cuota ${cuota.cuotas_pagadas + 1} de ${cuota.cantidad_cuotas} por $${cuota.valor_cuota.toLocaleString('es-AR')}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Pagar', 
          onPress: async () => {
            await pagarCuota(cuota.id, cuota.cuotas_pagadas);
            await loadData();
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Cuotas y Pagos</Text>
      </View>
      <ScrollView 
        style={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.dark.accent} />}
      >
        <View style={styles.list}>
          {cuotas.map((c) => {
            const isCompleted = c.cuotas_pagadas >= c.cantidad_cuotas;
            const progress = (c.cuotas_pagadas / c.cantidad_cuotas) * 100;
            
            const nextDate = new Date(c.fecha_inicio);
            nextDate.setMonth(nextDate.getMonth() + c.cuotas_pagadas);
            const mesStr = nextDate.toLocaleString('es-ES', { month: 'long' });
            
            return (
              <View key={c.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.iconContainer}>
                    <CreditCard color={Colors.dark.accent} size={24} />
                  </View>
                  <View style={styles.details}>
                    <Text style={styles.desc}>{c.descripcion}</Text>
                    <Text style={styles.vencimiento}>
                      {isCompleted ? 'Finalizado' : `Vence el ${nextDate.getDate()} de ${mesStr.charAt(0).toUpperCase() + mesStr.slice(1)}`}
                    </Text>
                  </View>
                  <Link href={`/add-installment?id=${c.id}`} asChild>
                    <TouchableOpacity style={styles.editButton}>
                      <Edit color={Colors.dark.textSecondary} size={20} />
                    </TouchableOpacity>
                  </Link>
                </View>
                
                <View style={styles.statsRow}>
                  <View style={styles.statCol}>
                    <Text style={styles.statLabel}>Valor Cuota</Text>
                    <Text style={styles.statValue}>${c.valor_cuota.toLocaleString('es-AR')}</Text>
                  </View>
                  <View style={styles.statCol}>
                    <Text style={styles.statLabel}>Pagadas</Text>
                    <Text style={styles.statValue}>{c.cuotas_pagadas} / {c.cantidad_cuotas}</Text>
                  </View>
                </View>

                {/* Progress Bar */}
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${progress}%` }]} />
                </View>

                {isCompleted ? (
                  <View style={styles.completedTag}>
                    <CheckCircle2 color={Colors.dark.success} size={20} />
                    <Text style={styles.completedText}>Totalmente Pagado</Text>
                  </View>
                ) : (
                  <TouchableOpacity style={styles.payButton} onPress={() => handlePagar(c)}>
                    <Text style={styles.payButtonText}>Pagar Cuota Actual</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
          {cuotas.length === 0 && (
            <Text style={styles.emptyText}>No tienes compras en cuotas. Presiona el botón "+" para registrar una.</Text>
          )}
        </View>
      </ScrollView>

      <Link href="/add-installment" asChild>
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
    paddingBottom: 100,
  },
  emptyText: {
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    marginTop: 24,
    lineHeight: 22,
  },
  card: {
    backgroundColor: Colors.dark.backgroundElement,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ffffff1a',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1C263F',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  details: {
    flex: 1,
  },
  desc: {
    color: Colors.dark.text,
    fontSize: 18,
    fontWeight: 'bold',
  },
  vencimiento: {
    color: Colors.dark.danger,
    fontSize: 14,
    marginTop: 4,
  },
  editButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#ffffff0a',
    marginLeft: 8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCol: {
    flex: 1,
  },
  statLabel: {
    color: Colors.dark.textSecondary,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statValue: {
    color: Colors.dark.text,
    fontSize: 18,
    fontWeight: '600',
    marginTop: 4,
  },
  progressTrack: {
    height: 8,
    backgroundColor: Colors.dark.backgroundSelected,
    borderRadius: 4,
    marginBottom: 20,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.dark.success,
  },
  payButton: {
    backgroundColor: Colors.dark.accentMuted,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.dark.accent,
  },
  payButtonText: {
    color: Colors.dark.accent,
    fontWeight: 'bold',
  },
  completedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00E6761A',
    paddingVertical: 12,
    borderRadius: 8,
  },
  completedText: {
    color: Colors.dark.success,
    fontWeight: 'bold',
    marginLeft: 8,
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
