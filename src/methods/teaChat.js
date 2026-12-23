import {
  AbstractChat,
  DefaultChatTransport,
  lastAssistantMessageIsCompleteWithToolCalls,
} from 'ai'

// 每輪由 SDK 組裝 UIMessage，Vue 保留完整 parts。
export function createTeaChat({
  api,
  request,
  render,
  navigate,
  onRequest,
  onError,
  lecture,
}) {
  const messages = []
  const state = {
    status: 'ready',
    messages,
    snapshot: structuredClone,
    pushMessage(message) {
      messages.push(message)
      render(message)
    },
    popMessage: () => messages.pop(),
    replaceMessage(index, message) {
      messages[index] = message
      render(message)
    },
  }
  let sent = false
  // 每次 POST 各自計時。只觀察 SDK 已解析的事件，不改寫原始資料。
  class TeaTransport extends DefaultChatTransport {
    async sendMessages(options) {
      const observe = onRequest?.()
      try {
        const stream = await super.sendMessages(options)
        if (!observe) return stream
        return stream.pipeThrough(
          new TransformStream({
            transform(event, controller) {
              observe.event(event)
              controller.enqueue(event)
            },
          }),
        )
      } catch (error) {
        observe?.fail()
        throw error
      }
    }
  }
  const chat = new AbstractChat({
    state,
    onError,
    transport: new TeaTransport({
      api,
      headers: {
        Accept: 'text/event-stream',
        ...(lecture ? { 'X-Tea-Stream': 'lecture' } : {}),
      },
      prepareSendMessagesRequest({ messages, body }) {
        const last = messages.at(-1)
        if (last.role === 'user') return { body: request }
        const grant = last.metadata?.grant
        if (grant) {
          return {
            body: {
              executionId: grant.executionId,
              toolCallId: grant.toolCallId,
              status: body.status,
            },
          }
        }
        const cart = last.parts.find(
          (p) =>
            p.type === 'tool-addToCart' && p.state === 'approval-responded',
        )
        if (cart)
          return {
            body: {
              approvalId: cart.approval.id,
              approved: cart.approval.approved,
            },
          }
        const part = last.parts.find((p) => p.type === 'tool-navigateTo')
        sent = true
        return {
          body: {
            navigationId: last.metadata.context.navigationId,
            toolCallId: part.toolCallId,
            state: part.state,
            errorText: part.errorText,
          },
        }
      },
    }),
    async onToolCall({ toolCall }) {
      if (toolCall.toolName !== 'navigateTo') return
      const errorText = await navigate(
        toolCall.input.path,
        messages.at(-1).metadata.context,
      )
      const call = { tool: 'navigateTo', toolCallId: toolCall.toolCallId }
      // 回呼內不可等待同一個 SDK 工作佇列。
      chat.addToolOutput(
        errorText
          ? { ...call, state: 'output-error', errorText }
          : { ...call, output: '導頁成功' },
      )
    },
    sendAutomaticallyWhen(options) {
      return (
        !sent &&
        options.messages
          .at(-1)
          ?.parts.some((p) => p.type === 'tool-navigateTo') &&
        lastAssistantMessageIsCompleteWithToolCalls(options)
      )
    },
  })
  return chat
}
