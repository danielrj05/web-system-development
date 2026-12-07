import { useContext, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import componentService from '../services/components';
import LoginPage from './LoginPage';
import '../styles/dashboard.css';

const SESSION_EXPIRED_MESSAGE = 'Tu sesión ha caducado, vuelve a iniciar sesión';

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
        setLoading(false);
      })
      .catch((error) => {
        const status = error.response ? error.response.status : null;

        if (status === 401) {
          // El aviso lo enseña la LoginPage, que es lo que se ve al cerrar sesión
          logout(SESSION_EXPIRED_MESSAGE);
        } else if (status === 400 || status === 404) {
          // Un id inválido o de otro usuario se trata igual que uno que no existe
          setErrorMessage('No encontrado');
        } else {
          setErrorMessage('No se ha podido cargar el componente. Inténtalo más tarde.');
        }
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
        <Link to="/">Volver a mi configuración</Link>
      </div>
    );
  }

  return (
    <div className="component-detail">
      <p className="detail-category">{component.category}</p>
      <h2>{component.name}</h2>
      {/* Cada fila es un par nombre/valor, como en una ficha técnica */}
      <ul className="detail-specs">
        <li>
          <span>Precio por unidad</span>
          <span>{component.price} €</span>
        </li>
        <li>
          <span>Unidades</span>
          <span>{component.quantity}</span>
        </li>
        <li className="detail-subtotal">
          <span>Subtotal</span>
          <span>{component.price * component.quantity} €</span>
        </li>
      </ul>
      <Link to="/">Volver a mi configuración</Link>
    </div>
  );
};

// Sin sesión se muestra el login en vez del componente
const ComponentDetail = () => {
  const { user } = useContext(AuthContext);

  return user === null ? <LoginPage /> : <ComponentDetailContent />;
};

export default ComponentDetail;
