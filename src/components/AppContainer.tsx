"use client";

import { useState, useEffect } from 'react';
import { BookOpen, MessageCircle, BarChart2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ExperimentsView from '@/components/ExperimentsView';
import ChatPane from '@/components/ChatPane';
import ProgressSummary from '@/components/ProgressSummary';
import { type Experiment } from '@/lib/types';
import { cn } from '@/lib/utils';

type View = 'experiments' | 'chat' | 'progress';

export default function AppContainer() {
  const [activeTab, setActiveTab] = useState<View>('experiments');
  const [chatContext, setChatContext] = useState<{ experiment: Experiment | null; prefilledMessage: string }>({ experiment: null, prefilledMessage: '' });

  const handleTabChange = (value: string) => {
    setActiveTab(value as View);
  };

  const handleAskQuestion = (experiment: Experiment, prefilledMessage: string) => {
    setChatContext({ experiment, prefilledMessage });
    setActiveTab('chat');
  };

  return (
    <Tabs
      value={activeTab}
      onValueChange={handleTabChange}
      className="flex flex-col flex-grow h-full overflow-hidden"
    >
      <div className="flex-grow overflow-y-auto container mx-auto w-full max-w-screen-sm p-4">
        <TabsContent value="experiments" className="mt-0 data-[state=inactive]:hidden">
          <ExperimentsView onAskQuestion={handleAskQuestion} />
        </TabsContent>
        <TabsContent value="chat" className="mt-0 h-full flex flex-col data-[state=inactive]:hidden">
          <ChatPane context={chatContext} onClearContext={() => setChatContext({ experiment: null, prefilledMessage: '' })} />
        </TabsContent>
        <TabsContent value="progress" className="mt-0 data-[state=inactive]:hidden">
          <ProgressSummary />
        </TabsContent>
      </div>

      <TabsList className="mt-auto flex-shrink-0 h-16 w-full grid grid-cols-3 rounded-none border-t md:relative md:w-auto md:mx-auto md:mb-4 md:rounded-lg md:border bg-card">
        {(['experiments', 'chat', 'progress'] as const).map((tab) => {
          const Icon = {
            experiments: BookOpen,
            chat: MessageCircle,
            progress: BarChart2,
          }[tab];
          const label = tab.charAt(0).toUpperCase() + tab.slice(1);
          return (
            <TabsTrigger
              key={tab}
              value={tab}
              className={cn(
                "h-full text-muted-foreground flex-col gap-1 md:flex-row md:px-4 md:py-2 data-[state=active]:text-primary data-[state=active]:bg-primary/10 md:data-[state=active]:bg-background",
                "transition-colors duration-200"
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </TabsTrigger>
          );
        })}
      </TabsList>
    </Tabs>
  );
}
