import jwt from 'jsonwebtoken';

export function createToken(user) {
  const userForToken = {
    id: user.id,
    username: user.username,
  };

  return jwt.sign(userForToken, process.env.SECRET, { expiresIn: 60 * 60 });
}
