import { getDb } from './database';

export interface Categoria {
  id: number;
  nombre: string;
  icono: string;
  tipo: 'ingreso' | 'gasto';
}

export interface Transaccion {
  id: number;
  monto: number;
  fecha: string;
  tipo: 'ingreso' | 'gasto';
  categoria_id: number;
  descripcion: string;
}

// -- CATEGORIAS --

export const addCategoria = async (nombre: string, icono: string, tipo: 'ingreso' | 'gasto') => {
  const db = await getDb();
  const result = await db.runAsync(
    'INSERT INTO categorias (nombre, icono, tipo) VALUES (?, ?, ?)',
    nombre, icono, tipo
  );
  return result.lastInsertRowId;
};

export const getCategorias = async (): Promise<Categoria[]> => {
  const db = await getDb();
  return await db.getAllAsync<Categoria>('SELECT * FROM categorias');
};

// -- TRANSACCIONES --

export const addTransaccion = async (monto: number, fecha: string, tipo: 'ingreso' | 'gasto', categoria_id: number, descripcion: string) => {
  const db = await getDb();
  const result = await db.runAsync(
    'INSERT INTO transacciones (monto, fecha, tipo, categoria_id, descripcion) VALUES (?, ?, ?, ?, ?)',
    monto, fecha, tipo, categoria_id, descripcion
  );
  return result.lastInsertRowId;
};

export const getTransacciones = async (): Promise<Transaccion[]> => {
  const db = await getDb();
  return await db.getAllAsync<Transaccion>('SELECT * FROM transacciones ORDER BY fecha DESC');
};

export const deleteTransaccion = async (id: number) => {
  const db = await getDb();
  await db.runAsync('DELETE FROM transacciones WHERE id = ?', id);
};

export interface Cuota {
  id: number;
  descripcion: string;
  monto_total: number;
  cantidad_cuotas: number;
  valor_cuota: number;
  cuotas_pagadas: number;
  fecha_inicio: string;
  dia_vencimiento: number;
}

// -- CUOTAS --
export const addCuota = async (descripcion: string, monto_total: number, cantidad_cuotas: number, valor_cuota: number, fecha_inicio: string, dia_vencimiento: number) => {
  const db = await getDb();
  const result = await db.runAsync(
    'INSERT INTO cuotas (descripcion, monto_total, cantidad_cuotas, valor_cuota, fecha_inicio, dia_vencimiento) VALUES (?, ?, ?, ?, ?, ?)',
    descripcion, monto_total, cantidad_cuotas, valor_cuota, fecha_inicio, dia_vencimiento
  );
  return result.lastInsertRowId;
};

export const getCuotas = async (): Promise<Cuota[]> => {
  const db = await getDb();
  return await db.getAllAsync<Cuota>('SELECT * FROM cuotas ORDER BY id DESC');
};

export const getCuotaById = async (id: number): Promise<Cuota | null> => {
  const db = await getDb();
  const cuota = await db.getAllAsync<Cuota>('SELECT * FROM cuotas WHERE id = ?', [id]);
  return cuota.length > 0 ? cuota[0] : null;
};

export const updateCuota = async (id: number, descripcion: string, monto_total: number, cantidad_cuotas: number, valor_cuota: number, fecha_inicio: string, dia_vencimiento: number) => {
  const db = await getDb();
  await db.runAsync(
    'UPDATE cuotas SET descripcion = ?, monto_total = ?, cantidad_cuotas = ?, valor_cuota = ?, fecha_inicio = ?, dia_vencimiento = ? WHERE id = ?',
    [descripcion, monto_total, cantidad_cuotas, valor_cuota, fecha_inicio, dia_vencimiento, id]
  );
};

export const pagarCuota = async (id: number, cuotas_pagadas_actuales: number) => {
  const db = await getDb();
  await db.runAsync(
    'UPDATE cuotas SET cuotas_pagadas = ? WHERE id = ?',
    cuotas_pagadas_actuales + 1, id
  );
};

// -- SEED (Datos Iniciales) --
export const seedInitialData = async () => {
  const categorias = await getCategorias();
  if (categorias.length === 0) {
    await addCategoria('Sueldo', 'briefcase', 'ingreso');
    await addCategoria('Comida', 'coffee', 'gasto');
    await addCategoria('Transporte', 'car', 'gasto');
    await addCategoria('Ocio', 'film', 'gasto');
    await addCategoria('Servicios', 'zap', 'gasto');
    await addCategoria('Computador', 'monitor', 'gasto');
  } else {
    if (!categorias.find(c => c.nombre === 'Computador')) {
      await addCategoria('Computador', 'monitor', 'gasto');
    }
  }
};
