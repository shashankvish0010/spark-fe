"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  Send,
  Bot,
  User,
  Copy,
  Loader2,
  AlertCircle,
  CheckCircle2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  error?: boolean;
}

interface SimulatorChatProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => Promise<void>;
  isLoading?: boolean;
  disabled?: boolean;
  className?: string;
}

export default function SimulatorChat({
  messages,
  onSendMessage,
  isLoading = false,
  disabled = false,
  className
}: SimulatorChatProps) {
  const [inputValue, setInputValue] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isLoading])

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading || disabled) return

    const message = inputValue.trim()
    setInputValue("")
    
    try {
      await onSendMessage(message)
    } catch (error) {
      console.error('Failed to send message:', error)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const handleCopyMessage = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content)
      toast.success("Message copied to clipboard")
    } catch (error) {
      toast.error("Failed to copy message")
    }
  }

  return (
    <div className={cn("h-full flex flex-col bg-white rounded-lg border border-gray-200 shadow-sm", className)}>
      {/* Messages area */}
      <ScrollArea className="flex-1 px-6 py-6">
        <div className="space-y-6">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center">
              <div className="p-5 rounded-2xl bg-gradient-to-br from-yellow-50 to-yellow-100 mb-6 shadow-sm">
                <Bot className="h-16 w-16 text-yellow-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No messages yet
              </h3>
              <p className="text-sm text-gray-500 max-w-sm">
                Start a conversation to see messages appear here
              </p>
            </div>
          ) : (
            <>
              {messages.map((message, index) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300",
                    message.role === "user" ? "justify-end" : "justify-start"
                  )}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {message.role === "assistant" && (
                    <Avatar className="h-9 w-9 flex-shrink-0 ring-2 ring-blue-50">
                      <AvatarFallback className="bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-sm">
                        <Bot className="h-5 w-5" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                  
                  <div className="flex flex-col gap-1 max-w-[75%]">
                    <div
                      className={cn(
                        "rounded-2xl px-4 py-3 shadow-sm transition-all duration-200",
                        message.role === "user"
                          ? "bg-gradient-to-br from-yellow-500 to-yellow-600 text-white rounded-br-sm"
                          : message.error
                          ? "bg-red-50 text-red-900 border border-red-200 rounded-bl-sm"
                          : "bg-gray-50 text-gray-900 border border-gray-100 rounded-bl-sm"
                      )}
                    >
                      <div className="flex items-start gap-2">
                        <p className="text-sm leading-relaxed whitespace-pre-wrap flex-1">
                          {message.content}
                        </p>
                        {!message.error && message.role === "assistant" && (
                          <Button
                            onClick={() => handleCopyMessage(message.content)}
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 hover:bg-white/20 text-gray-400 hover:text-gray-600 transition-opacity flex-shrink-0"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </Button>
                        )}
                        {message.role === "user" && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-yellow-100 flex-shrink-0 mt-0.5" />
                        )}
                        {message.error && (
                          <AlertCircle className="h-3.5 w-3.5 text-red-500 flex-shrink-0 mt-0.5" />
                        )}
                      </div>
                    </div>
                    <div className={cn(
                      "text-xs text-gray-400 px-2",
                      message.role === "user" ? "text-right" : "text-left"
                    )}>
                      {new Date(message.timestamp).toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </div>
                  </div>

                  {message.role === "user" && (
                    <Avatar className="h-9 w-9 flex-shrink-0 ring-2 ring-yellow-50">
                      <AvatarFallback className="bg-gradient-to-br from-yellow-400 to-yellow-500 text-white shadow-sm">
                        <User className="h-5 w-5" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
              
              {isLoading && (
                <div className="flex gap-3 justify-start animate-in fade-in slide-in-from-bottom-2">
                  <Avatar className="h-9 w-9 flex-shrink-0 ring-2 ring-blue-50">
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-sm">
                      <Bot className="h-5 w-5" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col gap-1">
                    <div className="bg-gray-50 border border-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
                      <div className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
                        <span className="text-sm text-gray-600">Thinking...</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </>
          )}
        </div>
      </ScrollArea>

      <Separator />

      {/* Input area */}
      <div className="p-4 bg-gray-50/50">
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder={disabled ? "Complete prompts to enable chat..." : "Type your message here..."}
            disabled={isLoading || disabled}
            className="flex-1 bg-white border-gray-200 focus:border-yellow-400 focus:ring-yellow-400 transition-colors"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isLoading || disabled}
            size="default"
            className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white shadow-sm px-6 min-w-[100px] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Sending
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Send
              </>
            )}
          </Button>
        </div>
        <p className="text-xs text-gray-400 mt-2 text-center">
          Press Enter to send • Shift+Enter for new line
        </p>
      </div>
    </div>
  )
}
