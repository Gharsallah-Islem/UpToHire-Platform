
export type User = {
  id: string;
  name: string;
  email: string;
  password?: string; // Optional as we don't always want to include it
  phone?: string;
  location?: string;
  bio?: string;
  skills: string[];
  experience: Experience[];
  education: Education[];
  profileImage?: string;
  resumeUrl?: string;
  isAdmin?: boolean;
};

export type Experience = {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description: string;
};

export type Education = {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate?: string;
  current: boolean;
};

export type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  type: 'Full-time' | 'Part-time' | 'Contract' | 'Internship' | 'Remote';
  salary?: string;
  description: string;
  requirements: string[];
  postedDate: string;
  deadline?: string;
  companyLogo?: string;
  source?: 'Internal' | 'LinkedIn' | 'Glassdoor';
};

export type Application = {
  id: string;
  jobId: string;
  userId: string;
  status: 'Pending' | 'Reviewed' | 'Accepted' | 'Rejected';
  appliedDate: string;
  reviewedDate?: string;
  coverLetter?: string;
  notes?: string;
};

export type ApplicationWithDetails = Application & {
  job: Job;
  user: User;
};

export type ApplicationWithJob = Application & {
  job: Job;
};

export type CompanyProfile = {
  id: string;
  name: string;
  description: string;
  headquarters: string;
  website: string;
  industry: string;
  size: string;
  about: string;
  mission: string;
  culture: string;
  workLifeBalance: string;
  leadership: { name: string; position: string }[];
  benefits: { title: string; description: string }[];
};

export type Interview = {
  id: string;
  applicationId: string;
  jobId: string;
  userId: string;
  dateTime: string;
  duration: number; // in minutes
  location: string;
  status: 'Scheduled' | 'Completed' | 'Canceled';
  notes?: string;
  interviewerName: string;
  interviewerEmail?: string;
  meetingLink?: string;
};

export type SalaryData = {
  position: string;
  median: number;
  min: number;
  max: number;
  currency: string;
};

export type SalaryByLocation = {
  location: string;
  value: number;
  currency: string;
};

export type SalaryByExperience = {
  experience: string;
  value: number;
  currency: string;
};

export type SalaryTrend = {
  year: number;
  value: number;
  currency: string;
};

export type SkillAssessment = {
  id: string;
  userId: string;
  skillName: string;
  score: number;
  maxScore: number;
  completedDate: string;
  feedback?: string;
};

// Add the Skill type used in CV scanning and skill analysis
export type Skill = {
  name: string;
  value: number;
};
