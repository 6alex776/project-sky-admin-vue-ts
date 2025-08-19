<template>
  <div class="navbar">
    <!-- ... existing code ... -->
    <el-button type="primary" @click="openChatWindow">智能客服</el-button>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { ElMessageBox } from 'element-plus';

export default defineComponent({
  name: 'Navbar',
  methods: {
    openChatWindow() {
      // 打开聊天窗口
      this.$router.push('/chat');
    },
  },
});
</script>

<style scoped>
/* ... existing code ... */
</style>