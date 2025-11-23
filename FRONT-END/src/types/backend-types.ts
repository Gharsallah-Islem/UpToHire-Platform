// Backend DTO Types - Match Java backend models exactly

// ============================================
// Resume & Contact Information
// ============================================
export interface ContactInfo {
    name: string;
    email: string;
    phone: string;
    location: string;
}

export interface Resume {
    contactInfo: ContactInfo;
    skills: string[];
    experience: string[];
    education: string[];
    summary: string;
    rawText: string;
}

// ============================================
// Job Models
// ============================================
export interface Job {
    id: string;
    title: string;
    company: string;
    location: string;
    description: string;
    requiredSkills: string[];
    experienceLevel: string;
    salary?: string;
    type?: string; // Full-time, Part-time, Contract, etc.
    postedDate?: string;
    source?: string; // LinkedIn, Indeed, Glassdoor, etc.
    companyLogo?: string;
    requirements?: string[]; // Alias for requiredSkills for compatibility
}

// ============================================
// Digital Footprint Analysis
// ============================================
export interface RepositoryInfo {
    name: string;
    description: string;
    language: string;
    stars: number;
    forks: number;
    lastUpdated: string;
}

export interface LanguageStats {
    [language: string]: number; // Language name -> percentage
}

export interface DigitalFootprint {
    // GitHub Data
    githubUsername?: string;
    totalRepositories?: number;
    totalStars?: number;
    totalForks?: number;
    repositories?: any[];
    languageStats?: { [key: string]: number };
    topSkills?: string[];

    // LinkedIn Data
    linkedinUrl?: string;
    headline?: string;
    connections?: number;
    certifications?: string[];
    endorsements?: string[];

    // Calculated Scores
    activityScore: number;    // 0-100
    diversityScore: number;   // 0-100
    impactScore: number;      // 0-100
    overallFootprintScore: number;     // 0-100

    // Metadata
    status?: string;
    errorMessage?: string;
    lastUpdated?: number;

    // Legacy support
    primaryLanguages?: LanguageStats | null;
    recentActivity?: RepositoryInfo[] | null;
    overallScore?: number;
}

// ============================================
// Job Matching
// ============================================
export interface MatchResult {
    job: Job;
    matchScore: number | null;           // 0-100
    skillScore: number | null;           // 0-100
    semanticScore: number | null;        // 0-100
    githubBoost: number | null;          // Additional percentage from GitHub
    finalScore: number | null;           // matchScore + githubBoost
    matchingSkills: string[] | null;
    missingSkills: string[] | null;
    recommendations: string[] | null;
}

// ============================================
// Bias Detection
// ============================================
export interface BiasIssue {
    category: string;             // GENDER, AGE, RACE, etc.
    severity: string;             // LOW, MEDIUM, HIGH, CRITICAL
    text: string;                 // The problematic text
    reason: string;               // Why it's problematic
    suggestion: string;           // How to fix it
    position: number;             // Character position in text
}

export interface BiasReport {
    jobId: string;
    jobTitle: string;
    overallScore: number;         // 0-100 (100 = no bias)
    totalIssues: number;
    issuesByCategory: {
        [category: string]: number;
    };
    issuesBySeverity: {
        [severity: string]: number;
    };
    issues: BiasIssue[];
    recommendations: string[];
    isCompliant: boolean;
}

// ============================================
// Resume Improvement & ATS Scoring
// ============================================
export interface ImprovementSuggestion {
    severity: string;          // CRITICAL, HIGH, MEDIUM, LOW
    category: string;
    description: string;
    recommendation: string;
}

export interface RewrittenSection {
    sectionType: string;       // EXPERIENCE, SUMMARY, SKILLS, etc.
    originalText: string;
    improvedText: string;
    improvements: string[];
}

export interface ResumeImprovement {
    originalFileName: string;
    language: string;
    suggestions: ImprovementSuggestion[];
    rewrittenSections: RewrittenSection[];
    totalSuggestions: number;
    improvementPotential: number; // 0-100
    timestamp: number;
    status: string;
    errorMessage?: string;
}

export interface ATSScores {
    format: number;      // 0-100
    content: number;     // 0-100
    keywords: number;    // 0-100
    structure: number;   // 0-100
    overall: number;     // 0-100
}

// ============================================
// Comprehensive Analysis (Orchestration)
// ============================================
export interface ComprehensiveAnalysis {
    // Resume Analysis
    resume: Resume | null;
    resumeImprovement?: ResumeImprovement;
    atsScores?: ATSScores;

    // Digital Footprint (if GitHub username provided)
    digitalFootprint?: DigitalFootprint;

    // Job Matches (top N matches)
    topMatches: MatchResult[] | null;

    // Bias Audit for Top Matches
    biasReports: BiasReport[] | null;

    // Overall Metrics
    candidateScore: number;       // 0-100
    marketReadiness: string;      // EXCELLENT, GOOD, FAIR, POOR

    // Insights & Recommendations
    skillGaps: string[] | null;
    careerRecommendations: string[] | null;
    learningPath: string[] | null;

    // Processing Info
    processingTimeMs: number;
    timestamp: string;
}

// ============================================
// Authentication
// ============================================
export interface LoginRequest {
    username: string;
    password: string;
}

export interface RegisterRequest {
    name: string;
    email: string;
    password: string;
    githubUsername?: string;
}

export interface AuthResponse {
    token: string;
    user: User;
}

export interface User {
    id: string;
    name: string;
    email: string;
    githubUsername?: string;
    role: 'USER' | 'ADMIN';
    createdAt: string;
}

// ============================================
// API Response Wrappers
// ============================================
export interface ApiResponse<T> {
    success: boolean;
    data: T;
    message?: string;
    timestamp: string;
}

export interface ApiError {
    success: false;
    error: string;
    message: string;
    timestamp: string;
    path?: string;
}

// ============================================
// User Profile & Authentication
// ============================================
export interface UserProfile {
    id: number;
    username: string;
    email: string;
    githubUsername?: string;
    linkedinUrl?: string;
    role: 'USER' | 'ADMIN';
    createdAt: string;
    lastLogin?: string;
}

export interface UpdateProfileRequest {
    email?: string;
    githubUsername?: string;
    linkedinUrl?: string;
}

export interface UserStats {
    totalApplications: number;
    pendingApplications: number;
    reviewedApplications: number;
    interviewApplications: number;
    hasGithub: boolean;
    hasLinkedin: boolean;
}

// ============================================
// Job Applications
// ============================================
export interface Application {
    id: number;
    jobId: string;
    jobTitle: string;
    jobCompany: string;
    jobLocation: string;
    status: 'PENDING' | 'REVIEWED' | 'INTERVIEW' | 'REJECTED' | 'WITHDRAWN';
    coverLetter?: string;
    appliedAt: string;
    updatedAt?: string;
    matchScore?: number;
    skillMatchScore?: number;
    semanticScore?: number;
}

export interface ApplyJobRequest {
    jobId: string;
    coverLetter?: string;
}

export interface ApplicationStatusResponse {
    hasApplied: boolean;
    status?: string;
    appliedAt?: string;
    applicationId?: number;
}

// ============================================
// Admin Job Management
// ============================================
export interface CreateJobRequest {
    title: string;
    company: string;
    location: string;
    description: string;
    requiredSkills: string[];
    experienceLevel: string;
    salaryRange?: string;
    type?: string;
}

// ============================================
// Pagination
// ============================================
export interface PageRequest {
    page: number;
    size: number;
    sort?: string;
}

export interface PageResponse<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
    first: boolean;
    last: boolean;
}

// ============================================
// CV Analysis Result (for navigation state)
// ============================================
export interface CVAnalysisResult {
    overallScore: number;
    matches: Array<{
        jobId: string;
        matchScore: number;
        skillScore: number;
        semanticScore: number;
    }>;
    recommendations: string[];
}
