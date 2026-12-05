#! /usr/bin/env node
import { readFile } from 'fs/promises';
import bcrypt from 'bcrypt';
import pool from './pool.js';

const demoPassword = 'Demo1234';

const demoComponents = [
  { name: 'AMD Ryzen 5 7600', category: 'Procesador', price: 190, quantity: 1 },
  { name: 'MSI B650 Gaming Plus', category: 'Placa base', price: 160, quantity: 1 },
  { name: 'Corsair Vengeance 16GB DDR5', category: 'Memoria RAM', price: 60, quantity: 2 },
  { name: 'Samsung 980 Pro 1TB', category: 'Almacenamiento', price: 90, quantity: 1 },
  { name: 'NVIDIA RTX 4060', category: 'Tarjeta gráfica', price: 300, quantity: 1 },
  { name: 'Corsair RM650', category: 'Fuente de alimentación', price: 85, quantity: 1 },
];

const demo2Components = [
  { name: 'Intel Core i5-13400F', category: 'Procesador', price: 200, quantity: 1 },
  { name: 'NZXT H5 Flow', category: 'Caja', price: 95, quantity: 1 },
];

const createUser = async (username, name, passwordHash) => {
  const result = await pool.query(
    'INSERT INTO users (username, name, password_hash) VALUES ($1, $2, $3) RETURNING id',
    [username, name, passwordHash]
  );
  return result.rows[0].id;
};

const createComponent = async (component, userId) => {
  await pool.query(
    'INSERT INTO components (name, category, price, quantity, user_id) VALUES ($1, $2, $3, $4, $5)',
    [component.name, component.category, component.price, component.quantity, userId]
  );
};

async function main() {
  console.log('seeding...');

  // schema.sql está en la misma carpeta que este archivo
  const schema = await readFile(new URL('schema.sql', import.meta.url), 'utf8');
  await pool.query(schema);

  const passwordHash = await bcrypt.hash(demoPassword, 10);
  const demoId = await createUser('demo', 'Demo User', passwordHash);
  const demo2Id = await createUser('demo2', 'Second Demo User', passwordHash);

  for (const component of demoComponents) {
    await createComponent(component, demoId);
  }
  for (const component of demo2Components) {
    await createComponent(component, demo2Id);
  }

  await pool.end();
  console.log('done');
}

main();
