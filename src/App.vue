<template>
  <div class="chat-container">
    <header class="chat-header">
      <h1>🤖 AI 聊天助手</h1>
      <button class="clear-btn" @click="clearMessages">清空对话</button>
    </header>

    <!-- 消息列表 -->
    <div class="chat-messages" ref="messageContainer">
      <div v-if="messages.length === 0" class="empty-hint">
        👋 你好！输入任何问题，AI 会为你解答。
      </div>
      <div
        v-for="(msg, index) in messages"
        :key="index"
        :class="['message', msg.role === 'user' ? 'user-msg' : 'ai-msg']"
      >
        <div class="message-content">{{ msg.content }}</div>
        <div class="message-time">{{ msg.time }}</div>
      </div>
      <!-- 加载状态 -->
      <div v-if="loading" class="message ai-msg">
        <div class="message-content typing">AI 正在思考...</div>
      </div>
    </div>

    <!-- 输入区 -->
    <div class="chat-input">
      <textarea
        v-model="inputText"
        @keydown="handleKeydown"
        :disabled="loading"
        placeholder="输入你的问题，Enter 发送，Shift+Enter 换行..."
        class="input-box"
        rows="1"
      ></textarea>
      <button @click="sendMessage" :disabled="loading || !inputText.trim()" class="send-btn">
        发送
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick, watch } from 'vue';

const inputText = ref('');
const messages = ref([]);
const loading = ref(false);
const messageContainer = ref(null);

// 格式化时间
function getTime() {
  const now = new Date();
  return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
}

// 自动滚动到底部
async function scrollToBottom() {
  await nextTick();
  if (messageContainer.value) {
    messageContainer.value.scrollTop = messageContainer.value.scrollHeight;
  }
}

// 监听消息变化，自动滚动
watch(messages, () => scrollToBottom(), { deep: true });

// 清空对话
function clearMessages() {
  messages.value = [];
}

// 键盘事件处理
function handleKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
}

// 发送消息
async function sendMessage() {
  const text = inputText.value.trim();
  if (!text || loading.value) return;

  // 添加用户消息
  messages.value.push({
    role: 'user',
    content: text,
    time: getTime()
  });
  inputText.value = '';
  loading.value = true;

  try {
    // 构建历史消息（包含系统提示）
    const history = messages.value.map(m => ({
      role: m.role,
      content: m.content
    }));

    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: history })
    });

    const data = await res.json();

    if (data.reply) {
      messages.value.push({
        role: 'assistant',
        content: data.reply,
        time: getTime()
      });
    } else {
      messages.value.push({
        role: 'assistant',
        content: '出错啦：' + (data.error || '未知错误'),
        time: getTime()
      });
    }
  } catch (err) {
    messages.value.push({
      role: 'assistant',
      content: '网络错误，请检查连接后重试。',
      time: getTime()
    });
  } finally {
    loading.value = false;
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
}

.chat-container {
  max-width: 800px;
  margin: 20px auto;
  height: 95vh;
  display: flex;
  flex-direction: column;
  background: white;
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  overflow: hidden;
}

.chat-header {
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  color: white;
  padding: 16px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chat-header h1 {
  font-size: 1.3rem;
  font-weight: 600;
}

.clear-btn {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: none;
  padding: 6px 16px;
  border-radius: 20px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: background 0.2s;
}

.clear-btn:hover {
  background: rgba(255, 255, 255, 0.35);
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: #fafbfc;
}

.empty-hint {
  text-align: center;
  color: #94a3b8;
  margin-top: 40px;
  font-size: 1.1rem;
}

.message {
  display: flex;
  flex-direction: column;
  max-width: 80%;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.user-msg {
  align-self: flex-end;
  align-items: flex-end;
}

.ai-msg {
  align-self: flex-start;
  align-items: flex-start;
}

.message-content {
  padding: 12px 16px;
  border-radius: 16px;
  line-height: 1.6;
  word-break: break-word;
  font-size: 0.95rem;
}

.user-msg .message-content {
  background: #4f46e5;
  color: white;
  border-bottom-right-radius: 4px;
}

.ai-msg .message-content {
  background: #f1f5f9;
  color: #1e293b;
  border-bottom-left-radius: 4px;
}

.message-time {
  font-size: 0.7rem;
  color: #94a3b8;
  margin-top: 4px;
  padding: 0 4px;
}

.typing {
  font-style: italic;
  opacity: 0.7;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 0.4; }
  50% { opacity: 0.8; }
}

.chat-input {
  display: flex;
  padding: 16px 20px;
  border-top: 1px solid #e2e8f0;
  gap: 10px;
  background: white;
}

.input-box {
  flex: 1;
  padding: 12px 16px;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  font-size: 0.95rem;
  outline: none;
  resize: none;
  font-family: inherit;
  transition: border-color 0.2s;
}

.input-box:focus {
  border-color: #4f46e5;
}

.send-btn {
  padding: 12px 24px;
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.send-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.4);
}

.send-btn:disabled {
  background: #cbd5e1;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}
</style>