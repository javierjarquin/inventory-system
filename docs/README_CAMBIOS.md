# Cambios recientes (Feb 2026)

Este documento resume los cambios más recientes en la app mobile y la API.

## Resumen funcional
- Se agregó un **Dashboard** con accesos rápidos y el **tab bar** quedó con solo lo esencial.
- Las **rentas** ahora son **por grupo** (una renta con varios productos).
- Se agregó **panel de rentas** con filtros (en curso, futuro y concluidas), búsqueda y gestión por ítem.
- Se añadió **foto de producto** por URL.
- Se actualizó el **logo** y se muestra junto al título en pantallas.
- Se corrigió un error de Prisma en el registro de movimientos.

## Mobile
### Navegación
- Nuevo `Dashboard` con accesos a: Stock, Nueva renta, Rentas, Nuevo producto, Movimiento.
- Menú inferior: `Inicio`, `Stock`, `Rentas`.

Archivos:
- `apps/mobile/src/screens/MainDashboardScreen.tsx`
- `apps/mobile/src/navigation/AppNavigator.tsx`
- `apps/mobile/src/navigation/types.ts`

### Rentas (multi‑producto)
- **CreateRental** permite agregar varios productos, cantidad y monto por ítem.
- El total se calcula como **suma de ítems + envío**.

Archivos:
- `apps/mobile/src/screens/CreateRentalScreen.tsx`
- `apps/mobile/src/api/rentals.ts`
- `apps/mobile/src/api/types.ts`

### Panel de rentas
- Filtros: **En curso**, **A futuro**, **Concluidas**.
- Búsqueda por cliente o producto.
- Modal de detalle con acciones por **ítem** (entregar o cancelar).

Archivo:
- `apps/mobile/src/screens/RentalsPanelScreen.tsx`

### Productos
- Campo **Foto (URL)** con preview al crear producto.

Archivos:
- `apps/mobile/src/screens/CreateProductScreen.tsx`
- `apps/mobile/src/api/products.ts`
- `apps/mobile/src/api/types.ts`

### Logo
- Se actualizó `apps/mobile/assets/*` y se muestra junto al título en pantallas.

## API
### Modelo de datos (Prisma)
- `Product` incluye `photoUrl`.
- Nueva estructura de rentas:
  - `Rental` (cabecera): cliente, fechas, `shippingAmount`.
  - `RentalItem` (detalle): `productId`, `quantity`, `itemAmount`, `returnedAt`, `cancelledAt`.

Archivo:
- `apps/api/prisma/schema.prisma`

### Endpoints
- `POST /rentals`
  - Crea una renta con varios productos.
  - Payload principal: `customerName`, `customerAddress`, `customerPhone`, `rentalDate`, `returnDate`, `shippingAmount`, `items[]`.
- `GET /rentals`
  - Lista rentas con `items` incluidos.
- `PATCH /rentals/items/:id/return`
  - Marca **ítem** como entregado.
- `PATCH /rentals/items/:id/cancel`
  - Cancela **ítem** futuro.

Archivos:
- `apps/api/src/rentals/rentals.controller.ts`
- `apps/api/src/rentals/rentals.service.ts`
- `apps/api/src/rentals/dto/create-rental.dto.ts`

### Stock automático
- Crear renta genera **Movement OUT** por ítem.
- Entregar o cancelar ítem genera **Movement IN** por ítem.

### Fix Prisma
- Se reemplazó `$queryRaw` por `$executeRaw` para `pg_advisory_xact_lock`.

Archivo:
- `apps/api/src/movements/movements.service.ts`

## Migraciones
Hay cambios de esquema. Si aún no migraste, ejecuta:

```
corepack pnpm --filter api prisma:migrate -- --name add-product-photo
corepack pnpm --filter api prisma:migrate -- --name rentals-multi-items
corepack pnpm --filter api prisma:generate
```

Nota: La estructura de rentas cambió (columnas previas removidas). Si hay datos existentes, se requiere migración de datos.
