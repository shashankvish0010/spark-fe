// Form response type to avoid naming conflicts with API response types
export interface FormQuestionResponse {
  id: string;
  qId: string;
  ans: string | number | boolean | Date;
} 