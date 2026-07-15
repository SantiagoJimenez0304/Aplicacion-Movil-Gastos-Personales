import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '@/constants/theme';
import { Briefcase, Coffee, Car, Film, Zap, CircleDollarSign, Monitor } from 'lucide-react-native';
import { Transaccion } from '@/db/operations';

interface Props {
  transaction: Transaccion;
  iconName: string;
  onLongPress?: () => void;
}

export const TransactionItem = ({ transaction, iconName, onLongPress }: Props) => {
  const isIncome = transaction.tipo === 'ingreso';
  
  const renderIcon = () => {
    const props = { color: Colors.dark.textSecondary, size: 20 };
    switch (iconName) {
      case 'briefcase': return <Briefcase {...props} />;
      case 'coffee': return <Coffee {...props} />;
      case 'car': return <Car {...props} />;
      case 'film': return <Film {...props} />;
      case 'zap': return <Zap {...props} />;
      case 'monitor': return <Monitor {...props} />;
      default: return <CircleDollarSign {...props} />;
    }
  };

  return (
    <TouchableOpacity 
      style={styles.container}
      onLongPress={onLongPress}
      delayLongPress={500}
    >
      <View style={styles.iconContainer}>
        {renderIcon()}
      </View>
      <View style={styles.detailsContainer}>
        <Text style={styles.description}>{transaction.descripcion}</Text>
        <Text style={styles.date}>{new Date(transaction.fecha).toLocaleDateString('es-AR')}</Text>
      </View>
      <View style={styles.amountContainer}>
        <Text style={[styles.amount, { color: isIncome ? Colors.dark.success : Colors.dark.text }]}>
          {isIncome ? '+' : '-'}${transaction.monto.toLocaleString('es-AR')}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#ffffff11',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.dark.backgroundElement,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    borderWidth: 1,
    borderColor: '#ffffff0a',
  },
  detailsContainer: {
    flex: 1,
  },
  description: {
    color: Colors.dark.text,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  date: {
    color: Colors.dark.textSecondary,
    fontSize: 12,
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 16,
    fontWeight: '700',
  },
});
