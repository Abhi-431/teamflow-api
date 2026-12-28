import api from "./axios";
import {  type ApiResponse ,type RegisterResponse} from "../types/api.types";
import type { LoginData,LoginPayload ,RegisterOrganisationPayload,User} from "../types/user.types";


export const loginRequest=async(payload:LoginPayload):Promise<User>=>{
    const {data}=await api.post<ApiResponse<LoginData>>("/users/login", payload);
    return data.data.user;
}
export const registerOrganisationRequest = async (
  payload: RegisterOrganisationPayload
): Promise<User> => {
  const formData = new FormData();
  formData.append("organisationName", payload.organisationName);
  formData.append("name", payload.name);
  formData.append("username", payload.username);
  formData.append("email", payload.email);
  formData.append("phone", payload.phone);
  formData.append("password", payload.password);
  formData.append("avatar", payload.avatar);
  if (payload.coverImage) formData.append("coverImage", payload.coverImage);

  // no manual Content-Type: axios adds the multipart header with its boundary itself
  const { data } = await api.post<RegisterResponse>("/users/register", formData);
  return data.user;
};
export const getMeRequest=async():Promise<User>=>{
    const {data}=await api.post<ApiResponse<{user:User}>>("/users/me");
    return data.data.user;
}
export const logoutrequest=async():Promise<void>=>{
    await api.post("/users/logout");
   
}