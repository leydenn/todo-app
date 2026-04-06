// routes.js — описывает все маршруты (endpoints) нашего API
// Маршрут = URL + метод HTTP (GET, POST, PUT, DELETE)
//
// GET    /todos        — получить все задачи
// POST   /todos        — создать новую задачу
// PUT    /todos/:id    — обновить задачу (например, отметить выполненной)
// DELETE /todos/:id    — удалить задачу

const express = require('express');
const router = express.Router();
const pool = require('./db');

// GET /todos — получить все задачи
router.get('/todos', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM todos ORDER BY created_at DESC'
    );
    res.json(result.rows); // отправляем массив задач в формате JSON
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /todos — создать задачу
router.post('/todos', async (req, res) => {
  try {
    const { title } = req.body; // берём title из тела запроса

    if (!title || title.trim() === '') {
      return res.status(400).json({ error: 'Название задачи обязательно' });
    }

    const result = await pool.query(
      'INSERT INTO todos (title, done) VALUES ($1, false) RETURNING *',
      [title] // $1 — защита от SQL-инъекций!
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /todos/:id — переключить статус задачи (done/not done)
router.put('/todos/:id', async (req, res) => {
  try {
    const { id } = req.params; // :id из URL
    const result = await pool.query(
      'UPDATE todos SET done = NOT done WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Задача не найдена' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /todos/:id — удалить задачу
router.delete('/todos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM todos WHERE id = $1', [id]);
    res.json({ message: 'Задача удалена' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;