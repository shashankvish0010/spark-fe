"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  Send,
  Bot,
  User,
  Mail,
  MessageSquare,
  Smartphone,
  Copy,
  RefreshCw,
  Save,
  Zap,
  Target,
  MessageCircle,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  AlertTriangle,
} from "lucide-react"

// Mock data for different channels
const channelTemplates = {
  email: {
    name: "Email (SendGrid)",
    icon: Mail,
    color: "blue",
    placeholder: "Write a personalized email for a {{title}} at {{company}} in the {{industry}} industry...",
    maxLength: 500,
    tone: ["Professional", "Friendly", "Urgent", "Consultative"],
    variables: ["{{firstName}}", "{{lastName}}", "{{company}}", "{{title}}", "{{industry}}"],
    channelType: "email" as const,
  },
  linkedin: {
    name: "LinkedIn (HeyReach)",
    icon: MessageSquare,
    color: "blue",
    placeholder: "Create a LinkedIn connection request for a {{title}} at {{company}}...",
    maxLength: 300,
    tone: ["Professional", "Casual", "Personal", "Direct"],
    variables: ["{{firstName}}", "{{company}}", "{{title}}", "{{recent_activity}}"],
    channelType: "linkedin" as const,
  },
  sms: {
    name: "SMS (Twilio)",
    icon: Smartphone,
    color: "green",
    placeholder: "Generate a concise SMS (under 160 chars) for a {{title}} at {{company}}...",
    maxLength: 160,
    tone: ["Casual", "Direct", "Friendly", "Professional"],
    variables: ["{{firstName}}", "{{company}}", "{{service_type}}"],
    channelType: "message" as const,
  },
}

// Mock lead data for testing
const mockLeadData = {
  firstName: "Sarah",
  lastName: "Johnson",
  company: "TechGrowth Inc",
  title: "CTO",
  industry: "Technology",
  recent_activity: "posted about AI implementation",
  service_type: "wealth management"
}

interface ChatbotSimulatorProps {
  availableChannels?: Array<keyof typeof channelTemplates>
  className?: string
}

export default function ChatbotSimulator({ 
  availableChannels = ["email", "linkedin", "sms"],
  className = ""
}: ChatbotSimulatorProps) {
  const [selectedChannel, setSelectedChannel] = useState<keyof typeof channelTemplates>(availableChannels[0] || "email")
  const [prompt, setPrompt] = useState("")
  const [tone, setTone] = useState("")
  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; content: string; timestamp?: string; error?: boolean }>>([])
  const [isLoading, setIsLoading] = useState(false)
  const [savedPrompts, setSavedPrompts] = useState<Array<{ id: string; name: string; prompt: string; channel: string }>>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const callAIService = async (message: string, channel: keyof typeof channelTemplates): Promise<string> => {
    try {
      const channelType = channelTemplates[channel].channelType
      
      // Get the backend URL from environment or use default
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
      
      const response = await fetch(`${apiUrl}/api/v1/ai/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: message,
          channel: channelType,
          tone: tone,
          leadData: mockLeadData
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      return data.response || data.message || "Sorry, I couldn't generate a response."
    } catch (error) {
      console.error('AI Service Error:', error)
      throw new Error('Failed to get AI response. Please check your connection and try again.')
    }
  }

  const handleSendMessage = async () => {
    if (!prompt.trim()) return

    const userMessage = { role: "user" as const, content: prompt, timestamp: new Date().toLocaleTimeString() }
    setMessages(prev => [...prev, userMessage])
    setIsLoading(true)

    try {
      // Call the actual AI service
      const aiResponse = await callAIService(prompt, selectedChannel)
      
      // Replace variables with actual mock data
      let processedResponse = aiResponse
      Object.entries(mockLeadData).forEach(([key, value]) => {
        processedResponse = processedResponse.replace(new RegExp(`{{${key}}}`, 'g'), value)
      })

      const assistantMessage = { 
        role: "assistant" as const, 
        content: processedResponse, 
        timestamp: new Date().toLocaleTimeString() 
      }
      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      console.error('Error getting AI response:', error)
      const errorMessage = { 
        role: "assistant" as const, 
        content: error instanceof Error ? error.message : "Sorry, there was an error generating the response. Please try again.",
        timestamp: new Date().toLocaleTimeString(),
        error: true
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }

    setPrompt("")
  }

  const handleSavePrompt = () => {
    if (!prompt.trim()) return
    
    const newPrompt = {
      id: Date.now().toString(),
      name: `${channelTemplates[selectedChannel].name} Prompt`,
      prompt: prompt,
      channel: selectedChannel
    }
    setSavedPrompts(prev => [...prev, newPrompt])
  }

  const handleCopyMessage = (content: string) => {
    navigator.clipboard.writeText(content)
  }

  const handleNewConversation = () => {
    setMessages([])
    setPrompt("")
  }

  const analyzeResponse = (content: string) => {
    const wordCount = content.split(' ').length
    const charCount = content.length
    const hasPersonalization = content.includes('{{') || content.includes('Sarah') || content.includes('TechGrowth')
    const hasCallToAction = /\b(call|meeting|demo|discuss|connect|schedule|book|contact)\b/i.test(content)
    
    return {
      wordCount,
      charCount,
      hasPersonalization,
      hasCallToAction,
      tone: tone || 'Not specified',
      channel: channelTemplates[selectedChannel].name
    }
  }

  const filteredChannels = availableChannels.filter(channel => channel in channelTemplates)

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Configuration Panel */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bot className="h-5 w-5" />
                <span>AI Configuration</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Channel</Label>
                <Select value={selectedChannel} onValueChange={(value: keyof typeof channelTemplates) => setSelectedChannel(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredChannels.map((channel) => {
                      const ChannelIcon = channelTemplates[channel].icon
                      return (
                        <SelectItem key={channel} value={channel}>
                          <div className="flex items-center space-x-2">
                            <ChannelIcon className="h-4 w-4" />
                            <span>{channelTemplates[channel].name}</span>
                          </div>
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Tone</Label>
                <Select value={tone} onValueChange={setTone}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select tone..." />
                  </SelectTrigger>
                  <SelectContent>
                    {channelTemplates[selectedChannel].tone.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Available Variables</Label>
                <div className="flex flex-wrap gap-1">
                  {channelTemplates[selectedChannel].variables.map((variable) => (
                    <Badge key={variable} variant="outline" className="text-xs">
                      {variable}
                    </Badge>
                  ))}
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label>Mock Lead Data</Label>
                <div className="text-xs space-y-1 p-2 bg-gray-50 rounded">
                  <div><strong>Name:</strong> {mockLeadData.firstName} {mockLeadData.lastName}</div>
                  <div><strong>Company:</strong> {mockLeadData.company}</div>
                  <div><strong>Title:</strong> {mockLeadData.title}</div>
                  <div><strong>Industry:</strong> {mockLeadData.industry}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Chat Interface */}
        <div className="lg:col-span-2">
          <Card className="h-[600px] flex flex-col">
            <CardHeader className="flex-shrink-0">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <MessageCircle className="h-5 w-5" />
                  <span>AI Message Simulator</span>
                </CardTitle>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" onClick={handleNewConversation}>
                    <RefreshCw className="h-4 w-4 mr-1" />
                    New
                  </Button>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="flex-1 flex flex-col min-h-0">
              {/* Messages */}
              <ScrollArea className="flex-1 pr-4">
                <div className="space-y-4">
                  {messages.length === 0 && (
                    <div className="text-center text-gray-500 py-8">
                      <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Start a conversation with the AI assistant</p>
                      <p className="text-sm">Ask for help creating messages for your campaign</p>
                    </div>
                  )}
                  
                  {messages.map((message, index) => (
                    <div key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                      <div className={`flex space-x-2 max-w-[80%] ${message.role === "user" ? "flex-row-reverse space-x-reverse" : ""}`}>
                        <Avatar className="h-8 w-8 flex-shrink-0">
                          <AvatarFallback>
                            {message.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                          </AvatarFallback>
                        </Avatar>
                        <div className={`rounded-lg p-3 ${
                          message.role === "user" 
                            ? "bg-blue-500 text-white" 
                            : message.error 
                              ? "bg-red-50 border border-red-200" 
                              : "bg-gray-100"
                        }`}>
                          <div className="whitespace-pre-wrap text-sm">{message.content}</div>
                          {message.timestamp && (
                            <div className={`text-xs mt-1 ${message.role === "user" ? "text-blue-100" : "text-gray-500"}`}>
                              {message.timestamp}
                            </div>
                          )}
                          {message.role === "assistant" && !message.error && (
                            <div className="flex space-x-2 mt-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleCopyMessage(message.content)}
                                className="h-6 px-2 text-xs"
                              >
                                <Copy className="h-3 w-3 mr-1" />
                                Copy
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="flex space-x-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback>
                            <Bot className="h-4 w-4" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="bg-gray-100 rounded-lg p-3">
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <div ref={messagesEndRef} />
              </ScrollArea>

              {/* Input */}
              <div className="flex-shrink-0 pt-4 border-t">
                <div className="flex space-x-2">
                  <Textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={channelTemplates[selectedChannel].placeholder}
                    className="flex-1 min-h-[60px] max-h-[120px]"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault()
                        handleSendMessage()
                      }
                    }}
                  />
                  <div className="flex flex-col space-y-2">
                    <Button onClick={handleSendMessage} disabled={!prompt.trim() || isLoading}>
                      <Send className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleSavePrompt} disabled={!prompt.trim()}>
                      <Save className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="flex justify-between items-center mt-2 text-xs text-gray-500">
                  <span>Press Enter to send, Shift+Enter for new line</span>
                  <span>{prompt.length}/{channelTemplates[selectedChannel].maxLength}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Response Analysis */}
      {messages.length > 0 && messages[messages.length - 1].role === "assistant" && !messages[messages.length - 1].error && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>Response Analysis</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {(() => {
              const analysis = analyzeResponse(messages[messages.length - 1].content)
              return (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{analysis.wordCount}</div>
                    <div className="text-sm text-gray-500">Words</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{analysis.charCount}</div>
                    <div className="text-sm text-gray-500">Characters</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">
                      {analysis.hasPersonalization ? (
                        <CheckCircle className="h-8 w-8 text-green-500 mx-auto" />
                      ) : (
                        <AlertTriangle className="h-8 w-8 text-yellow-500 mx-auto" />
                      )}
                    </div>
                    <div className="text-sm text-gray-500">Personalized</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">
                      {analysis.hasCallToAction ? (
                        <CheckCircle className="h-8 w-8 text-green-500 mx-auto" />
                      ) : (
                        <AlertCircle className="h-8 w-8 text-red-500 mx-auto" />
                      )}
                    </div>
                    <div className="text-sm text-gray-500">Call to Action</div>
                  </div>
                </div>
              )
            })()}
          </CardContent>
        </Card>
      )}
    </div>
  )
} 