import { type Experiment } from './types';

// The local JSON import is no longer the primary source.
// We'll keep the file for reference or fallback, but the app will now fetch from the API.

export async function getExperiments(): Promise<Experiment[]> {
  try {
    const response = await fetch('https://clinicalcareinsights.app.n8n.cloud/webhook-test/ebd693e7-262a-4503-b615-0c74f7f8b0a7');
    if (!response.ok) {
      throw new Error(`Failed to fetch experiments: ${response.statusText}`);
    }
    const data = await response.json();
    
    // The API seems to return the data directly as an array.
    // If it were nested under a key, e.g. { experiments: [...] }, you'd use data.experiments
    return data as Experiment[];
  } catch (error) {
    console.error("Could not fetch experiments from API:", error);
    // Return an empty array or handle the error as appropriate for your app
    return [];
  }
}
