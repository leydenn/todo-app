// todos.test.js — тесты для нашего API
//
// Структура каждого теста:
// 1. Arrange — подготавливаем данные
// 2. Act     — делаем запрос
// 3. Assert  — проверяем результат

const request = require('supertest')
const app     = require('../src/index')
const pool    = require('../src/db')

// Перед всеми тестами — создаём чистую тестовую таблицу
beforeAll(async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS todos (
      id         SERIAL PRIMARY KEY,
      title      VARCHAR(255) NOT NULL,
      done       BOOLEAN DEFAULT false,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `)
})

// После каждого теста — очищаем таблицу
// Чтобы тесты не зависели друг от друга
beforeEach(async () => {
  await pool.query('DELETE FROM todos')
})

// После всех тестов — закрываем соединение с БД
afterAll(async () => {
  await pool.end()
})

// ─── Группа тестов для GET /api/todos ────────────────
describe('GET /api/todos', () => {

  test('возвращает пустой массив если задач нет', async () => {
    const res = await request(app).get('/api/todos')

    expect(res.statusCode).toBe(200)        // HTTP статус 200 OK
    expect(Array.isArray(res.body)).toBe(true) // тело ответа — массив
    expect(res.body.length).toBe(0)         // массив пустой
  })

  test('возвращает список задач', async () => {
    // Arrange — создаём задачу напрямую в БД
    await pool.query(
      "INSERT INTO todos (title, done) VALUES ('Тестовая задача', false)"
    )

    // Act — делаем запрос
    const res = await request(app).get('/api/todos')

    // Assert — проверяем результат
    expect(res.statusCode).toBe(200)
    expect(res.body.length).toBe(1)
    expect(res.body[0].title).toBe('Тестовая задача')
    expect(res.body[0].done).toBe(false)
  })

})

// ─── Группа тестов для POST /api/todos ───────────────
describe('POST /api/todos', () => {

  test('создаёт новую задачу', async () => {
    const res = await request(app)
      .post('/api/todos')
      .send({ title: 'Изучить Docker' })  // отправляем JSON

    expect(res.statusCode).toBe(201)      // 201 Created
    expect(res.body.title).toBe('Изучить Docker')
    expect(res.body.done).toBe(false)
    expect(res.body.id).toBeDefined()     // id должен быть
  })

  test('возвращает 400 если title пустой', async () => {
    const res = await request(app)
      .post('/api/todos')
      .send({ title: '' })

    expect(res.statusCode).toBe(400)
    expect(res.body.error).toBeDefined()
  })

  test('возвращает 400 если title не передан', async () => {
    const res = await request(app)
      .post('/api/todos')
      .send({})

    expect(res.statusCode).toBe(400)
  })

})

// ─── Группа тестов для PUT /api/todos/:id ────────────
describe('PUT /api/todos/:id', () => {

  test('переключает статус задачи', async () => {
    // Создаём задачу
    const created = await pool.query(
      "INSERT INTO todos (title, done) VALUES ('Задача', false) RETURNING *"
    )
    const id = created.rows[0].id

    // Переключаем статус
    const res = await request(app).put(`/api/todos/${id}`)

    expect(res.statusCode).toBe(200)
    expect(res.body.done).toBe(true)  // было false, стало true
  })

  test('возвращает 404 если задача не найдена', async () => {
    const res = await request(app).put('/api/todos/99999')

    expect(res.statusCode).toBe(404)
  })

})

// ─── Группа тестов для DELETE /api/todos/:id ─────────
describe('DELETE /api/todos/:id', () => {

  test('удаляет задачу', async () => {
    const created = await pool.query(
      "INSERT INTO todos (title, done) VALUES ('Удалить меня', false) RETURNING *"
    )
    const id = created.rows[0].id

    const res = await request(app).delete(`/api/todos/${id}`)
    expect(res.statusCode).toBe(200)

    // Проверяем что задача реально удалилась из БД
    const check = await pool.query('SELECT * FROM todos WHERE id = $1', [id])
    expect(check.rows.length).toBe(0)
  })

})