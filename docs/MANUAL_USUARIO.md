# 📱 Manual de Usuario - Sistema de Inventario LARANTELLA

> Guía completa para usar el sistema de gestión de inventario y rentas

---

## 📋 Contenido

1. [Inicio de Sesión](#1-inicio-de-sesión)
2. [Dashboard Principal](#2-dashboard-principal)
3. [Gestión de Stock](#3-gestión-de-stock)
4. [Gestión de Productos](#4-gestión-de-productos)
5. [Gestión de Paquetes](#5-gestión-de-paquetes)
6. [Crear Rentas](#6-crear-rentas)
7. [Panel de Rentas](#7-panel-de-rentas)
8. [Movimientos de Inventario](#8-movimientos-de-inventario)

---

## 1. Inicio de Sesión

### Acceder al Sistema

1. Abre la aplicación en tu dispositivo móvil
2. Ingresa tus credenciales:
   - **Usuario**: Tu nombre de usuario asignado
   - **Contraseña**: Tu contraseña personal
3. Presiona **"Iniciar Sesión"**

### Credenciales por Defecto

- **Usuario**: `admin`
- **Contraseña**: `admin123`

> ⚠️ **Importante**: Cambia tu contraseña después del primer inicio de sesión.

---

## 2. Dashboard Principal

El dashboard es tu punto de partida. Desde aquí puedes acceder a todas las funcionalidades del sistema.

### Accesos Rápidos

El dashboard muestra 6 tarjetas principales:

1. **Stock** - Consultar inventario actual
2. **Nueva renta** - Registrar una renta
3. **Rentas en curso** - Gestionar entregas y devoluciones
4. **Gestionar paquetes** - Administrar paquetes de renta
5. **Nuevo producto** - Dar de alta productos
6. **Movimiento** - Registrar entrada/salida de inventario

### Cerrar Sesión

- Presiona el botón **"Salir"** en la esquina superior derecha

---

## 3. Gestión de Stock

Consulta el inventario actual de todos tus productos.

### Ver Stock Disponible

1. Desde el dashboard, toca **"Stock"**
2. Verás una lista de todos los productos con:
   - Nombre del producto
   - SKU (código único)
   - Unidad de medida
   - **Stock disponible** (cantidad actual)
   - Imagen del producto (si está disponible)

### Buscar un Producto

- Usa la barra de búsqueda en la parte superior
- Escribe el nombre o SKU del producto

### Ver Historial de Movimientos

1. Toca sobre cualquier producto
2. Verás el historial completo de movimientos:
   - **IN** (Entrada) - Productos que ingresaron
   - **OUT** (Salida) - Productos que salieron
   - **ADJUST** (Ajuste) - Correcciones de inventario
3. Cada movimiento muestra:
   - Tipo de movimiento
   - Cantidad
   - Referencia (opcional)
   - Notas (opcional)
   - Fecha y hora

### Indicadores Visuales

- 🟢 **Verde**: Stock disponible
- 🔴 **Rojo**: Sin stock (0 unidades)

---

## 4. Gestión de Productos

Administra el catálogo de productos disponibles para renta.

### Crear un Nuevo Producto

1. Desde el dashboard, toca **"Nuevo producto"**
2. Completa el formulario:
   - **Nombre**: Nombre del producto (obligatorio)
   - **SKU**: Código único del producto (opcional)
   - **Unidad**: Selecciona la unidad de medida
     - `PIECE` - Pieza (ej: sillas, mesas)
     - `KG` - Kilogramo
     - `LITER` - Litro
     - `METER` - Metro
   - **URL de Foto**: Link a la imagen del producto (opcional)
3. Presiona **"Crear Producto"**

### Unidades de Medida Disponibles

| Unidad | Descripción | Ejemplo |
|--------|-------------|---------|
| PIECE | Pieza/Unidad | Sillas, mesas, manteles |
| KG | Kilogramo | Comida, materiales |
| LITER | Litro | Bebidas, líquidos |
| METER | Metro | Telas, cables |

### Consejos

- ✅ Usa nombres descriptivos (ej: "Silla plegable blanca")
- ✅ Asigna SKUs únicos para facilitar la búsqueda
- ✅ Agrega fotos para identificación visual

---

## 5. Gestión de Paquetes

Los paquetes son conjuntos predefinidos de productos para rentas rápidas.

### Ver Paquetes Disponibles

1. Desde el dashboard, toca **"Gestionar paquetes"**
2. Verás todos los paquetes con:
   - Nombre del paquete
   - Precio
   - Capacidad (número de personas)
   - Descripción
   - Productos incluidos con cantidades
   - Estado (Activo/Inactivo)

### Paquetes Predefinidos

El sistema incluye 5 paquetes por defecto:

| Paquete | Precio | Capacidad | Incluye |
|---------|--------|-----------|---------|
| **Mini** | $150 | 10 personas | 10 sillas, 1 mesa |
| **Básico** | $250 | 20 personas | 20 sillas, 2 mesas |
| **Estándar** | $400 | 30 personas | 30 sillas, 3 mesas |
| **Plus** | $500 | 40 personas | 40 sillas, 4 mesas |
| **Completo** | $600 | 50 personas | 50 sillas, 5 mesas |

### Crear un Nuevo Paquete

1. Toca el botón **"+"** (flotante en la esquina inferior derecha)
2. Completa el formulario:
   - **Nombre**: Nombre del paquete (obligatorio)
   - **Descripción**: Descripción breve (opcional)
   - **Precio**: Precio total del paquete (obligatorio)
   - **Capacidad**: Número de personas (obligatorio)
3. **Agregar productos**:
   - Selecciona un producto de la lista horizontal
   - Ingresa la cantidad
   - Presiona **"+ Agregar"**
   - Repite para agregar más productos
4. Presiona **"Crear Paquete"**

### Editar un Paquete

1. Toca **"✏️ Editar"** en el paquete que deseas modificar
2. Actualiza la información necesaria
3. Presiona **"Actualizar Paquete"**

### Activar/Desactivar un Paquete

1. Toca **"⏸️ Desactivar"** o **"▶️ Activar"**
2. Confirma la acción
3. Los paquetes inactivos:
   - Aparecen en gris
   - No están disponibles para nuevas rentas
   - Se mantienen en rentas existentes

### Eliminar un Paquete

1. Toca **"🗑️ Eliminar"**
2. Confirma la eliminación
3. ⚠️ **Esta acción no se puede deshacer**

---

## 6. Crear Rentas

Registra nuevas rentas de productos o paquetes.

### Crear una Renta con Paquete

1. Desde el dashboard, toca **"Nueva renta"**
2. **Selecciona un paquete** (opcional):
   - Toca el selector de paquetes
   - Elige uno de los paquetes disponibles
   - Los productos del paquete se agregarán automáticamente
   - Puedes ajustar las cantidades o agregar más productos
3. Completa los datos del cliente:
   - **Nombre**: Nombre completo del cliente
   - **Dirección**: Dirección de entrega
   - **Teléfono**: Número de contacto
4. Selecciona las fechas:
   - **Fecha de renta**: Cuándo se entrega
   - **Fecha de devolución**: Cuándo debe regresar
   - Usa los botones **"Hoy"** y **"Mañana"** para fechas rápidas
5. Ingresa el **Monto de envío**
6. Presiona **"Crear Renta"**

### Crear una Renta Personalizada (Sin Paquete)

1. Toca **"Nueva renta"**
2. **No selecciones ningún paquete**
3. Agrega productos manualmente:
   - Selecciona un producto
   - Ingresa la cantidad
   - Ingresa el monto por producto
   - Presiona **"Agregar Producto"**
4. Completa los datos del cliente y fechas
5. Presiona **"Crear Renta"**

### Indicador de Stock

Mientras agregas productos, verás un indicador de stock:
- 🟢 **Stock disponible**: Hay suficientes unidades
- 🔴 **Stock insuficiente**: No hay suficiente stock

### Validaciones Automáticas

El sistema valida automáticamente:
- ✅ Stock suficiente antes de crear la renta
- ✅ Fechas válidas (la devolución debe ser después de la renta)
- ✅ Cantidades mínimas (1 o más)
- ✅ Datos de cliente completos

---

## 7. Panel de Rentas

Administra todas las rentas activas y su estado.

### Ver Rentas Activas

1. Desde el dashboard, toca **"Rentas en curso"**
2. Verás todas las rentas con:
   - Nombre del cliente
   - Dirección
   - Teléfono
   - Fechas de renta y devolución
   - Paquete (si aplica)
   - Lista de productos rentados
   - Estado de cada producto

### Estados de Productos

Cada producto en una renta puede tener uno de estos estados:

| Estado | Descripción | Color |
|--------|-------------|-------|
| **Pendiente** | Producto aún no devuelto | Gris |
| **Devuelto** | Producto ya regresó | Verde |
| **Cancelado** | Producto cancelado | Rojo |

### Marcar un Producto como Devuelto

1. Localiza el producto en la renta
2. Toca **"✓ Devuelto"**
3. Confirma la devolución
4. El producto se marca como devuelto
5. El stock se actualiza automáticamente

### Cancelar un Producto

1. Localiza el producto en la renta
2. Toca **"✕ Cancelar"**
3. Confirma la cancelación
4. El producto se marca como cancelado
5. El stock se actualiza automáticamente

### Ver Detalles de Paquete

Si la renta incluye un paquete, verás:
- Badge del paquete (ej: "📦 Paquete Estándar")
- Capacidad del paquete
- Precio del paquete

---

## 8. Movimientos de Inventario

Registra entradas, salidas o ajustes de inventario.

### Tipos de Movimiento

| Tipo | Descripción | Cuándo Usar |
|------|-------------|-------------|
| **IN** (Entrada) | Agregar productos al inventario | Compras, recepciones |
| **OUT** (Salida) | Reducir productos del inventario | Ventas, pérdidas |
| **ADJUST** (Ajuste) | Corrección de inventario | Auditorías, correcciones |

### Registrar un Movimiento

1. Desde el dashboard, toca **"Movimiento"**
2. Selecciona el **tipo de movimiento**:
   - IN (Entrada)
   - OUT (Salida)
   - ADJUST (Ajuste)
3. Selecciona el **producto**
4. Ingresa la **cantidad**
5. Agrega información adicional (opcional):
   - **Referencia**: Número de orden, factura, etc.
   - **Notas**: Detalles adicionales
6. Presiona **"Registrar Movimiento"**

### Ejemplos de Uso

#### Entrada de Mercancía
```
Tipo: IN
Producto: Silla plegable blanca
Cantidad: 50
Referencia: ORDEN-2024-001
Notas: Compra a proveedor XYZ
```

#### Salida por Daño
```
Tipo: OUT
Producto: Mesa rectangular
Cantidad: 2
Referencia:
Notas: Mesas dañadas, baja por daño
```

#### Ajuste de Inventario
```
Tipo: ADJUST
Producto: Mantel 3x3
Cantidad: -5
Referencia: AUDITORIA-2024-01
Notas: Ajuste por auditoría física
```

### Consejos

- 📝 Usa referencias para rastrear movimientos
- 💡 Agrega notas descriptivas para contexto
- ✅ Verifica las cantidades antes de confirmar

---

## 🔐 Seguridad y Mejores Prácticas

### Contraseñas

- ✅ Cambia tu contraseña regularmente
- ✅ No compartas tus credenciales
- ✅ Usa contraseñas seguras

### Manejo de Datos

- ✅ Verifica los datos antes de confirmar
- ✅ Revisa el stock antes de crear rentas
- ✅ Confirma las cantidades en movimientos

### Respaldos

- ✅ El sistema guarda automáticamente todos los cambios
- ✅ Los datos se sincronizan con la nube
- ✅ El historial de movimientos es permanente

---

## ❓ Preguntas Frecuentes

### ¿Puedo editar una renta después de crearla?

No, las rentas no se pueden editar directamente. Puedes:
- Cancelar productos individuales
- Marcar productos como devueltos

### ¿Qué pasa si el stock es insuficiente?

El sistema te mostrará un mensaje de error indicando:
- Qué producto no tiene suficiente stock
- Cuánto stock está disponible
- Cuánto stock solicitaste

### ¿Cómo recupero mi contraseña?

Contacta al administrador del sistema para restablecer tu contraseña.

### ¿Puedo crear rentas sin conexión a internet?

No, la aplicación requiere conexión a internet para:
- Verificar stock en tiempo real
- Sincronizar datos
- Garantizar la consistencia del inventario

### ¿Los paquetes se actualizan automáticamente?

Sí, si modificas un paquete:
- Las rentas nuevas usarán la versión actualizada
- Las rentas existentes mantienen los productos originales

---

## 📞 Soporte

### ¿Necesitas Ayuda?

Si encuentras algún problema o tienes dudas:

1. Verifica que tengas conexión a internet
2. Revisa este manual para resolver dudas comunes
3. Contacta al administrador del sistema

### Reportar Problemas

Para reportar un problema, proporciona:
- Descripción detallada del problema
- Pasos para reproducirlo
- Capturas de pantalla (si es posible)
- Fecha y hora cuando ocurrió

---

## 📄 Glosario

| Término | Definición |
|---------|------------|
| **SKU** | Código único de identificación de producto |
| **Stock** | Cantidad de productos disponibles en inventario |
| **Renta** | Alquiler temporal de productos |
| **Paquete** | Conjunto predefinido de productos |
| **Movimiento** | Registro de entrada, salida o ajuste de inventario |
| **Soft Delete** | Desactivación de un elemento sin eliminarlo permanentemente |

---

## 📝 Historial de Versiones

### Versión 1.0.0
- Sistema de autenticación con JWT
- Gestión de productos e inventario
- Sistema de rentas
- Gestión de paquetes predefinidos
- Panel de control de rentas
- Movimientos de inventario
- Mensajes de error en español
- Indicadores de stock

---

**© 2024 LARANTELLA - Todos los derechos reservados**
