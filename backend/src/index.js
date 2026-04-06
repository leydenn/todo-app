// index.js — точка входа в приложение
// Здесь собирается всё вместе: настройки, маршруты, запуск сервера

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const routes = require('./routes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware — функции которые обрабатывают каждый запрос ДО маршрутов
app.use(cors());             // разрешаем запросы с других портов (React на 5173)
app.use(express.json());     // парсим JSON из тела запроса (req.body)

// Подключаем маршруты
app.use('/api', routes);     // все маршруты будут начинаться с /api

// Маршрут для проверки что сервер живой (health check)
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Сервер работает!' });
});

// Запускаем сервер
app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
});

module.exports = app; // нужно для тестов позже