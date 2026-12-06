import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import userModel from '../models/userModel.js';
import { userSchema, loginSchema } from '../db/userSchema.js';

// POST /api/users -> 201 + { id, username, name }, 400 si los datos no valen, 409 si el usuario ya existe
export async function signUp(request, response) {
  const result = userSchema.safeParse(request.body);
  if (result.error) {
    return response.status(400).json(result.error.issues);
  }

  const { username, name, password } = result.data;

  const existingUser = await userModel.getUserByUsername(username);
  if (existingUser) {
    return response.status(409).json({ error: 'username already taken' });
  }

  // Guardamos el hash, nunca la contraseña en texto plano
  const saltRounds = 10;
  const passwordHash = await bcrypt.hash(password, saltRounds);

  // Si dos registros iguales llegan a la vez, el UNIQUE de la tabla para el segundo
  // y el errorHandler lo convierte en 409
  const newUser = await userModel.createUser({ username, name, passwordHash });
  response.status(201).json(newUser);
}

// POST /api/users/login -> 200 + { token, username, name }, 400 si faltan campos, 401 si no coinciden
export async function login(request, response) {
  const result = loginSchema.safeParse(request.body);
  if (result.error) {
    return response.status(400).json(result.error.issues);
  }

  const { username, password } = result.data;
  const user = await userModel.getUserByUsername(username);

  // Solo comparamos la contraseña si el usuario existe (bcrypt.compare falla con undefined)
  const passwordCorrect = user === null
    ? false
    : await bcrypt.compare(password, user.password_hash);

  // Mismo mensaje si no existe el usuario o si la contraseña está mal, para no dar pistas
  if (!(user && passwordCorrect)) {
    return response.status(401).json({ error: 'invalid username or password' });
  }

  // En el token solo van el id y el username, y caduca en una hora
  const userForToken = {
    username: user.username,
    id: user.id,
  };
  const token = jwt.sign(userForToken, process.env.SECRET, { expiresIn: 60 * 60 });

  response.status(200).json({ token, username: user.username, name: user.name });
}
