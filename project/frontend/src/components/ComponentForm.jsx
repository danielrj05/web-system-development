import { useState } from 'react';

const CATEGORIES = [
  'Procesador',
  'Placa base',
  'Memoria RAM',
  'Almacenamiento',
  'Tarjeta gráfica',
  'Fuente de alimentación',
  'Caja',
  'Refrigeración',
  'Periféricos',
];

// Mismos límites que valida el backend con Zod
const MAX_NAME_LENGTH = 100;
const MAX_PRICE = 100000;
const MAX_QUANTITY = 100;

// Devuelve un objeto con un mensaje por cada campo que no cumple las reglas.
// El nombre llega ya sin espacios al principio y al final
const validate = (name, price, quantity) => {
  const errors = {};

  if (name.length < 1 || name.length > MAX_NAME_LENGTH) {
    errors.name = `El nombre debe tener entre 1 y ${MAX_NAME_LENGTH} caracteres`;
  }
  // % 1 !== 0: tiene decimales o no es un número (NaN)
  if (price % 1 !== 0 || price < 1 || price > MAX_PRICE) {
    errors.price = `El precio debe ser un número entero entre 1 y ${MAX_PRICE}`;
  }
  if (quantity % 1 !== 0 || quantity < 1 || quantity > MAX_QUANTITY) {
    errors.quantity = `La cantidad debe ser un número entero entre 1 y ${MAX_QUANTITY}`;
  }

  return errors;
};

// Sin initialComponent sirve para crear; con él, empieza relleno para editar.
// onSubmit devuelve true si el servidor lo ha guardado
const ComponentForm = ({ initialComponent, onSubmit, submitLabel }) => {
  const [name, setName] = useState(initialComponent ? initialComponent.name : '');
  const [category, setCategory] = useState(
    initialComponent ? initialComponent.category : CATEGORIES[0]
  );
  const [price, setPrice] = useState(initialComponent ? initialComponent.price : '');
  const [quantity, setQuantity] = useState(initialComponent ? initialComponent.quantity : 1);
  const [errors, setErrors] = useState({});

  const handleSubmit = async (event) => {
    event.preventDefault();

    // El value de un input es texto: precio y cantidad se convierten antes de validar y enviar
    const component = {
      name: name.trim(),
      category,
      price: Number(price),
      quantity: Number(quantity),
    };

    const newErrors = validate(component.name, component.price, component.quantity);
    setErrors(newErrors);
    if (newErrors.name || newErrors.price || newErrors.quantity) {
      return;
    }

    const saved = await onSubmit(component);

    // Al crear, el formulario se vacía para el siguiente componente
    if (saved && !initialComponent) {
      setName('');
      setCategory(CATEGORIES[0]);
      setPrice('');
      setQuantity(1);
    }
  };

  return (
    <form className="component-form" onSubmit={handleSubmit}>
      {/* Los campos van en fila y el botón queda debajo */}
      <div className="form-fields">
        <div className="field-name">
          <label>
            Nombre
            <input type="text" value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          {errors.name && <p className="field-error">{errors.name}</p>}
        </div>

        <div className="field-category">
          <label>
            Categoría
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              {CATEGORIES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="field-price">
          <label>
            Precio (€)
            <input type="text" value={price} onChange={(event) => setPrice(event.target.value)} />
          </label>
          {errors.price && <p className="field-error">{errors.price}</p>}
        </div>

        <div className="field-quantity">
          <label>
            Cantidad
            <input
              type="text"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
            />
          </label>
          {errors.quantity && <p className="field-error">{errors.quantity}</p>}
        </div>
      </div>

      <button type="submit">{submitLabel}</button>
    </form>
  );
};

export default ComponentForm;
