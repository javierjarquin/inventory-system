# Despliegue a Producción (Render + Neon + APK)

> Nota: estos son los pasos **recomendados** para desplegar. No se ejecutaron desde aquí porque requieren tus cuentas y credenciales.

## 1) Base de datos en Neon
1. Crea un proyecto en Neon y copia el **connection string** desde el panel (Connect). Ese string ya incluye host, usuario, password y database.
2. Si esperas muchas conexiones concurrentes, puedes usar el connection string **pooled** (incluye `-pooler`).

## 2) API en Render (Node)
### 2.1 Crear el Web Service
- En Render crea un **Web Service** y conecta tu repositorio.
- Si usas monorepo, Render permite definir **Root Directory** para que los comandos se ejecuten dentro de `apps/api`.

### 2.2 Variables de entorno
En el panel de Render agrega variables de entorno (Environment):
- `DATABASE_URL` = connection string de Neon.
- `PORT` = `4000` (o el puerto que prefieras).

Render permite agregar variables desde el panel de Environment.

### 2.3 Comandos de build/start
Render ejecuta **Build Command** y **Start Command** que tú defines.

Sugerencia (si Root Directory = `apps/api`):
```bash
npm install
npm run prisma:generate
npm run build
```
**Start Command**:
```bash
npm run start:prod
```

### 2.4 Migraciones Prisma en producción
Para producción se debe usar `prisma migrate deploy` (no `migrate dev`).

Opciones:
- **Pre‑Deploy Command** (si tu plan lo permite) con:
```bash
npx prisma migrate deploy
```
Render permite usar Pre‑Deploy Command para ejecutar migraciones antes del start.

Si tu plan no permite Pre‑Deploy, ejecuta el comando en tu pipeline o en el build (ten en cuenta las recomendaciones de Prisma para producción).

## 3) App Mobile (APK)
EAS Build genera APK si configuras un perfil con `android.buildType: "apk"`.

### 3.1 Configuración `eas.json`
Crea `apps/mobile/eas.json` con un perfil `preview`:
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
La documentación de Expo recomienda este enfoque para generar APKs.

### 3.2 Build del APK
Desde `apps/mobile`:
```bash
eas build -p android --profile preview
```
El APK se podrá descargar cuando termine el build.

## 4) Configurar la URL del API en Mobile
En `apps/mobile/.env` define la URL del API de Render:
```
EXPO_PUBLIC_API_URL=https://<tu-servicio>.onrender.com/api/v1
```

---

## Checklist rápido
- [ ] Neon: crear proyecto y copiar `DATABASE_URL`.
- [ ] Render: Web Service con Root Directory `apps/api`.
- [ ] Render: set `DATABASE_URL` y `PORT`.
- [ ] Prisma: `migrate deploy` en producción.
- [ ] Mobile: `eas build` con APK.
