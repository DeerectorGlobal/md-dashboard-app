import { FormEvent, useEffect, useState } from "react";
import { createTask, fetchAllTasks, fetchAssignableUsers } from "../api/tasks";
import { ApiError } from "../api/client";
import { AssignableUser, Task, TASK_STATUSES } from "../types";

export function TaskManagement() {
  const [users, setUsers] = useState<AssignableUser[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(true);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignedToId, setAssignedToId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function loadTasks() {
    setLoadingTasks(true);
    fetchAllTasks()
      .then(({ tasks }) => setTasks(tasks))
      .finally(() => setLoadingTasks(false));
  }

  useEffect(() => {
    fetchAssignableUsers().then(({ users }) => {
      setUsers(users);
      setAssignedToId((current) => current || users[0]?.id || "");
    });
    loadTasks();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await createTask({
        title,
        description: description || undefined,
        assignedToId,
        dueDate: dueDate || undefined,
      });
      setTitle("");
      setDescription("");
      setDueDate("");
      loadTasks();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to create task");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <form className="entry-form" onSubmit={handleSubmit}>
        <h2>Assign a task</h2>

        <div className="field-row">
          <label>
            Title
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>
          <label>
            Assign to
            <select value={assignedToId} onChange={(e) => setAssignedToId(e.target.value)}>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                  {u.outlet ? ` (${u.outlet.name})` : ""}
                </option>
              ))}
            </select>
          </label>
          <label>
            Due date (optional)
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </label>
        </div>

        <label className="description-label">
          Description (optional)
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
        </label>

        {error && <div className="error">{error}</div>}

        <button type="submit" disabled={submitting || !assignedToId}>
          {submitting ? "Assigning..." : "Assign task"}
        </button>
      </form>

      <section className="history">
        <h2>All tasks</h2>
        {loadingTasks ? (
          <p>Loading...</p>
        ) : tasks.length === 0 ? (
          <p className="muted">No tasks yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Assigned to</th>
                <th>Due</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.id}>
                  <td>
                    <strong>{task.title}</strong>
                    {task.description && <div className="muted">{task.description}</div>}
                  </td>
                  <td>{task.assignedTo.name}</td>
                  <td>{task.dueDate ? task.dueDate.slice(0, 10) : "-"}</td>
                  <td>
                    <span className={`status-badge status-${task.status.toLowerCase()}`}>
                      {TASK_STATUSES.find((s) => s.value === task.status)?.label}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
