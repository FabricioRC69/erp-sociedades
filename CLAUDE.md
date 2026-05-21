# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Single-file React ERP application for managing joint investment societies (sociedades). The entire app lives in `srcApp.jsx` (~892 lines). No build system, no package.json — it is designed to be embedded in an HTML page that loads React from a CDN or bundler.

## Running the App

There is no dev server configuration in this repo. To run, include the file in an HTML page with React and ReactDOM available:

```html
<script src="https://unpkg.com/react@18/umd/react.development.js"></script>
<script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
<script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
<script type="text/babel" src="srcApp.jsx"></script>
```

Demo credentials (seeded automatically): `fabricio@demo.com` / `pablo@demo.com`, password: `demo123`.

## Architecture

The file is organized into clearly separated sections (marked with `───` ASCII banners):

| Section | Lines | Purpose |
|---|---|---|
| SVG Icons | 4–43 | 24 custom icons via `PATHS` map + `Ic` renderer |
| Helpers | 45–49 | `fmt()` (₡ currency), `fmtD()` (date), `today()`, `uid()` |
| Mock DB | 51–98 | In-memory database, role/permission constants, demo data via `initDB()` |
| UI Primitives | 104–163 | `Btn`, `Field`, `Modal`, `BtnRow`, `Stat`, `Badge`, `IcBox` |
| AuthScreen | 166–247 | Login + registration + optional society creation |
| SociedadPicker | 250–329 | Society selection after login |
| MainApp | 351–868 | Core ERP with 7 permission-gated tabs + 8 modal forms |

### Data Model

```js
db = {
  usuarios: [],              // user accountsasdasd
  sociedades: [],            // societies/companies
  usuarios_sociedades: [],   // user↔society relationships with role
  datos: {
    [societadId]: {
      socios: [],            // partners with % allocation
      cuentas: [],           // destination accounts (investment, insurance, personal, other)
      movimientos: [],       // transaction ledger
      inventario: []         // asset inventory
    }
  }
}
```

All state is in-memory via a single `db` state variable with `setDb`. There is no persistence — data resets on page reload. To integrate with a backend, replace `setDb(...)` calls with API calls.

### Permission System

Three predefined roles (`ROLES_DEF`): `Administrador` (23 perms), `Usuario estándar` (13 perms), `Solo lectura` (8 perms).

Permissions follow the pattern `feature:action` (e.g., `movimientos:crear`, `socios:eliminar`). Tab visibility and form buttons are gated by checking `perms.includes('...')`.

### Tabs (MainApp)

1. **Dashboard** — KPIs: saldo en caja, capital invertido, ganancias, ROI, socios
2. **Movimientos** — Transaction ledger (capital, compra, venta, gasto, retiro, traslado)
3. **Inventario** — Asset tracking with costo/precio venta and profit margin
4. **Ganancias** — Profit distribution by partner and destination account
5. **Socios** — Partner management with percentage allocation (must sum to 100%)
6. **Cuentas** — Destination accounts for withdrawals
7. **Equipo** — Team members and role assignment

### Localization

- Locale: `es-CR` (Spanish, Costa Rica)
- Currency: Costa Rican Colón (₡) — formatted via `fmt()`
- Dates: `fmtD()` using `es-CR` locale

## Database Schema (`db.sql`)

PostgreSQL 14+ schema. Apply with:

```bash
psql -U usuario -d nombre_db -f db.sql
```

Extensions required: `pgcrypto` (UUIDs, password hashing via `crypt()`), `citext` (case-insensitive email).

### Tables

| Table | Purpose |
|---|---|
| `usuarios` | User accounts — `uuid`, `email` (citext), `password_hash` (bcrypt), `avatar` (2-char initials) |
| `sesiones` | Auth sessions — hashed token, IP, user agent, expiry |
| `tokens_verificacion` | Email verification / password reset / invitation tokens (`tipo` enum) |
| `sociedades` | Societies/companies — `moneda` (default `CRC`), `zona_horaria` (default `America/Costa_Rica`) |
| `roles` | Per-society roles — system roles created by `bootstrap_sociedad()`, `es_sistema = TRUE` |
| `permisos` | Global permission catalogue — `(recurso, accion)` unique pairs (25 entries, seeded at schema time) |
| `roles_permisos` | Many-to-many role ↔ permission |
| `usuarios_sociedades` | User ↔ society membership with role, `UNIQUE (usuario_id, sociedad_id)` |
| `socios` | Partners — `porcentaje NUMERIC(5,2)`, `CHECK > 0 AND <= 100`, `color` hex |
| `cuentas_destino` | Destination accounts — `tipo IN ('inversion', 'seguro', 'personal', 'otro')` |
| `inventario` | Asset inventory — `estado IN ('en_stock', 'vendido')`, links to `movimientos` |
| `movimientos` | Transaction ledger — `tipo IN ('capital','compra','venta','retiro','traslado','gasto')`, FK to `inventario`, `socios`, `cuentas_destino` (origin and destination) |
| `auditoria` | Audit log — JSONB `datos_antes`/`datos_despues`, per-society, per-user |

### Key Functions & Triggers

- **`bootstrap_sociedad(p_sociedad_id, p_admin_usuario_id)`** — Call after inserting a new society. Creates the 3 system roles (`admin`, `estandar`, `solo_lectura`), seeds their permissions, and assigns the creator as admin.
- **`set_updated_at()`** — Trigger on `usuarios` and `sociedades` to auto-update `actualizado_en`.

### Views

| View | What it computes |
|---|---|
| `v_saldo_caja` | Cash balance per society: entradas (`venta`+`capital`) minus salidas (`compra`+`retiro`+`gasto`+`traslado`) |
| `v_saldo_cuentas` | Running balance per `cuentas_destino`, accounting for `retiro` (in) and `traslado` (in/out) |
| `v_ganancias_inventario` | Sold inventory items with `ganancia = precio_venta - costo` |
| `v_distribucion_socios` | Per-partner profit allocation (`asignado`, `retirado`, `pendiente`) based on `porcentaje` |
| `v_accesos` | Flat view of user ↔ society ↔ role for access checks |

### Permission Catalogue (`recurso:accion`)

25 permissions across 7 resources: `dashboard`, `movimientos`, `inventario`, `ganancias`, `socios`, `cuentas`, `usuarios`, `sociedad`. Actions: `ver`, `crear`, `editar`, `eliminar`, `invitar`. Seeded by the schema; do not insert duplicates (`ON CONFLICT DO NOTHING`).
