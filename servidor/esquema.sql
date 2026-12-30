-- Base de datos propia de la demo (SQLite)
PRAGMA foreign_keys = ON;

CREATE TABLE planes (id TEXT PRIMARY KEY, mbps INTEGER NOT NULL, precio REAL NOT NULL, nota TEXT);
CREATE TABLE clientes (
  id TEXT PRIMARY KEY, tel TEXT NOT NULL, nombre TEXT NOT NULL, direccion TEXT NOT NULL,
  estado TEXT NOT NULL CHECK (estado IN ('Activo','Suspendido')),
  plan TEXT NOT NULL REFERENCES planes(id), cubierto TEXT, corte TEXT,
  ip TEXT, ciudad TEXT, zonas TEXT NOT NULL
);
CREATE TABLE cuentas (
  cliente_id TEXT PRIMARY KEY REFERENCES clientes(id), correo TEXT NOT NULL UNIQUE COLLATE NOCASE,
  sal TEXT NOT NULL, hash TEXT NOT NULL, foto TEXT, correo_ok INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE sesiones (token TEXT PRIMARY KEY, cliente_id TEXT NOT NULL REFERENCES clientes(id), creada TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE preferencias (cliente_id TEXT PRIMARY KEY REFERENCES clientes(id), datos TEXT NOT NULL);
CREATE TABLE dispositivos (
  cliente_id TEXT NOT NULL REFERENCES clientes(id), id INTEGER NOT NULL, n TEXT, i TEXT, dbm INTEGER, zona TEXT,
  banda TEXT, uso REAL, ang INTEGER, ms INTEGER, pausa INTEGER DEFAULT 0, nuevo INTEGER DEFAULT 0, PRIMARY KEY (cliente_id, id)
);
CREATE TABLE pagos (id TEXT PRIMARY KEY, cliente_id TEXT NOT NULL REFERENCES clientes(id), fecha TEXT NOT NULL, monto REAL NOT NULL, metodo TEXT, correo TEXT, estado TEXT NOT NULL);
CREATE TABLE facturas (
  id INTEGER PRIMARY KEY, cliente_id TEXT NOT NULL REFERENCES clientes(id), emision TEXT NOT NULL, vence TEXT NOT NULL,
  monto REAL NOT NULL, pagada TEXT, pago_id TEXT REFERENCES pagos(id)
);
CREATE TABLE tecnicos (id INTEGER PRIMARY KEY, nombre TEXT, tel TEXT, vehiculo TEXT, placas TEXT);
CREATE TABLE reportes (
  folio INTEGER PRIMARY KEY, cliente_id TEXT NOT NULL REFERENCES clientes(id), tipo TEXT NOT NULL, asunto TEXT NOT NULL,
  detalle TEXT NOT NULL, fecha TEXT NOT NULL, estado TEXT NOT NULL, visita TEXT, turno TEXT,
  tecnico_id INTEGER REFERENCES tecnicos(id), codigo TEXT, diagnostico TEXT, cerrado TEXT, motivo TEXT
);
CREATE TABLE mensajes (id INTEGER PRIMARY KEY, folio INTEGER NOT NULL REFERENCES reportes(folio), autor TEXT NOT NULL, texto TEXT NOT NULL, fecha TEXT NOT NULL);
CREATE TABLE notificaciones (id INTEGER PRIMARY KEY, cliente_id TEXT NOT NULL REFERENCES clientes(id), icono TEXT, titulo TEXT, mensaje TEXT, fecha TEXT, leida INTEGER DEFAULT 0);
CREATE TABLE anuncios (id INTEGER PRIMARY KEY, t TEXT, d TEXT, b TEXT, a TEXT, v TEXT, c TEXT, caduca TEXT);
CREATE TABLE titulos (id TEXT PRIMARY KEY, t TEXT, tipo TEXT, g TEXT, y INTEGER, dur TEXT, edad TEXT, s TEXT);
CREATE TABLE sucursales (id INTEGER PRIMARY KEY, tipo TEXT, nombre TEXT, direccion TEXT, semana TEXT, sabado TEXT, domingo TEXT);
CREATE TABLE tutoriales (id INTEGER PRIMARY KEY, equipo TEXT, icono TEXT, min INTEGER, pasos TEXT);
