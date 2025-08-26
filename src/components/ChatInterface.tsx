import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Send, Bot, User, Loader2, Sparkles, MessageSquare, Target, MapPin, Briefcase, Zap } from 'lucide-react';
import { geminiApi, GeminiMessage } from '@/services/geminiApi';
import { toast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';

interface ChatInterfaceProps {
  className?: string;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ className = '' }) => {
  const [messages, setMessages] = useState<GeminiMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatMode, setChatMode] = useState<'general' | 'career' | 'roadmap' | 'interview'>('general');
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const chatModes = [
    { value: 'general', label: 'General Chat', icon: MessageSquare, color: 'bg-blue-500/10 text-blue-600 border-blue-200' },
    { value: 'career', label: 'Career Advice', icon: Target, color: 'bg-green-500/10 text-green-600 border-green-200' },
    { value: 'roadmap', label: 'Career Roadmap', icon: MapPin, color: 'bg-purple-500/10 text-purple-600 border-purple-200' },
    { value: 'interview', label: 'Interview Prep', icon: Briefcase, color: 'bg-orange-500/10 text-orange-600 border-orange-200' },
  ];

  useEffect(() => {
    // Auto-scroll to bottom when new messages arrive
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [messages]);

  useEffect(() => {
    // Add welcome message on mount with animation
    if (messages.length === 0) {
      const welcomeMessage: GeminiMessage = {
        role: 'assistant',
        content: `Hello! I'm your AI Career Navigator powered by Gemini. I'm here to help you with:

• **Career Advice** - Get personalized guidance for your career journey
• **Career Roadmaps** - Detailed plans to reach your dream role
• **Interview Preparation** - Practice questions and tips
• **General Career Questions** - Anything related to professional development

How can I assist you today?`,
        timestamp: new Date(),
      };
      
      setTimeout(() => {
        setMessages([welcomeMessage]);
      }, 500);
    }
  }, []);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: GeminiMessage = {
      role: 'user',
      content: inputMessage.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      let response;
      
      switch (chatMode) {
        case 'career':
          response = await geminiApi.getCareerAdvice(userMessage.content);
          break;
        case 'roadmap':
          // For roadmap, we'll parse the input to extract current role, target role, and timeframe
          response = await geminiApi.sendMessage(
            `Please help me create a career roadmap. Here's my request: ${userMessage.content}. 
            If I haven't specified my current role, target role, or timeframe, please ask me for these details.`
          );
          break;
        case 'interview':
          response = await geminiApi.getInterviewPrep(userMessage.content);
          break;
        default:
          response = await geminiApi.sendMessage(userMessage.content, messages);
          break;
      }

      if (response.error) {
        toast({
          title: 'Error',
          description: response.error,
          variant: 'destructive',
        });
        return;
      }

      const assistantMessage: GeminiMessage = {
        role: 'assistant',
        content: response.response,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to get response from AI. Please try again.',
        variant: 'destructive',
      });
      console.error('Chat error:', error);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatMessageContent = (content: string) => {
    // Simple formatting for better readability
    return content
      .split('\n')
      .map((line, index) => {
        // Handle numbered lists
        if (line.match(/^\d+\./)) {
          return <div key={index} className="mb-2 font-medium">{line}</div>;
        }
        // Handle bullet points
        if (line.match(/^[•-]/)) {
          return <div key={index} className="mb-1 ml-4">{line}</div>;
        }
        // Handle bold text (markdown-style)
        if (line.includes('**')) {
          const parts = line.split('**');
          return (
            <div key={index} className="mb-2">
              {parts.map((part, partIndex) => 
                partIndex % 2 === 1 ? <strong key={partIndex}>{part}</strong> : part
              )}
            </div>
          );
        }
        // Regular lines
        return line.trim() ? <div key={index} className="mb-2">{line}</div> : <br key={index} />;
      });
  };

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Chat Mode Selector */}
      <motion.div 
        className="p-4 border-b bg-gradient-to-r from-background via-primary/5 to-background"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex flex-wrap gap-2">
          {chatModes.map((mode, index) => {
            const Icon = mode.icon;
            return (
              <motion.div
                key={mode.value}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Badge
                  variant={chatMode === mode.value ? 'default' : 'outline'}
                  className={`cursor-pointer transition-all duration-300 hover:scale-105 ${
                    chatMode === mode.value 
                      ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25' 
                      : 'hover:bg-primary/10 border-primary/20'
                  }`}
                  onClick={() => setChatMode(mode.value as any)}
                >
                  <Icon className="w-3 h-3 mr-1" />
                  {mode.label}
                </Badge>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Messages Area */}
      <ScrollArea ref={scrollAreaRef} className="flex-1 p-4">
        <div className="space-y-4">
          <AnimatePresence initial={false}>
            {messages.map((message, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`flex max-w-[85%] ${
                    message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                  } gap-3`}
                >
                  <motion.div
                    className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center shadow-lg ${
                      message.role === 'user'
                        ? 'bg-gradient-to-br from-primary to-purple-600 text-white'
                        : 'bg-gradient-to-br from-secondary to-muted text-secondary-foreground'
                    }`}
                    whileHover={{ scale: 1.1 }}
                    transition={{ duration: 0.2 }}
                  >
                    {message.role === 'user' ? (
                      <User className="w-5 h-5" />
                    ) : (
                      <motion.div
                        animate={{ rotate: [0, 360] }}
                        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                      >
                        <Bot className="w-5 h-5" />
                      </motion.div>
                    )}
                  </motion.div>
                  
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card
                      className={`shadow-lg border-0 ${
                        message.role === 'user'
                          ? 'bg-gradient-to-br from-primary to-purple-600 text-white'
                          : 'bg-gradient-to-br from-muted/50 to-background border border-border/50 backdrop-blur-sm'
                      }`}
                    >
                      <CardContent className="p-4">
                        <div className="text-sm leading-relaxed">
                          {typeof message.content === 'string' ? 
                            formatMessageContent(message.content) : 
                            message.content
                          }
                        </div>
                        <div className={`text-xs mt-3 flex items-center gap-1 ${
                          message.role === 'user' ? 'text-white/70' : 'text-muted-foreground'
                        }`}>
                          <Zap className="w-3 h-3" />
                          {message.timestamp.toLocaleTimeString()}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {/* Loading indicator */}
          <AnimatePresence>
            {isLoading && (
              <motion.div 
                className="flex justify-start"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex gap-3 max-w-[85%]">
                  <motion.div 
                    className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-secondary to-muted flex items-center justify-center shadow-lg"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  >
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    >
                      <Bot className="w-5 h-5" />
                    </motion.div>
                  </motion.div>
                  <Card className="bg-gradient-to-br from-muted/50 to-background border border-border/50 backdrop-blur-sm shadow-lg">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        >
                          <Loader2 className="w-4 h-4 text-primary" />
                        </motion.div>
                        <span className="text-sm text-muted-foreground">AI is thinking...</span>
                        <motion.div 
                          className="flex gap-1"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.5 }}
                        >
                          {[...Array(3)].map((_, i) => (
                            <motion.div
                              key={i}
                              className="w-1 h-1 bg-primary rounded-full"
                              animate={{ 
                                scale: [1, 1.5, 1],
                                opacity: [0.5, 1, 0.5]
                              }}
                              transition={{
                                duration: 1,
                                repeat: Infinity,
                                delay: i * 0.2
                              }}
                            />
                          ))}
                        </motion.div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </ScrollArea>

      {/* Input Area */}
      <motion.div 
        className="p-4 border-t bg-gradient-to-r from-background via-primary/5 to-background"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Input
              ref={inputRef}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={`Ask about ${chatModes.find(m => m.value === chatMode)?.label.toLowerCase()}...`}
              disabled={isLoading}
              className="pr-12 py-3 bg-background/50 backdrop-blur-sm border-primary/20 focus:border-primary/40 transition-all duration-300 rounded-xl"
            />
            <motion.div
              className="absolute right-3 top-1/2 transform -translate-y-1/2"
              animate={{ scale: inputMessage.trim() ? 1.1 : 1 }}
              transition={{ duration: 0.2 }}
            >
              <Sparkles className={`w-4 h-4 transition-colors ${
                inputMessage.trim() ? 'text-primary' : 'text-muted-foreground'
              }`} />
            </motion.div>
          </div>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || isLoading}
              size="icon"
              className="h-12 w-12 rounded-xl bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-700 shadow-lg shadow-primary/25 transition-all duration-300"
            >
              <AnimatePresence mode="wait">
                {isLoading ? (
                  <motion.div
                    key="loading"
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: 180 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Loader2 className="w-5 h-5 animate-spin" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="send"
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: 180 }}
                    transition={{ duration: 0.3 }}
                    whileHover={{ x: 2 }}
                  >
                    <Send className="w-5 h-5" />
                  </motion.div>
                )}
              </AnimatePresence>
            </Button>
          </motion.div>
        </div>
        
        <motion.div 
          className="text-xs text-muted-foreground mt-3 text-center flex items-center justify-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <Sparkles className="w-3 h-3" />
          <span>Powered by Gemini AI</span>
          <span>•</span>
          <span>Press Enter to send</span>
          <Zap className="w-3 h-3" />
        </motion.div>
      </motion.div>
    </div>
  );
};

export default ChatInterface;