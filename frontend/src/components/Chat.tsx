import { useEffect, useRef, useState } from 'react'
import {
  Avatar,
  Box,
  CircularProgress,
  IconButton,
  InputAdornment,
  OutlinedInput,
  Typography,
} from '@mui/material'
import SendIcon from '@mui/icons-material/Send'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import PersonIcon from '@mui/icons-material/Person'
import { api } from '../api'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

interface ChatProps {
  paperId?: string
  placeholder?: string
  mode?: 'single' | 'research'
}

export default function Chat({ paperId, placeholder, mode = 'single' }: ChatProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async () => {
    const text = input.trim()
    if (!text || loading) return

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const result = await (mode === 'research'
        ? api.chat.research(text)
        : api.chat.askQuestion(text, paperId))
      const assistantMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: result.answer,
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, assistantMsg])
    } catch {
      const errorMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'Something went wrong. Please try again.',
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, errorMsg])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

      {/* Message history */}
      <Box sx={{
        flexGrow: 1,
        overflowY: 'auto',
        px: 3,
        py: 3,
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
      }}>
        {messages.length === 0 && !loading && (
          <Box sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            gap: 2,
          }}>
            <Box sx={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, rgba(98,84,232,0.1) 0%, rgba(90,77,232,0.1) 100%)',
              border: '1px solid rgba(98,84,232,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <AutoAwesomeIcon sx={{ fontSize: 20, color: 'primary.light' }} />
            </Box>
            <Typography fontSize={13} color="text.disabled" textAlign="center">
              {placeholder ?? 'Ask a question to get started'}
            </Typography>
          </Box>
        )}

        {messages.map(msg => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        {loading && (
          <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1.5 }}>
            <AssistantAvatar />
            <Box sx={{
              px: 2.5,
              py: 1.5,
              borderRadius: '4px 14px 14px 14px',
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}>
              <CircularProgress size={12} thickness={5} sx={{ color: 'primary.light' }} />
              <Typography fontSize={13} color="text.disabled">Thinking…</Typography>
            </Box>
          </Box>
        )}

        <div ref={bottomRef} />
      </Box>

      {/* Input bar */}
      <Box sx={{
        px: 3,
        pb: 3,
        pt: 2,
        borderTop: '1px solid',
        borderColor: 'divider',
      }}>
        <OutlinedInput
          fullWidth
          multiline
          maxRows={5}
          placeholder="Ask anything…"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
          size="small"
          sx={{
            borderRadius: 3,
            fontSize: 13,
            bgcolor: 'background.default',
          }}
          endAdornment={
            <InputAdornment position="end">
              <IconButton
                onClick={sendMessage}
                disabled={!input.trim() || loading}
                size="small"
                sx={{
                  width: 30,
                  height: 30,
                  bgcolor: input.trim() && !loading ? 'primary.main' : 'transparent',
                  color: input.trim() && !loading ? '#fff' : 'text.disabled',
                  borderRadius: 1.5,
                  transition: 'all 0.15s ease',
                  '&:hover': {
                    bgcolor: input.trim() && !loading ? 'primary.dark' : 'transparent',
                  },
                }}
              >
                <SendIcon sx={{ fontSize: 14 }} />
              </IconButton>
            </InputAdornment>
          }
        />
        <Typography fontSize={11} color="text.disabled" mt={1} textAlign="center">
          Enter to send · Shift+Enter for new line
        </Typography>
      </Box>

    </Box>
  )
}

function AssistantAvatar() {
  return (
    <Avatar sx={{
      width: 28,
      height: 28,
      background: 'linear-gradient(135deg, #7C6EFA 0%, #5A4DE8 100%)',
      flexShrink: 0,
    }}>
      <AutoAwesomeIcon sx={{ fontSize: 14 }} />
    </Avatar>
  )
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user'

  return (
    <Box sx={{
      display: 'flex',
      alignItems: 'flex-end',
      gap: 1.5,
      flexDirection: isUser ? 'row-reverse' : 'row',
    }}>
      {isUser ? (
        <Avatar sx={{ width: 28, height: 28, bgcolor: 'grey.100', flexShrink: 0 }}>
          <PersonIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
        </Avatar>
      ) : (
        <AssistantAvatar />
      )}

      <Box sx={{
        maxWidth: '72%',
        display: 'flex',
        flexDirection: 'column',
        gap: 0.5,
        alignItems: isUser ? 'flex-end' : 'flex-start',
      }}>
        <Box sx={{
          px: 2.5,
          py: 1.5,
          borderRadius: isUser ? '14px 4px 14px 14px' : '4px 14px 14px 14px',
          background: isUser
            ? 'linear-gradient(135deg, #7C6EFA 0%, #5A4DE8 100%)'
            : 'rgba(0,0,0,0.04)',
          border: isUser ? 'none' : '1px solid rgba(0,0,0,0.07)',
          boxShadow: isUser ? '0 2px 10px rgba(98,84,232,0.2)' : 'none',
        }}>
          {isUser ? (
            <Typography fontSize={13} lineHeight={1.65} color="#fff" sx={{ whiteSpace: 'pre-wrap' }}>
              {message.content}
            </Typography>
          ) : (
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
          )}
        </Box>
        <Typography fontSize={11} color="text.disabled" px={0.5}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Typography>
      </Box>
    </Box>
  )
}
