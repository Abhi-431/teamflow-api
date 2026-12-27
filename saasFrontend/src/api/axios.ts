import axios from "axios"
import { type AxiosError ,type InternalAxiosRequestConfig} from "axios"


const api=axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1",
    withCredentials:true
})

interface RetryableConfig extends InternalAxiosRequestConfig{
    _retry?:boolean;
}


const NO_REFRESH_URLS = ["/users/login", "/users/register", "/users/refresh-token"];
let onAuthFailure:(()=>void)|null=null;
export const setAuthFailureHandler=(handler:(()=>void)|null)=>{
    onAuthFailure=handler;
}

let refreshPromise:Promise<void>|null=null;

const refreshSession=():Promise<void>=>{
    if(!refreshPromise){
        refreshPromise=api
         .post("/users/refresh-token")
         .then(() => undefined)
         .finally(() => {
          refreshPromise = null;
      });
    }
    return refreshPromise;
}

api.interceptors.response.use(
    (response)=>response,
    async (error:AxiosError)=>{
        const original=error.config as RetryableConfig|undefined;
        const status=error.response?.status;
        const shouldSkip=
        !original||
        status!==401||
        original._retry||
        NO_REFRESH_URLS.some((urls)=>original.url?.includes(urls))
        if (shouldSkip) return Promise.reject(error);

    original._retry = true;

    try {
      await refreshSession();   // the server sets a fresh accessToken cookie
      return api(original);     // repeat the request that failed
    } catch (refreshError) {
      onAuthFailure?.();        // refresh failed too, so the session is really over
      return Promise.reject(refreshError);
    }
    }
    
);

export default api;