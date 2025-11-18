import { createContext } from 'react';

interface AuthContextType {
  user: any | null;
  signIn: (userData: any, tokens: any) => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  signIn: async () => {},
  signOut: async () => {}
});
