# Dockerfile — инструкция как собрать образ (image) контейнера
# Читается сверху вниз, каждая строка = слой образа

# FROM — берём готовый базовый образ с Node.js 18
# alpine — минимальная версия Linux (весит ~5MB вместо ~200MB)
FROM node:18-alpine

# WORKDIR — рабочая папка внутри контейнера
# все следующие команды будут выполняться здесь
WORKDIR /app

# COPY package*.json — копируем package.json и package-lock.json
# Делаем это ДО копирования кода — Docker кэширует слои
# Если код изменился но package.json нет — npm install не перезапустится
COPY package*.json ./

# RUN — выполняем команду при сборке образа
# --only=production — не устанавливаем devDependencies (nodemon не нужен на сервере)
RUN npm install --only=production

# COPY . . — копируем весь остальной код в контейнер
COPY . .

# EXPOSE — документируем что контейнер слушает порт 3000
# (не открывает порт автоматически — это делает docker-compose)
EXPOSE 3000

# CMD — команда которая запускается при старте контейнера
# Используем node напрямую (не nodemon) — это продакшен
CMD ["node", "src/index.js"]