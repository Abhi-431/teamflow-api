// import axios from "axios";
// import { type AxiosError, type InternalAxiosRequestConfig } from "axios";


// const api = axios.create({
//   baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1",
// //   timeout: 10000,
//   withCredentials: true,
// //   headers: {
// //     "Content-Type": "application/json",
// //   },
// });

// interface RetryableConfig extends InternalAxiosRequestConfig{
//     _retry?:boolean;
// }

// // These calls must never trigger a refresh: a wrong password also returns 401,
// // and refreshing the refresh call itself would loop forever.
// const NO_REFRESH_URLS = ["/users/login", "/users/register", "/users/refresh-token"];

// // AuthContext registers a function here that clears the user and goes to /login.
// let onAuthFailure: (() => void) | null = null;
// export const setAuthFailureHandler = (handler: (() => void) | null) => {
//   onAuthFailure = handler;
// };
// // If five requests fail at once, only one refresh call is made and all five wait for it.
// let refreshPromise: Promise<void> | null = null;

// const refreshSession = (): Promise<void> => {
//   if (!refreshPromise) {
//     refreshPromise = api
//       .post("/users/refresh-token")
//       .then(() => undefined)
//       .finally(() => {
//         refreshPromise = null;
//       });
//   }
//   return refreshPromise;
// };

// api.interceptors.response.use(
//   (response) => response, // successful responses pass straight through
//   async (error: AxiosError) => {
//     const original = error.config as RetryableConfig | undefined;
//     const status = error.response?.status;

//     const shouldSkip =
//       !original ||
//       status !== 401 ||
//       original._retry ||
//       NO_REFRESH_URLS.some((url) => original.url?.includes(url));

//     if (shouldSkip) return Promise.reject(error);

//     original._retry = true;

//     try {
//       await refreshSession();   // the server sets a fresh accessToken cookie
//       return api(original);     // repeat the request that failed
//     } catch (refreshError) {
//       onAuthFailure?.();        // refresh failed too, so the session is really over
//       return Promise.reject(refreshError);
//     }
//   }
// );

// export default api;