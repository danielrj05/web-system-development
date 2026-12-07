import { createContext, useEffect, useState } from 'react';
import componentService from './services/components';

// user = { token, username, name } o null si no hay sesión
// sessionMessage = aviso para la LoginPage (por ejemplo, sesión caducada) o null
export const AuthContext = createContext({
  user: null,
  sessionMessage: null,
  login: () => {},
  logout: () => {},
});

// Nombre de la clave donde se guarda la sesión en el localStorage
const STORAGE_KEY = 'loggedAppUser';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [sessionMessage, setSessionMessage] = useState(null);

  // Al cargar la página (por ejemplo, al pulsar F5) se recupera la sesión guardada.
  // El [] hace que solo se ejecute la primera vez que se renderiza
  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem(STORAGE_KEY);
    if (loggedUserJSON) {
      // Si alguien ha tocado a mano el localStorage y el JSON está roto, JSON.parse lanza
      // un error: se borra la sesión guardada y se vuelve al login en vez de romper la página
      try {
        const savedUser = JSON.parse(loggedUserJSON);
        componentService.setToken(savedUser.token);
        setUser(savedUser);
      } catch (error) {
        console.log(error);
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  // El localStorage solo guarda texto, por eso el objeto se pasa a JSON con stringify
  const login = (userData) => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
    componentService.setToken(userData.token);
    setSessionMessage(null);
    setUser(userData);
  };

  // message es opcional: logout() es el cierre normal y, cuando el CRUD recibe un 401,
  // se llama con logout('Tu sesión ha caducado, vuelve a iniciar sesión') para que la
  // LoginPage enseñe el aviso (el Dashboard desaparece al quedarse sin usuario)
  const logout = (message) => {
    window.localStorage.removeItem(STORAGE_KEY);
    componentService.setToken(null);
    setSessionMessage(message || null);
    setUser(null);
    // Igual que el resto de avisos, desaparece solo a los 5 segundos
    if (message) {
      setTimeout(() => {
        setSessionMessage(null);
      }, 5000);
    }
  };

  return (
    <AuthContext.Provider value={{ user, sessionMessage, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
