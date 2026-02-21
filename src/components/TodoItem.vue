<template>
  <li class="list pending">
    <input type="checkbox" :checked="todo.completedAt != null" @click="toggleStatus(todo.id)" />
    <span class="task" @click="toggleStatus(todo.id)">{{ todo.name }}</span>
    <i class="pi pi-trash" style="color: #ff4444; font-size: 1rem" @click="deleteTodo(todo.id)"></i>
  </li>
</template>
<script>
import { useTodoStore } from "../stores/todo";
import 'primeicons/primeicons.css'
export default {
  setup() {
    const todoStore = useTodoStore();
    return { todoStore };
  },
  props: ["todo", "icon"],
  methods: {
    async toggleStatus(todoId) {
      await this.todoStore.toggleStatus(todoId);
    },
    async deleteTodo(todoId) {
      await this.todoStore.deleteTodo(todoId);
    },
  },
};
</script>

<style scoped>
.list {
  display: flex;
  align-items: center;
  gap: 10px;
  position: relative;
}

.task {
  flex: 1;
  cursor: pointer;
}
</style>
