import { useContext } from 'react';
import { AuthContext } from '../AuthContext';
import LoginPage from './LoginPage';
import Dashboard from './Dashboard';

// Sin usuario se ve el login; con usuario, el dashboard
const Home = () => {
  const { user } = useContext(AuthContext);

  return user === null ? <LoginPage /> : <Dashboard />;
};

export default Home;
