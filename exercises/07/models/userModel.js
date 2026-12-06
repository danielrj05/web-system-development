import bcrypt from 'bcrypt';

let users = [
  {
    id: 1,
    username: 'demo',
    passwordHash: await bcrypt.hash('Demo1234', 10),
  },
];

function generateId() {
  const maxId = users.length > 0 ? Math.max(...users.map((u) => u.id)) : 0;
  return maxId + 1;
}

async function getUserByUsername(username) {
  return users.find((user) => user.username === username) || null;
}

async function getUserById(id) {
  return users.find((user) => user.id === id) || null;
}

async function createUser(user) {
  const newUser = {
    id: generateId(),
    username: user.username,
    passwordHash: user.passwordHash,
  };
  users = users.concat(newUser);
  return newUser;
}

export default { getUserByUsername, getUserById, createUser };
