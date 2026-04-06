# Многоэтапная сборка (multi-stage build) — важная техника!
# Этап 1: собираем React приложение
# Этап 2: раздаём готовые файлы через Nginx
# Итоговый образ весит ~25MB вместо ~400MB

# ── Этап 1: сборка ──────────────────────────────
FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# npm run build — компилирует React в статические HTML/CSS/JS файлы
# результат появляется в папке /app/dist
RUN npm run build

# ── Этап 2: раздача файлов ───────────────────────
# Nginx — легковесный веб-сервер, отлично раздаёт статику
FROM nginx:alpine

# Копируем собранные файлы из этапа 1 в папку Nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Копируем нашу конфигурацию Nginx (создадим ниже)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]