import { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import loginService from '../services/login';
import LoginForm from '../components/LoginForm';
import Notification from '../components/Notification';

const LoginPage = () => {
  const { login, sessionMessage } = useContext(AuthContext);
  const [notification, setNotification] = useState(null);
  const [sending, setSending] = useState(false);

  // El aviso desaparece solo a los 5 segundos, como en los apuntes
  const showError = (message) => {
    setNotification(message);
    setTimeout(() => {
      setNotification(null);
    }, 5000);
  };

  const handleLogin = async (credentials) => {
    setSending(true);
    try {
      const userData = await loginService.login(credentials);
      // Al cambiar el user del contexto, el Home pasa solo del login al dashboard
      login(userData);
    } catch (error) {
      setSending(false);
      // error.response solo existe si el servidor ha llegado a contestar
      if (error.response && error.response.status === 401) {
        showError('Usuario o contraseña incorrectos');
      } else {
        showError('No se ha podido conectar con el servidor, inténtalo más tarde');
      }
    }
  };

  return (
    <div className="auth-card">
      <h2>Iniciar sesión</h2>
      {/* Un solo aviso: el error del login si lo hay y, si no, el que deja el logout
          (por ejemplo, la sesión ha caducado). Así nunca salen dos a la vez */}
      <Notification message={notification !== null ? notification : sessionMessage} type="error" />
      <LoginForm onLogin={handleLogin} sending={sending} />
      <p className="auth-footer">
        ¿Todavía no tienes cuenta? <Link to="/register">Regístrate</Link>
      </p>
    </div>
  );
};

export default LoginPage;
