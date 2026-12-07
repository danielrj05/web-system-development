import pool from '../db/pool.js';

// Todas las consultas filtran por user_id: cada usuario solo ve y modifica sus componentes

async function getAll(userId) {
  try {
    const result = await pool.query(
      'SELECT * FROM components WHERE user_id = $1 ORDER BY id',
      [userId]
    );
    return result.rows;
  } catch (error) {
    console.error('Database error:', error.message);
    throw new Error(`Database error: ${error.message}`, { cause: error });
  }
}

async function getById(id, userId) {
  try {
    const result = await pool.query(
      'SELECT * FROM components WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error('Database error:', error.message);
    throw new Error(`Database error: ${error.message}`, { cause: error });
  }
}

async function create(component, userId) {
  try {
    const result = await pool.query(
      'INSERT INTO components (name, category, price, quantity, user_id) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [component.name, component.category, component.price, component.quantity, userId]
    );
    return result.rows[0];
  } catch (error) {
    console.error('Database error:', error.message);
    throw new Error(`Database error: ${error.message}`, { cause: error });
  }
}

// update y remove devuelven null si el componente no existe o es de otro usuario
async function update(id, component, userId) {
  try {
    const result = await pool.query(
      'UPDATE components SET name = $1, category = $2, price = $3, quantity = $4 WHERE id = $5 AND user_id = $6 RETURNING *',
      [component.name, component.category, component.price, component.quantity, id, userId]
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error('Database error:', error.message);
    throw new Error(`Database error: ${error.message}`, { cause: error });
  }
}

async function remove(id, userId) {
  try {
    const result = await pool.query(
      'DELETE FROM components WHERE id = $1 AND user_id = $2 RETURNING *',
      [id, userId]
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error('Database error:', error.message);
    throw new Error(`Database error: ${error.message}`, { cause: error });
  }
}

export default { getAll, getById, create, update, remove };
