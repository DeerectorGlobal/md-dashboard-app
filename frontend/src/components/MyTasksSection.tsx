import { useEffect, useState } from "react";
import { fetchMyTasks, updateTaskStatus } from "../api/tasks";
import { Task, TASK_STATUSES, TaskStatus } from "../types";

export function MyTasksSection() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  function load() {
    setLoading(true);
    fetchMyTasks()
      .then(({ tasks }) => setTasks(tasks))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleStatusChange(taskId: string, status: TaskStatus) {
    setUpdatingId(taskId);
    try {
      const { task } = await updateTaskStatus(taskId, status);
      setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)));
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <section className="history">
      <h2>My tasks</h2>
      {loading ? (
        <p>Loading...</p>
      ) : tasks.length === 0 ? (
        <p className="muted">No tasks assigned.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Title</th>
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
                <td>{task.dueDate ? task.dueDate.slice(0, 10) : "-"}</td>
                <td>
                  <select
                    value={task.status}
                    disabled={updatingId === task.id}
                    onChange={(e) => handleStatusChange(task.id, e.target.value as TaskStatus)}
                  >
                    {TASK_STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
