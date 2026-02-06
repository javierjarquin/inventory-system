# Inventory System

Monorepo para administrar el inventario de renta de sillas y mesas. Incluye una API NestJS (Node.js 20 + TypeScript + Prisma + PostgreSQL) y una app móvil Expo/React Native para operar movimientos.

## Requisitos
- Node.js 20 (usa `corepack enable` para pnpm 8+)
- pnpm 8+
- Docker y Docker Compose v2
- Expo CLI (instalado automáticamente con `pnpm --filter mobile start`)

## Infraestructura local
1. Crear red y contenedores:
   ```bash
   cd infra
   docker compose up -d
   ```
2. Servicios expuestos:
   - PostgreSQL: `localhost:5432` (usuario `inventory_user`, contraseña `inventory_pass`, base `inventory_db`)
   - pgAdmin: [http://localhost:5050](http://localhost:5050) (correo `admin@inventory.local`, contraseña `admin`)

## API (apps/api)
1. Copiar variables de entorno:
   ```bash
   cd apps/api
   cp .env.example .env
   ```
2. Instalar dependencias desde la raíz del monorepo:
   ```bash
   corepack pnpm install
   ```
3. Ejecutar migraciones y generar Prisma Client:
   ```bash
   corepack pnpm --filter api prisma:migrate
   corepack pnpm --filter api prisma:generate
   ```
4. Levantar la API en modo desarrollo:
   ```bash
   corepack pnpm --filter api dev
   ```
5. Producción (`dist/` ya compilado):
   ```bash
   corepack pnpm --filter api build
   corepack pnpm --filter api start:prod
   ```
6. Utilidades adicionales:
   - `corepack pnpm --filter api prisma:studio`
   - `corepack pnpm --filter api lint`
   - `corepack pnpm --filter api format`

### URLs base
- API REST: [http://localhost:4000/api/v1](http://localhost:4000/api/v1)
- Swagger UI: [http://localhost:4000/docs](http://localhost:4000/docs)
- pgAdmin: [http://localhost:5050](http://localhost:5050)

## App móvil (apps/mobile)
1. Define el backend a consumir (opcional):
   ```bash
   # en apps/mobile/.env o variables de entorno del sistema
-   export EXPO_PUBLIC_API_URL="http://localhost:4000/api/v1"
   ```
   Si no se define, usará `http://localhost:4000/api/v1` por defecto.
2. Ejecuta Expo:
   ```bash
   corepack pnpm --filter mobile start
   corepack pnpm --filter mobile start --tunnel
   ```
3. Principales pantallas:
   - **Stock Dashboard**: inventario global y acceso rápido al kardex por producto.
   - **Alta de producto**.
   - **Registrar movimiento** (IN/OUT/ADJUST con referencia y notas).
   - **Movimientos del producto**: lista paginada y botón “cargar más”.

## Ejemplos de uso vía cURL
> Asegúrate de tener la API en ejecución y la DB migrada.

### 1. Crear un producto (silla)
```bash
curl -X POST http://localhost:4000/api/v1/products \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Silla Tiffany Blanca",
    "sku": "CHR-TIFF-WH"
  }'
```

### 2. Registrar entrada (IN)
```bash
curl -X POST http://localhost:4000/api/v1/movements \
  -H 'Content-Type: application/json' \
  -d '{
    "productId": "<ID_DEL_PRODUCTO>",
    "type": "IN",
    "quantity": 50,
    "reference": "OC-1234"
  }'
```

### 3. Registrar salida (OUT)
```bash
curl -X POST http://localhost:4000/api/v1/movements \
  -H 'Content-Type: application/json' \
  -d '{
    "productId": "<ID_DEL_PRODUCTO>",
    "type": "OUT",
    "quantity": 20,
    "reference": "RENT-5678",
    "notes": "Evento Jardín Central"
  }'
```

### 4. Consultar stock global
```bash
curl http://localhost:4000/api/v1/stock | jq
```

### 5. Consultar stock puntual
```bash
curl http://localhost:4000/api/v1/stock/<ID_DEL_PRODUCTO> | jq
```

## Notas de arquitectura
- Movimientos protegidos contra condiciones de carrera usando `pg_advisory_xact_lock` dentro de transacciones Prisma.
- El stock se calcula dinámicamente vía agregados SQL; no se almacena en columnas fijas.
- Base lista para extender a multi-sucursal y autenticación JWT sin interferir con el dominio principal.
