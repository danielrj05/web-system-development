import { useContext, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import componentService from '../services/components';
import LoginPage from './LoginPage';
import '../styles/dashboard.css';

const ComponentDetailContent = () => {
  const { id } = useParams();
  const { logout } = useContext(AuthContext);
  const [component, setComponent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);

  // Se vuelve a cargar si cambia el id de la URL
  useEffect(() => {
    componentService
      .getById(id)
      .then((foundComponent) => {
        setComponent(foundComponent);
      })
      .catch((error) => {
        const status = error.response ? error.response.status : null;

        if (status === 401) {
          // El aviso lo enseña la LoginPage, que es lo que se ve al cerrar sesión
          logout('Tu sesión ha caducado, vuelve a iniciar sesión');
        } else if (status === 400 || status === 404) {
          // Un id inválido o de otro usuario se trata igual que uno que no existe
          setErrorMessage('No encontrado');
        } else {
          setErrorMessage('No se ha podido cargar el componente. Inténtalo más tarde.');
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return <p>Cargando...</p>;
  }

  if (errorMessage) {
    return (
      <div className="component-detail">
        <p className="load-error">{errorMessage}</p>
        <Link to="/">Volver</Link>
      </div>
    );
  }

  return (
    <div className="component-detail">
      <h2>{component.name}</h2>
      <p>Categoría: {component.category}</p>
      <p>Precio: {component.price} €</p>
      <p>Cantidad: {component.quantity}</p>
      <p>
        Subtotal: <strong>{component.price * component.quantity} €</strong>
      </p>
      <Link to="/">Volver</Link>
    </div>
  );
};

// Sin sesión se muestra el login en vez del componente
const ComponentDetail = () => {
  const { user } = useContext(AuthContext);

  return user === null ? <LoginPage /> : <ComponentDetailContent />;
};

export default ComponentDetail;
