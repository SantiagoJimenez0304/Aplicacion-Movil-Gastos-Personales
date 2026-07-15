import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';

let db: any = null;
let initPromise: Promise<any> | null = null;

class MockWebDB {
  categorias: any[] = [];
  transacciones: any[] = [];
  cuotas: any[] = [];
  lastId = 1;

  async execAsync(query: string) { return; }
  
  async runAsync(query: string, ...args: any[]) {
    if (query.includes('INSERT INTO categorias')) {
      this.categorias.push({ id: this.lastId++, nombre: args[0], icono: args[1], tipo: args[2] });
    } else if (query.includes('INSERT INTO transacciones')) {
      this.transacciones.push({ id: this.lastId++, monto: args[0], fecha: args[1], tipo: args[2], categoria_id: args[3], descripcion: args[4] });
    } else if (query.includes('INSERT INTO cuotas')) {
      this.cuotas.push({ id: this.lastId++, descripcion: args[0], monto_total: args[1], cantidad_cuotas: args[2], valor_cuota: args[3], fecha_inicio: args[4], dia_vencimiento: args[5], cuotas_pagadas: 0 });
    } else if (query.includes('DELETE FROM transacciones')) {
      this.transacciones = this.transacciones.filter(t => t.id !== args[0]);
    } else if (query.includes('UPDATE cuotas SET cuotas_pagadas')) {
      const cuota = this.cuotas.find(c => c.id === args[1]);
      if (cuota) cuota.cuotas_pagadas = args[0];
    } else if (query.includes('UPDATE cuotas SET descripcion')) {
      const cuota = this.cuotas.find(c => c.id === args[6]);
      if (cuota) {
        cuota.descripcion = args[0];
        cuota.monto_total = args[1];
        cuota.cantidad_cuotas = args[2];
        cuota.valor_cuota = args[3];
        cuota.fecha_inicio = args[4];
        cuota.dia_vencimiento = args[5];
      }
    }
    return { lastInsertRowId: this.lastId - 1 };
  }
  
  async getAllAsync(query: string, args?: any[]) {
    if (query.includes('FROM categorias')) return [...this.categorias];
    if (query.includes('FROM transacciones')) return [...this.transacciones].reverse();
    if (query.includes('FROM cuotas WHERE id = ?')) {
      const c = this.cuotas.find(x => x.id === args?.[0]);
      return c ? [c] : [];
    }
    if (query.includes('FROM cuotas')) return [...this.cuotas].reverse();
    return [];
  }
}

export const getDb = async () => {
  if (db) return db;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    if (Platform.OS === 'web') {
      db = new MockWebDB();
      return db;
    }

    db = await SQLite.openDatabaseAsync('finanzas.db');
    await initDb(db);
    return db;
  })();

  return initPromise;
};

const initDb = async (database: SQLite.SQLiteDatabase) => {
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS categorias (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      icono TEXT NOT NULL,
      tipo TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS transacciones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      monto REAL NOT NULL,
      fecha TEXT NOT NULL,
      tipo TEXT NOT NULL,
      categoria_id INTEGER,
      descripcion TEXT,
      FOREIGN KEY (categoria_id) REFERENCES categorias(id)
    );

    CREATE TABLE IF NOT EXISTS cuotas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      descripcion TEXT NOT NULL,
      monto_total REAL NOT NULL,
      cantidad_cuotas INTEGER NOT NULL,
      valor_cuota REAL NOT NULL,
      cuotas_pagadas INTEGER DEFAULT 0,
      fecha_inicio TEXT NOT NULL,
      dia_vencimiento INTEGER NOT NULL
    );
  `);
};
