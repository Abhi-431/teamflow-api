import { type ApiResponse } from "../types/api.types";
import type { TeamQuery, TeamSummary } from "../types/team.types";
import api from "./axios"




export const getTeams=async (params?:TeamQuery):Promise<TeamSummary[]> => {
    const {data}=await api.get<ApiResponse<TeamSummary[]>>("/teams/",{params});
    return data.data;
}