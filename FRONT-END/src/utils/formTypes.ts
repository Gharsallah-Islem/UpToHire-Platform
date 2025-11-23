
import { Experience, Education } from './types';

// Helper function to create a new Experience with required properties
export const createNewExperience = (): Experience => ({
  id: crypto.randomUUID(),
  company: '',
  position: '',
  startDate: '',
  current: false,
  description: ''
});

// Helper function to create a new Education with required properties
export const createNewEducation = (): Education => ({
  id: crypto.randomUUID(),
  institution: '',
  degree: '',
  field: '',
  startDate: '',
  current: false
});

// Function to safely add an experience to an array
export const addExperienceToArray = (experiences: Experience[], newExperience: Experience): Experience[] => {
  return [...experiences, newExperience];
};

// Function to safely add an education to an array
export const addEducationToArray = (educations: Education[], newEducation: Education): Education[] => {
  return [...educations, newEducation];
};
