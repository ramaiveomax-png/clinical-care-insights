"use client";

import { useState, useEffect } from 'react';
import { type Experiment } from '@/lib/types';
import { getExperiments } from '@/lib/data';
import ExperimentCatalog from './ExperimentCatalog';
import ExperimentDetail from './ExperimentDetail';
import QuizRunner from './QuizRunner';
import { Skeleton } from '@/components/ui/skeleton';

type ExperimentsViewProps = {
  onAskQuestion: (experiment: Experiment, prefilledMessage: string) => void;
};

export default function ExperimentsView({ onAskQuestion }: ExperimentsViewProps) {
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedExperiment, setSelectedExperiment] = useState<Experiment | null>(null);
  const [isQuizzing, setIsQuizzing] = useState(false);

  useEffect(() => {
    const loadExperiments = async () => {
      setIsLoading(true);
      const fetchedExperiments = await getExperiments();
      setExperiments(fetchedExperiments);
      setIsLoading(false);
    };
    loadExperiments();
  }, []);

  const handleSelectExperiment = (experiment: Experiment) => {
    setSelectedExperiment(experiment);
    setIsQuizzing(false);
  };

  const handleStartQuiz = () => {
    if (selectedExperiment) {
      setIsQuizzing(true);
    }
  };

  const handleFinishQuiz = () => {
    setIsQuizzing(false);
    // Keep user on the detail page after quiz
  };

  const handleBackToList = () => {
    setSelectedExperiment(null);
    setIsQuizzing(false);
  };

  if (isLoading) {
    return (
        <div className="space-y-6">
            <div className="text-center">
                <Skeleton className="h-8 w-1/2 mx-auto" />
                <Skeleton className="h-4 w-3/4 mx-auto mt-2" />
            </div>
            <div className="grid grid-cols-1 gap-4">
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
            </div>
        </div>
    )
  }

  if (isQuizzing && selectedExperiment) {
    return <QuizRunner experiment={selectedExperiment} onFinishQuiz={handleFinishQuiz} />;
  }

  if (selectedExperiment) {
    return <ExperimentDetail experiment={selectedExperiment} onBack={handleBackToList} onStartQuiz={handleStartQuiz} onAskQuestion={onAskQuestion} />;
  }

  return <ExperimentCatalog experiments={experiments} onSelectExperiment={handleSelectExperiment} />;
}
