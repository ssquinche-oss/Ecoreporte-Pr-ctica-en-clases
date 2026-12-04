import type { SQLiteDatabase } from 'expo-sqlite';

export type Reporte = {
  id: number;
  titulo: string;
  categoria: string;
  barrio: string;
  resuelto: number;
  creado_en: string;
};

export type NuevoReporte = {
  titulo: string;
  categoria: string;
  barrio: string;
};

export const CATEGORIAS = [
  { nombre: 'Basura', icono: '🗑️' },
  { nombre: 'Agua', icono: '💧' },
  { nombre: 'Áreas verdes', icono: '🌳' },
  { nombre: 'Alumbrado', icono: '💡' },
];

export function validarReporte(r: NuevoReporte): string | null {
  if (r.titulo.trim().length < 5) return 'El título debe tener al menos 5 caracteres.';
  if (r.barrio.trim() === '') return 'Escribe el barrio.';
  return null;
}

export async function listarReportes(db: SQLiteDatabase): Promise<Reporte[]> {
  return db.getAllAsync<Reporte>('SELECT * FROM reportes ORDER BY id DESC');
}

export async function crearReporte(db: SQLiteDatabase, r: NuevoReporte): Promise<void> {
  await db.runAsync(
    'INSERT INTO reportes (titulo, categoria, barrio, creado_en) VALUES (?, ?, ?, ?)',
    r.titulo.trim(),
    r.categoria,
    r.barrio.trim(),
    new Date().toISOString()
  );
}

export async function alternarResuelto(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('UPDATE reportes SET resuelto = 1 - resuelto WHERE id = ?', id);
}

export async function eliminarReporte(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM reportes WHERE id = ?', id);
}