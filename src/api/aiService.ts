import request from '@/utils/request'

// 发送消息
export const sendMessage = (data: any) =>
  request({
    'url': '/aiService/send',
    'method': 'post',
    data
  })

// 创建新对话
export const createNewChat = () =>
  request({
    'url': '/aiService/create',
    'method': 'post'
  })