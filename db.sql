-- ============================================================
--  ERP SOCIEDADES — schema.sql
--  Motor: PostgreSQL 14+
--  Ubicación sugerida: /db/schema.sql
--  Ejecutar con: psql -U usuario -d nombre_db -f db/schema.sql
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- EXTENSIONES
-- ------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "citext";

-- ============================================================
-- 1. USUARIOS Y AUTENTICACIÓN
-- ============================================================

CREATE TABLE IF NOT EXISTS usuarios (
  id              SERIAL          PRIMARY KEY,
  uuid            UUID            NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  nombre          VARCHAR(100)    NOT NULL,
  email           CITEXT          NOT NULL UNIQUE,
  password_hash   TEXT            NOT NULL,
  avatar          VARCHAR(4),
  activo          BOOLEAN         NOT NULL DEFAULT TRUE,
  email_verified  BOOLEAN         NOT NULL DEFAULT FALSE,
  ultimo_login    TIMESTAMPTZ,
  creado_en       TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  actualizado_en  TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sesiones (
  id              SERIAL          PRIMARY KEY,
  usuario_id      INT             NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  token_hash      TEXT            NOT NULL UNIQUE,
  ip              INET,
  user_agent      TEXT,
  expira_en       TIMESTAMPTZ     NOT NULL,
  creado_en       TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tokens_verificacion (
  id              SERIAL          PRIMARY KEY,
  usuario_id      INT             NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  tipo            VARCHAR(30)     NOT NULL CHECK (tipo IN ('email', 'reset_password', 'invitacion')),
  token           TEXT            NOT NULL UNIQUE,
  expira_en       TIMESTAMPTZ     NOT NULL,
  usado_en        TIMESTAMPTZ,
  creado_en       TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 2. SOCIEDADES
-- ============================================================

CREATE TABLE IF NOT EXISTS sociedades (
  id              SERIAL          PRIMARY KEY,
  uuid            UUID            NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  nombre          VARCHAR(150)    NOT NULL,
  descripcion     TEXT,
  moneda          VARCHAR(10)     NOT NULL DEFAULT 'CRC',
  zona_horaria    VARCHAR(60)     NOT NULL DEFAULT 'America/Costa_Rica',
  logo_url        TEXT,
  activo          BOOLEAN         NOT NULL DEFAULT TRUE,
  creado_por      INT             REFERENCES usuarios(id) ON DELETE SET NULL,
  creado_en       TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  actualizado_en  TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 3. ROLES Y PERMISOS
-- ============================================================

CREATE TABLE IF NOT EXISTS roles (
  id              SERIAL          PRIMARY KEY,
  sociedad_id     INT             NOT NULL REFERENCES sociedades(id) ON DELETE CASCADE,
  nombre          VARCHAR(60)     NOT NULL,
  slug            VARCHAR(60)     NOT NULL,
  descripcion     TEXT,
  es_sistema      BOOLEAN         NOT NULL DEFAULT FALSE,
  creado_en       TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  UNIQUE (sociedad_id, slug)
);

CREATE TABLE IF NOT EXISTS permisos (
  id              SERIAL          PRIMARY KEY,
  recurso         VARCHAR(60)     NOT NULL,
  accion          VARCHAR(30)     NOT NULL,
  descripcion     TEXT,
  UNIQUE (recurso, accion)
);

CREATE TABLE IF NOT EXISTS roles_permisos (
  rol_id          INT             NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permiso_id      INT             NOT NULL REFERENCES permisos(id) ON DELETE CASCADE,
  PRIMARY KEY (rol_id, permiso_id)
);

-- ============================================================
-- 4. USUARIOS ↔ SOCIEDADES
-- ============================================================

CREATE TABLE IF NOT EXISTS usuarios_sociedades (
  id              SERIAL          PRIMARY KEY,
  usuario_id      INT             NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  sociedad_id     INT             NOT NULL REFERENCES sociedades(id) ON DELETE CASCADE,
  rol_id          INT             NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
  invitado_por    INT             REFERENCES usuarios(id) ON DELETE SET NULL,
  activo          BOOLEAN         NOT NULL DEFAULT TRUE,
  creado_en       TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  UNIQUE (usuario_id, sociedad_id)
);

-- ============================================================
-- 5. DATOS POR SOCIEDAD (TENANT DATA)
-- ============================================================

CREATE TABLE IF NOT EXISTS socios (
  id              SERIAL          PRIMARY KEY,
  sociedad_id     INT             NOT NULL REFERENCES sociedades(id) ON DELETE CASCADE,
  usuario_id      INT             REFERENCES usuarios(id) ON DELETE SET NULL,
  nombre          VARCHAR(100)    NOT NULL,
  porcentaje      NUMERIC(5,2)    NOT NULL CHECK (porcentaje > 0 AND porcentaje <= 100),
  color           VARCHAR(7)      NOT NULL DEFAULT '#4F6EF7',
  activo          BOOLEAN         NOT NULL DEFAULT TRUE,
  creado_en       TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cuentas_destino (
  id              SERIAL          PRIMARY KEY,
  sociedad_id     INT             NOT NULL REFERENCES sociedades(id) ON DELETE CASCADE,
  nombre          VARCHAR(100)    NOT NULL,
  tipo            VARCHAR(20)     NOT NULL DEFAULT 'personal'
                                  CHECK (tipo IN ('inversion', 'seguro', 'personal', 'otro')),
  descripcion     TEXT,
  activo          BOOLEAN         NOT NULL DEFAULT TRUE,
  creado_en       TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS inventario (
  id              SERIAL          PRIMARY KEY,
  sociedad_id     INT             NOT NULL REFERENCES sociedades(id) ON DELETE CASCADE,
  nombre          VARCHAR(200)    NOT NULL,
  costo           NUMERIC(15,2)   NOT NULL CHECK (costo >= 0),
  precio_venta    NUMERIC(15,2)   CHECK (precio_venta >= 0),
  estado          VARCHAR(20)     NOT NULL DEFAULT 'en_stock'
                                  CHECK (estado IN ('en_stock', 'vendido')),
  es_reinversion  BOOLEAN         NOT NULL DEFAULT FALSE,
  fecha_compra    DATE            NOT NULL,
  fecha_venta     DATE,
  creado_en       TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS movimientos (
  id                SERIAL          PRIMARY KEY,
  sociedad_id       INT             NOT NULL REFERENCES sociedades(id) ON DELETE CASCADE,
  tipo              VARCHAR(20)     NOT NULL
                    CHECK (tipo IN ('capital', 'compra', 'venta', 'retiro', 'traslado', 'gasto')),
  descripcion       TEXT            NOT NULL,
  monto             NUMERIC(15,2)   NOT NULL CHECK (monto > 0),
  fecha             DATE            NOT NULL,
  inventario_id     INT             REFERENCES inventario(id) ON DELETE SET NULL,
  es_reinversion    BOOLEAN         NOT NULL DEFAULT FALSE,
  socio_id          INT             REFERENCES socios(id) ON DELETE SET NULL,
  cuenta_destino_id INT             REFERENCES cuentas_destino(id) ON DELETE SET NULL,
  cuenta_origen_id  INT             REFERENCES cuentas_destino(id) ON DELETE SET NULL,
  creado_por        INT             REFERENCES usuarios(id) ON DELETE SET NULL,
  creado_en         TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 6. AUDITORÍA
-- ============================================================

CREATE TABLE IF NOT EXISTS auditoria (
  id              BIGSERIAL       PRIMARY KEY,
  sociedad_id     INT             REFERENCES sociedades(id) ON DELETE SET NULL,
  usuario_id      INT             REFERENCES usuarios(id) ON DELETE SET NULL,
  accion          VARCHAR(60)     NOT NULL,
  tabla           VARCHAR(60),
  registro_id     INT,
  datos_antes     JSONB,
  datos_despues   JSONB,
  ip              INET,
  creado_en       TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 7. ÍNDICES
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_sesiones_usuario       ON sesiones(usuario_id);
CREATE INDEX IF NOT EXISTS idx_sesiones_token         ON sesiones(token_hash);
CREATE INDEX IF NOT EXISTS idx_tokens_usuario         ON tokens_verificacion(usuario_id);
CREATE INDEX IF NOT EXISTS idx_us_usuario             ON usuarios_sociedades(usuario_id);
CREATE INDEX IF NOT EXISTS idx_us_sociedad            ON usuarios_sociedades(sociedad_id);
CREATE INDEX IF NOT EXISTS idx_socios_sociedad        ON socios(sociedad_id);
CREATE INDEX IF NOT EXISTS idx_cuentas_sociedad       ON cuentas_destino(sociedad_id);
CREATE INDEX IF NOT EXISTS idx_inventario_sociedad    ON inventario(sociedad_id);
CREATE INDEX IF NOT EXISTS idx_movimientos_sociedad   ON movimientos(sociedad_id);
CREATE INDEX IF NOT EXISTS idx_movimientos_fecha      ON movimientos(sociedad_id, fecha DESC);
CREATE INDEX IF NOT EXISTS idx_movimientos_tipo       ON movimientos(sociedad_id, tipo);
CREATE INDEX IF NOT EXISTS idx_movimientos_socio      ON movimientos(socio_id);
CREATE INDEX IF NOT EXISTS idx_movimientos_cuenta     ON movimientos(cuenta_destino_id);
CREATE INDEX IF NOT EXISTS idx_auditoria_sociedad     ON auditoria(sociedad_id);
CREATE INDEX IF NOT EXISTS idx_auditoria_usuario      ON auditoria(usuario_id);
CREATE INDEX IF NOT EXISTS idx_auditoria_fecha        ON auditoria(creado_en DESC);

-- ============================================================
-- 8. VISTAS
-- ============================================================

CREATE OR REPLACE VIEW v_saldo_caja AS
SELECT
  sociedad_id,
  SUM(CASE WHEN tipo IN ('venta', 'capital')                     THEN monto ELSE 0 END) AS entradas,
  SUM(CASE WHEN tipo IN ('compra', 'retiro', 'gasto', 'traslado') THEN monto ELSE 0 END) AS salidas,
  SUM(CASE
    WHEN tipo IN ('venta', 'capital')                      THEN  monto
    WHEN tipo IN ('compra', 'retiro', 'gasto', 'traslado') THEN -monto
    ELSE 0
  END) AS saldo
FROM movimientos
GROUP BY sociedad_id;

CREATE OR REPLACE VIEW v_saldo_cuentas AS
SELECT
  cd.sociedad_id,
  cd.id,
  cd.nombre,
  cd.tipo,
  cd.descripcion,
  COALESCE(SUM(
    CASE
      WHEN m.tipo = 'retiro'   AND m.cuenta_destino_id = cd.id THEN  m.monto
      WHEN m.tipo = 'traslado' AND m.cuenta_destino_id = cd.id THEN  m.monto
      WHEN m.tipo = 'traslado' AND m.cuenta_origen_id  = cd.id THEN -m.monto
      ELSE 0
    END
  ), 0) AS saldo
FROM cuentas_destino cd
LEFT JOIN movimientos m
  ON m.sociedad_id = cd.sociedad_id
  AND (m.cuenta_destino_id = cd.id OR m.cuenta_origen_id = cd.id)
WHERE cd.activo = TRUE
GROUP BY cd.sociedad_id, cd.id, cd.nombre, cd.tipo, cd.descripcion;

CREATE OR REPLACE VIEW v_ganancias_inventario AS
SELECT
  sociedad_id,
  id,
  nombre,
  costo,
  precio_venta,
  (precio_venta - costo) AS ganancia,
  es_reinversion,
  fecha_compra,
  fecha_venta,
  estado
FROM inventario
WHERE estado = 'vendido' AND precio_venta IS NOT NULL;

CREATE OR REPLACE VIEW v_distribucion_socios AS
WITH ganancias AS (
  SELECT
    sociedad_id,
    COALESCE(SUM(precio_venta - costo), 0) AS total
  FROM inventario
  WHERE estado = 'vendido' AND precio_venta IS NOT NULL
  GROUP BY sociedad_id
),
retiros AS (
  SELECT
    sociedad_id,
    socio_id,
    COALESCE(SUM(monto), 0) AS retirado
  FROM movimientos
  WHERE tipo = 'retiro'
  GROUP BY sociedad_id, socio_id
)
SELECT
  s.sociedad_id,
  s.id,
  s.nombre,
  s.porcentaje,
  s.color,
  ROUND(g.total * s.porcentaje / 100, 2)              AS asignado,
  COALESCE(r.retirado, 0)                              AS retirado,
  ROUND(g.total * s.porcentaje / 100, 2)
    - COALESCE(r.retirado, 0)                          AS pendiente
FROM socios s
JOIN  ganancias g ON g.sociedad_id = s.sociedad_id
LEFT JOIN retiros r ON r.sociedad_id = s.sociedad_id AND r.socio_id = s.id
WHERE s.activo = TRUE;

CREATE OR REPLACE VIEW v_accesos AS
SELECT
  u.id            AS usuario_id,
  u.email,
  u.nombre        AS usuario_nombre,
  s.id            AS sociedad_id,
  s.nombre        AS sociedad_nombre,
  r.slug          AS rol,
  r.nombre        AS rol_nombre,
  us.activo
FROM usuarios_sociedades us
JOIN usuarios   u ON u.id = us.usuario_id
JOIN sociedades s ON s.id = us.sociedad_id
JOIN roles      r ON r.id = us.rol_id
WHERE u.activo = TRUE AND s.activo = TRUE;

-- ============================================================
-- 9. FUNCIÓN: updated_at automático
-- ============================================================

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.actualizado_en = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_usuarios_updated
  BEFORE UPDATE ON usuarios
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_sociedades_updated
  BEFORE UPDATE ON sociedades
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- 10. FUNCIÓN: bootstrap_sociedad()
-- Crea roles de sistema + asigna permisos al crear una sociedad
-- Uso: SELECT bootstrap_sociedad(sociedad_id, admin_usuario_id);
-- ============================================================

CREATE OR REPLACE FUNCTION bootstrap_sociedad(p_sociedad_id INT, p_admin_usuario_id INT)
RETURNS VOID LANGUAGE plpgsql AS $$
DECLARE
  v_rol_admin     INT;
  v_rol_estandar  INT;
  v_rol_lectura   INT;
BEGIN
  -- Crear los 3 roles de sistema
  INSERT INTO roles (sociedad_id, nombre, slug, descripcion, es_sistema) VALUES
    (p_sociedad_id, 'Administrador',   'admin',        'Acceso total a la sociedad',         TRUE),
    (p_sociedad_id, 'Usuario estándar','estandar',     'Puede operar pero no administrar',   TRUE),
    (p_sociedad_id, 'Solo lectura',    'solo_lectura', 'Solo puede consultar información',   TRUE);

  SELECT id INTO v_rol_admin    FROM roles WHERE sociedad_id = p_sociedad_id AND slug = 'admin';
  SELECT id INTO v_rol_estandar FROM roles WHERE sociedad_id = p_sociedad_id AND slug = 'estandar';
  SELECT id INTO v_rol_lectura  FROM roles WHERE sociedad_id = p_sociedad_id AND slug = 'solo_lectura';

  -- Admin: todos los permisos
  INSERT INTO roles_permisos (rol_id, permiso_id)
  SELECT v_rol_admin, id FROM permisos;

  -- Estándar: operaciones sin administración
  INSERT INTO roles_permisos (rol_id, permiso_id)
  SELECT v_rol_estandar, id FROM permisos
  WHERE (recurso, accion) IN (
    ('dashboard',   'ver'),
    ('movimientos', 'ver'), ('movimientos', 'crear'), ('movimientos', 'editar'),
    ('inventario',  'ver'), ('inventario',  'crear'), ('inventario',  'editar'),
    ('ganancias',   'ver'), ('ganancias',   'crear'),
    ('socios',      'ver'),
    ('cuentas',     'ver'), ('cuentas',     'crear'),
    ('sociedad',    'ver')
  );

  -- Solo lectura: únicamente 'ver'
  INSERT INTO roles_permisos (rol_id, permiso_id)
  SELECT v_rol_lectura, id FROM permisos WHERE accion = 'ver';

  -- Asignar al creador como administrador
  INSERT INTO usuarios_sociedades (usuario_id, sociedad_id, rol_id)
  VALUES (p_admin_usuario_id, p_sociedad_id, v_rol_admin);
END;
$$;

-- ============================================================
-- 11. PERMISOS DEL SISTEMA (catálogo fijo)
-- ============================================================

INSERT INTO permisos (recurso, accion, descripcion) VALUES
  ('dashboard',   'ver',      'Ver panel de control'),
  ('movimientos', 'ver',      'Ver movimientos'),
  ('movimientos', 'crear',    'Crear movimientos'),
  ('movimientos', 'editar',   'Editar movimientos'),
  ('movimientos', 'eliminar', 'Eliminar movimientos'),
  ('inventario',  'ver',      'Ver inventario'),
  ('inventario',  'crear',    'Agregar artículos'),
  ('inventario',  'editar',   'Editar artículos'),
  ('inventario',  'eliminar', 'Eliminar artículos'),
  ('ganancias',   'ver',      'Ver ganancias y distribución'),
  ('ganancias',   'crear',    'Registrar retiros de ganancias'),
  ('socios',      'ver',      'Ver socios'),
  ('socios',      'crear',    'Agregar socios'),
  ('socios',      'editar',   'Editar socios'),
  ('socios',      'eliminar', 'Eliminar socios'),
  ('cuentas',     'ver',      'Ver cuentas destino'),
  ('cuentas',     'crear',    'Crear cuentas destino'),
  ('cuentas',     'editar',   'Editar cuentas destino'),
  ('cuentas',     'eliminar', 'Eliminar cuentas destino'),
  ('usuarios',    'ver',      'Ver miembros del equipo'),
  ('usuarios',    'invitar',  'Invitar usuarios a la sociedad'),
  ('usuarios',    'editar',   'Cambiar rol de usuarios'),
  ('usuarios',    'eliminar', 'Remover usuarios de la sociedad'),
  ('sociedad',    'ver',      'Ver configuración de la sociedad'),
  ('sociedad',    'editar',   'Editar configuración de la sociedad')
ON CONFLICT (recurso, accion) DO NOTHING;

-- ============================================================
-- 12. DATOS DEMO (opcional — comentar en producción)
-- ============================================================

-- Usuario: Fabricio (password: demo123)
INSERT INTO usuarios (nombre, email, password_hash, avatar, email_verified) VALUES
  ('Fabricio', 'fabricio@demo.com', crypt('demo123', gen_salt('bf', 12)), 'FA', TRUE),
  ('Pablo',    'pablo@demo.com',    crypt('demo123', gen_salt('bf', 12)), 'PA', TRUE)
ON CONFLICT (email) DO NOTHING;

-- Sociedad demo
INSERT INTO sociedades (nombre, descripcion, moneda, creado_por)
SELECT 'Sociedad Fabricio & Pablo', 'Inversiones en tecnología', 'CRC', id
FROM usuarios WHERE email = 'fabricio@demo.com'
ON CONFLICT DO NOTHING;

-- Bootstrap: crear roles + asignar admin a Fabricio
DO $$
DECLARE
  v_sociedad_id INT;
  v_fabricio_id INT;
  v_pablo_id    INT;
  v_rol_estandar INT;
BEGIN
  SELECT id INTO v_sociedad_id FROM sociedades WHERE nombre = 'Sociedad Fabricio & Pablo' LIMIT 1;
  SELECT id INTO v_fabricio_id FROM usuarios   WHERE email  = 'fabricio@demo.com'          LIMIT 1;
  SELECT id INTO v_pablo_id    FROM usuarios   WHERE email  = 'pablo@demo.com'              LIMIT 1;

  IF v_sociedad_id IS NOT NULL AND v_fabricio_id IS NOT NULL THEN
    -- Solo ejecutar si no se hizo antes
    IF NOT EXISTS (SELECT 1 FROM roles WHERE sociedad_id = v_sociedad_id) THEN
      PERFORM bootstrap_sociedad(v_sociedad_id, v_fabricio_id);
    END IF;

    -- Agregar a Pablo como estándar
    SELECT id INTO v_rol_estandar FROM roles
    WHERE sociedad_id = v_sociedad_id AND slug = 'estandar';

    INSERT INTO usuarios_sociedades (usuario_id, sociedad_id, rol_id, invitado_por)
    VALUES (v_pablo_id, v_sociedad_id, v_rol_estandar, v_fabricio_id)
    ON CONFLICT (usuario_id, sociedad_id) DO NOTHING;
  END IF;
END;
$$;

-- Cuentas destino demo
INSERT INTO cuentas_destino (sociedad_id, nombre, tipo, descripcion)
SELECT s.id, c.nombre, c.tipo, c.desc
FROM sociedades s
CROSS JOIN (VALUES
  ('Capital de Inversión', 'inversion', 'Reinversión de ganancias'),
  ('Fondo de Seguro',      'seguro',    'Reserva de emergencia'),
  ('Retiro Personal',      'personal',  'Distribución a socios')
) AS c(nombre, tipo, desc)
WHERE s.nombre = 'Sociedad Fabricio & Pablo'
ON CONFLICT DO NOTHING;

-- Socios demo
INSERT INTO socios (sociedad_id, nombre, porcentaje, color)
SELECT s.id, sp.nombre, sp.pct, sp.color
FROM sociedades s
CROSS JOIN (VALUES
  ('Fabricio', 50, '#4F6EF7'),
  ('Pablo',    50, '#0EA5E9')
) AS sp(nombre, pct, color)
WHERE s.nombre = 'Sociedad Fabricio & Pablo'
ON CONFLICT DO NOTHING;

-- Inventario demo
INSERT INTO inventario (sociedad_id, nombre, costo, precio_venta, estado, es_reinversion, fecha_compra, fecha_venta)
SELECT s.id, i.nombre, i.costo, i.venta, 'vendido', i.reinv, i.fc, i.fv
FROM sociedades s
CROSS JOIN (VALUES
  ('MacBook Air M5 #1', 470000, 560000, FALSE, '2024-01-11'::DATE, '2024-01-20'::DATE),
  ('MacBook Air M5 #2', 440000, 540000, TRUE,  '2024-02-01'::DATE, '2024-02-15'::DATE),
  ('iPhone 17 Pro Max', 510000, 630000, FALSE, '2024-03-05'::DATE, '2024-03-20'::DATE)
) AS i(nombre, costo, venta, reinv, fc, fv)
WHERE s.nombre = 'Sociedad Fabricio & Pablo'
ON CONFLICT DO NOTHING;

-- Movimientos demo
DO $$
DECLARE
  v_sid INT;
  v_inv1 INT; v_inv2 INT; v_inv3 INT;
BEGIN
  SELECT id INTO v_sid  FROM sociedades WHERE nombre = 'Sociedad Fabricio & Pablo' LIMIT 1;
  SELECT id INTO v_inv1 FROM inventario  WHERE sociedad_id = v_sid AND nombre = 'MacBook Air M5 #1' LIMIT 1;
  SELECT id INTO v_inv2 FROM inventario  WHERE sociedad_id = v_sid AND nombre = 'MacBook Air M5 #2' LIMIT 1;
  SELECT id INTO v_inv3 FROM inventario  WHERE sociedad_id = v_sid AND nombre = 'iPhone 17 Pro Max'  LIMIT 1;

  IF v_sid IS NOT NULL AND NOT EXISTS (SELECT 1 FROM movimientos WHERE sociedad_id = v_sid) THEN
    INSERT INTO movimientos (sociedad_id, tipo, descripcion, monto, fecha, inventario_id, es_reinversion) VALUES
      (v_sid, 'capital', 'Aporte inicial — MacBook Air M5',       470000, '2024-01-10', NULL,   FALSE),
      (v_sid, 'compra',  'MacBook Air M5 #1',                     470000, '2024-01-11', v_inv1, FALSE),
      (v_sid, 'venta',   'Venta MacBook Air M5 #1',               560000, '2024-01-20', v_inv1, FALSE),
      (v_sid, 'compra',  'MacBook Air M5 #2',                     440000, '2024-02-01', v_inv2, TRUE),
      (v_sid, 'venta',   'Venta MacBook Air M5 #2',               540000, '2024-02-15', v_inv2, FALSE),
      (v_sid, 'capital', 'Inyección de capital — iPhone 17 Pro Max', 510000, '2024-03-01', NULL, FALSE),
      (v_sid, 'compra',  'iPhone 17 Pro Max',                     510000, '2024-03-05', v_inv3, FALSE),
      (v_sid, 'venta',   'Venta iPhone 17 Pro Max',               630000, '2024-03-20', v_inv3, FALSE);
  END IF;
END;
$$;

COMMIT;