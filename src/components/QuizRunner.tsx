"use client";

import { useState, useMemo } from 'react';
import { type Experiment, type MCQ, type Progress } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress as ProgressBar } from '@/components/ui/progress';
import { CheckCircle2, XCircle, ArrowRight, RotateCw, PartyPopper } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { summarizeQuizPerformance } from '@/ai/flows/summarize-quiz-performance';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';

type QuizRunnerProps = {
  experiment: Experiment;
  onFinishQuiz: () => void;
};

export default function QuizRunner({ experiment, onFinishQuiz }: QuizRunnerProps) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [userAnswers, setUserAnswers] = useState<(number | null)[]>(new Array(experiment.quiz.length).fill(null));
  const [isFinished, setIsFinished] = useState(false);
  const [finalSummary, setFinalSummary] = useState<string | null>(null);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [progress, setProgress] = useLocalStorage<Progress>('ccilab.v1.progress', { completed: {}, scores: {}, updatedAt: '' });
  const { toast } = useToast();

  const currentQuestion = experiment.quiz[questionIndex];
  const progressValue = (questionIndex / experiment.quiz.length) * 100;

  const handleOptionSelect = (index: number) => {
    if (feedback) return;
    setSelectedOption(index);
  };

  const handleSubmit = () => {
    if (selectedOption === null) return;
    const isCorrect = selectedOption === currentQuestion.correctIndex;
    setFeedback(isCorrect ? 'correct' : 'incorrect');
    const newAnswers = [...userAnswers];
    newAnswers[questionIndex] = selectedOption;
    setUserAnswers(newAnswers);
  };

  const handleNext = () => {
    if (questionIndex < experiment.quiz.length - 1) {
      setQuestionIndex(questionIndex + 1);
      setSelectedOption(null);
      setFeedback(null);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = async () => {
    setIsFinished(true);
    setIsGeneratingSummary(true);
    const score = userAnswers.reduce((acc, answer, i) => {
      return answer === experiment.quiz[i].correctIndex ? acc + 1 : acc;
    }, 0);
    const incorrectQuestions = userAnswers.map((answer, i) => ({ answer, question: experiment.quiz[i] })).filter(item => item.answer !== item.question.correctIndex);

    try {
      const { summary } = await summarizeQuizPerformance({
        score: score,
        totalQuestions: experiment.quiz.length,
        experimentId: experiment.id,
        incorrectQuestions: incorrectQuestions.map(item => item.question.question),
      });
      setFinalSummary(summary);
    } catch (error) {
      console.error("Error generating summary:", error);
      toast({ variant: 'destructive', title: "Could not generate summary." });
      setFinalSummary("Couldn't generate a personalized summary, but great effort!");
    } finally {
      setIsGeneratingSummary(false);
    }

    const existingScore = progress.scores[experiment.id] || 0;
    setProgress({
      completed: { ...progress.completed, [experiment.id]: true },
      scores: { ...progress.scores, [experiment.id]: Math.max(score, existingScore) },
      updatedAt: new Date().toISOString(),
    });
  };

  const restartQuiz = () => {
    setQuestionIndex(0);
    setSelectedOption(null);
    setFeedback(null);
    setUserAnswers(new Array(experiment.quiz.length).fill(null));
    setIsFinished(false);
    setFinalSummary(null);
  }

  const finalScore = useMemo(() => userAnswers.reduce((acc, answer, i) => (answer === experiment.quiz[i].correctIndex ? acc + 1 : acc), 0), [userAnswers, experiment.quiz]);

  if (isFinished) {
    return (
      <Card className="w-full max-w-2xl mx-auto animate-in fade-in duration-500">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-headline">Quiz Complete!</CardTitle>
          <CardDescription>You scored {finalScore} out of {experiment.quiz.length}</CardDescription>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <div className="flex justify-center items-center">
             <PartyPopper className="h-16 w-16 text-primary" />
          </div>
          {isGeneratingSummary ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-3/4 mx-auto" />
              <Skeleton className="h-4 w-1/2 mx-auto" />
              <Skeleton className="h-4 w-2/3 mx-auto" />
            </div>
          ) : (
            <p className="text-center text-lg bg-primary/10 p-4 rounded-lg">{finalSummary}</p>
          )}
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row gap-2">
          <Button onClick={restartQuiz} variant="secondary" className="w-full sm:w-auto"><RotateCw className="mr-2 h-4 w-4" /> Try Again</Button>
          <Button onClick={onFinishQuiz} className="w-full sm:w-auto flex-grow"><ArrowRight className="mr-2 h-4 w-4" />Back to Experiment</Button>
        </CardFooter>
      </Card>
    );
  }
  
  return (
    <div className="w-full max-w-2xl mx-auto space-y-4 animate-in fade-in duration-300">
      <ProgressBar value={progressValue} className="w-full" />
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-xl">{experiment.title}</CardTitle>
          <CardDescription>Question {questionIndex + 1} of {experiment.quiz.length}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-lg font-semibold">{currentQuestion.question}</p>
          <RadioGroup
            value={selectedOption?.toString()}
            onValueChange={(val) => handleOptionSelect(parseInt(val))}
            disabled={!!feedback}
          >
            {currentQuestion.options.map((option, index) => {
              const isSelected = selectedOption === index;
              const isCorrect = index === currentQuestion.correctIndex;
              
              return (
                <div key={index}>
                  <RadioGroupItem value={index.toString()} id={`option-${index}`} className="sr-only" />
                  <Label
                    htmlFor={`option-${index}`}
                    className={cn(
                      "flex items-center p-4 rounded-lg border-2 cursor-pointer transition-all",
                      !feedback && "hover:border-primary",
                      isSelected && !feedback && "border-primary bg-primary/10",
                      feedback && isCorrect && "bg-accent/80 border-green-500 text-accent-foreground",
                      feedback && isSelected && !isCorrect && "bg-destructive/20 border-destructive"
                    )}
                  >
                    {option}
                  </Label>
                </div>
              );
            })}
          </RadioGroup>
          {feedback && (
            <div className={cn(
              "p-4 rounded-lg flex items-center gap-4 animate-in fade-in duration-300",
              feedback === 'correct' ? "bg-accent/80 text-accent-foreground" : "bg-destructive/20 text-destructive-foreground"
            )}>
              {feedback === 'correct' ? <CheckCircle2 /> : <XCircle />}
              <div className="flex-grow">
                <p className="font-bold">{feedback === 'correct' ? 'Correct!' : 'Incorrect.'}</p>
                <p>{currentQuestion.explanation}</p>
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter>
          {feedback ? (
            <Button onClick={handleNext} className="w-full">
              {questionIndex === experiment.quiz.length - 1 ? 'Finish Quiz' : 'Next Question'}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={selectedOption === null} className="w-full">
              Submit
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
