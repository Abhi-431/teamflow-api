import type { UserSummary } from "./user.types";

export interface Team{
    _id:string,
    name:string,
    description:string,
    organisationId:string,
    members:string[],
    managerId:string[],
    createdAt: string;
    updatedAt: string;
}


export interface TeamSummary {
  _id: string;
  name: string;
  description?: string;
  manager: UserSummary | null;
  members: UserSummary[];
  memberCount: number;
}

export interface TeamSummary {
  _id: string;
  name: string;
  description?: string;
  manager: UserSummary | null;
  members: UserSummary[];
  memberCount: number;
}
export interface AddTeamMemberPayload {
  userId: string;
}

export interface ChangeTeamManagerPayload {
  managerId: string;
}
export interface TeamQuery {
  search?: string;
}
