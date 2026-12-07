import { useContext } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import '../styles/auth.css';

const Layout = () => {
  const { user, logout } = useContext(AuthContext);

  return (
    <div className="container">
      <header className="navbar">
        <h1>
          <Link to="/">PC Builder</Link>
        </h1>

        {/* La barra cambia según haya sesión o no */}
        <nav className="nav-links">
          {user === null ? (
            <>
              <Link to="/">Iniciar sesión</Link>
              <Link to="/register">Registrarse</Link>
            </>
          ) : (
            <>
              <Link to="/">Mi configuración</Link>
              <span className="nav-user">Hola, {user.name}</span>
              {/* Con la flecha se llama a logout() sin nada; con onClick={logout} recibiría el evento del clic como mensaje */}
              <button onClick={() => logout()}>Cerrar sesión</button>
            </>
          )}
        </nav>
      </header>

      {/* Aquí se pinta la página de la ruta actual */}
      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
