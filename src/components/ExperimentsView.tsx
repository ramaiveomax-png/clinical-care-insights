"use client";

import { useState } from 'react';
import { type Experiment } from '@/lib/types';
import { experiments } from '@/lib/data';
import ExperimentCatalog from './ExperimentCatalog';
import ExperimentDetail from './ExperimentDetail';
import QuizRunner from './QuizRunner';

type ExperimentsViewProps = {
  onAskQuestion: (experiment: Experiment, prefilledMessage: string) => void;
};

export default function ExperimentsView({ onAskQuestion }: ExperimentsViewProps) {
  const [selectedExperiment, setSelectedExperiment] = useState<Experiment | null>(null);
  const [isQuizzing, setIsQuizzing] = useState(false);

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

  if (isQuizzing && selectedExperiment) {
    return <QuizRunner experiment={selectedExperiment} onFinishQuiz={handleFinishQuiz} />;
  }

  if (selectedExperiment) {
    return <ExperimentDetail experiment={selectedExperiment} onBack={handleBackToList} onStartQuiz={handleStartQuiz} onAskQuestion={onAskQuestion} />;
  }

  return <ExperimentCatalog experiments={experiments} onSelectExperiment={handleSelectExperiment} />;
}
