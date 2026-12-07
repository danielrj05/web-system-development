import { useState } from 'react';

// El estado del formulario vive aquí dentro; LoginPage solo recibe los datos ya validados
const LoginForm = ({ onLogin, sending }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});

  // Validación en el cliente: en el login solo se comprueba que los dos campos estén rellenos
  const validate = () => {
    const newErrors = {};
    if (username.trim() === '') {
      newErrors.username = 'Escribe tu nombre de usuario';
    }
    if (password === '') {
      newErrors.password = 'Escribe tu contraseña';
    }
    return newErrors;
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const newErrors = validate();
    setErrors(newErrors);

    // Si hay algún error no se llega a enviar nada al servidor
    if (newErrors.username || newErrors.password) {
      return;
    }

    onLogin({ username, password });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-field">
        <label htmlFor="login-username">Usuario</label>
        <input
          id="login-username"
          type="text"
          value={username}
          name="Username"
          onChange={({ target }) => setUsername(target.value)}
        />
        {errors.username && <p className="field-error">{errors.username}</p>}
      </div>

      <div className="form-field">
        <label htmlFor="login-password">Contraseña</label>
        <input
          id="login-password"
          type="password"
          value={password}
          name="Password"
          onChange={({ target }) => setPassword(target.value)}
        />
        {errors.password && <p className="field-error">{errors.password}</p>}
      </div>

      {/* Mientras se espera la respuesta el botón se desactiva para no enviar dos veces */}
      <button type="submit" disabled={sending}>
        {sending ? 'Entrando...' : 'Iniciar sesión'}
      </button>
    </form>
  );
};

export default LoginForm;
