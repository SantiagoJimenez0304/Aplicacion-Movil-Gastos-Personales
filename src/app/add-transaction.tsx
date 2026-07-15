import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';
import { getCategorias, addTransaccion, Categoria } from '@/db/operations';
import { Briefcase, Coffee, Car, Film, Zap, CircleDollarSign, Monitor } from 'lucide-react-native';

export default function AddTransactionScreen() {
  const router = useRouter();
  const [tipo, setTipo] = useState<'gasto' | 'ingreso'>('gasto');
  const [monto, setMonto] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [selectedCategoria, setSelectedCategoria] = useState<number | null>(null);

  useEffect(() => {
    const fetchCats = async () => {
      const cats = await getCategorias();
      setCategorias(cats);
    };
    fetchCats();
  }, []);

  const handleSave = async () => {
    if (!monto || isNaN(Number(monto))) {
      Alert.alert('Error', 'Ingrese un monto válido');
      return;
    }
    if (!selectedCategoria) {
      Alert.alert('Error', 'Seleccione una categoría');
      return;
    }
    if (!descripcion) {
      Alert.alert('Error', 'Ingrese una descripción');
      return;
    }

    try {
      await addTransaccion(
        Number(monto),
        new Date().toISOString(),
        tipo,
        selectedCategoria,
        descripcion
      );
      router.back();
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'No se pudo guardar la transacción');
    }
  };

  const getIcon = (iconName: string, color: string) => {
    const props = { color, size: 24 };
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

  const filteredCats = categorias.filter(c => c.tipo === tipo);

  return (
    <View style={styles.container}>
      <View style={styles.typeSelector}>
        <TouchableOpacity 
          style={[styles.typeButton, tipo === 'gasto' && styles.typeButtonActiveExpense]}
          onPress={() => { setTipo('gasto'); setSelectedCategoria(null); }}
        >
          <Text style={[styles.typeText, tipo === 'gasto' && styles.typeTextActive]}>Gasto</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.typeButton, tipo === 'ingreso' && styles.typeButtonActiveIncome]}
          onPress={() => { setTipo('ingreso'); setSelectedCategoria(null); }}
        >
          <Text style={[styles.typeText, tipo === 'ingreso' && styles.typeTextActive]}>Ingreso</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.label}>Monto</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          placeholder="0.00"
          placeholderTextColor={Colors.dark.textSecondary}
          value={monto}
          onChangeText={setMonto}
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.label}>Descripción</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej: Cena de negocios"
          placeholderTextColor={Colors.dark.textSecondary}
          value={descripcion}
          onChangeText={setDescripcion}
        />
      </View>

      <Text style={styles.label}>Categoría</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesContainer}>
        {filteredCats.map(cat => (
          <TouchableOpacity
            key={cat.id}
            style={[
              styles.categoryCard, 
              selectedCategoria === cat.id && { borderColor: tipo === 'gasto' ? Colors.dark.danger : Colors.dark.success }
            ]}
            onPress={() => setSelectedCategoria(cat.id)}
          >
            {getIcon(cat.icono, selectedCategoria === cat.id ? (tipo === 'gasto' ? Colors.dark.danger : Colors.dark.success) : Colors.dark.textSecondary)}
            <Text style={[
              styles.categoryName,
              selectedCategoria === cat.id && { color: tipo === 'gasto' ? Colors.dark.danger : Colors.dark.success }
            ]}>
              {cat.nombre}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveButtonText}>Guardar</Text>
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
  typeSelector: {
    flexDirection: 'row',
    marginBottom: 24,
    backgroundColor: Colors.dark.backgroundElement,
    borderRadius: 12,
    padding: 4,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  typeButtonActiveExpense: {
    backgroundColor: Colors.dark.danger,
  },
  typeButtonActiveIncome: {
    backgroundColor: Colors.dark.success,
  },
  typeText: {
    color: Colors.dark.textSecondary,
    fontWeight: '600',
  },
  typeTextActive: {
    color: '#fff',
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
  categoriesContainer: {
    flexDirection: 'row',
    marginBottom: 32,
    maxHeight: 100,
  },
  categoryCard: {
    backgroundColor: Colors.dark.backgroundElement,
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#ffffff1a',
    width: 100,
    height: 100,
  },
  categoryName: {
    color: Colors.dark.textSecondary,
    marginTop: 8,
    fontSize: 12,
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
