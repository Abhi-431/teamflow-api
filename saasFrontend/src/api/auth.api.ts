import api from "./axios";
import {  type ApiResponse ,type RegisterResponse} from "../types/api.types";
import type { ForgotPasswordPayload, LoginData,LoginPayload ,MembersListData,MembersQuery,Message,RegisterOrganisationPayload,ResetPasswordPayload,User} from "../types/user.types";
interface ChangePassword{
  password:string,
  confirmPassword:string
}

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
  const { data } = await api.post<RegisterResponse>("/users/register-org", formData);
  return data.user;
};
export const getMeRequest=async():Promise<User>=>{
    const {data}=await api.get<ApiResponse<User>>("/users/me");
    return data.data;
}
export const changePassword=async (payload:ChangePassword) => {
  const {data}= await api.post<ApiResponse<null>>("/users/change-password",payload)
  return data;
}
export const logoutrequest=async():Promise<void>=>{
    await api.post("/users/logout");
}
export const forgotPasword=async(payload:ForgotPasswordPayload): Promise<ApiResponse<null>>=>{
    const {data}=await api.post<ApiResponse<null>>("/users/forgot-password",payload);
    return data;
}
export const resetPassword=async(
  token:string,
  payload:ResetPasswordPayload
): Promise<ApiResponse<null>>=>{
    const {data}= await api.post<ApiResponse<null>>(`/users/reset-password/${encodeURIComponent(token)}`,
    payload
  );
    return data;
}