
import { Job, Application, User, ApplicationWithDetails, Education, Experience, Interview, CompanyProfile, SalaryData, SalaryByLocation, SalaryByExperience, SalaryTrend, SkillAssessment, ApplicationWithJob, Skill } from './types';
import { v4 as uuidv4 } from 'uuid';

// Initialize mock data when the application first runs
const initializeMockData = () => {
  console.log("Initializing mock data...");
  
  // Create sample users including admin
  if (!localStorage.getItem('users')) {
    console.log("Creating mock users...");
    const adminUser: User = {
      id: 'admin-1',
      name: 'Admin User',
      email: 'admin@jobfinder.com',
      password: 'admin123',
      phone: '555-123-4567',
      location: 'San Francisco, CA',
      bio: 'Job platform administrator with experience in HR and tech management.',
      skills: ['Management', 'HR', 'Communication', 'JavaScript', 'React'],
      experience: [
        {
          id: uuidv4(),
          company: 'TechRecruit Inc.',
          position: 'HR Manager',
          startDate: '2020-01-01',
          endDate: undefined,
          current: true,
          description: 'Managing the recruitment process and HR operations',
        }
      ],
      education: [
        {
          id: uuidv4(),
          institution: 'Stanford University',
          degree: 'Master',
          field: 'Human Resources Management',
          startDate: '2015-09-01',
          endDate: '2017-06-30',
          current: false,
        }
      ],
      isAdmin: true
    };

    const regularUsers: User[] = [
      {
        id: 'user-1',
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        phone: '555-987-6543',
        location: 'New York, NY',
        bio: 'Full stack developer with 5 years of experience building web applications.',
        skills: ['JavaScript', 'React', 'Node.js', 'TypeScript', 'MongoDB'],
        experience: [
          {
            id: uuidv4(),
            company: 'Tech Solutions Inc.',
            position: 'Senior Developer',
            startDate: '2021-03-15',
            endDate: undefined,
            current: true,
            description: 'Leading front-end development for enterprise applications',
          },
          {
            id: uuidv4(),
            company: 'WebDev Agency',
            position: 'Junior Developer',
            startDate: '2018-05-10',
            endDate: '2021-03-01',
            current: false,
            description: 'Developed websites and web applications for clients',
          }
        ],
        education: [
          {
            id: uuidv4(),
            institution: 'NYU',
            degree: 'Bachelor',
            field: 'Computer Science',
            startDate: '2014-09-01',
            endDate: '2018-05-30',
            current: false,
          }
        ]
      },
      {
        id: 'user-2',
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'password123',
        phone: '555-555-5555',
        location: 'Austin, TX',
        bio: 'UX/UI designer with a passion for creating intuitive user experiences.',
        skills: ['UI/UX Design', 'Figma', 'Sketch', 'User Research', 'Prototyping'],
        experience: [
          {
            id: uuidv4(),
            company: 'Creative Design Studio',
            position: 'Senior UX Designer',
            startDate: '2019-06-01',
            endDate: undefined,
            current: true,
            description: 'Leading UX design for mobile and web applications',
          }
        ],
        education: [
          {
            id: uuidv4(),
            institution: 'RISD',
            degree: 'Bachelor',
            field: 'Graphic Design',
            startDate: '2013-09-01',
            endDate: '2017-05-30',
            current: false,
          }
        ]
      }
    ];

    const allUsers = [adminUser, ...regularUsers];
    localStorage.setItem('users', JSON.stringify(allUsers));
    console.log("Mock users created:", allUsers.length);
  }
    
  // Create mock jobs
  if (!localStorage.getItem('jobs')) {
    console.log("Creating mock jobs...");
    const mockJobs: Job[] = [
      {
        id: 'job-1',
        title: 'Senior Frontend Developer',
        company: 'TechCorp',
        location: 'Remote',
        type: 'Full-time',
        salary: '$120,000 - $150,000',
        description: 'We are looking for an experienced Frontend Developer to join our team. You\'ll be responsible for building user interfaces for our enterprise applications.',
        requirements: [
          'Proficient in React, TypeScript, and modern JavaScript',
          '5+ years of experience in frontend development',
          'Experience with state management libraries (Redux, Zustand)',
          'Understanding of UI/UX principles',
          'Good communication skills and ability to work in a team'
        ],
        postedDate: '2023-06-10',
        companyLogo: '/placeholder.svg',
      },
      {
        id: 'job-2',
        title: 'Backend Developer',
        company: 'DataInnovate',
        location: 'New York, NY',
        type: 'Full-time',
        salary: '$110,000 - $140,000',
        description: 'Join our backend team to develop and maintain high-performance RESTful APIs and services.',
        requirements: [
          'Proficient in Node.js or Python',
          'Experience with databases (MongoDB, PostgreSQL)',
          'Understanding of API design principles',
          'Knowledge of cloud services (AWS, Azure)',
          'Good problem-solving skills'
        ],
        postedDate: '2023-06-08',
        companyLogo: '/placeholder.svg',
      },
      {
        id: 'job-3',
        title: 'UX/UI Designer',
        company: 'Creative Solutions',
        location: 'San Francisco, CA',
        type: 'Full-time',
        salary: '$90,000 - $120,000',
        description: 'We\'re looking for a talented UX/UI Designer to create beautiful, intuitive interfaces for our clients.',
        requirements: [
          'Proficient in design tools (Figma, Sketch)',
          'Portfolio showing UI design projects',
          'Experience with user research and testing',
          'Understanding of design systems',
          'Good communication skills'
        ],
        postedDate: '2023-06-05',
        companyLogo: '/placeholder.svg',
      },
      {
        id: 'job-4',
        title: 'DevOps Engineer',
        company: 'Cloud Systems',
        location: 'Remote',
        type: 'Contract',
        salary: '$90/hour',
        description: 'Looking for a DevOps Engineer to help us build and maintain our cloud infrastructure.',
        requirements: [
          'Experience with AWS or Azure',
          'Knowledge of containerization (Docker, Kubernetes)',
          'CI/CD pipeline setup and maintenance',
          'Infrastructure as Code (Terraform, CloudFormation)',
          'Monitoring and logging setup'
        ],
        postedDate: '2023-06-03',
        companyLogo: '/placeholder.svg',
      },
      {
        id: 'job-5',
        title: 'Data Scientist',
        company: 'Analytics Pros',
        location: 'Boston, MA',
        type: 'Full-time',
        salary: '$130,000 - $160,000',
        description: 'Join our data science team to build predictive models and derive insights from large datasets.',
        requirements: [
          'Strong background in statistics and mathematics',
          'Experience with Python and data science libraries',
          'Knowledge of machine learning algorithms',
          'Familiarity with big data technologies',
          'Good data visualization skills'
        ],
        postedDate: '2023-06-01',
        companyLogo: '/placeholder.svg',
      }
    ];
    
    localStorage.setItem('jobs', JSON.stringify(mockJobs));
    console.log("Mock jobs created:", mockJobs.length);
  }
  
  // Create sample applications
  if (!localStorage.getItem('applications')) {
    console.log("Creating mock applications...");
    const mockApplications: Application[] = [
      {
        id: 'app-1',
        jobId: 'job-1',
        userId: 'user-1',
        status: 'Pending',
        appliedDate: '2023-06-12',
        reviewedDate: undefined,
        coverLetter: 'I believe my experience with React and TypeScript makes me a great fit for this position...',
      },
      {
        id: 'app-2',
        jobId: 'job-3',
        userId: 'user-2',
        status: 'Reviewed',
        appliedDate: '2023-06-10',
        reviewedDate: '2023-06-15',
        coverLetter: 'With my background in UX design and user research, I am excited about this opportunity...',
      },
      {
        id: 'app-3',
        jobId: 'job-2',
        userId: 'user-1',
        status: 'Accepted',
        appliedDate: '2023-06-07',
        reviewedDate: '2023-06-12',
        coverLetter: 'My experience building RESTful APIs and working with MongoDB would be valuable in this role...',
      }
    ];
    
    localStorage.setItem('applications', JSON.stringify(mockApplications));
    console.log("Mock applications created:", mockApplications.length);
  }

  // Initialize companies if they don't exist
  if (!localStorage.getItem('companies')) {
    const companies: CompanyProfile[] = [
      {
        id: 'company-1',
        name: 'TechCorp',
        description: 'A leading technology company specializing in innovative solutions.',
        headquarters: 'San Francisco, CA',
        website: 'https://techcorp.example.com',
        industry: 'Technology',
        size: '1000-5000 employees',
        about: 'Founded in 2005, TechCorp has been at the forefront of technological innovation for over a decade.',
        mission: 'To create technology that makes the world more efficient, connected, and secure.',
        culture: 'We value collaboration, innovation, and continuous learning. Our diverse team works in an inclusive environment where all ideas are welcome.',
        workLifeBalance: 'We offer flexible work arrangements, generous PTO policies, and encourage employees to maintain a healthy work-life balance.',
        leadership: [
          { name: 'Sarah Johnson', position: 'CEO' },
          { name: 'Michael Lee', position: 'CTO' },
          { name: 'Rachel Green', position: 'COO' }
        ],
        benefits: [
          { title: 'Health Insurance', description: 'Comprehensive medical, dental, and vision coverage' },
          { title: 'Remote Work Options', description: 'Flexible work-from-home policies' },
          { title: 'Professional Development', description: '$5,000 annual learning budget for each employee' },
          { title: 'Retirement Plan', description: '401(k) matching up to 6% of salary' }
        ]
      },
      {
        id: 'company-2',
        name: 'DataInnovate',
        description: 'Specializing in data analytics and business intelligence solutions.',
        headquarters: 'New York, NY',
        website: 'https://datainnovate.example.com',
        industry: 'Data Analytics',
        size: '500-1000 employees',
        about: 'DataInnovate helps businesses make better decisions through advanced data analysis and visualization.',
        mission: 'To transform raw data into actionable insights that drive business growth.',
        culture: 'We are a data-driven organization that embraces critical thinking and creative problem-solving.',
        workLifeBalance: 'We value results over hours worked and support our team members in achieving their personal and professional goals.',
        leadership: [
          { name: 'David Wong', position: 'CEO' },
          { name: 'Priya Patel', position: 'Chief Data Officer' },
          { name: 'James Wilson', position: 'VP of Engineering' }
        ],
        benefits: [
          { title: 'Unlimited PTO', description: 'Take time off when you need it' },
          { title: 'Wellness Program', description: 'Monthly wellness stipend and company-wide fitness challenges' },
          { title: 'Parental Leave', description: '16 weeks of paid parental leave for all new parents' },
          { title: 'Tuition Reimbursement', description: 'Full tuition coverage for relevant degrees and certifications' }
        ]
      }
    ];
    localStorage.setItem('companies', JSON.stringify(companies));
  }

  // Initialize interviews if they don't exist
  if (!localStorage.getItem('interviews')) {
    const interviews: Interview[] = [
      {
        id: 'interview-1',
        applicationId: 'app-1',
        jobId: 'job-1',
        userId: 'user-1',
        dateTime: '2024-06-15T14:00:00Z',
        duration: 60,
        location: 'Video Call',
        status: 'Scheduled',
        interviewerName: 'Alex Johnson',
        interviewerEmail: 'alex.johnson@techcorp.example.com',
        meetingLink: 'https://meet.example.com/interview-1',
        notes: 'Prepare to discuss experience with React and TypeScript'
      },
      {
        id: 'interview-2',
        applicationId: 'app-2',
        jobId: 'job-3',
        userId: 'user-2',
        dateTime: '2024-06-20T10:30:00Z',
        duration: 45,
        location: 'Phone Call',
        status: 'Scheduled',
        interviewerName: 'Lisa Brown',
        interviewerEmail: 'lisa.brown@creativesolutions.example.com',
        notes: 'Portfolio review and discussion of design process'
      }
    ];
    localStorage.setItem('interviews', JSON.stringify(interviews));
  }

  // Initialize salary data if it doesn't exist
  if (!localStorage.getItem('salaryData')) {
    const salaryData: SalaryData[] = [
      { position: 'Frontend Developer', median: 95000, min: 75000, max: 130000, currency: 'USD' },
      { position: 'Backend Developer', median: 105000, min: 80000, max: 140000, currency: 'USD' },
      { position: 'Full Stack Developer', median: 110000, min: 85000, max: 145000, currency: 'USD' },
      { position: 'UX/UI Designer', median: 90000, min: 70000, max: 120000, currency: 'USD' },
      { position: 'DevOps Engineer', median: 115000, min: 90000, max: 150000, currency: 'USD' },
      { position: 'Data Scientist', median: 120000, min: 95000, max: 160000, currency: 'USD' },
      { position: 'Product Manager', median: 125000, min: 100000, max: 170000, currency: 'USD' }
    ];
    localStorage.setItem('salaryData', JSON.stringify(salaryData));
  }

  // Initialize salary by location if it doesn't exist
  if (!localStorage.getItem('salaryByLocation')) {
    const salaryByLocation: SalaryByLocation[] = [
      { location: 'San Francisco', value: 130000, currency: 'USD' },
      { location: 'New York', value: 125000, currency: 'USD' },
      { location: 'Seattle', value: 120000, currency: 'USD' },
      { location: 'Austin', value: 105000, currency: 'USD' },
      { location: 'Chicago', value: 100000, currency: 'USD' },
      { location: 'Denver', value: 95000, currency: 'USD' },
      { location: 'Atlanta', value: 90000, currency: 'USD' }
    ];
    localStorage.setItem('salaryByLocation', JSON.stringify(salaryByLocation));
  }

  // Initialize salary by experience if it doesn't exist
  if (!localStorage.getItem('salaryByExperience')) {
    const salaryByExperience: SalaryByExperience[] = [
      { experience: '0-1 years', value: 75000, currency: 'USD' },
      { experience: '1-3 years', value: 90000, currency: 'USD' },
      { experience: '3-5 years', value: 110000, currency: 'USD' },
      { experience: '5-7 years', value: 130000, currency: 'USD' },
      { experience: '7-10 years', value: 150000, currency: 'USD' },
      { experience: '10+ years', value: 180000, currency: 'USD' }
    ];
    localStorage.setItem('salaryByExperience', JSON.stringify(salaryByExperience));
  }

  // Initialize salary trends if they don't exist
  if (!localStorage.getItem('salaryTrends')) {
    const salaryTrends: SalaryTrend[] = [
      { year: 2018, value: 90000, currency: 'USD' },
      { year: 2019, value: 95000, currency: 'USD' },
      { year: 2020, value: 99000, currency: 'USD' },
      { year: 2021, value: 105000, currency: 'USD' },
      { year: 2022, value: 112000, currency: 'USD' },
      { year: 2023, value: 120000, currency: 'USD' },
      { year: 2024, value: 125000, currency: 'USD' }
    ];
    localStorage.setItem('salaryTrends', JSON.stringify(salaryTrends));
  }

  // Initialize skill assessments if they don't exist
  if (!localStorage.getItem('skillAssessments')) {
    const skillAssessments: SkillAssessment[] = [];
    localStorage.setItem('skillAssessments', JSON.stringify(skillAssessments));
  }
};

// Call this when the app starts - Force initialization on every page load for the demo
initializeMockData();

// Function to simulate checking if a user is an admin
export const isAdmin = (): boolean => {
  const user = localStorage.getItem('user');
  if (user) {
    const parsedUser = JSON.parse(user);
    return parsedUser?.isAdmin === true;
  }
  return false;
};

// Function to set admin status (for testing purposes)
export const setAdmin = (status: boolean): void => {
  const user = localStorage.getItem('user');
  if (user) {
    const parsedUser = JSON.parse(user);
    parsedUser.isAdmin = status;
    localStorage.setItem('user', JSON.stringify(parsedUser));
  }
};

// Function to simulate user login
export const login = (email: string, password: string): boolean => {
  console.log("Attempting login for:", email);
  
  // Force initialization of mock data
  initializeMockData();
  
  // In a real app, you would validate against a server
  const users = localStorage.getItem('users');
  if (users) {
    const parsedUsers: User[] = JSON.parse(users);
    console.log("Available users:", parsedUsers.map(u => u.email));
    
    const foundUser = parsedUsers.find(u => u.email === email && u.password === password);
    
    if (foundUser) {
      console.log("Login successful for:", email);
      // Don't store password in the session
      const { password: _, ...userWithoutPassword } = foundUser;
      localStorage.setItem('user', JSON.stringify(userWithoutPassword));
      return true;
    }
  }
  console.log("Login failed for:", email);
  return false;
};

// Function to simulate user signup
export const signup = (name: string, email: string, password: string): boolean => {
  console.log("Attempting signup for:", email);
  
  // Force initialization of mock data
  initializeMockData();
  
  const users = localStorage.getItem('users');
  const parsedUsers: User[] = users ? JSON.parse(users) : [];
  
  // Check if user already exists
  if (parsedUsers.some(u => u.email === email)) {
    console.log("Signup failed: Email already exists");
    return false;
  }
  
  const newUser: User = {
    id: uuidv4(),
    name,
    email,
    password,
    skills: [],
    experience: [],
    education: []
  };
  
  parsedUsers.push(newUser);
  localStorage.setItem('users', JSON.stringify(parsedUsers));
  
  // Log the user in after signup
  const { password: _, ...userWithoutPassword } = newUser;
  localStorage.setItem('user', JSON.stringify(userWithoutPassword));
  console.log("Signup successful for:", email);
  
  return true;
};

// Function to get user by id
export const getUserById = (id: string): User | null => {
  const users = localStorage.getItem('users');
  if (!users) return null;
  
  const parsedUsers: User[] = JSON.parse(users);
  return parsedUsers.find(u => u.id === id) || null;
};

// Function to create a new user (for admin purposes)
export const createUser = (user: User): void => {
  const users = localStorage.getItem('users');
  const parsedUsers: User[] = users ? JSON.parse(users) : [];
  parsedUsers.push(user);
  localStorage.setItem('users', JSON.stringify(parsedUsers));
};

// Function to simulate user logout
export const logout = (): void => {
  localStorage.removeItem('user');
};

// Function to get the current user
export const getCurrentUser = (): User | null => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

// Function to save the current user (update profile)
export const saveCurrentUser = (user: User): void => {
  localStorage.setItem('user', JSON.stringify(user));
  
  // Also update the users array
  const users = localStorage.getItem('users');
  if (users) {
    const parsedUsers: User[] = JSON.parse(users);
    const updatedUsers = parsedUsers.map(u => u.id === user.id ? { ...u, ...user, password: u.password } : u);
    localStorage.setItem('users', JSON.stringify(updatedUsers));
  }
};

// Function to add a job
export const addJob = (job: Job): void => {
  const jobs = getJobs();
  jobs.push(job);
  localStorage.setItem('jobs', JSON.stringify(jobs));
};

// Function to get all jobs
export const getJobs = (): Job[] => {
  const jobs = localStorage.getItem('jobs');
  return jobs ? JSON.parse(jobs) : [];
};

// Get a single job by ID
export const getJob = (id: string): Job | null => {
  const jobs = getJobs();
  return jobs.find(job => job.id === id) || null;
};

// Get a single job by ID (alias for consistency)
export const getJobById = (id: string): Job | null => {
  return getJob(id);
};

// Update an existing job
export const updateJob = (job: Job): void => {
  const jobs = getJobs();
  const updatedJobs = jobs.map(j => j.id === job.id ? job : j);
  localStorage.setItem('jobs', JSON.stringify(updatedJobs));
};

// Function to search jobs
export const searchJobs = (query: string): Job[] => {
  const jobs = getJobs();
  const lowerQuery = query.toLowerCase();
  
  return jobs.filter(job => 
    job.title.toLowerCase().includes(lowerQuery) ||
    job.company.toLowerCase().includes(lowerQuery) ||
    job.description.toLowerCase().includes(lowerQuery) ||
    job.location.toLowerCase().includes(lowerQuery) ||
    job.requirements.some(req => req.toLowerCase().includes(lowerQuery))
  );
};

// Function to add an application
export const addApplication = (application: Application): void => {
  const applications = getApplications();
  applications.push(application);
  localStorage.setItem('applications', JSON.stringify(applications));
};

// Submit an application
export const submitApplication = (applicationData: { jobId: string, userId: string, coverLetter?: string }): void => {
  const application: Application = {
    id: uuidv4(),
    jobId: applicationData.jobId,
    userId: applicationData.userId,
    status: 'Pending',
    appliedDate: new Date().toISOString(),
    coverLetter: applicationData.coverLetter,
  };
  
  addApplication(application);
};

// Function to get applications for a specific user with job details
export const getUserApplicationsWithJobs = (userId: string): ApplicationWithJob[] => {
  const applications = getUserApplications(userId);
  const jobs = getJobs();
  
  return applications.map(app => {
    const job = jobs.find(j => j.id === app.jobId) || null;
    
    if (!job) {
      return null;
    }
    
    return {
      ...app,
      job
    };
  }).filter((app): app is ApplicationWithJob => app !== null);
};

// Company-related functions
export const getCompanyProfile = (id: string): CompanyProfile | null => {
  const companies = localStorage.getItem('companies');
  if (!companies) return null;
  
  const parsedCompanies: CompanyProfile[] = JSON.parse(companies);
  return parsedCompanies.find(company => company.id === id) || null;
};

export const getCompanyJobs = (companyId: string): Job[] => {
  const jobs = getJobs();
  const companyName = getCompanyProfile(companyId)?.name;
  
  if (!companyName) return [];
  
  return jobs.filter(job => job.company === companyName);
};

// Interview scheduling functions
export const scheduleInterview = (interview: Omit<Interview, 'id'>): Interview => {
  const newInterview: Interview = {
    ...interview,
    id: uuidv4()
  };
  
  const interviews = getInterviews();
  interviews.push(newInterview);
  localStorage.setItem('interviews', JSON.stringify(interviews));
  
  return newInterview;
};

export const getInterviews = (): Interview[] => {
  const interviews = localStorage.getItem('interviews');
  return interviews ? JSON.parse(interviews) : [];
};

export const getUserInterviews = (userId: string): Interview[] => {
  const interviews = getInterviews();
  return interviews.filter(interview => interview.userId === userId);
};

export const updateInterview = (interview: Interview): void => {
  const interviews = getInterviews();
  const updatedInterviews = interviews.map(i => i.id === interview.id ? interview : i);
  localStorage.setItem('interviews', JSON.stringify(updatedInterviews));
};

// Salary data functions
export const getSalaryData = (): SalaryData[] => {
  const salaryData = localStorage.getItem('salaryData');
  return salaryData ? JSON.parse(salaryData) : [];
};

export const getSalaryByLocation = (): SalaryByLocation[] => {
  const salaryByLocation = localStorage.getItem('salaryByLocation');
  return salaryByLocation ? JSON.parse(salaryByLocation) : [];
};

export const getSalaryByExperience = (): SalaryByExperience[] => {
  const salaryByExperience = localStorage.getItem('salaryByExperience');
  return salaryByExperience ? JSON.parse(salaryByExperience) : [];
};

export const getSalaryTrends = (): SalaryTrend[] => {
  const salaryTrends = localStorage.getItem('salaryTrends');
  return salaryTrends ? JSON.parse(salaryTrends) : [];
};

// Skills assessment functions
export const getSkillAssessments = (userId: string): SkillAssessment[] => {
  const skillAssessments = localStorage.getItem('skillAssessments');
  const parsedAssessments: SkillAssessment[] = skillAssessments ? JSON.parse(skillAssessments) : [];
  return parsedAssessments.filter(assessment => assessment.userId === userId);
};

export const submitAssessmentResult = (assessment: Omit<SkillAssessment, 'id'>): SkillAssessment => {
  const newAssessment: SkillAssessment = {
    ...assessment,
    id: uuidv4()
  };
  
  const skillAssessments = localStorage.getItem('skillAssessments');
  const parsedAssessments: SkillAssessment[] = skillAssessments ? JSON.parse(skillAssessments) : [];
  parsedAssessments.push(newAssessment);
  localStorage.setItem('skillAssessments', JSON.stringify(parsedAssessments));
  
  return newAssessment;
};

// Ensure these necessary functions are available
export const getApplications = (): Application[] => {
  const applications = localStorage.getItem('applications');
  return applications ? JSON.parse(applications) : [];
};

export const getUserApplications = (userId: string): Application[] => {
  const applications = getApplications();
  return applications.filter(app => app.userId === userId);
};

// These functions are duplicated, removing them since they're already defined above
/* 
export const addApplication = (application: Application): void => {
  const applications = getApplications();
  applications.push(application);
  localStorage.setItem('applications', JSON.stringify(applications));
};

export const submitApplication = (applicationData: { jobId: string, userId: string, coverLetter?: string }): void => {
  const application: Application = {
    id: uuidv4(),
    jobId: applicationData.jobId,
    userId: applicationData.userId,
    status: 'Pending',
    appliedDate: new Date().toISOString(),
    coverLetter: applicationData.coverLetter,
  };
  
  addApplication(application);
};
*/

export const updateApplicationStatus = (applicationId: string, status: Application['status']): void => {
  const applications = getApplications();
  const updatedApplications = applications.map(app =>
    app.id === applicationId ? { 
      ...app, 
      status, 
      reviewedDate: status !== 'Pending' ? new Date().toISOString() : undefined 
    } : app
  );
  localStorage.setItem('applications', JSON.stringify(updatedApplications));
};

export const getApplicationDetails = (): ApplicationWithDetails[] => {
  const applications = getApplications();
  const jobs = getJobs();
  const users = localStorage.getItem('users');
  const parsedUsers: User[] = users ? JSON.parse(users) : [];
  
  return applications.map(app => {
    const job = jobs.find(j => j.id === app.jobId) || null;
    const user = parsedUsers.find(u => u.id === app.userId) || null;
    
    if (!job || !user) {
      return null;
    }
    
    return {
      ...app,
      job,
      user
    };
  }).filter((app): app is ApplicationWithDetails => app !== null);
};

// CV Analysis Skills Definitions 
// Predefined set of skills keywords to look for in CVs
const skillKeywords = {
  "JavaScript": [/javascript/i, /js/i],
  "React": [/react/i, /react\.js/i],
  "Angular": [/angular/i],
  "Vue.js": [/vue\.js/i, /vue/i],
  "Node.js": [/node\.js/i, /node/i],
  "HTML": [/html/i, /html5/i],
  "CSS": [/css/i, /css3/i, /scss/i, /sass/i],
  "Python": [/python/i],
  "Java": [/\bjava\b/i],
  "C++": [/c\+\+/i],
  "C#": [/c#/i, /csharp/i],
  "SQL": [/sql/i, /mysql/i, /postgresql/i],
  "MongoDB": [/mongodb/i, /mongo/i],
  "AWS": [/aws/i, /amazon web services/i],
  "Azure": [/azure/i, /microsoft azure/i],
  "Google Cloud": [/gcp/i, /google cloud/i],
  "Docker": [/docker/i],
  "Kubernetes": [/kubernetes/i, /k8s/i],
  "Git": [/git/i, /github/i, /gitlab/i],
  "TypeScript": [/typescript/i, /ts/i],
  "PHP": [/php/i],
  "Ruby": [/ruby/i, /ruby on rails/i, /rails/i],
  "Go": [/\bgo\b/i, /golang/i],
  "Rust": [/rust/i],
  "Swift": [/swift/i],
  "Kotlin": [/kotlin/i],
  "Unity": [/unity/i],
  "Unreal Engine": [/unreal/i, /unreal engine/i],
  "UI/UX": [/ui\/ux/i, /user interface/i, /user experience/i]
};

// Function to analyze CV and extract skills
export const getSkillsAnalysis = (text: string): Skill[] => {
  // Array to store detected skills
  const detectedSkills: Skill[] = [];
  
  // Calculate a skill prominence score based on mentions and context
  for (const [skillName, patterns] of Object.entries(skillKeywords)) {
    // Check if the skill is mentioned in the text
    let matches = 0;
    let valueScore = 0;
    
    // Count mentions of each pattern
    for (const pattern of patterns) {
      const matchesForPattern = (text.match(pattern) || []).length;
      matches += matchesForPattern;
    }
    
    if (matches > 0) {
      // Calculate a score based on number of mentions
      // More mentions = higher prominence
      if (matches === 1) {
        valueScore = 40 + Math.random() * 20; // 40-60% for single mention
      } else if (matches === 2) {
        valueScore = 60 + Math.random() * 15; // 60-75% for two mentions
      } else if (matches >= 3) {
        valueScore = 75 + Math.random() * 25; // 75-100% for three or more mentions
      }
      
      // Look for experience phrases near the skill
      const skillContext = 100; // Characters to look around skill mentions
      const experiencePhrases = [
        /years? of experience/i,
        /experienced in/i,
        /proficient in/i,
        /expert in/i,
        /specialized in/i,
        /advanced/i
      ];
      
      for (const pattern of patterns) {
        const regex = new RegExp(`(.{0,${skillContext}}${pattern.source}.{0,${skillContext}})`, 'gi');
        const contextMatches = text.match(regex) || [];
        
        for (const contextMatch of contextMatches) {
          for (const expPhrase of experiencePhrases) {
            if (expPhrase.test(contextMatch)) {
              // Boost the score if experience phrases are found near the skill
              valueScore = Math.min(valueScore + 15, 100);
              break;
            }
          }
        }
      }
      
      // Add to detected skills
      detectedSkills.push({
        name: skillName,
        value: Math.round(valueScore)
      });
    }
  }
  
  // Sort by score descending
  detectedSkills.sort((a, b) => b.value - a.value);
  
  return detectedSkills;
};
