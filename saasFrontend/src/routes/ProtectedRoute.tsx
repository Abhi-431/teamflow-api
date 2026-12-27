import {Navigate,useLocation,Outlet} from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
export default function ProtectedRoute(){
    const {user,loading}=useAuth();
    const location=useLocation();
    //we dont know weather someone is logged in ,so don't redirect
    if(loading){
        return <div className="text-center p-8 text-gray-600">Loading...</div>
    }

    if(!user){
        return <Navigate to={"/login"} replace state={{ from: location }}/>
    }
    return <Outlet/>;
}