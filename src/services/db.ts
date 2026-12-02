import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';
import { Filesystem, Directory } from '@capacitor/filesystem';

// Nombre de la BD y carpeta donde se guardan fotos y audios
const DB_NAME = 'cielo_obs';
export const MEDIA_DIR = 'cielo_obs';

// Tipos de datos
export interface Observacion {
  id?: number;
  titulo: string;
  fecha_hora: string; // ISO-8601
  lat: number | null;
  lng: number | null;
  ubicacion_texto: string | null;
  duracion_seg: number | null;
  categoria: string;
  condiciones_cielo: string;
  descripcion: string;
  foto_path: string | null;
  audio_path: string | null;
  creado_en?: string;
}

export interface Perfil {
  id?: number;
  nombre: string;
  apellido: string;
  matricula: string;
  foto_path: string | null;
  frase: string;
}

export interface Filtros {
  fecha?: string;     // YYYY-MM-DD
  categoria?: string;
  lugar?: string;
}

const sqlite = new SQLiteConnection(CapacitorSQLite);
let db: SQLiteDBConnection | null = null;

// Esquema de tablas
const ESQUEMA = `
CREATE TABLE IF NOT EXISTS observacion (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titulo TEXT NOT NULL,
  fecha_hora TEXT NOT NULL,
  lat REAL,
  lng REAL,
  ubicacion_texto TEXT,
  duracion_seg INTEGER,
  categoria TEXT NOT NULL,
  condiciones_cielo TEXT NOT NULL,
  descripcion TEXT NOT NULL,
  foto_path TEXT,
  audio_path TEXT,
  creado_en TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS perfil (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  apellido TEXT NOT NULL,
  matricula TEXT NOT NULL,
  foto_path TEXT,
  frase TEXT NOT NULL
);
`;

// Abre la conexión y crea las tablas (llamar una vez al iniciar la app)
export async function initDB(): Promise<void> {
  if (db) return;
  const consistente = (await sqlite.checkConnectionsConsistency()).result;
  const existe = (await sqlite.isConnection(DB_NAME, false)).result;
  if (consistente && existe) {
    db = await sqlite.retrieveConnection(DB_NAME, false);
  } else {
    db = await sqlite.createConnection(DB_NAME, false, 'no-encryption', 1, false);
  }
  await db.open();
  await db.execute(ESQUEMA);
}

function getDB(): SQLiteDBConnection {
  if (!db) throw new Error('La base de datos no está inicializada');
  return db;
}

// Inserta una observación y devuelve su id
export async function insertObservacion(o: Observacion): Promise<number> {
  const res = await getDB().run(
    `INSERT INTO observacion
     (titulo, fecha_hora, lat, lng, ubicacion_texto, duracion_seg, categoria,
      condiciones_cielo, descripcion, foto_path, audio_path, creado_en)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      o.titulo, o.fecha_hora, o.lat, o.lng, o.ubicacion_texto, o.duracion_seg,
      o.categoria, o.condiciones_cielo, o.descripcion, o.foto_path, o.audio_path,
      new Date().toISOString(),
    ]
  );
  return res.changes?.lastId ?? 0;
}

// Lista observaciones aplicando filtros opcionales (más recientes primero)
export async function getObservaciones(f: Filtros = {}): Promise<Observacion[]> {
  const where: string[] = [];
  const valores: (string | number)[] = [];
  if (f.fecha) {
    where.push('substr(fecha_hora, 1, 10) = ?');
    valores.push(f.fecha);
  }
  if (f.categoria) {
    where.push('categoria = ?');
    valores.push(f.categoria);
  }
  if (f.lugar && f.lugar.trim()) {
    where.push('ubicacion_texto LIKE ?');
    valores.push(`%${f.lugar.trim()}%`);
  }
  const sql =
    'SELECT * FROM observacion' +
    (where.length ? ' WHERE ' + where.join(' AND ') : '') +
    ' ORDER BY fecha_hora DESC';
  const res = await getDB().query(sql, valores);
  return (res.values ?? []) as Observacion[];
}

// Obtiene una observación por id
export async function getObservacion(id: number): Promise<Observacion | null> {
  const res = await getDB().query('SELECT * FROM observacion WHERE id = ?', [id]);
  return res.values && res.values.length ? (res.values[0] as Observacion) : null;
}

// Elimina una observación por id
export async function deleteObservacion(id: number): Promise<void> {
  await getDB().run('DELETE FROM observacion WHERE id = ?', [id]);
}

// Obtiene el perfil del observador (un solo registro)
export async function getPerfil(): Promise<Perfil | null> {
  const res = await getDB().query('SELECT * FROM perfil WHERE id = 1');
  return res.values && res.values.length ? (res.values[0] as Perfil) : null;
}

// Guarda o reemplaza el perfil (siempre id = 1)
export async function savePerfil(p: Perfil): Promise<void> {
  await getDB().run(
    'INSERT OR REPLACE INTO perfil (id, nombre, apellido, matricula, foto_path, frase) VALUES (1,?,?,?,?,?)',
    [p.nombre, p.apellido, p.matricula, p.foto_path, p.frase]
  );
}

// BORRAR TODO: elimina observaciones, perfil y archivos de fotos/audios
export async function borrarTodo(): Promise<void> {
  const conn = getDB();
  await conn.run('DELETE FROM observacion');
  await conn.run('DELETE FROM perfil');
  await conn.run("DELETE FROM sqlite_sequence WHERE name = 'observacion'");
  try {
    await Filesystem.rmdir({ path: MEDIA_DIR, directory: Directory.Data, recursive: true });
  } catch {
    // La carpeta puede no existir todavía; se ignora
  }
}
