export interface ResumeResult {
  score: number;
  skills_found: string[];
  suggestions: string[];
  llm_output: {
    skills: string[];
    suggestions: string[];
  };
}