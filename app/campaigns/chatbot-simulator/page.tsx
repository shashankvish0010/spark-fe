"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  ArrowLeft,
  Send,
  Bot,
  User,
  Mail,
  MessageSquare,
  Smartphone,
  Settings,
  Copy,
  RefreshCw,
  Save,
  Download,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  X
} from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
import { cn } from "@/lib/utils"

// Mock data for different channels
const channelTemplates = {
  email: {
    name: "Email",
    icon: Mail,
    placeholder: "Write a personalized email for a {{title}} at {{company}} in the {{industry}} industry...",
    maxLength: 500,
    tone: ["Professional", "Friendly", "Urgent", "Consultative"],
    variables: ["{{firstName}}", "{{lastName}}", "{{company}}", "{{title}}", "{{industry}}"],
    channelType: "email" as const,
  },
  linkedin: {
    name: "LinkedIn",
    icon: MessageSquare,
    placeholder: "Create a LinkedIn message for a {{title}} at {{company}}...",
    maxLength: 300,
    tone: ["Professional", "Casual", "Personal", "Direct"],
    variables: ["{{firstName}}", "{{company}}", "{{title}}", "{{recent_activity}}"],
    channelType: "linkedin" as const,
  },
  sms: {
    name: "SMS",
    icon: Smartphone,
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

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  error?: boolean;
}

export default function ChatbotSimulatorPage() {
  const [selectedChannel, setSelectedChannel] = useState<keyof typeof channelTemplates>("email")
  const [prompt, setPrompt] = useState("")
  const [tone, setTone] = useState("")
  const [messages, setMessages] = useState<ChatMessage[]>([])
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
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
      
      const response = await fetch(`${apiUrl}/api/ai/generate`, {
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
    if (!prompt.trim() || isLoading) return

    const userMessage: ChatMessage = { 
      role: "user", 
      content: prompt, 
      timestamp: new Date().toISOString() 
    }
    setMessages(prev => [...prev, userMessage])
    const currentPrompt = prompt.trim()
    setPrompt("")
    setIsLoading(true)

    try {
      const aiResponse = await callAIService(currentPrompt, selectedChannel)
      
      // Replace variables with actual mock data
      let processedResponse = aiResponse
      Object.entries(mockLeadData).forEach(([key, value]) => {
        processedResponse = processedResponse.replace(new RegExp(`{{${key}}}`, 'g'), value)
      })

      const assistantMessage: ChatMessage = { 
        role: "assistant", 
        content: processedResponse, 
        timestamp: new Date().toISOString() 
      }
      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      console.error('Error getting AI response:', error)
      const errorMessage: ChatMessage = { 
        role: "assistant", 
        content: error instanceof Error ? error.message : "Sorry, there was an error generating the response. Please try again.",
        timestamp: new Date().toISOString(),
        error: true
      }
      setMessages(prev => [...prev, errorMessage])
      toast.error(error instanceof Error ? error.message : 'Failed to generate response')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSavePrompt = () => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt before saving")
      return
    }
    
    const newPrompt = {
      id: Date.now().toString(),
      name: `${channelTemplates[selectedChannel].name} Prompt`,
      prompt: prompt,
      channel: selectedChannel
    }
    setSavedPrompts(prev => [...prev, newPrompt])
    toast.success("Prompt saved successfully!")
  }

  const handleLoadPrompt = (savedPrompt: any) => {
    setPrompt(savedPrompt.prompt)
    setSelectedChannel(savedPrompt.channel as keyof typeof channelTemplates)
  }

  const handleDeletePrompt = (id: string) => {
    setSavedPrompts(prev => prev.filter(p => p.id !== id))
    toast.success("Prompt deleted")
  }

  const handleCopyMessage = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content)
      toast.success("Message copied to clipboard")
    } catch (error) {
      toast.error("Failed to copy message")
    }
  }

  const handleNewConversation = () => {
    setMessages([])
    toast.success("New conversation started")
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const analyzeResponse = (content: string) => {
    const charCount = content.length
    const channelData = channelTemplates[selectedChannel]
    
    return {
      length: charCount <= channelData.maxLength ? "optimal" : "too_long",
      tone: tone || "professional",
      personalization: content.includes("{{") ? "high" : "low",
      callToAction: content.toLowerCase().includes("call") || content.toLowerCase().includes("chat") || content.toLowerCase().includes("conversation") ? "present" : "missing"
    }
  }

  const channelData = channelTemplates[selectedChannel]
  const lastMessage = messages.length > 0 ? messages[messages.length - 1] : null
  const analysis = lastMessage && lastMessage.role === "assistant" && !lastMessage.error 
    ? analyzeResponse(lastMessage.content) 
    : null

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm px-6 py-4 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/campaigns">
              <Button variant="ghost" size="sm" className="hover:bg-gray-100">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Chatbot Simulator</h1>
              <p className="text-sm text-gray-500">Test prompts and validate AI responses across channels</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              variant="outline" 
              size="sm"
              className="hover:bg-gray-50"
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              className="hover:bg-gray-50"
            >
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden flex">
        {/* Left Sidebar */}
        <div className="w-72 bg-white border-r border-gray-200 flex flex-col flex-shrink-0 overflow-y-auto">
          <div className="p-4 space-y-4">
            {/* Channel Selection */}
            <div>
              <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2 block">
                Channel
              </label>
              <div className="space-y-2">
                {Object.entries(channelTemplates).map(([key, channel]) => {
                  const Icon = channel.icon
                  const isSelected = selectedChannel === key
                  return (
                    <Button
                      key={key}
                      variant={isSelected ? "default" : "outline"}
                      className={cn(
                        "w-full justify-start transition-all",
                        isSelected 
                          ? "bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white border-0 shadow-sm" 
                          : "hover:bg-gray-50"
                      )}
                      onClick={() => setSelectedChannel(key as keyof typeof channelTemplates)}
                    >
                      <Icon className="h-4 w-4 mr-2" />
                      {channel.name}
                    </Button>
                  )
                })}
              </div>
            </div>

            <Separator />

            {/* Tone Selection */}
            <div>
              <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2 block">
                Tone
              </label>
              <Select value={tone} onValueChange={setTone}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select tone" />
                </SelectTrigger>
                <SelectContent>
                  {channelData.tone.map((t) => (
                    <SelectItem key={t} value={t.toLowerCase()}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Separator />

            {/* Variables */}
            <div>
              <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2 block">
                Available Variables
              </label>
              <div className="flex flex-wrap gap-2">
                {channelData.variables.map((variable) => (
                  <Badge 
                    key={variable} 
                    variant="outline" 
                    className="text-xs bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100 cursor-pointer"
                    onClick={() => setPrompt(prev => prev + (prev.endsWith(' ') ? '' : ' ') + variable)}
                  >
                    {variable}
                  </Badge>
                ))}
              </div>
            </div>

            <Separator />

            {/* Saved Prompts */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                  Saved Prompts
                </label>
                {savedPrompts.length > 0 && (
                  <span className="text-xs text-gray-500">{savedPrompts.length}</span>
                )}
              </div>
              <ScrollArea className="h-40">
                <div className="space-y-2 pr-2">
                  {savedPrompts.length === 0 ? (
                    <p className="text-xs text-gray-400 text-center py-4">No saved prompts</p>
                  ) : (
                    savedPrompts.map((saved) => (
                      <div
                        key={saved.id}
                        className="group flex items-start gap-2 p-2 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <Button
                          variant="ghost"
                          size="sm"
                          className="flex-1 justify-start text-xs h-auto p-0 font-normal text-left"
                          onClick={() => handleLoadPrompt(saved)}
                        >
                          {saved.name}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => handleDeletePrompt(saved.id)}
                        >
                          <X className="h-3 w-3 text-gray-400" />
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </div>
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <Card className="flex-1 flex flex-col m-6 mb-0 border-0 shadow-lg rounded-xl overflow-hidden">
            <CardHeader className="flex-shrink-0 px-6 py-4 border-b">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-yellow-50 to-yellow-100">
                    <channelData.icon className="h-5 w-5 text-yellow-600" />
                  </div>
                  <div>
                    <CardTitle className="text-base font-semibold">{channelData.name} Simulator</CardTitle>
                    <p className="text-xs text-gray-500 mt-0.5">AI-generated responses</p>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleNewConversation}
                  className="hover:bg-gray-50"
                  disabled={messages.length === 0}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  New Chat
                </Button>
              </div>
            </CardHeader>
            
            <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
              {/* Messages */}
              <ScrollArea className="flex-1 px-6 py-6">
                <div className="space-y-6">
                  {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center">
                      <div className="p-5 rounded-2xl bg-gradient-to-br from-yellow-50 to-yellow-100 mb-6 shadow-sm">
                        <Bot className="h-16 w-16 text-yellow-600" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        Start a conversation
                      </h3>
                      <p className="text-sm text-gray-500 max-w-sm">
                        Enter a prompt below to test how the AI responds based on your selected channel and tone.
                      </p>
                    </div>
                  ) : (
                    <>
                      {messages.map((message, index) => (
                        <div
                          key={index}
                          className={cn(
                            "flex gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300",
                            message.role === "user" ? "justify-end" : "justify-start"
                          )}
                          style={{ animationDelay: `${index * 50}ms` }}
                        >
                          {message.role === "assistant" && (
                            <Avatar className="h-9 w-9 flex-shrink-0 ring-2 ring-blue-50">
                              <AvatarFallback className={cn(
                                "text-white shadow-sm",
                                message.error 
                                  ? "bg-gradient-to-br from-red-500 to-red-600" 
                                  : "bg-gradient-to-br from-blue-500 to-blue-600"
                              )}>
                                {message.error ? (
                                  <AlertCircle className="h-5 w-5" />
                                ) : (
                                  <Bot className="h-5 w-5" />
                                )}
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
                                <div className="flex gap-1">
                                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }} />
                                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} />
                                </div>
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

              {/* Input Area */}
              <div className="p-4 bg-gray-50/50 flex-shrink-0">
                <div className="space-y-3">
                  <Textarea
                    placeholder={channelData.placeholder}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyDown={handleKeyPress}
                    className="min-h-[100px] resize-none bg-white border-gray-200 focus:border-yellow-400 focus:ring-yellow-400 transition-colors"
                    maxLength={channelData.maxLength}
                    disabled={isLoading}
                  />
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className={cn(
                        "text-xs",
                        prompt.length > channelData.maxLength 
                          ? "text-red-600" 
                          : prompt.length > channelData.maxLength * 0.9 
                          ? "text-yellow-600" 
                          : "text-gray-500"
                      )}>
                        {prompt.length}/{channelData.maxLength} characters
                      </span>
                      {prompt.length > channelData.maxLength && (
                        <Badge variant="destructive" className="text-xs">
                          Over limit
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={handleSavePrompt} 
                        disabled={!prompt.trim()}
                        className="hover:bg-gray-50"
                      >
                        <Save className="h-4 w-4 mr-1" />
                        Save
                      </Button>
                      <Button 
                        onClick={handleSendMessage} 
                        disabled={!prompt.trim() || isLoading || prompt.length > channelData.maxLength}
                        className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white shadow-sm px-6 disabled:opacity-50"
                      >
                        {isLoading ? (
                          <>
                            <Bot className="h-4 w-4 mr-2 animate-pulse" />
                            Generating...
                          </>
                        ) : (
                          <>
                            <Send className="h-4 w-4 mr-2" />
                            Send
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 text-center">
                    Press Enter to send • Shift+Enter for new line
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Analysis Panel */}
        <div className="w-80 bg-white border-l border-gray-200 flex flex-col flex-shrink-0 overflow-y-auto">
          <div className="p-4 space-y-4">
            {/* Response Analysis */}
            <Card className="border-gray-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Response Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {analysis ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
                      <span className="text-xs font-medium text-gray-600">Length</span>
                      <Badge 
                        variant={analysis.length === "optimal" ? "default" : "destructive"} 
                        className="text-xs"
                      >
                        {analysis.length === "optimal" ? "Optimal" : "Too Long"}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
                      <span className="text-xs font-medium text-gray-600">Tone</span>
                      <Badge variant="outline" className="text-xs capitalize bg-yellow-50 text-yellow-700 border-yellow-200">
                        {analysis.tone}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
                      <span className="text-xs font-medium text-gray-600">Personalization</span>
                      <Badge 
                        variant={analysis.personalization === "high" ? "default" : "secondary"} 
                        className="text-xs capitalize"
                      >
                        {analysis.personalization}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
                      <span className="text-xs font-medium text-gray-600">Call to Action</span>
                      <div className="flex items-center gap-1.5">
                        {analysis.callToAction === "present" ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                            <span className="text-xs text-green-600 font-medium">Present</span>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="h-3.5 w-3.5 text-orange-600" />
                            <span className="text-xs text-orange-600 font-medium">Missing</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-400">
                    <TrendingUp className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                    <p className="text-xs">Send a message to see analysis</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Expected Performance */}
            <Card className="border-gray-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Expected Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
                  <span className="text-xs font-medium text-gray-600">Open Rate</span>
                  <span className="text-xs font-semibold text-gray-900">~45%</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
                  <span className="text-xs font-medium text-gray-600">Reply Rate</span>
                  <span className="text-xs font-semibold text-gray-900">~12%</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
                  <span className="text-xs font-medium text-gray-600">Conversion</span>
                  <span className="text-xs font-semibold text-gray-900">~3%</span>
                </div>
                <div className="p-2 rounded-lg bg-green-50 border border-green-100">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-green-600" />
                    <span className="text-xs font-medium text-green-700">Above average expected</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Test Lead Data */}
            <Card className="border-gray-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Test Lead Data</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {Object.entries(mockLeadData).map(([key, value]) => (
                  <div key={key} className="flex justify-between items-center p-2 rounded-lg bg-gray-50">
                    <span className="text-xs text-gray-500 capitalize">{key.replace('_', ' ')}:</span>
                    <span className="text-xs font-medium text-gray-900 max-w-[60%] truncate" title={String(value)}>
                      {value}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
