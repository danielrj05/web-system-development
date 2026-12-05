import { Outlet } from 'react-router-dom';

const Layout = () => {
  return (
    <div className="container">
      <h1>PC Builder</h1>
      {/* Aquí se pinta la página de la ruta actual */}
      <Outlet />
    </div>
  );
};

export default Layout;
