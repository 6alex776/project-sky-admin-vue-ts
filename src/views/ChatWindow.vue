<template>
  <div class="chat-window">
    <div class="chat-box">
      <div v-for="(message, index) in messages" :key="index" class="message">
        <div :class="message.sender === 'user' ? 'user-message' : 'bot-message'">
          <div class="message-content">
            {{ message.text }}
          </div>
        </div>
      </div>
      <!-- 显示AI正在输入的效果 -->
      <div v-if="isBotTyping" class="message bot-message">
        <div class="message-content">
          <span class="typing-indicator">AI正在输入中...</span>
        </div>
      </div>
    </div>
    <div class="input-box">
      <el-input
        v-model="newMessage"
        placeholder="请输入问题..."
        @keyup.enter.native="sendMessage"
      ></el-input>
      <el-button type="primary" @click="sendMessage" :disabled="!newMessage.trim() || isBotTyping">发送</el-button>
      <el-button @click="createNewConversation" :disabled="isBotTyping">创建新对话</el-button>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator'
import { getToken } from '@/utils/cookies'

interface Message {
  text: string
  sender: string
}

@Component({
  name: 'ChatWindow'
})
export default class ChatWindow extends Vue {
  newMessage = ''
  messages: Message[] = []
  isBotTyping = false // 标识AI是否正在回复
  currentMemoryId: number | null = null

  async sendMessage() {
    if (this.newMessage.trim() === '' || this.isBotTyping) return
    
    // 添加用户消息
    const userMessage: Message = { 
      text: this.newMessage, 
      sender: 'user' 
    }
    this.messages.push(userMessage)
    
    // 显示AI正在输入
    this.isBotTyping = true
    const botMessage: Message = { 
      text: '', 
      sender: 'bot' 
    }
    this.messages.push(botMessage)
    
    try {
      // 调用后端API获取智能客服回答
      const token = getToken()
      
      // 使用fetch API处理流式响应
      const response = await fetch('/api/aicsr/chatbot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'token': token ? token : ''
        },
        body: JSON.stringify({ 
          message: this.newMessage,
          memoryId: this.currentMemoryId
        })
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      if (!response.body) {
        throw new Error('ReadableStream not supported in this browser')
      }
      
      const reader = response.body.getReader()
      const decoder = new TextDecoder('utf-8')
      
      // 清空初始消息
      botMessage.text = ''
      
      // 逐步读取流式数据
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        
        // 解码接收到的数据
        const chunk = decoder.decode(value, { stream: true })
        botMessage.text += chunk
        this.$forceUpdate()
      }
      
      // 更新memoryId用于后续对话
      if (!this.currentMemoryId) {
        this.currentMemoryId = Date.now()
      }
    } catch (error) {
      console.error('Error sending message:', error)
      // 更新最后一条消息（应该是bot消息）为错误提示
      const lastMessage = this.messages[this.messages.length - 1]
      if (lastMessage.sender === 'bot') {
        lastMessage.text = '抱歉，我无法回答您的问题，请稍后再试。'
      }
    } finally {
      this.isBotTyping = false
      this.newMessage = ''
    }
  }

  createNewConversation() {
    this.messages = []
    this.isBotTyping = false
    this.newMessage = ''
    this.currentMemoryId = null
  }
}
</script>

<style scoped>
.chat-window {
  width: 100%;
  margin: 0 auto;
}

.chat-box {
  height: 350px;
  width: 300px;
  width: 100%;
  overflow-y: auto;
  border: 1px solid #FFC200;
  border-radius: 4px;
  padding: 10px;
  margin-bottom: 10px;
  background-color: #fafafa;
}

.message {
  margin-bottom: 15px;
}

.user-message {
  display: flex;
  justify-content: flex-end;
}

.bot-message {
  display: flex;
  justify-content: flex-start;
}

.message-content {
  max-width: 100%;
  padding: 8px 12px;
  border-radius: 4px;
  word-wrap: break-word;
}

.user-message .message-content {
  background-color: #409eff;
  color: white;
}

.bot-message .message-content {
  background-color: #f2f2f2;
  color: #333;
}

.typing-indicator {
  color: #999;
  font-style: italic;
}

.input-box {
  display: flex;
  gap: 10px;
}

.input-box .el-input {
  flex: 1;
}

.input-box .el-button {
  margin-left: 0;
}
</style>