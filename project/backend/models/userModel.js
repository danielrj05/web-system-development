import pool from '../db/pool.js';

// Guarda el usuario y devuelve solo id, username y name (el hash nunca sale de aquí)
async function createUser(user) {
  try {
    const result = await pool.query(
      'INSERT INTO users (username, name, password_hash) VALUES ($1, $2, $3) RETURNING id, username, name',
      [user.username, user.name, user.passwordHash]
    );
    return result.rows[0];
  } catch (error) {
    console.error('Database error:', error.message);
    // Pasamos el error original en cause para que el errorHandler pueda ver el código 23505
    throw new Error(`Database error: ${error.message}`, { cause: error });
  }
}

// Devuelve el usuario completo (con el hash, para el login) o null si no existe
async function getUserByUsername(username) {
  try {
    const result = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
    return result.rows[0] || null;
  } catch (error) {
    console.error('Database error:', error.message);
    throw new Error(`Database error: ${error.message}`, { cause: error });
  }
}

export default { createUser, getUserByUsername };
