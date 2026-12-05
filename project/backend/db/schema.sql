DROP TABLE IF EXISTS components;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username varchar(30) NOT NULL UNIQUE,
  name varchar(100) NOT NULL,
  password_hash text NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Cada componente pertenece a un usuario; si se borra el usuario, se borran sus componentes
CREATE TABLE components (
  id SERIAL PRIMARY KEY,
  name varchar(100) NOT NULL,
  category varchar(50) NOT NULL,
  price integer NOT NULL,
  quantity integer NOT NULL DEFAULT 1,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
