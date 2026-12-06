import bcrypt from 'bcrypt';
import userModel from '../models/userModel.js';
import { userSchema, loginSchema } from '../db/userSchema.js';
import { createToken } from '../utils/token.js';

export async function signUp(request, response) {
  const result = userSchema.safeParse(request.body);
  if (result.error) {
    return response.status(400).json({ error: result.error.issues[0].message });
  }

  const { username, password } = result.data;

  const saltRounds = 10;
  const passwordHash = await bcrypt.hash(password, saltRounds);

  const existingUser = await userModel.getUserByUsername(username);
  if (existingUser) {
    return response.status(409).json({ error: 'username already taken' });
  }

  const newUser = await userModel.createUser({ username, passwordHash });

  response.status(201).json({ id: newUser.id, username: newUser.username });
}

export async function login(request, response) {
  const result = loginSchema.safeParse(request.body);
  if (result.error) {
    return response.status(400).json({ error: result.error.issues[0].message });
  }

  const { username, password } = result.data;
  const user = await userModel.getUserByUsername(username);

  const passwordCorrect = user === null
    ? false
    : await bcrypt.compare(password, user.passwordHash);

  if (!(user && passwordCorrect)) {
    return response.status(401).json({ error: 'invalid username or password' });
  }

  const token = createToken({ id: user.id, username: user.username });

  response.status(200).json({ token, username: user.username });
}
