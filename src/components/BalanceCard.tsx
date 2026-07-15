import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/theme';
import { Wallet } from 'lucide-react-native';

interface BalanceCardProps {
  balance: number;
  income: number;
  expenses: number;
}

export const BalanceCard = ({ balance, income, expenses }: BalanceCardProps) => {
  return (
    <LinearGradient
      colors={['#141B2D', '#1A233A', '#0B0F19']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.cardContainer}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Saldo Actual</Text>
        <Wallet color={Colors.dark.accent} size={24} />
      </View>
      
      <Text style={styles.balanceText}>
        ${balance.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
      </Text>
      
      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Ingresos</Text>
          <Text style={[styles.statValue, { color: Colors.dark.success }]}>
            +${income.toLocaleString('es-AR')}
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Gastos</Text>
          <Text style={[styles.statValue, { color: Colors.dark.danger }]}>
            -${expenses.toLocaleString('es-AR')}
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    borderRadius: 24,
    padding: 24,
    marginVertical: 16,
    shadowColor: Colors.dark.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 10,
    borderWidth: 1,
    borderColor: '#1C263F',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  balanceText: {
    color: Colors.dark.text,
    fontSize: 44,
    fontWeight: '800',
    marginBottom: 32,
    letterSpacing: -1,
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#00000044',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ffffff0a',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  divider: {
    width: 1,
    height: 40,
    backgroundColor: '#ffffff1a',
  },
  statLabel: {
    color: Colors.dark.textSecondary,
    fontSize: 12,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
  },
});
