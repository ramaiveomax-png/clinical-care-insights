import { type Experiment } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Microscope } from 'lucide-react';

type Props = {
  experiments: Array<{output: Experiment[]}>;
  onSelectExperiment: (experiment: Experiment) => void;
};

export default function ExperimentCatalog({ experiments, onSelectExperiment }: Props) {
  console.log(experiments)
  
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="text-center">
        <h2 className="text-3xl font-bold font-headline text-primary">Welcome to the Lab</h2>
        <p className="text-muted-foreground mt-2">Select an experiment to begin your learning journey.</p>
      </div>
      <div className="grid grid-cols-1 gap-4">
        {experiments[0].output.map((exp) => (
          <Card key={exp.id} className="hover:shadow-md transition-shadow duration-300">
            <div className="p-6 flex justify-between items-start">
              <div>
                <CardTitle className="font-headline mb-2">{exp.title}</CardTitle>
                <CardDescription>{exp.summary}</CardDescription>
              </div>
              <div className="bg-primary/10 p-3 rounded-full">
                 <Microscope className="h-6 w-6 text-primary" />
              </div>
            </div>
            <CardFooter>
              <Button onClick={() => onSelectExperiment(exp)} className="w-full">
                View Experiment <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
