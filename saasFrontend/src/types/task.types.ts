import type { Pagination } from "./api.types";
import type { PROJECT_STATUSES } from "./project.types";
import type { UserSummary } from "./user.types";

export const TASK_STATUSES = ["Todo", "In Progress", "Done"] as const;
export type TaskStatus = (typeof PROJECT_STATUSES)[number];
export const TASK_PRIORITY = ["low", "medium", "high"];
export type TaskPriority = (typeof TASK_PRIORITY)[number];

export interface Task {
    _id: string;
    tittle: string;
    description?: string;
    status: TaskStatus;
    priority: TaskPriority;
    organisationId: string;
    asignee: string;
    projectId: string;
    dueDate?: string;
    createdAt: string;
    updatedAt: string;
}

export interface TaskDetails
   extends Omit<Task, "assignee" | "projectId"> {
  assignee: UserSummary | null;
  project: { _id: string; name: string };
}

interface TasksListData{
    tasks:Task[];
    pagination :Pagination;
}

// ---------- Payloads ----------
export interface CreateTaskPayload {
  title: string;
  description?: string;
  projectId: string;
  priority?: TaskPriority;
  status?: TaskStatus;
  assignee?: string;
  dueDate?: string;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string;
  priority?: TaskPriority;
  status?: TaskStatus;
  assignee?: string | null;   // null to unassign
  dueDate?: string | null;
}

export interface UpdateTaskStatusPayload {
  status: TaskStatus;
}

// Query string for GET /tasks
export interface TasksQuery {
  page?: number;
  limit?: number;
  search?: string;
  projectId?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assignee?: string;
}