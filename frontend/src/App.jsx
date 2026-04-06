// App.jsx — главный компонент приложения
// Здесь хранится всё состояние (список задач, форма)
// и вся логика работы с API

import { useState, useEffect } from 'react'
import './index.css'

// Базовый URL нашего API
const API = '/api'

export default function App() {
  // todos — массив задач из базы данных
  const [todos, setTodos]   = useState([])
  // title — текст в поле ввода новой задачи
  const [title, setTitle]   = useState('')
  // loading — показываем спиннер пока грузим данные
  const [loading, setLoading] = useState(true)
  // error — сообщение об ошибке если что-то пошло не так
  const [error, setError]   = useState(null)

  // useEffect с пустым массивом [] — запускается один раз при загрузке страницы
  // Здесь мы загружаем задачи из базы данных
  useEffect(() => {
    fetchTodos()
  }, [])

  // Загрузить все задачи с сервера
  async function fetchTodos() {
    try {
      setLoading(true)
      const res = await fetch(`${API}/todos`)
      if (!res.ok) throw new Error('Ошибка загрузки')
      const data = await res.json()
      setTodos(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  // Создать новую задачу
  async function addTodo(e) {
    e.preventDefault() // отменяем перезагрузку страницы
    if (!title.trim()) return

    try {
      const res = await fetch(`${API}/todos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title })
      })
      if (!res.ok) throw new Error('Ошибка создания')
      const newTodo = await res.json()
      setTodos([newTodo, ...todos]) // добавляем в начало списка
      setTitle('') // очищаем поле ввода
    } catch (e) {
      setError(e.message)
    }
  }

  // Переключить выполнение задачи
  async function toggleTodo(id) {
    try {
      const res = await fetch(`${API}/todos/${id}`, { method: 'PUT' })
      if (!res.ok) throw new Error('Ошибка обновления')
      const updated = await res.json()
      // Заменяем старую задачу обновлённой в массиве
      setTodos(todos.map(t => t.id === id ? updated : t))
    } catch (e) {
      setError(e.message)
    }
  }

  // Удалить задачу
  async function deleteTodo(id) {
    try {
      await fetch(`${API}/todos/${id}`, { method: 'DELETE' })
      // Убираем задачу из массива без перезагрузки с сервера
      setTodos(todos.filter(t => t.id !== id))
    } catch (e) {
      setError(e.message)
    }
  }

  const done  = todos.filter(t => t.done).length
  const total = todos.length

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Заголовок */}
        <header style={styles.header}>
          <h1 style={styles.title}>tasks</h1>
          {total > 0 && (
            <span style={styles.counter}>{done}/{total} done</span>
          )}
        </header>

        {/* Форма добавления задачи */}
        <form onSubmit={addTodo} style={styles.form}>
          <input
            style={styles.input}
            type="text"
            placeholder="новая задача..."
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
          <button type="submit" style={styles.btn}>+</button>
        </form>

        {/* Ошибка */}
        {error && (
          <div style={styles.error}>
            ⚠️ {error}
            <button onClick={() => setError(null)} style={styles.errorClose}>✕</button>
          </div>
        )}

        {/* Список задач */}
        <ul style={styles.list}>
          {loading ? (
            <li style={styles.empty}>загрузка...</li>
          ) : todos.length === 0 ? (
            <li style={styles.empty}>задач пока нет</li>
          ) : (
            todos.map(todo => (
              <li key={todo.id} style={styles.item}>
                {/* Чекбокс */}
                <button
                  onClick={() => toggleTodo(todo.id)}
                  style={{
                    ...styles.check,
                    ...(todo.done ? styles.checkDone : {})
                  }}
                >
                  {todo.done ? '✓' : ''}
                </button>

                {/* Текст задачи */}
                <span style={{
                  ...styles.itemText,
                  ...(todo.done ? styles.itemTextDone : {})
                }}>
                  {todo.title}
                </span>

                {/* Кнопка удаления */}
                <button
                  onClick={() => deleteTodo(todo.id)}
                  style={styles.delete}
                >
                  ✕
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  )
}

// Стили объектом — удобно для начала, потом перенесём в CSS
const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'center',
    padding: '60px 20px',
    background: '#0f0f0f',
  },
  container: {
    width: '100%',
    maxWidth: '540px',
  },
  header: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '16px',
    marginBottom: '32px',
  },
  title: {
    fontFamily: 'Syne, sans-serif',
    fontSize: '56px',
    fontWeight: 800,
    color: '#c8f135',
    letterSpacing: '-2px',
    lineHeight: 1,
  },
  counter: {
    fontFamily: 'DM Sans, sans-serif',
    fontSize: '14px',
    color: '#666',
  },
  form: {
    display: 'flex',
    gap: '8px',
    marginBottom: '24px',
  },
  input: {
    flex: 1,
    background: '#1a1a1a',
    border: '1px solid #2a2a2a',
    borderRadius: '12px',
    padding: '14px 18px',
    color: '#f0f0f0',
    fontSize: '15px',
    fontFamily: 'DM Sans, sans-serif',
    outline: 'none',
  },
  btn: {
    background: '#c8f135',
    color: '#0f0f0f',
    border: 'none',
    borderRadius: '12px',
    width: '50px',
    fontSize: '24px',
    fontWeight: 300,
    cursor: 'pointer',
  },
  error: {
    background: '#2a1515',
    border: '1px solid #5a2020',
    borderRadius: '10px',
    padding: '12px 16px',
    marginBottom: '16px',
    fontSize: '14px',
    color: '#ff7070',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  errorClose: {
    background: 'none',
    border: 'none',
    color: '#ff7070',
    cursor: 'pointer',
    fontSize: '16px',
  },
  list: {
    listStyle: 'none',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  empty: {
    color: '#444',
    fontSize: '15px',
    padding: '20px 0',
  },
  item: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    background: '#1a1a1a',
    border: '1px solid #2a2a2a',
    borderRadius: '12px',
    padding: '14px 16px',
  },
  check: {
    width: '22px',
    height: '22px',
    borderRadius: '6px',
    border: '1.5px solid #444',
    background: 'transparent',
    cursor: 'pointer',
    color: '#0f0f0f',
    fontSize: '12px',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  checkDone: {
    background: '#c8f135',
    border: '1.5px solid #c8f135',
  },
  itemText: {
    flex: 1,
    fontSize: '15px',
    color: '#f0f0f0',
    fontFamily: 'DM Sans, sans-serif',
  },
  itemTextDone: {
    textDecoration: 'line-through',
    color: '#444',
  },
  delete: {
    background: 'none',
    border: 'none',
    color: '#333',
    cursor: 'pointer',
    fontSize: '14px',
    padding: '4px',
    borderRadius: '6px',
  },
}