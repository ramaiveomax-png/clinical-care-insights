export interface MCQ {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Experiment {
  id: string;
  class: number;
  subject: "Biology";
  title: string;
  summary: string;
  sections: {
    aim: string;
    materials: string[];
    procedure: string[];
    observation: string[];
    conclusion: string;
  };
  quiz: MCQ[];
}

export interface Progress {
  completed: Record<string, boolean>;
  scores: Record<string, number>;
  updatedAt: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}
