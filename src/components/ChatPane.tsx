"use client";

import { useState, useRef, useEffect } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { type ChatMessage, type Experiment } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Send, CornerDownLeft, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { answerQuestion } from '@/ai/flows/chat-based-question-answering';
import { safetyGuardrail } from '@/ai/flows/safety-guardrail-for-chat';
import { useToast } from "@/hooks/use-toast";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

type ChatPaneProps = {
  context: {
    experiment: Experiment | null;
    prefilledMessage: string;
  };
  onClearContext: () => void;
};

export default function ChatPane({ context, onClearContext }: ChatPaneProps) {
  const [messages, setMessages] = useLocalStorage<ChatMessage[]>('ccilab.v1.chatHistory', []);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (context.prefilledMessage) {
      setInput(context.prefilledMessage);
      onClearContext();
    }
  }, [context.prefilledMessage, onClearContext]);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', content: input };
    setMessages([...messages, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const { isOnTopic, reason } = await safetyGuardrail({ question: input });

      if (!isOnTopic) {
        const offTopicMessage: ChatMessage = {
          role: 'model',
          content: reason || "Let’s focus on our Class 10 Biology experiments. Would you like help with Photosynthesis, Transpiration, Osmosis, or Respiration?"
        };
        setMessages(prev => [...prev, offTopicMessage]);
        return;
      }

      const { answer } = await answerQuestion({
        question: input,
        experimentContext: context.experiment ? `The user is asking about the experiment: "${context.experiment.title}".` : undefined
      });
      const aiMessage: ChatMessage = { role: 'model', content: answer };
      setMessages(prev => [...prev, aiMessage]);

    } catch (error) {
      console.error("Chat error:", error);
      toast({
        variant: 'destructive',
        title: "Tutor Unavailable",
        description: "I couldn't reach the tutor right now. Please try again.",
      });
      // Remove the user's message if the API fails
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-card border rounded-lg">
      <div className="p-4 border-b text-center">
        <h2 className="text-xl font-headline font-semibold">AI Tutor Chat</h2>
        <p className="text-sm text-muted-foreground">Ask me anything about your experiments!</p>
      </div>
      <ScrollArea className="flex-grow p-4" ref={scrollAreaRef}>
        <div className="space-y-4">
          {messages.length === 0 && (
             <div className="text-center text-muted-foreground p-8">No messages yet. Start the conversation!</div>
          )}
          {messages.map((message, index) => (
            <div
              key={index}
              className={cn(
                "flex items-end gap-2 animate-in fade-in-0 slide-in-from-bottom-4 duration-300",
                message.role === 'user' ? 'justify-end' : 'justify-start'
              )}
            >
              {message.role === 'model' && (
                <Avatar className="h-8 w-8">
                  <AvatarFallback>AI</AvatarFallback>
                </Avatar>
              )}
              <div
                className={cn(
                  "max-w-xs md:max-w-md rounded-lg p-3",
                  message.role === 'user' ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-secondary rounded-bl-none'
                )}
              >
                {message.role === 'model' ? (
                  <div className="prose prose-sm whitespace-pre-wrap">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex items-end gap-2 justify-start">
               <Avatar className="h-8 w-8">
                  <AvatarFallback>AI</AvatarFallback>
                </Avatar>
              <div className="bg-secondary rounded-lg p-3 rounded-bl-none">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse [animation-delay:-0.3s]"></div>
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse [animation-delay:-0.15s]"></div>
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse"></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
      <div className="p-4 border-t bg-background rounded-b-lg">
        <div className="relative">
          <Input
            type="text"
            placeholder="Type your question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={isLoading}
            className="pr-12 h-12"
          />
          <Button
            type="submit"
            size="icon"
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
          <CornerDownLeft className="h-3 w-3" />Press Enter to send. <AlertTriangle className="h-3 w-3 ml-2" />AI can make mistakes. Verify important information.
        </p>
      </div>
    </div>
  );
}
