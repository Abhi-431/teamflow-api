import React, { createContext,useContext,useState, type ReactNode } from "react";
interface User {
  _id: string;
  name: string;
  email: string;
  username: string;
  role: string;
  mustChangePassword: boolean;
}

interface AuthContextType {
  user: User | null;
  login: (token: string, user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({children}:{children:ReactNode}){
    const [user,setUser]=useState<User|null>(()=>{
        const saved=localStorage.getItem("user");
        return saved ?JSON.parse(saved):null;
    })

    const login = (token: string, user: User) => {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
  setUser(user);
};
    const logout=()=>{
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setUser(null);
    }
    return (
        <AuthContext.Provider value={{user,login,logout}}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

