"use client";

import { useState, useEffect } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { type Experiment, type Progress } from '@/lib/types';
import { getExperiments } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { BarChart, CheckCircle, Trash2 } from 'lucide-react';
import { Skeleton } from './ui/skeleton';

const initialProgress: Progress = {
  completed: {},
  scores: {},
  updatedAt: new Date().toISOString(),
};

export default function ProgressSummary() {
  const [progress, setProgress] = useLocalStorage<Progress>('ccilab.v1.progress', initialProgress);
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadExperiments = async () => {
      setIsLoading(true);
      const fetchedExperiments = await getExperiments();
      setExperiments(fetchedExperiments);
      setIsLoading(false);
    };
    loadExperiments();
  }, []);

  const completedCount = Object.values(progress.completed).filter(Boolean).length;
  const totalExperiments = experiments.length;
  const overallPercentage = totalExperiments > 0 ? (completedCount / totalExperiments) * 100 : 0;

  const handleResetProgress = () => {
    setProgress(initialProgress);
  };

  if (isLoading) {
    return (
       <div className="space-y-6">
        <div className="text-center">
            <Skeleton className="h-8 w-1/2 mx-auto" />
            <Skeleton className="h-4 w-3/4 mx-auto mt-2" />
        </div>
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-52 w-full" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="text-center">
        <h2 className="text-3xl font-bold font-headline text-primary">Your Progress</h2>
        <p className="text-muted-foreground mt-2">Keep track of your learning journey.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Overall Completion</CardTitle>
          <CardDescription>You have completed {completedCount} of {totalExperiments} experiments.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="bg-primary/10 p-4 rounded-full">
              <BarChart className="h-8 w-8 text-primary" />
            </div>
            <div className="flex-grow">
              <div className="h-4 w-full bg-secondary rounded-full">
                <div 
                  className="h-4 bg-primary rounded-full transition-all duration-500" 
                  style={{ width: `${overallPercentage}%` }}
                ></div>
              </div>
              <p className="text-right text-sm font-medium mt-1">{Math.round(overallPercentage)}% Complete</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Experiment Scores</CardTitle>
          <CardDescription>Your best score for each completed quiz.</CardDescription>
        </CardHeader>
        <CardContent>
          {totalExperiments > 0 ? (
            <ul className="space-y-4">
              {experiments.map(exp => (
                <li key={exp.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary">
                  <p className="font-medium">{exp.title}</p>
                  {progress.completed[exp.id] ? (
                    <div className="flex items-center gap-2 text-primary font-semibold">
                      <CheckCircle className="h-5 w-5" />
                      <span>{progress.scores[exp.id] || 0} / {exp.quiz.length}</span>
                    </div>
                  ) : (
                    <span className="text-sm text-muted-foreground">Not attempted</span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground text-center">No experiments available.</p>
          )}
        </CardContent>
      </Card>
      
      <div className="text-center">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive">
              <Trash2 className="mr-2 h-4 w-4" /> Reset All Progress
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete all your quiz scores and completion data.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleResetProgress}>Continue</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
