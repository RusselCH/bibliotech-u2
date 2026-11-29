# ---------- Etapa 1: compilar Angular con Node ----------
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npx ng build --configuration production

# ---------- Etapa 2: servir los archivos estáticos con Nginx ----------
FROM nginx:1.27-alpine
# La plantilla se procesa con envsubst al iniciar el contenedor
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist/frontend/browser /usr/share/nginx/html
# Valores para Docker Compose; en la nube se sobrescriben con variables del servicio
ENV PORT=80 \
    BACKEND_URL=http://backend:8081 \
    BACKEND_HOST=backend
EXPOSE 80
