# 📄💬 Funcionalidad de PDF y WhatsApp para Notas de Renta

> Generación de PDF de notas de renta y compartir por WhatsApp

---

## 📋 Descripción

Esta funcionalidad permite:
- ✅ Generar un PDF profesional con los detalles de la renta
- ✅ Compartir el PDF por WhatsApp u otras apps
- ✅ Nota de renta con diseño completo y profesional
- ✅ Incluye información del cliente, productos, totales y paquetes

---

## 🚀 Instalación de Dependencias

### Requisitos Previos

- Node.js >= 20.19.4
- Expo SDK 54

### 1. Actualizar Node.js (si es necesario)

Si tienes Node < 20.19.4, actualiza a la versión más reciente:

```bash
# Usando nvm (recomendado)
nvm install 20
nvm use 20

# O descarga directamente desde https://nodejs.org/
```

### 2. Instalar Dependencias

```bash
cd apps/mobile

# Instalar expo-print y expo-sharing
npx expo install expo-print expo-sharing

# O con npm
npm install expo-print expo-sharing
```

---

## 📱 Cómo Usar

### Desde la App Móvil

1. **Abre el Panel de Rentas**
   - Dashboard → "Rentas en curso"

2. **Selecciona una Renta**
   - Toca sobre cualquier renta para ver sus detalles

3. **Genera y Comparte el PDF**
   - **Opción 1**: Toca "📄 Generar PDF"
     - Se genera el PDF
     - Se abre el diálogo de compartir del sistema
     - Puedes compartir por cualquier app (WhatsApp, Email, Drive, etc.)

   - **Opción 2**: Toca "💬 WhatsApp"
     - Se genera el PDF
     - Se abre el diálogo de compartir
     - Puedes enviarlo directamente al cliente por WhatsApp

---

## 📄 Contenido del PDF

El PDF generado incluye:

### Header
- Logo de LARANTELLA
- Título "Renta de Mobiliario y Equipos"

### Información de la Renta
- **Cliente**: Nombre completo
- **Teléfono**: Número de contacto
- **Dirección**: Dirección de entrega
- **Fecha de Renta**: Cuándo se entrega
- **Fecha de Devolución**: Cuándo debe regresar
- **Paquete**: Si aplica, muestra el nombre del paquete

### Tabla de Productos
| Cantidad | Producto | Precio Unitario | Subtotal |
|----------|----------|-----------------|----------|
| 10 | Silla | $15.00 | $150.00 |
| 1 | Mesa | $50.00 | $50.00 |

### Totales
- **Subtotal de Productos**: Suma de todos los productos
- **Envío**: Costo de envío
- **TOTAL**: Gran total a pagar

### Footer
- Mensaje de agradecimiento
- Fecha y hora de generación del documento

---

## 🎨 Diseño del PDF

El PDF tiene un diseño profesional con:
- ✅ Colores corporativos de LARANTELLA
- ✅ Formato de tabla limpio y legible
- ✅ Separación clara de secciones
- ✅ Badge especial para paquetes
- ✅ Responsive y optimizado para impresión

---

## 🔧 Configuración Avanzada

### Personalizar el PDF

Si deseas personalizar el PDF, edita el archivo:
```
apps/mobile/src/utils/pdfGenerator.ts
```

Puedes modificar:
- **Colores**: Cambia los colores en los estilos CSS
- **Logo**: Agrega una imagen del logo
- **Formato**: Ajusta el layout de la tabla
- **Textos**: Modifica los mensajes y etiquetas

### Ejemplo: Cambiar Color Principal

```typescript
// En generateRentalHTML()
// Busca:
color: #0f766e

// Reemplaza con tu color:
color: #tu-color-hex
```

---

## 📱 Permisos Necesarios

### Android

La app necesita estos permisos (ya configurados):
- `READ_EXTERNAL_STORAGE` - Para guardar el PDF
- `WRITE_EXTERNAL_STORAGE` - Para guardar el PDF

### iOS

No se requieren permisos adicionales. Los PDFs se generan en el directorio temporal de la app.

---

## 🐛 Solución de Problemas

### Error: "expo-print is not installed"

**Solución:**
```bash
cd apps/mobile
npx expo install expo-print expo-sharing
```

### Error: "Cannot generate PDF"

**Causas posibles:**
1. Datos de renta incompletos
2. Falta alguna dependencia
3. Permisos de almacenamiento

**Solución:**
```bash
# Verificar que las dependencias estén instaladas
npm ls expo-print expo-sharing

# Reinstalar si es necesario
npx expo install expo-print expo-sharing

# Limpiar caché y reinstalar
rm -rf node_modules
npm install
```

### Error: "WhatsApp is not installed"

**Solución:**
- Si WhatsApp no está instalado, el sistema mostrará el diálogo general de compartir
- El usuario puede compartir por otras apps (Email, Drive, etc.)

### El PDF se ve mal o no tiene formato

**Solución:**
- Verifica que el HTML en `pdfGenerator.ts` esté bien formateado
- Asegúrate de que los estilos CSS estén dentro de la etiqueta `<style>`
- Revisa que todos los datos de la renta estén presentes

---

## 🔄 Actualizar la App

Para que los usuarios tengan la nueva funcionalidad:

### Desarrollo Local

```bash
cd apps/mobile
npm start
# Escanea el QR con Expo Go
```

### Producción (APK)

```bash
cd apps/mobile
eas build -p android --profile preview
```

---

## 📊 Ejemplos de Uso

### Caso 1: Enviar Nota al Cliente

1. Cliente renta el "Paquete Estándar"
2. Después de crear la renta, el administrador:
   - Abre la renta en el Panel
   - Toca "💬 WhatsApp"
   - Selecciona el contacto del cliente
   - Envía el PDF con un mensaje personalizado

### Caso 2: Guardar para Registros

1. Administrador genera el PDF
2. Toca "📄 Generar PDF"
3. Selecciona "Guardar en Drive" o "Email"
4. Guarda el PDF en la nube para respaldo

### Caso 3: Imprimir Nota

1. Genera el PDF
2. Comparte por Email a ti mismo
3. Abre el email en una computadora
4. Imprime el PDF directamente

---

## 📝 Formato del PDF

### Ejemplo de Nota Generada

```
===============================================
              LARANTELLA
      Renta de Mobiliario y Equipos
===============================================

Información de la Renta
------------------------
📦 Paquete Estándar

Cliente:            Juan Pérez
Teléfono:           555-1234
Dirección:          Calle Principal #123
Fecha de Renta:     08/02/2024
Fecha de Devolución: 10/02/2024

Productos Rentados
-------------------
Cantidad | Producto | Precio Unit. | Subtotal
---------|----------|--------------|----------
    30   | Silla    |    $15.00    | $450.00
     3   | Mesa     |    $50.00    | $150.00

Totales
-------
Subtotal de Productos:  $600.00
Envío:                  $100.00
--------------------------------
TOTAL:                  $700.00

===============================================
        ¡Gracias por tu preferencia!
    Para dudas o aclaraciones, contáctanos.

Documento generado el 08/02/2024 14:30:00
===============================================
```

---

## 🚀 Mejoras Futuras

Posibles mejoras a implementar:

- [ ] Agregar logo de LARANTELLA al PDF
- [ ] Enviar PDF automáticamente al crear la renta
- [ ] Plantillas personalizables de PDF
- [ ] Historial de PDFs generados
- [ ] Firma digital en el PDF
- [ ] Código QR con información de la renta
- [ ] Envío automático por email
- [ ] Multiple idiomas

---

## 📞 Soporte

Si tienes problemas con esta funcionalidad:

1. Verifica que las dependencias estén instaladas
2. Asegúrate de tener Node.js >= 20.19.4
3. Revisa los logs de la consola para errores específicos
4. Reporta el problema con detalles específicos

---

## 📄 Archivos Relacionados

| Archivo | Descripción |
|---------|-------------|
| `apps/mobile/src/utils/pdfGenerator.ts` | Generación de PDF |
| `apps/mobile/src/screens/RentalsPanelScreen.tsx` | UI con botones de compartir |
| `apps/mobile/package.json` | Dependencias |

---

**© 2024 LARANTELLA - Sistema de Inventario**
