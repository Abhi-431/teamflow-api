import React, { createContext,useContext,useEffect,useState, type ReactNode } from "react";
import type { LoginPayload, RegisterOrganizationPayload ,User} from "../types/user.types";
import { getMeRequest, loginRequest, logoutrequest, registerOrganisationRequest} from "../api/auth.api";
import { setAuthFailureHandler } from "../api/axios";
interface AuthContextValue {
   user: User | null;
  loading: boolean; // true until we know whether someone is logged in
  login: (payload: LoginPayload) => Promise<User>;
  registerOrganization: (payload: RegisterOrganizationPayload) => Promise<User>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({children}:{children:ReactNode}){
    const [user,setUser]=useState<User|null>(null)
    const [loading,setLoading]=useState(true)

    //When the app starts ,ask server who is logged in and ans present in the cookies.
    useEffect(()=>{
      let active=true;
      getMeRequest()
      .then((u)=>active && setUser(u))
      .catch(()=>active && setUser(null))
      .finally(() => active && setLoading(false));
    return ()=>{
      active=false;
    }
    },[])
     // axios calls this when even the refresh token has failed
    useEffect(()=>{
      setAuthFailureHandler(()=>setUser(null));
      return ()=> setAuthFailureHandler(null);
      })

    const login = async(payload:LoginPayload)=>{
      const u=await loginRequest(payload)
      setUser(u);
      return u;
};
const registerOrganization = async (payload:RegisterOrganizationPayload)=>{
      const u=await registerOrganisationRequest(payload);
      setUser(u);
      return u;
};
    const logout=async()=>{
       try {
      await logoutrequest();
    } finally {
      setUser(null); // log out locally even if the server call failed
    }
    }
    return (
        <AuthContext.Provider value={{user, loading, login, registerOrganization, logout}}>
            {children}
        </AuthContext.Provider>
    )
}



