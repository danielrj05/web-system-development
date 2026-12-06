import { createToken } from '../utils/token.js';

export async function signUp(request, response) {
  response.status(201).json({ id: 0, username: 'provisional' });
}

export async function login(request, response) {
  response.status(200).json({
    token: createToken({ id: 1, username: 'demo' }),
    username: 'demo',
  });
}
