import { useContext, useEffect, useRef, useState } from 'react';
import { AuthContext } from '../AuthContext';
import componentService from '../services/components';
import Notification from '../components/Notification';
import Togglable from '../components/Togglable';
import ComponentForm from '../components/ComponentForm';
import ComponentList from '../components/ComponentList';
import '../styles/dashboard.css';

const NOTIFICATION_TIME = 5000;
const SESSION_EXPIRED_MESSAGE = 'Tu sesión ha caducado, vuelve a iniciar sesión';

const Dashboard = () => {
  const { logout } = useContext(AuthContext);
  const [components, setComponents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [message, setMessage] = useState(null);
  const [messageType, setMessageType] = useState('success');
  const createFormRef = useRef();

  const showMessage = (text, type) => {
    setMessage(text);
    setMessageType(type);
    setTimeout(() => {
      setMessage(null);
    }, NOTIFICATION_TIME);
  };

  // Un 401 significa que el token ha caducado o no es válido.
  // El aviso lo enseña la LoginPage, porque al cerrar sesión el Dashboard desaparece
  const isSessionExpired = (error) => error.response && error.response.status === 401;

  const handleError = (error) => {
    if (isSessionExpired(error)) {
      logout(SESSION_EXPIRED_MESSAGE);
    } else {
      showMessage('No se ha podido completar la operación', 'error');
    }
  };

  // [] hace que la lista se cargue solo una vez, al abrir el dashboard
  useEffect(() => {
    componentService
      .getAll()
      .then((initialComponents) => {
        setComponents(initialComponents);
        setLoading(false);
      })
      .catch((error) => {
        if (isSessionExpired(error)) {
          logout(SESSION_EXPIRED_MESSAGE);
        } else {
          setLoadError(true);
        }
        setLoading(false);
      });
  }, []);

  // Valor derivado: se recalcula en cada render, así siempre cuadra con la lista
  const total = components.reduce((sum, component) => sum + component.price * component.quantity, 0);

  const addComponent = async (newComponent) => {
    try {
      const createdComponent = await componentService.create(newComponent);
      setComponents(components.concat(createdComponent));
      createFormRef.current.toggleVisibility();
      showMessage(`${createdComponent.name} añadido`, 'success');
      return true;
    } catch (error) {
      handleError(error);
      return false;
    }
  };

  const updateComponent = async (id, componentData) => {
    try {
      const updatedComponent = await componentService.update(id, componentData);
      setComponents(components.map((component) => (component.id === id ? updatedComponent : component)));
      showMessage(`${updatedComponent.name} actualizado`, 'success');
      return true;
    } catch (error) {
      handleError(error);
      return false;
    }
  };

  const deleteComponent = async (componentToDelete) => {
    if (!window.confirm(`¿Borrar ${componentToDelete.name}?`)) {
      return;
    }

    try {
      await componentService.remove(componentToDelete.id);
      setComponents(components.filter((component) => component.id !== componentToDelete.id));
      showMessage(`${componentToDelete.name} borrado`, 'success');
    } catch (error) {
      handleError(error);
    }
  };

  if (loading) {
    return <p>Cargando...</p>;
  }

  if (loadError) {
    return <p className="load-error">No se han podido cargar los componentes. Inténtalo más tarde.</p>;
  }

  return (
    <div className="dashboard">
      <h2>Mi configuración</h2>
      <Notification message={message} type={messageType} />

      {components.length === 0 ? (
        <p className="empty-message">
          Todavía no has añadido ningún componente. Empieza por el procesador o la placa base.
        </p>
      ) : (
        <section className="build-sheet">
          <ComponentList components={components} onUpdate={updateComponent} onDelete={deleteComponent} />
          {/* La línea de suma cierra la lista, como en un presupuesto */}
          <div className="build-total">
            <span>
              {components.length} {components.length === 1 ? 'componente' : 'componentes'}
            </span>
            <span className="build-total-amount">
              Total <strong>{total} €</strong>
            </span>
          </div>
        </section>
      )}

      <Togglable buttonLabel="Añadir componente" ref={createFormRef}>
        <ComponentForm onSubmit={addComponent} submitLabel="Añadir" />
      </Togglable>
    </div>
  );
};

export default Dashboard;
