export interface VisualizationConfig {
  type: 'line' | 'bar' | 'pie' | 'stat' | 'table';
  title?: string;
  x_key?: string;
  y_keys: string[];
  data: Record<string, any>[];
}

export interface AIQuestionResponse {
  status: string;
  question: string;
  answer: string;
  sql?: string;
  tables_used: string[];
  evidence: string[];
  confidence: 'high' | 'medium' | 'low';
  data: Record<string, any>[];
  visualization?: VisualizationConfig;
  investigation?: InvestigationResponse;
}

export interface InvestigationStep {
  step_number: number;
  title: string;
  status: 'completed' | 'in_progress' | 'pending';
  detail: string;
}

export interface InvestigationResponse {
  status: string;
  question: string;
  finding: string;
  primary_cause: string;
  contributing_factors: string[];
  confidence: string;
  steps: InvestigationStep[];
  evidence: string[];
  executed_queries: string[];
  tables_analyzed: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  response?: AIQuestionResponse;
  timestamp: string;
}
