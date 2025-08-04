import { create } from 'zustand';
import { IcpQuestion } from '@/features/icp/calls';
import { FormQuestionResponse } from '@/types/form';

interface FormState {
  // Questions and answers
  questions: IcpQuestion[];
  answers: Record<string, string | number | boolean | Date>;
  currentStep: number;
  isCompleted: boolean;
  isSubmitting: boolean;
  
  // Actions
  setQuestions: (questions: IcpQuestion[]) => void;
  setAnswer: (questionId: string, answer: string | number | boolean | Date) => void;
  setCurrentStep: (step: number) => void;
  nextStep: () => void;
  previousStep: () => void;
  goToStep: (step: number) => void;
  resetForm: () => void;
  setCompleted: (completed: boolean) => void;
  setSubmitting: (submitting: boolean) => void;
  
  // Computed values
  getCurrentQuestion: () => IcpQuestion | null;
  getProgress: () => number;
  isStepAnswered: (step: number) => boolean;
  isLastStep: () => boolean;
  getFormResponses: () => FormQuestionResponse[];
}

export const useFormStore = create<FormState>((set, get) => ({
  // Initial state
  questions: [],
  answers: {},
  currentStep: 0,
  isCompleted: false,
  isSubmitting: false,

  // Actions
  setQuestions: (questions) => set({ questions }),
  
  setAnswer: (questionId, answer) => 
    set((state) => ({
      answers: { ...state.answers, [questionId]: answer }
    })),
  
  setCurrentStep: (step) => set({ currentStep: step }),
  
  nextStep: () => {
    const { currentStep, questions } = get();
    if (currentStep < questions.length - 1) {
      set({ currentStep: currentStep + 1 });
    }
  },
  
  previousStep: () => {
    const { currentStep } = get();
    if (currentStep > 0) {
      set({ currentStep: currentStep - 1 });
    }
  },
  
  goToStep: (step) => {
    const { questions } = get();
    if (step >= 0 && step < questions.length) {
      set({ currentStep: step });
    }
  },
  
  resetForm: () => set({
    answers: {},
    currentStep: 0,
    isCompleted: false,
    isSubmitting: false
  }),
  
  setCompleted: (completed) => set({ isCompleted: completed }),
  
  setSubmitting: (submitting) => set({ isSubmitting: submitting }),

  // Computed values
  getCurrentQuestion: () => {
    const { questions, currentStep } = get();
    return questions[currentStep] || null;
  },
  
  getProgress: () => {
    const { questions, currentStep } = get();
    return questions.length > 0 ? ((currentStep + 1) / questions.length) * 100 : 0;
  },
  
  isStepAnswered: (step) => {
    const { questions, answers } = get();
    const question = questions[step];
    return question ? question.id in answers : false;
  },
  
  isLastStep: () => {
    const { questions, currentStep } = get();
    return currentStep === questions.length - 1;
  },
  
  getFormResponses: () => {
    const { questions, answers } = get();
    return questions
      .filter(q => q.id in answers)
      .map(q => ({
        id: q.id,
        qId: q.id,
        ans: answers[q.id]
      }));
  }
})); 