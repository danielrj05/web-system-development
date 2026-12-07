import { useState } from 'react';

// Mismas reglas que el userSchema de Zod del backend, para avisar antes de enviar
const validate = (username, name, password) => {
  const newErrors = {};

  const cleanUsername = username.trim();
  if (cleanUsername.length < 3 || cleanUsername.length > 30) {
    newErrors.username = 'El usuario debe tener entre 3 y 30 caracteres';
  }

  const cleanName = name.trim();
  if (cleanName.length < 1 || cleanName.length > 100) {
    newErrors.name = 'El nombre debe tener entre 1 y 100 caracteres';
  }

  // Cada condición tiene su propio mensaje para que el usuario sepa qué le falta
  if (password.length < 8) {
    newErrors.password = 'La contraseña debe tener al menos 8 caracteres';
  } else if (!/[A-Z]/.test(password)) {
    newErrors.password = 'La contraseña debe tener al menos una mayúscula';
  } else if (!/[0-9]/.test(password)) {
    newErrors.password = 'La contraseña debe tener al menos un número';
  }

  return newErrors;
};

const RegisterForm = ({ onRegister, sending }) => {
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});

  const handleSubmit = (event) => {
    event.preventDefault();

    const newErrors = validate(username, name, password);
    setErrors(newErrors);

    if (newErrors.username || newErrors.name || newErrors.password) {
      return;
    }

    // Se mandan sin espacios al principio y al final (el backend también hace trim)
    onRegister({ username: username.trim(), name: name.trim(), password });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-field">
        <label htmlFor="register-username">Usuario</label>
        <input
          id="register-username"
          type="text"
          value={username}
          name="Username"
          onChange={({ target }) => setUsername(target.value)}
        />
        {errors.username && <p className="field-error">{errors.username}</p>}
      </div>

      <div className="form-field">
        <label htmlFor="register-name">Nombre</label>
        <input
          id="register-name"
          type="text"
          value={name}
          name="Name"
          onChange={({ target }) => setName(target.value)}
        />
        {errors.name && <p className="field-error">{errors.name}</p>}
      </div>

      <div className="form-field">
        <label htmlFor="register-password">Contraseña</label>
        <input
          id="register-password"
          type="password"
          value={password}
          name="Password"
          onChange={({ target }) => setPassword(target.value)}
        />
        {errors.password ? (
          <p className="field-error">{errors.password}</p>
        ) : (
          <p className="field-hint">Mínimo 8 caracteres, con una mayúscula y un número</p>
        )}
      </div>

      <button type="submit" disabled={sending}>
        {sending ? 'Creando cuenta...' : 'Crear cuenta'}
      </button>
    </form>
  );
};

export default RegisterForm;
