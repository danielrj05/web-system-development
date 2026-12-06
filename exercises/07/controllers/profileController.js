import userModel from '../models/userModel.js';

export async function getProfile(request, response) {
  const user = await userModel.getUserById(request.user.id);
  if (!user) {
    return response.status(401).json({ error: 'user not found' });
  }

  response.json({ id: user.id, username: user.username });
}
