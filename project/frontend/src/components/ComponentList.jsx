import { useRef } from 'react';
import { Link } from 'react-router-dom';
import Togglable from './Togglable';
import ComponentForm from './ComponentForm';

// Cada fila tiene su propio ref para plegar su formulario de edición al guardar
const ComponentItem = ({ component, onUpdate, onDelete }) => {
  const editFormRef = useRef();

  const handleUpdate = async (updatedData) => {
    const saved = await onUpdate(component.id, updatedData);
    if (saved) {
      editFormRef.current.toggleVisibility();
    }
    return saved;
  };

  return (
    <li className="component-item">
      <div className="component-info">
        <Link to={`/components/${component.id}`}>{component.name}</Link>
        <span className="component-category">{component.category}</span>
        <span>
          {component.price} € x {component.quantity} = <strong>{component.price * component.quantity} €</strong>
        </span>
      </div>

      <div className="component-actions">
        <Togglable buttonLabel="Editar" ref={editFormRef}>
          <ComponentForm initialComponent={component} onSubmit={handleUpdate} submitLabel="Guardar" />
        </Togglable>
        <button className="delete-button" onClick={() => onDelete(component)}>
          Borrar
        </button>
      </div>
    </li>
  );
};

const ComponentList = ({ components, onUpdate, onDelete }) => {
  return (
    <ul className="component-list">
      {components.map((component) => (
        <ComponentItem
          key={component.id}
          component={component}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
};

export default ComponentList;
