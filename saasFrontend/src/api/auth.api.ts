import api from "./axios";

import {  type ApiResponse } from "../types/api.types";
import type { LoginData,LoginPayload ,RegisterOrganizationPayload,User} from "../types/user.types";


export const loginRequest=async(payload:LoginPayload):Promise<User>=>{
    const {data}=await api.post<ApiResponse<LoginData>>("/users/login", payload);
    return data.data.user;
}
export const registerOrganisationRequest=async(payload:RegisterOrganizationPayload):Promise<User>=>{
    const {data}=await api.post<ApiResponse<LoginData>>("/users/register", payload);
    return data.data.user;
}
export const getMeRequest=async():Promise<User>=>{
    const {data}=await api.post<ApiResponse<{user:User}>>("/users/me");
    return data.data.user;
}
export const logoutrequest=async():Promise<void>=>{
    await api.post("/users/logout");
   
}