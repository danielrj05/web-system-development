import { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import userService from '../services/users';
import loginService from '../services/login';
import RegisterForm from '../components/RegisterForm';
import Notification from '../components/Notification';

const RegisterPage = () => {
  const { user, login } = useContext(AuthContext);
  const [notification, setNotification] = useState(null);
  const [sending, setSending] = useState(false);
  // Sirve para distinguir "me acabo de registrar" de "ya tenía la sesión iniciada"
  const [registered, setRegistered] = useState(false);

  const showError = (message) => {
    setNotification(message);
    setTimeout(() => {
      setNotification(null);
    }, 5000);
  };

  const handleRegister = async (newUser) => {
    setSending(true);

    // 1. Crear la cuenta
    try {
      await userService.create(newUser);
    } catch (error) {
      setSending(false);
      if (error.response && error.response.status === 409) {
        showError('Ese nombre de usuario ya existe');
      } else if (error.response && error.response.status === 400) {
        showError('Los datos no son válidos, revisa el formulario');
      } else {
        showError('No se ha podido conectar con el servidor, inténtalo más tarde');
      }
      return;
    }

    // 2. Iniciar sesión automáticamente con los mismos datos
    try {
      const userData = await loginService.login({
        username: newUser.username,
        password: newUser.password,
      });
      setRegistered(true);
      login(userData);
    } catch (error) {
      console.log(error);
      setSending(false);
      showError('La cuenta se ha creado, pero no se ha podido iniciar sesión. Entra desde el inicio');
    }
  };

  // Con la sesión iniciada no tiene sentido enseñar el formulario
  if (user !== null) {
    return (
      <div className="auth-card">
        <h2>{registered ? '¡Cuenta creada!' : 'Ya tienes la sesión iniciada'}</h2>
        <p>
          {registered
            ? `Bienvenido, ${user.name}. Ya has iniciado sesión.`
            : `Has entrado como ${user.username}.`}
        </p>
        <Link to="/">Ir a mi configuración</Link>
      </div>
    );
  }

  return (
    <div className="auth-card">
      <h2>Crear una cuenta</h2>
      <Notification message={notification} type="error" />
      <RegisterForm onRegister={handleRegister} sending={sending} />
      <p className="auth-footer">
        ¿Ya tienes cuenta? <Link to="/">Inicia sesión</Link>
      </p>
    </div>
  );
};

export default RegisterPage;
