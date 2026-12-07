import { useState } from 'react';
import { Link } from 'react-router-dom';
import ComponentForm from './ComponentForm';

// Cada fila sabe si se está editando: el formulario se abre debajo, a todo lo ancho
const ComponentItem = ({ component, onUpdate, onDelete }) => {
  const [editing, setEditing] = useState(false);

  const handleUpdate = async (updatedData) => {
    const saved = await onUpdate(component.id, updatedData);
    if (saved) {
      setEditing(false);
    }
    return saved;
  };

  return (
    <li className="component-row">
      {/* A la izquierda qué es; a la derecha las cifras y los botones */}
      <div className="component-line">
        <div className="component-main">
          <span className="component-category">{component.category}</span>
          <Link className="component-name" to={`/components/${component.id}`}>
            {component.name}
          </Link>
        </div>
        <div className="component-figures">
          <span className="component-price">
            {component.price} € × {component.quantity}
          </span>
          <span className="component-subtotal">{component.price * component.quantity} €</span>
          <div className="component-actions">
            <button className="button-secondary" onClick={() => setEditing(!editing)}>
              {editing ? 'Cancelar' : 'Editar'}
            </button>
            <button className="button-danger" onClick={() => onDelete(component)}>
              Borrar
            </button>
          </div>
        </div>
      </div>

      {editing && (
        <ComponentForm initialComponent={component} onSubmit={handleUpdate} submitLabel="Guardar" />
      )}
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
