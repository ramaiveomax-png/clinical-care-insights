import { type Experiment } from './types';
import experimentsData from './experiments.json';

export async function getExperiments(): Promise<Experiment[]> {
  // Simulate async operation to match component expectations
  return new Promise(resolve => {
    // The data is imported directly from the JSON file.
    // The JSON file should contain an array of Experiment objects.
    resolve(experimentsData as Experiment[]);
  });
}
