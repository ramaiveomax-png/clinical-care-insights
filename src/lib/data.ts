import { type Experiment } from './types';

export async function getExperiments(): Promise<Experiment[]> {
  try {
    const response = await fetch('https://clinicalcareinsights.app.n8n.cloud/webhook-test/ebd693e7-262a-4503-b615-0c74f7f8b0a7');
    if (!response.ok) {
      console.error(`API Error: ${response.status}`);
      return []; // Return empty array on error
    }
    const data = await response.json();
    // Assuming the API returns an array of experiments directly
    return data as Experiment[];
  } catch (error) {
    console.error("Failed to fetch experiments:", error);
    // In case of a network error or JSON parsing error, return an empty array.
    return [];
  }
}
