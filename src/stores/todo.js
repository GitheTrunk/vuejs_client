import { defineStore } from "pinia";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

const extractTasks = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.tasks)) return payload.tasks;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
};

const toTodo = (task) => ({
  id: task?.id ?? task?.taskId ?? task?.task_id,
  name: task?.name || "",
  description: task?.description || "",
  createdAt: task?.createdAt || new Date().toISOString(),
  completedAt: task?.completedAt ?? null,
});

export const useTodoStore = defineStore("todo", {
  state: () => ({
    todos: [],
    loading: false,
    error: null,
  }),
  getters: {
    countTodos: (state) => state.todos.length,
  },
  actions: {
    async fetchTodos() {
      this.loading = true;
      this.error = null;

      try {
        const response = await axios.get(`${API_BASE_URL}/tasks`);
        this.todos = extractTasks(response.data).map(toTodo);
      } catch (error) {
        this.error = error?.response?.data?.message || error.message || "Failed to fetch todos";
      } finally {
        this.loading = false;
      }
    },
    async toggleStatus(id) {
      const foundIndex = this.todos.findIndex((todo) => todo.id == id);
      if (foundIndex < 0) {
        return;
      }

      const todo = this.todos[foundIndex];
      const shouldMarkDone = !todo.completedAt;
      const endpoint = shouldMarkDone ? "done" : "pending";
      const localUpdatedTodo = {
        ...todo,
        completedAt: shouldMarkDone ? new Date().toISOString() : null,
      };

      this.error = null;

      try {
        const response = await axios.patch(`${API_BASE_URL}/tasks/${id}/${endpoint}`);
        this.todos[foundIndex] = response.data ? toTodo(response.data) : localUpdatedTodo;
      } catch (patchError) {
        try {
          const response = await axios.put(`${API_BASE_URL}/tasks/${id}/${endpoint}`);
          this.todos[foundIndex] = response.data ? toTodo(response.data) : localUpdatedTodo;
        } catch (putError) {
          this.todos[foundIndex] = localUpdatedTodo;
          this.error =
            putError?.response?.data?.message ||
            putError.message ||
            patchError?.response?.data?.message ||
            patchError.message ||
            "Backend status update failed, changed locally only";
        }
      }
    },
    async addTodo(todo) {
      this.error = null;

      const payload = {
        name: todo,
        description: "description",
      };

      try {
        await axios.post(`${API_BASE_URL}/tasks`, payload);
        await this.fetchTodos();
      } catch (error) {
        this.error = error?.response?.data?.message || error.message || "Failed to add todo";
      }
    },
    async deleteTodo(id) {
      this.error = null;

      try {
        await axios.delete(`${API_BASE_URL}/tasks/${id}`);
        this.todos = this.todos.filter((todo) => todo.id !== id);
      } catch (error) {
        const isNotFound = error?.response?.status === 404;
        if (isNotFound) {
          this.todos = this.todos.filter((todo) => todo.id !== id);
        } else {
          this.error = error?.response?.data?.message || error.message || "Failed to delete todo";
        }
      }
    },
    async clearAll() {
      this.error = null;

      const ids = this.todos.map((todo) => todo.id).filter((id) => id !== undefined && id !== null);

      if (ids.length === 0) {
        return;
      }

      // Clear UI immediately for better UX
      this.todos = [];

      try {
        // Delete all in parallel (faster)
        await Promise.all(
          ids.map((id) =>
            axios.delete(`${API_BASE_URL}/tasks/${id}`).catch((error) => {
              // Ignore 404 errors (already deleted)
              if (error?.response?.status !== 404) {
                console.warn(`Failed to delete task ${id}:`, error.message);
              }
            })
          )
        );
      } catch (deleteError) {
        this.error = deleteError?.response?.data?.message || deleteError.message || "Some tasks failed to delete";
        // Refresh to sync with backend state
        await this.fetchTodos();
      }
    },
  },
});
