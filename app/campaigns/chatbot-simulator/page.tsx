"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
  Zap,
  Target,
  MessageCircle,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  AlertTriangle,
} from "lucide-react"
import Link from "next/link"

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
    maxLength: 8000,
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

// Mock conversation history
const mockConversations = [
  {
    id: 1,
    channel: "email",
    title: "Tech Startup Outreach",
    messages: [
      { role: "user", content: "Write an email for a CTO at a tech startup about financial planning" },
      { role: "assistant", content: "Subject: Quick question about your startup's financial strategy\n\nHi {{firstName}},\n\nI noticed {{company}} has been making great strides in the tech space. As a CTO, you're probably focused on scaling your technology, but have you considered how to optimize your personal financial strategy alongside your company's growth?\n\nI help tech executives like yourself plan for liquidity events and manage equity compensation. Would you be open to a brief 15-minute conversation about maximizing your financial position?\n\nBest regards,\n[Your Name]" }
    ],
    timestamp: "2 minutes ago"
  },
  {
    id: 2,
    channel: "linkedin",
    title: "Healthcare Executive",
    messages: [
      { role: "user", content: "LinkedIn message for a healthcare executive" },
      { role: "assistant", content: "Hi {{firstName}}, I noticed your recent post about healthcare innovation at {{company}}. Your insights on digital transformation really resonated with me. I work with healthcare executives on financial planning strategies that align with industry growth. Mind if I share a quick insight that might be relevant to your situation?" }
    ],
    timestamp: "5 minutes ago"
  }
]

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

export default function ChatbotSimulatorPage() {
  const [selectedChannel, setSelectedChannel] = useState<keyof typeof channelTemplates>("email")
  const [prompt, setPrompt] = useState("")
  const [tone, setTone] = useState("")
  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; content: string; timestamp?: string; error?: boolean }>>([])
  const [isLoading, setIsLoading] = useState(false)
  const [savedPrompts, setSavedPrompts] = useState<Array<{ id: string; name: string; prompt: string; channel: string }>>([])
  const [activeConversation, setActiveConversation] = useState<string | null>(null)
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

  const generateMockResponse = (prompt: string, channel: keyof typeof channelTemplates, selectedTone: string) => {
    const channelData = channelTemplates[channel]
    
    // Replace variables with mock data
    let response = ""
    
    if (channel === "email") {
      response = `Subject: Quick question about your growth strategy

Hi {{firstName}},

I noticed {{company}} has been making impressive progress in the {{industry}} sector. As a {{title}}, you're probably focused on scaling operations, but have you considered optimizing your financial strategy alongside business growth?

I help executives like yourself plan for the future and maximize their wealth-building opportunities. Would you be open to a brief 15-minute conversation about strategies that could benefit your situation?

Best regards,
[Your Name]`
    } else if (channel === "linkedin") {
      response = `Hi {{firstName}}, I noticed your recent activity about {{recent_activity}} at {{company}}. Your insights really resonated with me. I work with {{title}}s on financial strategies that align with industry growth. Mind if I share a quick insight that might be relevant to your situation?`
    } else if (channel === "sms") {
      response = `Hi {{firstName}}, quick question about {{company}}'s financial goals. I help {{title}}s optimize their {{service_type}} strategy. Worth a brief chat? - [Your Name]`
    }

    // Replace variables with actual data
    Object.entries(mockLeadData).forEach(([key, value]) => {
      response = response.replace(new RegExp(`{{${key}}}`, 'g'), value)
    })

    return response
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

  const handleLoadPrompt = (savedPrompt: any) => {
    setPrompt(savedPrompt.prompt)
    setSelectedChannel(savedPrompt.channel)
  }

  const handleCopyMessage = (content: string) => {
    navigator.clipboard.writeText(content)
  }

  const handleNewConversation = () => {
    setMessages([])
    setActiveConversation(null)
  }

  const analyzeResponse = (content: string) => {
    const wordCount = content.split(' ').length
    const charCount = content.length
    const channelData = channelTemplates[selectedChannel]
    
    const analysis = {
      length: charCount <= channelData.maxLength ? "optimal" : "too_long",
      tone: "professional", // Mock analysis
      personalization: content.includes("{{") ? "high" : "low",
      callToAction: content.toLowerCase().includes("call") || content.toLowerCase().includes("chat") || content.toLowerCase().includes("conversation") ? "present" : "missing"
    }
    
    return analysis
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="border-b bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="icon" asChild>
                <Link href="/campaigns">
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </Button>
              <div>
                <h1 className="text-xl font-semibold">Chatbot Simulator</h1>
                <p className="text-sm text-gray-500">Test prompts and validate AI responses</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export Chat
              </Button>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-140px)]">
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-4">
            {/* Channel Selection */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Channel</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {Object.entries(channelTemplates).map(([key, channel]) => {
                  const Icon = channel.icon
                  return (
                    <Button
                      key={key}
                      variant={selectedChannel === key ? "default" : "outline"}
                      className="w-full justify-start"
                      onClick={() => setSelectedChannel(key as keyof typeof channelTemplates)}
                    >
                      <Icon className="h-4 w-4 mr-2" />
                      {channel.name}
                    </Button>
                  )
                })}
              </CardContent>
            </Card>

            {/* Tone Selection */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Tone</CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={tone} onValueChange={setTone}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select tone" />
                  </SelectTrigger>
                  <SelectContent>
                    {channelTemplates[selectedChannel].tone.map((t) => (
                      <SelectItem key={t} value={t.toLowerCase()}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            {/* Variables */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Available Variables</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {channelTemplates[selectedChannel].variables.map((variable) => (
                    <Badge key={variable} variant="outline" className="text-xs">
                      {variable}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Saved Prompts */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Saved Prompts</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-32">
                  <div className="space-y-2">
                    {savedPrompts.map((saved) => (
                      <Button
                        key={saved.id}
                        variant="ghost"
                        size="sm"
                        className="w-full justify-start text-xs"
                        onClick={() => handleLoadPrompt(saved)}
                      >
                        {saved.name}
                      </Button>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          {/* Main Chat Area */}
          <div className="lg:col-span-2">
            <Card className="h-full flex flex-col">
              <CardHeader className="flex-row items-center justify-between pb-3">
                <div className="flex items-center space-x-2">
                  <Bot className="h-5 w-5 text-blue-600" />
                  <CardTitle className="text-base">AI Response Simulator</CardTitle>
                </div>
                <Button variant="outline" size="sm" onClick={handleNewConversation}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  New Chat
                </Button>
              </CardHeader>
              
              <CardContent className="flex-1 flex flex-col">
                {/* Messages */}
                <ScrollArea className="flex-1 mb-4">
                  <div className="space-y-4 pr-4">
                    {messages.length === 0 && (
                      <div className="text-center py-12 text-gray-500">
                        <Bot className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                        <p>Start a conversation by entering a prompt below</p>
                        <p className="text-sm mt-1">Test different prompts and see how the AI responds</p>
                      </div>
                    )}
                    
                    {messages.map((message, index) => (
                      <div key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[80%] rounded-lg p-3 ${
                          message.role === "user" 
                            ? "bg-blue-600 text-white" 
                            : message.error
                              ? "bg-red-50 border border-red-200"
                              : "bg-gray-100 border"
                        }`}>
                          <div className="flex items-start space-x-2">
                            {message.role === "assistant" && (
                              <Avatar className="h-6 w-6 mt-1">
                                <AvatarFallback className={`text-xs ${
                                  message.error 
                                    ? "bg-red-100 text-red-600" 
                                    : "bg-blue-100 text-blue-600"
                                }`}>
                                  {message.error ? (
                                    <AlertTriangle className="h-3 w-3" />
                                  ) : (
                                    <Bot className="h-3 w-3" />
                                  )}
                                </AvatarFallback>
                              </Avatar>
                            )}
                            <div className="flex-1">
                              <div className={`whitespace-pre-wrap text-sm ${
                                message.error ? "text-red-700" : ""
                              }`}>
                                {message.content}
                              </div>
                              {message.timestamp && (
                                <div className={`text-xs mt-2 ${
                                  message.role === "user" 
                                    ? "text-blue-100" 
                                    : message.error 
                                      ? "text-red-500" 
                                      : "text-gray-500"
                                }`}>
                                  {message.timestamp}
                                </div>
                              )}
                              {message.role === "assistant" && !message.error && (
                                <div className="flex items-center space-x-2 mt-2">
                                  <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="h-6 px-2 text-xs"
                                    onClick={() => handleCopyMessage(message.content)}
                                  >
                                    <Copy className="h-3 w-3 mr-1" />
                                    Copy
                                  </Button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    {isLoading && (
                      <div className="flex justify-start">
                        <div className="bg-gray-100 border rounded-lg p-3 max-w-[80%]">
                          <div className="flex items-center space-x-2">
                            <Avatar className="h-6 w-6">
                              <AvatarFallback className="bg-blue-100 text-blue-600 text-xs">
                                <Bot className="h-3 w-3" />
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex space-x-1">
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>

                {/* Input Area */}
                <div className="space-y-3 border-t pt-4">
                  <Textarea
                    placeholder={channelTemplates[selectedChannel].placeholder}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="min-h-[80px] resize-none"
                    maxLength={channelTemplates[selectedChannel].maxLength}
                  />
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-gray-500">
                        {prompt.length}/{channelTemplates[selectedChannel].maxLength}
                      </span>
                      {prompt.length > channelTemplates[selectedChannel].maxLength * 0.9 && (
                        <Badge variant="outline" className="text-xs text-orange-600">
                          Near limit
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button variant="outline" size="sm" onClick={handleSavePrompt} disabled={!prompt.trim()}>
                        <Save className="h-4 w-4 mr-1" />
                        Save
                      </Button>
                      <Button onClick={handleSendMessage} disabled={!prompt.trim() || isLoading}>
                        <Send className="h-4 w-4 mr-2" />
                        Send
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Analysis Panel */}
          <div className="lg:col-span-1 space-y-4">
            {/* Response Analysis */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Response Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {messages.length > 0 && messages[messages.length - 1]?.role === "assistant" && !messages[messages.length - 1]?.error ? (
                  <div className="space-y-3">
                    {(() => {
                      const lastResponse = messages[messages.length - 1].content
                      const analysis = analyzeResponse(lastResponse)
                      
                      return (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">Length</span>
                            <Badge variant={analysis.length === "optimal" ? "default" : "destructive"} className="text-xs">
                              {analysis.length === "optimal" ? "Optimal" : "Too Long"}
                            </Badge>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">Tone</span>
                            <Badge variant="outline" className="text-xs">
                              {analysis.tone}
                            </Badge>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">Personalization</span>
                            <Badge variant={analysis.personalization === "high" ? "default" : "secondary"} className="text-xs">
                              {analysis.personalization}
                            </Badge>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">Call to Action</span>
                            <div className="flex items-center space-x-1">
                              {analysis.callToAction === "present" ? (
                                <CheckCircle className="h-3 w-3 text-green-600" />
                              ) : (
                                <AlertCircle className="h-3 w-3 text-orange-600" />
                              )}
                              <span className="text-xs">{analysis.callToAction === "present" ? "Present" : "Missing"}</span>
                            </div>
                          </div>
                        </>
                      )
                    })()}
                  </div>
                ) : (
                  <div className="text-center py-6 text-gray-500">
                    <Target className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                    <p className="text-xs">Send a message to see analysis</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Performance Metrics */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Expected Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">Open Rate</span>
                  <span className="text-xs font-medium">~45%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">Reply Rate</span>
                  <span className="text-xs font-medium">~12%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">Conversion</span>
                  <span className="text-xs font-medium">~3%</span>
                </div>
                <Separator />
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  <span className="text-xs text-green-600">Above average performance expected</span>
                </div>
              </CardContent>
            </Card>

            {/* Mock Lead Data */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Test Lead Data</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {Object.entries(mockLeadData).map(([key, value]) => (
                  <div key={key} className="flex justify-between text-xs">
                    <span className="text-gray-500 capitalize">{key}:</span>
                    <span className="font-medium">{value}</span>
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