<template>
  <div class="input-field">
    <textarea
      @keyup.enter.prevent="addTodo"
      ref="input"
      placeholder="Enter your new todo"
    ></textarea>
  </div>
</template>
<script>
export default {
  methods: {
    addTodo(e) {
      const value = e.target.value?.trim();
      if (!value) {
        return;
      }

      this.$emit("added", value);
      this.$refs.input.value = null;
    },
  },
};
</script>
