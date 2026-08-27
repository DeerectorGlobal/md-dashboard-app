import { apiFetch } from "./client";
import { AssignableUser, Task, TaskStatus } from "../types";

interface CreateTaskPayload {
  title: string;
  description?: string;
  assignedToId: string;
  dueDate?: string;
}

export function createTask(payload: CreateTaskPayload): Promise<{ task: Task }> {
  return apiFetch<{ task: Task }>("/tasks", { method: "POST", body: JSON.stringify(payload) });
}

export function fetchAllTasks(): Promise<{ tasks: Task[] }> {
  return apiFetch<{ tasks: Task[] }>("/tasks");
}

export function fetchMyTasks(): Promise<{ tasks: Task[] }> {
  return apiFetch<{ tasks: Task[] }>("/tasks/mine");
}

export function updateTaskStatus(id: string, status: TaskStatus): Promise<{ task: Task }> {
  return apiFetch<{ task: Task }>(`/tasks/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function fetchAssignableUsers(): Promise<{ users: AssignableUser[] }> {
  return apiFetch<{ users: AssignableUser[] }>("/users");
}
