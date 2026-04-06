-- Этот файл запустится автоматически при первом старте контейнера PostgreSQL
-- CREATE TABLE IF NOT EXISTS — создаёт таблицу только если её ещё нет
-- Это безопасно: повторный запуск не сломает существующие данные

CREATE TABLE IF NOT EXISTS todos (
  id         SERIAL PRIMARY KEY,
  title      VARCHAR(255) NOT NULL,
  done       BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);
