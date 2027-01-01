import api from "./axios" ;
import type { ChangeRolePayload, CreateUserResponse, InviteMemberPayload, MembersListData, MembersQuery, Role, User } from "../types/user.types";
import type { ApiResponse } from "../types/api.types";

export type UserId = {
  userId: string;
};
export interface ChangeRoleResponse {
  _id: string;
  role: string;
}
export const createUserViaOrganisation=async(payload:InviteMemberPayload):Promise<CreateUserResponse>=>{
    const {data}=await api.post<ApiResponse<CreateUserResponse>>("/users/create-user",payload)
    return data.data;
}

export const getOrganisationMembers=async(params?:MembersQuery):Promise<MembersListData>=>{
    const {data}=await api.get<ApiResponse<MembersListData>>("/users/",{
        params,
    });
    return data.data;
}


export const resendInvite = async ({ userId }: UserId) => {
  const { data } = await api.post(`/users/${userId}/resend-invite`);
  return data;
};
export const cancelInvite = async ({ userId }: UserId) => {
  const { data } = await api.post(`/users/${userId}/cancel-invite`);
  return data;
};
export const toggleActive = async ({ userId }: UserId) => {
  const { data } = await api.post(`/users/${userId}/toggel-invite`);
  return data;
};
export const ChangeUserRole=async (
    userId:string,
    payload:ChangeRolePayload):Promise<ApiResponse<ChangeRoleResponse>>=> {
    const {data}=await api.post<ApiResponse<ChangeRoleResponse>>(`/users/role/${encodeURIComponent(userId)}`,payload)
    return data;
}
