import { Navigate,Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import type { Role } from "../types/user.types";

interface RoleRouteProps{
    allowedRoles:Role[];
}


export default function RoleRoute({allowedRoles}:RoleRouteProps) {
    const {user}=useAuth();
    if(!user || !allowedRoles.includes(user.role)){
        return <Navigate to="/dashboard" replace/>
    }
    return <Outlet/>
}