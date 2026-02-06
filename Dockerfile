FROM node:20-alpine

WORKDIR /app

# Instalar pnpm
RUN npm install -g pnpm

# Copiar archivos del monorepo
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/api ./apps/api

# Instalar dependencias
RUN pnpm install --frozen-lockfile

# Generar Prisma Client
RUN cd apps/api && pnpm prisma:generate

# Build
RUN cd apps/api && pnpm build

# Exponer puerto
EXPOSE 4000

# Comando para iniciar
CMD ["node", "apps/api/dist/main.js"]
