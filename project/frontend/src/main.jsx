import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import Layout from './pages/Layout';
import Home from './pages/Home';
import RegisterPage from './pages/RegisterPage';
import ComponentDetail from './pages/ComponentDetail';
import ErrorPage from './pages/ErrorPage';
import './styles/base.css';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    // Cualquier ruta que no exista muestra la ErrorPage
    errorElement: <ErrorPage />,
    children: [
      { path: '/', element: <Home /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'components/:id', element: <ComponentDetail /> },
    ],
  },
]);

// AuthProvider envuelve al router para que todas las páginas conozcan al usuario
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </StrictMode>
);
