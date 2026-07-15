import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors } from '@/constants/theme';
import { addCuota, getCuotaById, updateCuota } from '@/db/operations';

export default function AddInstallmentScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [descripcion, setDescripcion] = useState('');
  const [montoTotal, setMontoTotal] = useState('');
  const [cantidadCuotas, setCantidadCuotas] = useState('');
  const [diaVencimiento, setDiaVencimiento] = useState('');
  const [mesInicio, setMesInicio] = useState((new Date().getMonth() + 1).toString());

  useEffect(() => {
    if (id) {
      const loadCuota = async () => {
        const cuota = await getCuotaById(Number(id));
        if (cuota) {
          setDescripcion(cuota.descripcion);
          setMontoTotal(cuota.monto_total.toString());
          setCantidadCuotas(cuota.cantidad_cuotas.toString());
          setDiaVencimiento(cuota.dia_vencimiento.toString());
          const initDate = new Date(cuota.fecha_inicio);
          setMesInicio((initDate.getMonth() + 1).toString());
        }
      };
      loadCuota();
    }
  }, [id]);

  const handleSave = async () => {
    if (!descripcion || !montoTotal || !cantidadCuotas || !diaVencimiento || !mesInicio) {
      Alert.alert('Error', 'Todos los campos son obligatorios');
      return;
    }
    
    const monto = Number(montoTotal);
    const cantidad = Number(cantidadCuotas);
    const dia = Number(diaVencimiento);
    const mes = Number(mesInicio);

    if (isNaN(monto) || isNaN(cantidad) || isNaN(dia) || isNaN(mes) || dia < 1 || dia > 31 || mes < 1 || mes > 12) {
      Alert.alert('Error', 'Ingrese valores numéricos válidos (Día 1-31, Mes 1-12)');
      return;
    }

    const valorCuota = monto / cantidad;
    
    const startDate = new Date();
    startDate.setMonth(mes - 1);
    startDate.setDate(dia);

    try {
      if (id) {
        await updateCuota(
          Number(id),
          descripcion,
          monto,
          cantidad,
          valorCuota,
          startDate.toISOString(),
          dia
        );
      } else {
        await addCuota(
          descripcion,
          monto,
          cantidad,
          valorCuota,
          startDate.toISOString(),
          dia
        );
      }

      Alert.alert(
        id ? '¡Cuota Actualizada! 💳' : '¡Notificación Programada! 💳', 
        `Recuerda que el día ${dia} vence tu cuota de ${descripcion} ($${valorCuota.toFixed(2)}).`
      );

      router.back();
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'No se pudo guardar la compra en cuotas');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Descripción</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej: Computadora nueva"
          placeholderTextColor={Colors.dark.textSecondary}
          value={descripcion}
          onChangeText={setDescripcion}
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.label}>Monto Total</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          placeholder="0.00"
          placeholderTextColor={Colors.dark.textSecondary}
          value={montoTotal}
          onChangeText={setMontoTotal}
        />
      </View>

      <View style={styles.row}>
        <View style={[styles.inputContainer, { flex: 1, marginRight: 8 }]}>
          <Text style={styles.label}>Nº Cuotas</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            placeholder="12"
            placeholderTextColor={Colors.dark.textSecondary}
            value={cantidadCuotas}
            onChangeText={setCantidadCuotas}
          />
        </View>
        <View style={[styles.inputContainer, { flex: 1, marginLeft: 8 }]}>
          <Text style={styles.label}>Día Vencimiento</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            placeholder="1 al 31"
            placeholderTextColor={Colors.dark.textSecondary}
            value={diaVencimiento}
            onChangeText={setDiaVencimiento}
          />
        </View>
      </View>
      
      <View style={styles.row}>
        <View style={[styles.inputContainer, { flex: 1 }]}>
          <Text style={styles.label}>Mes del primer pago (1 al 12)</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            placeholder="Ej: 8 para Agosto"
            placeholderTextColor={Colors.dark.textSecondary}
            value={mesInicio}
            onChangeText={setMesInicio}
          />
        </View>
      </View>

      {Boolean(montoTotal) && Boolean(cantidadCuotas) && !isNaN(Number(montoTotal)) && !isNaN(Number(cantidadCuotas)) && (
        <View style={styles.previewContainer}>
          <Text style={styles.previewLabel}>Valor por cada cuota:</Text>
          <Text style={styles.previewValue}>
            ${(Number(montoTotal) / Number(cantidadCuotas)).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
          </Text>
        </View>
      )}

      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveButtonText}>{id ? 'Actualizar Cuota' : 'Guardar Compra en Cuotas'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
    padding: 24,
  },
  row: {
    flexDirection: 'row',
  },
  inputContainer: {
    marginBottom: 24,
  },
  label: {
    color: Colors.dark.textSecondary,
    marginBottom: 8,
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  input: {
    backgroundColor: Colors.dark.backgroundElement,
    borderRadius: 12,
    padding: 16,
    color: Colors.dark.text,
    fontSize: 18,
    borderWidth: 1,
    borderColor: '#ffffff1a',
  },
  previewContainer: {
    backgroundColor: Colors.dark.backgroundSelected,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  previewLabel: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
  },
  previewValue: {
    color: Colors.dark.accent,
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
  saveButton: {
    backgroundColor: Colors.dark.accent,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 'auto',
  },
  saveButtonText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
