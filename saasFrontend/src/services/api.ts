import axios from "axios";

const api=axios.create({
    baseURL:import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1",
    timeout:10000,
    withCredentials:true,
    headers:{"Content-Type":"application/json"}
});

api.interceptors.request.use((config)=>{
    const token=localStorage.getItem("token");
    if(token)config.headers.Authorization=`Bearer ${token}`
    return config ;
})
api.interceptors.response.use(
    (response)=>response,
    (error)=>{

        const isAuthRequest = ["/login", "/refresh-token"].some((p) =>
           error.config?.url?.includes(p));     
           if(error.response?.status ===401 && !isAuthRequest ){
            localStorage.removeItem('token');
            localStorage.removeItem("user");
            window.location.href="/login"
        }
        return Promise.reject(error);
    }
);

export default api;