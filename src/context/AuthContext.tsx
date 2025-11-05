import React, { createContext, useState, useContext, ReactNode } from 'react';

export type User = {
  id: string;
  email: string;
  name: string;
  role: 'customer' | 'admin' | 'super_admin';
};

type AuthContextType = {
  user: User | null;
  login: (email: string, password: string) => void;
  register: (email: string, password: string, name: string) => void;
  logout: () => void;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null); // Cambiado a null para forzar login
  const [loading, setLoading] = useState(false);

  const login = (email: string, password: string) => {
    setLoading(true);
    setTimeout(() => {
      // Credenciales predefinidas
      if (email === 'admin@pizzaso.com' && password === 'admin123') {
        setUser({
          id: '2',
          email,
          name: 'Administrador PizzaSO',
          role: 'admin'
        });
      } else if (email === 'superadmin@pizzaso.com' && password === 'super123') {
        setUser({
          id: '3',
          email,
          name: 'Super Administrador',
          role: 'super_admin'
        });
      } else {
        // Usuario normal - usa el nombre del email o uno genérico
        const userName = email.split('@')[0];
        setUser({
          id: '1',
          email,
          name: userName.charAt(0).toUpperCase() + userName.slice(1),
          role: 'customer'
        });
      }
      setLoading(false);
    }, 1000);
  };

  const register = (email: string, password: string, name: string) => {
    setLoading(true);
    setTimeout(() => {
      setUser({
        id: '1',
        email,
        name,
        role: 'customer'
      });
      setLoading(false);
    }, 1000);
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      register, 
      logout, 
      loading 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};