# Despliegue a Producción

> Guía completa para desplegar el sistema de inventario en producción con Railway/Render + Neon + APK móvil.

---

## 📋 **Pre-requisitos**

- [ ] Cuenta en [Neon](https://neon.tech) (PostgreSQL)
- [ ] Cuenta en [Railway](https://railway.app) o [Render](https://render.com) (Hosting API)
- [ ] Cuenta en [Expo](https://expo.dev) (Build APK)
- [ ] CLI de EAS instalado: `npm install -g eas-cli`

---

## 🗄️ **1. Base de datos en Neon**

### 1.1 Crear proyecto
1. Crea un proyecto en [Neon](https://neon.tech)
2. Copia el **Connection String** desde el panel (botón "Connect")
3. Si esperas muchas conexiones concurrentes, usa el string **pooled** (incluye `-pooler` en el host)

### 1.2 Aplicar migraciones
Desde la raíz del proyecto:
```bash
# Configura temporalmente la DATABASE_URL
# psql 'postgresql://neondb_owner:npg_5jUHgwdAaZm9@ep-soft-bread-aimcsuvw-pooler.c-4.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require'
export DATABASE_URL="postgresql://neondb_owner:npg_5jUHgwdAaZm9@ep-soft-bread-aimcsuvw-pooler.c-4.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"

# Aplica las migraciones
cd apps/api
pnpm prisma:deploy
```

**Importante:** Usa `prisma:deploy` (no `prisma:migrate`) para producción.

---

## 🚀 **2. API en Railway (Recomendado)**

Railway maneja mejor monorepos y tiene mejor DX que Render.

### 2.1 Despliegue con Dockerfile
1. Crea un nuevo proyecto en [Railway](https://railway.app)
2. Conecta tu repositorio de GitHub
3. Railway detectará automáticamente el `railway.json` y `Dockerfile`

### 2.2 Variables de entorno
En el panel de Railway agrega:

| Variable | Valor | Descripción |
|----------|-------|-------------|
| `DATABASE_URL` | `postgresql://...` | Connection string de Neon |
| `PORT` | `4000` | Puerto de la API |
| `NODE_ENV` | `production` | Entorno de ejecución |

**Opcional (recomendado):**
| Variable | Valor | Descripción |
|----------|-------|-------------|
| `CORS_ORIGIN` | URL de tu app | Restringe CORS (ej: `https://tuapp.com`) |

### 2.3 Health Check
Railway verificará automáticamente `/health` después del despliegue.

### 2.4 URLs de producción
Railway te asignará una URL como:
```
https://inventory-system-production.up.railway.app
```

**URLs importantes:**
- API REST: `https://<tu-proyecto>.railway.app/api/v1`
- Swagger: `https://<tu-proyecto>.railway.app/docs`
- Health: `https://<tu-proyecto>.railway.app/health`

---

## 🔧 **2 (Alternativa). API en Render**

Si prefieres Render, usa el enfoque con Dockerfile.

### 2.1 Crear Web Service
1. En [Render](https://render.com) crea un **Web Service**
2. Conecta tu repositorio
3. **NO** uses Root Directory (el Dockerfile maneja el monorepo)

### 2.2 Configuración del servicio
- **Environment**: Docker
- **Dockerfile Path**: `Dockerfile`
- **Build Command**: (automático, usa Dockerfile)
- **Start Command**: (automático, usa Dockerfile)

### 2.3 Variables de entorno
En el panel de Environment:

| Variable | Valor |
|----------|-------|
| `DATABASE_URL` | Connection string de Neon |
| `PORT` | `4000` |
| `NODE_ENV` | `production` |

### 2.4 Pre-Deploy Command (Opcional)
Si tu plan lo permite, agrega:
```bash
cd apps/api && npx prisma migrate deploy
```

### 2.5 Health Check Path
Configura: `/health`

---

## 🔒 **3. Configuración de seguridad (IMPORTANTE)**

### 3.1 Actualizar CORS para producción
Edita `apps/api/src/main.ts` para restringir orígenes:

```typescript
// Desarrollo (permitir todo)
if (process.env.NODE_ENV === 'development') {
  app.enableCors({ origin: true, credentials: true });
} else {
  // Producción (restringir)
  app.enableCors({
    origin: process.env.CORS_ORIGIN || 'https://tuapp.com',
    credentials: true,
  });
}
```

### 3.2 Variables sensibles
- ✅ **NUNCA** comitees el archivo `.env` con credenciales reales
- ✅ Usa las variables de entorno del hosting (Railway/Render)
- ✅ Rota las credenciales si se exponen accidentalmente

---

## 📱 **4. App Móvil (APK)**

### 4.1 Verificar configuración EAS
El archivo `apps/mobile/eas.json` ya está configurado:
```json
{
  "build": {
    "preview": {
      "android": {
        "buildType": "apk"
      }
    }
  }
}
```

### 4.2 Configurar URL de producción
Crea `apps/mobile/.env`:
```bash
# Reemplaza con tu URL de Railway/Render
EXPO_PUBLIC_API_URL=https://api-production-aeb5.up.railway.app/api/v1
```

### 4.3 Instalar EAS CLI
Si no tienes `eas-cli` instalado globalmente:
```bash
# Si no tienes permisos globales, configura un directorio local
npm config set prefix ~/.npm-global
npm install -g eas-cli

# Agrega al PATH (también puedes agregarlo a ~/.bashrc o ~/.zshrc)
export PATH="$HOME/.npm-global/bin:$PATH"
```

### 4.4 Hacer login en EAS
```bash
eas login
```

### 4.5 Inicializar proyecto EAS
Si el proyecto no tiene `projectId` en `app.json`, vincúlalo:
```bash
cd apps/mobile
eas init
```

Esto agrega automáticamente `extra.eas.projectId` y `owner` en `app.json`.

### 4.6 Agregar android.package en app.json
Asegúrate de que `app.json` tenga el campo `android.package`:
```json
"android": {
  "package": "com.jcjavier.mobile",
  ...
}
```

### 4.7 Construir APK
Desde `apps/mobile`:
```bash
cd apps/mobile
eas build -p android --profile preview
```

Te pedirá confirmar la creación del Keystore Android (acepta con Enter).
El proceso toma ~10-15 minutos. Al terminar, recibirás un link para descargar el APK.

### 4.8 Distribuir el APK
Opciones:
- **Expo Updates**: Publica updates OTA sin rebuild
- **Google Play**: Sube el APK a Play Console (requiere AAB, no APK)
- **Distribución interna**: Comparte el link de descarga del APK

---

## ✅ **5. Validación Post-Deploy**

### 5.1 Verificar API
```bash
# Health check
curl https://<tu-proyecto>.railway.app/health

# Esperado: {"status":"ok","timestamp":"...","uptime":123,"database":"connected"}
```

```bash
# Listar productos
curl https://<tu-proyecto>.railway.app/api/v1/products
```

```bash
# Ver documentación Swagger
open https://<tu-proyecto>.railway.app/docs
```

### 5.2 Verificar Base de Datos
```bash
# Conectarse a Neon desde terminal
psql "postgresql://user:pass@host.neon.tech/neondb?sslmode=require"

# Verificar migraciones
\dt

# Verificar tablas
SELECT * FROM "Product" LIMIT 5;
```

### 5.3 Verificar App Móvil
1. Instala el APK en tu dispositivo Android
2. Abre la app
3. Verifica que cargue el dashboard de stock
4. Intenta crear un producto de prueba
5. Verifica que los datos se guarden en Neon

---

## 🐛 **6. Troubleshooting**

### Problema: "Failed to fetch" en la app móvil
**Solución:**
- Verifica que `EXPO_PUBLIC_API_URL` esté configurado correctamente
- Verifica que la API esté corriendo: `curl https://<tu-api>/health`
- Revisa los logs de Railway/Render

### Problema: "Database connection failed"
**Solución:**
- Verifica que `DATABASE_URL` esté configurado en Railway/Render
- Verifica que las migraciones se aplicaron: `pnpm prisma:deploy`
- Revisa los logs de Neon (Connection Pooling)

### Problema: "CORS error" en requests
**Solución:**
- Agrega la variable `CORS_ORIGIN` con tu dominio
- O configura CORS en `main.ts` para permitir tu origen

### Problema: Railway/Render no detecta cambios
**Solución:**
- Haz un commit y push a GitHub
- Railway/Render redespliegará automáticamente
- O usa "Manual Deploy" desde el panel

### Problema: Build del APK falla
**Solución:**
- Verifica que estés logueado: `eas whoami`
- Revisa los logs del build en expo.dev
- Verifica que `eas.json` esté en `apps/mobile/`

---

## 🔄 **7. Actualizaciones Futuras**

### Para actualizar la API:
```bash
# 1. Haz cambios en el código
# 2. Comitea y pushea
git add .
git commit -m "feat: nueva funcionalidad"
git push

# 3. Railway/Render redesplegarán automáticamente
```

### Para actualizar la base de datos:
```bash
# 1. Crea una nueva migración
cd apps/api
pnpm prisma migrate dev --name add_new_field

# 2. Comitea la migración
git add prisma/migrations
git commit -m "db: add new field"
git push

# 3. Aplica en producción (Railway/Render lo hará automáticamente)
# O manualmente:
pnpm prisma:deploy
```

### Para actualizar la app móvil:
```bash
# Opción A: OTA Update (sin rebuild, más rápido)
cd apps/mobile
eas update --branch production

# Opción B: Nuevo APK (requiere reinstalación)
eas build -p android --profile preview
```

---

## 📊 **8. Monitoreo y Logs**

### Railway
- **Logs en tiempo real**: Panel de Railway → Deployments → View Logs
- **Métricas**: CPU, RAM, Network usage en el dashboard

### Render
- **Logs**: Panel de Render → Logs (últimas 7 días en plan gratuito)
- **Métricas**: Dashboard del servicio

### Neon
- **Conexiones activas**: Panel de Neon → Monitoring
- **Consumo**: Queries ejecutadas, storage usado

### Recomendaciones:
- Configura **alertas** en Railway/Render para caídas del servicio
- Usa **Sentry** o **LogRocket** para errores en producción (opcional)
- Configura **uptime monitoring** con UptimeRobot o similar

---

## 📝 **Checklist Final**

### Pre-Despliegue:
- [ ] Migraciones aplicadas en Neon: `pnpm prisma:deploy`
- [ ] Health check endpoint funciona localmente: `/health`
- [ ] CORS configurado para producción
- [ ] Variables sensibles NO están en el código

### Base de Datos:
- [ ] Proyecto creado en Neon
- [ ] `DATABASE_URL` copiado (con `-pooler` si aplica)
- [ ] Migraciones aplicadas en producción

### API (Railway):
- [ ] Proyecto creado y repositorio conectado
- [ ] Variables configuradas: `DATABASE_URL`, `PORT`, `NODE_ENV`
- [ ] Despliegue exitoso (check verde)
- [ ] Health check responde: `https://<tu-api>/health`
- [ ] Swagger accesible: `https://<tu-api>/docs`

### API (Render - alternativa):
- [ ] Web Service creado con Docker
- [ ] Variables configuradas
- [ ] Health Check Path: `/health`
- [ ] Pre-Deploy Command (opcional): `prisma migrate deploy`

### App Móvil:
- [ ] `apps/mobile/.env` con URL de producción
- [ ] EAS login exitoso
- [ ] Build completado: `eas build -p android --profile preview`
- [ ] APK descargado e instalado
- [ ] App conecta correctamente a la API

### Validación:
- [ ] Crear producto desde la app funciona
- [ ] Movimientos de inventario se registran
- [ ] Stock se calcula correctamente
- [ ] No hay errores en los logs

---

## 🎯 **Resumen de URLs**

| Servicio | URL | Descripción |
|----------|-----|-------------|
| API Base | `https://<tu-proyecto>.railway.app/api/v1` | Endpoints REST |
| Swagger | `https://<tu-proyecto>.railway.app/docs` | Documentación interactiva |
| Health | `https://<tu-proyecto>.railway.app/health` | Status del servicio |
| Neon Dashboard | `https://console.neon.tech` | Gestión de DB |
| Railway Dashboard | `https://railway.app/project/<id>` | Gestión de deploys |
| Expo Builds | `https://expo.dev/accounts/<user>/projects/<app>/builds` | Gestión de APKs |

---

## 🆘 **Soporte**

- **Railway Docs**: https://docs.railway.app
- **Render Docs**: https://render.com/docs
- **Neon Docs**: https://neon.tech/docs
- **Expo EAS Docs**: https://docs.expo.dev/build/introduction
- **Prisma Deploy**: https://www.prisma.io/docs/guides/deployment

---

**¡Listo para producción! 🚀**
