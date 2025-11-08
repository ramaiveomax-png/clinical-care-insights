"use client"
import { type Experiment } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, MessageCircle, Rocket } from 'lucide-react';
import { provideExperimentContextInChat } from '@/ai/flows/provide-experiment-context-in-chat';
import { useToast } from "@/hooks/use-toast";

type Props = {
  experiment: Experiment;
  onBack: () => void;
  onStartQuiz: () => void;
  onAskQuestion: (experiment: Experiment, prefilledMessage: string) => void;
};

const Section = ({ title, content }: { title: string; content: string | string[] }) => {
    // Helper to render content that might be a string or an array of strings
    const renderContent = () => {
        if (Array.isArray(content)) {
            return (
                <ul className="list-decimal pl-5 space-y-2">
                    {content.map((item, index) => <li key={index} className="text-foreground/90">{item}</li>)}
                </ul>
            );
        }
        // If it's a string, we might need to split it if it contains newlines representing list items
        if (typeof content === 'string' && content.includes('\n')) {
             return (
                <ul className="list-decimal pl-5 space-y-2">
                    {content.split('\n').map((item, index) => item.trim() && <li key={index} className="text-foreground/90">{item.trim()}</li>)}
                </ul>
            );
        }
        return <p className="text-foreground/90">{content}</p>;
    }

    return (
        <div className="mb-6">
            <h3 className="text-xl font-semibold mb-2 font-headline text-primary">{title}</h3>
            {renderContent()}
        </div>
    );
};

export default function ExperimentDetail({ experiment, onBack, onStartQuiz, onAskQuestion }: Props) {
  const { toast } = useToast();

  const handleAskQuestionClick = async () => {
    try {
      const { prefilledMessage } = await provideExperimentContextInChat({ experimentId: experiment.title });
      onAskQuestion(experiment, prefilledMessage);
    } catch (error) {
      console.error("Failed to get prefilled message:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not generate a question suggestion. Please try again.",
      });
      onAskQuestion(experiment, `I have a question about the experiment: ${experiment.title}.`);
    }
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      <Button variant="ghost" onClick={onBack} className="mb-2">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Experiments
      </Button>
      <Card className="overflow-hidden">
        <CardHeader className="bg-primary/5">
          <CardTitle className="text-2xl font-bold font-headline">{experiment.title}</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <Section title="Aim" content={experiment.sections.aim} />
          <Section title="Materials Required" content={experiment.sections.materials} />
          <Section title="Procedure" content={experiment.sections.procedure} />
          <Section title="Observation" content={experiment.sections.observation} />
          <Section title="Conclusion" content={experiment.sections.conclusion} />
        </CardContent>
      </Card>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sticky bottom-20 md:bottom-4 bg-background/80 backdrop-blur-sm p-2 rounded-lg">
        <Button onClick={onStartQuiz} size="lg" className="flex-1">
          <Rocket className="mr-2 h-4 w-4" /> Start Quiz
        </Button>
        <Button variant="secondary" onClick={handleAskQuestionClick} size="lg" className="flex-1">
          <MessageCircle className="mr-2 h-4 w-4" /> Ask a Question
        </Button>
      </div>
    </div>
  );
}
