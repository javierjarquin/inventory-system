# Cambios recientes (Feb 2026)

---

## 08/02/2026 — Sistema de Paquetes

### Resumen
Se implementó un sistema completo de paquetes predefinidos para rentas, facilitando la creación de rentas con combinaciones preestablecidas de productos.

### Paquetes Disponibles
| Paquete | Capacidad | Precio | Contenido |
|---------|-----------|--------|-----------|
| Paquete Mini | 10 personas | $150 | 10 sillas + 1 mesa |
| Paquete Básico | 20 personas | $250 | 20 sillas + 2 mesas |
| Paquete Estándar | 30 personas | $400 | 30 sillas + 3 mesas |
| Paquete Plus | 40 personas | $500 | 40 sillas + 4 mesas |
| Paquete Completo | 50 personas | $600 | 50 sillas + 5 mesas |

### Base de Datos
- **Nuevos modelos:** `Package` y `PackageItem`
- **Campo agregado a Rental:** `packageId` (opcional)
- Los paquetes se relacionan con productos base (Silla y Mesa)
- Migración: `20260208195631_add_packages`

Archivos:
- `apps/api/prisma/schema.prisma`
- `apps/api/prisma/migrations/20260208195631_add_packages/migration.sql`

### API
- **Nuevo módulo:** `PackagesModule`
- **Endpoint:** `GET /api/v1/packages` - Lista paquetes activos
- **Actualización:** CreateRental ahora acepta `packageId` opcional
- **Actualización:** ListRentals ahora incluye información del paquete

Archivos nuevos:
- `apps/api/src/packages/packages.module.ts`
- `apps/api/src/packages/packages.service.ts`
- `apps/api/src/packages/packages.controller.ts`

Archivos modificados:
- `apps/api/src/app.module.ts`
- `apps/api/src/rentals/dto/create-rental.dto.ts`
- `apps/api/src/rentals/rentals.service.ts`

### Script de Seed
Se actualizó el seed para crear automáticamente:
- Productos base: Silla (SKU: SILLA-001) y Mesa (SKU: MESA-001)
- Los 5 paquetes predefinidos

Ejecutar: `node prisma/seed.js`

Archivo: `apps/api/prisma/seed.js`

### Mobile
- **Nuevo componente:** `PackagePicker` - Selector horizontal de paquetes con tarjetas
- **Actualización:** `CreateRentalScreen` ahora muestra paquetes disponibles
- **Auto-llenado:** Al seleccionar un paquete, se agregan automáticamente sus productos
- **Precio sugerido:** Se muestra el precio del paquete al seleccionarlo
- **Visualización:** `RentalsPanelScreen` muestra badge "📦 Paquete" en rentas creadas con paquete
- **Detalle:** El modal de rentas muestra información completa del paquete

Archivos nuevos:
- `apps/mobile/src/components/PackagePicker.tsx`
- `apps/mobile/src/api/packages.ts`

Archivos modificados:
- `apps/mobile/src/api/types.ts` (agregados Package, PackageItem)
- `apps/mobile/src/api/rentals.ts` (agregado packageId)
- `apps/mobile/src/screens/CreateRentalScreen.tsx`
- `apps/mobile/src/screens/RentalsPanelScreen.tsx`

### Flujo de Uso
1. Usuario abre "Nueva renta"
2. Ve lista horizontal de paquetes disponibles
3. Selecciona un paquete (ej: Paquete Básico)
4. Los productos se agregan automáticamente (20 sillas + 2 mesas)
5. Se muestra precio sugerido: $250
6. Usuario puede ajustar montos individuales o agregar productos extra
7. Completa datos del cliente y fechas
8. Al guardar, la renta queda vinculada al paquete
9. En el panel de rentas, se ve badge "📦 Paquete"
10. Al abrir detalle, se muestra información del paquete

### Beneficios
- ✅ Creación rápida de rentas comunes
- ✅ Precios estandarizados por capacidad
- ✅ Menos errores al ingresar productos manualmente
- ✅ Fácil identificación de rentas por paquete
- ✅ Escalable: se pueden agregar más paquetes

---

## 08/02/2026 — Mejoras de UX y validaciones

### Resumen
Se mejoraron los mensajes de error, se agregó indicador de stock disponible en el formulario de rentas, y se creó un componente de entrada de fechas estandarizado.

### API
- **Mensajes traducidos al español:** Todos los mensajes de error ahora están en español
- **Mensajes de stock más descriptivos:** Cuando no hay stock suficiente, el mensaje muestra:
  - Nombre del producto
  - Stock disponible
  - Cantidad solicitada
  - Ejemplo: `Stock insuficiente para "sillas tyfanyy1". Disponible: 0, Solicitado: 2`

Archivos modificados:
- `apps/api/src/common/constants/messages.ts`
- `apps/api/src/rentals/rentals.service.ts`

### Mobile
- **Indicador de stock disponible:** Al seleccionar un producto en el formulario de rentas, se muestra el stock disponible
  - Indicador visual con color verde cuando hay stock
  - Color rojo cuando stock = 0
  - Formato: "Stock disponible: X unidades"
- **Componente DateInput:** Nuevo componente estandarizado para entrada de fechas
  - Auto-formato mientras se escribe (YYYY-MM-DD)
  - Botones rápidos "Hoy" y "Mañana"
  - Validación en tiempo real
  - Validación de fecha mínima (la fecha de entrega debe ser >= fecha de renta)
  - Mensajes de error claros

Archivos nuevos/modificados:
- `apps/mobile/src/components/DateInput.tsx` (nuevo)
- `apps/mobile/src/screens/CreateRentalScreen.tsx`

### Beneficios
- ✅ El usuario sabe exactamente por qué no puede crear una renta (falta de stock)
- ✅ Se evitan errores al ingresar fechas manualmente
- ✅ Mejor experiencia con botones rápidos de fecha
- ✅ Validación inmediata de fechas
- ✅ Mensajes más claros y en español

---

## 08/02/2026 — Sistema de autenticación JWT

### Resumen
Se implementó login con JWT. Todas las rutas de la API requieren token. El token persiste en el dispositivo móvil entre sesiones.

### Credenciales de desarrollo (⚠️ cambiar en producción)
| Campo | Valor |
|---|---|
| Usuario | `admin` |
| Contraseña | `admin123` |
| Email | `admin@example.com` |

Configurables en `apps/api/.env` via `ADMIN_USERNAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.

### API
- Nuevo modelo `User` en Prisma: `id`, `name`, `username`, `email`, `phone`, `passwordHash`
- `POST /api/v1/auth/login` → público, devuelve `{ token, user }`
- Todas las demás rutas requieren `Authorization: Bearer <token>`
- `GET /api/v1/health` sigue siendo público
- Token expira en **30 días**
- Contraseña hasheada con bcryptjs (salt 10)

Archivos nuevos/modificados:
- `apps/api/src/auth/` (módulo completo)
- `apps/api/src/users/` (módulo completo)
- `apps/api/src/app.module.ts` (APP_GUARD global)
- `apps/api/src/health/health.controller.ts` (@Public)
- `apps/api/src/common/constants/messages.ts`
- `apps/api/prisma/schema.prisma`
- `apps/api/prisma/seed.js` (crear admin: `node prisma/seed.js`)
- `apps/api/.env`

### Mobile
- Pantalla de login con campos usuario y contraseña
- Token guardado en AsyncStorage, persiste entre reinicios
- Interceptor axios agrega `Authorization: Bearer` en cada request
- Si el token expira (401), limpia sesión y redirige al login

Archivos nuevos/modificados:
- `apps/mobile/src/context/AuthContext.tsx`
- `apps/mobile/src/screens/LoginScreen.tsx`
- `apps/mobile/src/api/auth.ts`
- `apps/mobile/src/api/client.ts`
- `apps/mobile/src/navigation/AppNavigator.tsx`
- `apps/mobile/src/navigation/types.ts`
- `apps/mobile/App.tsx`

### Migración y seed
```bash
# Migración ya aplicada. Para nuevos entornos:
npx prisma migrate deploy

# Crear usuario admin
node apps/api/prisma/seed.js
```

### Producción
- Cambiar `JWT_SECRET` en Railway/Render por un valor seguro
- Cambiar credenciales del admin via variables de entorno
- Variable `JWT_SECRET` debe agregarse al deploy

---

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
