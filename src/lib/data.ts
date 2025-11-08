import { type Experiment } from './types';
import experimentsData from '../content/experiments.json';

// A quick fix for the osmosis question which had a wrong correct answer
const correctedData = experimentsData.map(exp => {
  if (exp.id === 'bio10-osmosis-potato') {
    const q1 = exp.quiz.find(q => q.id === 'q1');
    if (q1 && q1.question.startsWith('Osmosis is movement of water from:')) {
      q1.options = ["High solute to low solute", "Low solute to high solute", "Low water potential to high", "Solid to gas"];
      q1.correctIndex = 1;
      q1.explanation = "Water moves from a region of lower solute concentration (high water potential) to a region of higher solute concentration (low water potential)."
    }
  }
  return exp;
});


export const experiments: Experiment[] = correctedData as Experiment[];
