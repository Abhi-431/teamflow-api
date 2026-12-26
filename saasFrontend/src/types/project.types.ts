
import type { UserSummary } from "./user.types";
import type { Pagination } from "./api.types";
// One array is the source of truth: use it for dropdowns, and the type is built from it.
export const PROJECT_STATUSES = ["Planned", "Active", "Completed", "On Hold"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];
interface Project{
 _id:string;
 name:string;
 description:string;
 status:ProjectStatus;
 teamsId:string[];
 members:string[]
 organisationId:string;
  projectLead?: string;       // only if your Project model has this field
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;

}

export interface ProjectDeatils
       extends Omit <Project,"createdBy" | "projectLead" | "teamIds"> {
        createdBy: UserSummary;
  projectLead?: UserSummary | null;
  teams: { _id: string; name: string }[];
}
export interface ProjectsListData {
  projects: Project[];
  pagination: Pagination;
}

export interface CreateProjectPayload{
    name: string;
  description?: string;
  teamIds?: string[];
  startDate?: string;
  dueDate?: string;
}
export interface UpdateProjectPayload {
  name?: string;
  description?: string;
  status?: ProjectStatus;
  teamIds?: string[];
  startDate?: string;
  dueDate?: string;
}

// Query string for GET /projects
export interface ProjectsQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: ProjectStatus;
}