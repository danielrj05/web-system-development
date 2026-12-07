import { Link } from 'react-router-dom';

// Se usa como errorElement: sustituye a todo el Layout, por eso lleva su propio contenedor
const ErrorPage = () => {
  return (
    <div className="container">
      <div className="auth-card error-page">
        <h1>404</h1>
        <h2>Esta página no existe</h2>
        <p>La dirección que has escrito no corresponde a ninguna página de PC Builder.</p>
        <Link to="/">Volver al inicio</Link>
      </div>
    </div>
  );
};

export default ErrorPage;
