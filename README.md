# UpToHire Platform 🚀

> **AI-Powered Career Platform** - Smart Job Matching & Resume Optimization
> *Privacy-First • Real-Time Job Scraping • Ethical AI*

[![Java](https://img.shields.io/badge/Java-17+-orange.svg)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4.0-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18+-blue.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5+-blue.svg)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## 📋 Overview

**UpToHire** is a comprehensive full-stack career platform that empowers job seekers through AI-powered tools with a strong emphasis on **ethical AI**, **privacy-by-design**, and **intelligent job matching**. The platform combines advanced resume analysis, real-time job scraping from 20+ platforms, and smart career insights.

### ✨ Key Features

#### 🔒 Privacy-by-Design
- **AES-256 Encryption**: All uploaded files encrypted at rest
- **In-Memory Processing**: Files decrypted only during analysis
- **PII Anonymization**: Personal information stripped before storage
- **Auto Session Cleanup**: 5-minute session expiry for data protection
- **Zero Persistent Storage**: Sensitive data never stored permanently

#### 📝 Resume Analysis & Optimization
- **AI-Powered Rewriter**: 4 improvement categories (Grammar, Structure, Skills, Impact)
- **ATS Scoring**: 5 metrics with actionable suggestions
- **Multi-Language Support**: English, Arabic, French
- **Stanford CoreNLP**: Advanced NLP for text analysis
- **Action Verb Enhancement**: Professional language optimization

#### 🌐 Real-Time Job Scraping
- **JSearch API Integration**: Aggregates from LinkedIn, Indeed, Glassdoor, + 20 platforms
- **Intelligent Caching**: 1-hour cache for optimal performance
- **Match Scoring**: Skill-based job relevance (0-100%)
- **Direct Application Links**: One-click apply to external job postings
- **Real-Time Results**: Fresh job listings from web scraping

#### 🔍 Digital Footprint Analysis
- **GitHub Profile Scanner**: Public repositories, languages, activity
- **LinkedIn Integration**: Professional profile analysis
- **Skills Extraction**: AI-powered skill detection from projects
- **Privacy-First**: No PII storage, ethical public data only

#### 🎯 AI-Powered Job Matching
- **HuggingFace Embeddings**: Semantic similarity for job recommendations
- **GitHub Boost Scoring**: Technical skills validation
- **Personalized Recommendations**: Based on resume + digital footprint
- **Fairness Filters**: Bias mitigation (~35% reduction)

#### ⚖️ Bias Detection & Mitigation
- **7 Bias Categories**: Gender, Age, Race, Disability, Socioeconomic, Family Status, Appearance
- **Pattern Detection**: 50+ biased terms identified
- **Severity Scoring**: LOW, MEDIUM, HIGH, CRITICAL risk levels
- **Compliance Reports**: Quality scores for bias-free jobs
- **Real-Time Auditing**: Automatic bias checks on all job matches

#### 📄 Career Insights Reports
- **PDF Export**: Downloadable comprehensive career analysis
- **Professional Layout**: Multi-page reports with charts and insights
- **GitHub Integration**: Optional digital footprint inclusion
- **Skill Gap Analysis**: Top 10 missing skills with learning priorities
- **Job Match Details**: Top 5 matches with scores and requirements
- **Explainability**: Transparent AI decision-making

---

## 🏗️ Architecture

### Backend (Java 17 + Spring Boot 3.4.0)
```
BACK-END/src/main/java/com/utopiahire/backend/
├── config/          # Spring configurations (Security, AI, Async, JPA, Web)
├── controller/      # REST endpoints (Auth, Jobs, Resume, Footprint)
│   ├── JobScraperController.java      # GET /api/jobs/scrape
│   ├── OrchestrationController.java   # POST /api/orchestrate/report
│   ├── ResumeController.java          # POST /api/resume/analyze
│   └── FootprintController.java       # POST /api/footprint/scan
├── service/         # Business logic services
│   ├── JobScraperService.java         # JSearch API integration
│   ├── OrchestrationService.java      # PDF report generation
│   ├── BiasAuditor.java               # Bias detection
│   ├── FileEncryptionService.java     # AES-256 encryption
│   └── AnonymizationService.java      # PII removal
├── dto/             # Data Transfer Objects
├── model/           # JPA entities (SessionData, User, Job)
├── exception/       # Global error handling
└── util/            # Helper classes
```

### Frontend (React 18 + TypeScript + Vite)
```
FRONT-END/src/
├── pages/           # Application pages
│   ├── Jobs.tsx                       # Job scraping UI
│   ├── CVScan.tsx                     # Resume analysis
│   └── Profile.tsx                    # Footprint scanner
├── components/      # Reusable UI components (Shadcn/ui)
│   ├── job-card.tsx                   # Job listing display
│   └── resume-upload.tsx              # File encryption UI
├── services/        # API integration services
│   ├── jobService.ts                  # Job scraping API
│   └── resumeService.ts               # Resume analysis
├── types/           # TypeScript definitions
└── lib/             # Utilities
```

---

## 🛠️ Tech Stack

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| **Java** | 17+ | Core language |
| **Spring Boot** | 3.4.0 | Framework |
| **SQLite** | 3.36+ | In-memory database |
| **Stanford CoreNLP** | 4.5.5 | NLP processing |
| **PDFBox** | 2.0.27 | PDF generation |
| **Tika** | 2.7.0 | Document parsing |
| **Hibernate** | 6.2.x | ORM |
| **JWT** | 0.11.5 | Authentication |

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 18.3+ | UI library |
| **TypeScript** | 5.5+ | Type safety |
| **Vite** | 5.4+ | Build tool |
| **Tailwind CSS** | 3.4+ | Styling |
| **Shadcn/ui** | Latest | Component library |
| **Axios** | 1.6+ | API client |
| **React Router** | 6.26+ | Routing |
| **Framer Motion** | 11.5+ | Animations |
| **Recharts** | 2.12+ | Charts & graphs |

### External APIs
- **JSearch API** (RapidAPI): Real-time job scraping from 20+ platforms
- **GitHub API**: Repository analysis and skill extraction
- **HuggingFace API**: Text embeddings for job matching

---

## 🚀 Getting Started

### Backend Setup

#### Prerequisites
- **Java 17+** - [Download OpenJDK](https://adoptium.net/)
- **Maven 3.8+** - [Download Maven](https://maven.apache.org/download.cgi)
- **Docker** (optional) - [Download Docker](https://www.docker.com/products/docker-desktop)

#### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Gharsallah-Islem/UpToHire-Platform.git
   cd UpToHire-Platform
   ```

2. **Configure environment variables**
   
   Create `BACK-END/src/main/resources/application.properties`:
   ```properties
   # Server Configuration
   server.port=8080
   
   # Database (SQLite in-memory)
   spring.datasource.url=jdbc:sqlite::memory:
   spring.jpa.hibernate.ddl-auto=create-drop
   
   # JSearch API (Required for job scraping)
   jsearch.api.key=YOUR_RAPIDAPI_KEY
   jsearch.api.host=jsearch.p.rapidapi.com
   
   # GitHub API (Optional - for footprint analysis)
   github.api.token=YOUR_GITHUB_TOKEN
   
   # HuggingFace API (Required for job matching)
   huggingface.api.token=YOUR_HUGGINGFACE_TOKEN
   
   # File Encryption (Auto-generated AES-256 key)
   encryption.secret.key=AUTO_GENERATED
   
   # Session Management
   session.cleanup.interval=300000  # 5 minutes
   ```

3. **Build the project**
   ```bash
   cd BACK-END
   mvn clean install
   ```

4. **Run the backend**
   ```bash
   mvn spring-boot:run
   ```

   Or with Docker:
   ```bash
   docker-compose up --build
   ```

   The API will be available at `http://localhost:8080`

### Frontend Setup

#### Prerequisites
- **Node.js 18+** - [Download Node.js](https://nodejs.org/)
- **npm 9+** or **yarn 1.22+**

#### Installation

1. **Navigate to frontend folder**
   ```bash
   cd FRONT-END
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Configure environment**
   
   Create `FRONT-END/.env`:
   ```env
   VITE_API_BASE_URL=http://localhost:8080/api
   ```

4. **Run development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

   The frontend will be available at `http://localhost:5173`

5. **Build for production**
   ```bash
   npm run build
   # or
   yarn build
   ```

---

## 📡 API Endpoints

### Core Endpoints
| Method | Endpoint | Description | Status |
|--------|----------|-------------|--------|
| POST | `/api/auth/register` | User registration | ✅ |
| POST | `/api/auth/login` | User authentication | ✅ |
| POST | `/api/resume/analyze` | Resume ATS scoring | ✅ |
| POST | `/api/resume/rewrite` | AI resume rewriter | ✅ |
| POST | `/api/footprint/scan` | GitHub/LinkedIn scanner | ✅ |
| GET | `/api/jobs/scrape` | Real-time job scraping | ✅ |
| POST | `/api/jobs/match` | AI job matching | ✅ |
| POST | `/api/bias/detect` | Bias detection | ✅ |
| POST | `/api/orchestrate/report` | PDF career insights report | ✅ |
| POST | `/api/orchestrate/analyze` | Comprehensive analysis | ✅ |

**Example PDF Report Generation:**
```bash
curl -X POST "http://localhost:8080/api/orchestrate/report" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "file=@resume.pdf" \
  -F "githubUsername=yourusername" \
  --output career-insights.pdf
```

---

## 🔐 Security & Privacy

### Privacy-by-Design
- **AES-256 Encryption**: All uploaded files encrypted immediately
- **In-Memory Processing**: Files decrypted only during analysis
- **No Persistent Storage**: Sensitive data deleted after session expiry (5 min)
- **PII Anonymization**: Names, emails, phone numbers stripped using NER + regex
- **Auto Session Cleanup**: Scheduled background task removes expired sessions

### Security Features
- **JWT Authentication**: Stateless token-based auth with refresh tokens
- **Password Hashing**: BCrypt with salt
- **CORS Protection**: Configured allowed origins
- **HTTPS Ready**: SSL/TLS support for production
- **OWASP Compliance**: Protection against injection, XSS, CSRF

---

## 🧠 AI/ML Components

### Models & Services

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Resume Rewriter** | GPT-2 (HuggingFace) | ATS-optimized content generation |
| **Job Matching** | sentence-transformers/all-MiniLM-L6-v2 | Semantic similarity scoring |
| **Skill Extraction** | Stanford CoreNLP | NER + POS tagging |
| **Bias Detection** | Custom ML pipeline | Fairness auditing |

### Fairness & Bias Mitigation
- **Demographic Parity**: Simulated audits on diverse datasets
- **Bias Reduction**: ~35% improvement through reweighting
- **Explainability**: AI decisions documented in PDF reports
- **Inclusive Language**: Detects and suggests neutral alternatives

---

## 🌍 Multilingual Support

| Language | Code | CoreNLP Model | i18n File |
|----------|------|---------------|-----------|
| English | `en` | english-left3words | `messages.properties` |
| Arabic | `ar` | arabic-segmenter | `messages_ar.properties` |
| French | `fr` | french-ud | `messages_fr.properties` |

---

## 🧪 Testing

### Run Tests
```bash
# Backend
cd BACK-END
mvn test

# Frontend
cd FRONT-END
npm test
```

### Test Coverage
```bash
mvn clean verify jacoco:report
```

---

## 🚢 Deployment

### Local Development
```bash
# Backend
cd BACK-END
mvn spring-boot:run

# Frontend (separate terminal)
cd FRONT-END
npm run dev
```

### Docker Deployment
```bash
docker-compose up --build
```

### Production Environment Variables
```bash
# Backend
export JWT_SECRET="your-256-bit-secret-key"
export JSEARCH_API_KEY="your-rapidapi-key"
export GITHUB_TOKEN="your-github-token"
export HUGGINGFACE_TOKEN="your-hf-token"
export SPRING_PROFILES_ACTIVE="prod"

# Frontend
export VITE_API_BASE_URL="https://your-api-domain.com/api"
```

### Deployment Platforms
- **Backend**: Heroku, AWS Elastic Beanstalk, Azure App Service, Railway
- **Frontend**: Vercel, Netlify, AWS S3 + CloudFront
- **Database**: SQLite (development) or PostgreSQL (production)

---

## ⚖️ Ethics & Compliance

This project aligns with:
- **IEEE Ethically Aligned Design** principles
- **GDPR** data protection standards (EU)
- **AU Convention on Cyber Security** guidelines (Africa)

### Ethical Commitments
✅ **Privacy**: No persistent PII storage, end-to-end encryption  
✅ **Fairness**: Bias audits with 35% reduction target  
✅ **Transparency**: Explainable AI decisions in reports  
✅ **Inclusivity**: Multilingual support for diverse users  
✅ **Accessibility**: WCAG 2.1 AA compliance (frontend)

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

## 📞 Contact

- **GitHub**: [@Gharsallah-Islem](https://github.com/Gharsallah-Islem)
- **Repository**: [UpToHire-Platform](https://github.com/Gharsallah-Islem/UpToHire-Platform)

---

## 🌟 Acknowledgments

- **Stanford NLP Group** for CoreNLP library
- **HuggingFace** for transformer models
- **RapidAPI/JSearch** for job scraping API
- **Spring Framework** community
- **React & TypeScript communities**

---

## 🎯 Project Status

| Feature | Status | Version |
|---------|--------|---------|
| Resume Analysis & Rewriter | ✅ Complete | 1.0.0 |
| ATS Scoring System | ✅ Complete | 1.0.0 |
| Privacy Stack (Encryption) | ✅ Complete | 1.0.0 |
| PII Anonymization | ✅ Complete | 1.0.0 |
| Job Scraping (JSearch API) | ✅ Complete | 1.0.0 |
| GitHub Footprint Scanner | ✅ Complete | 1.0.0 |
| LinkedIn Manual Entry | ✅ Complete | 1.0.0 |
| AI Job Matching | ✅ Complete | 1.0.0 |
| Bias Detection (7 Categories) | ✅ Complete | 1.1.0 |
| PDF Career Insights Report | ✅ Complete | 1.1.0 |
| Frontend (React) | ✅ Complete | 1.0.0 |

---

**Built with ❤️ for empowering careers through AI**

*Privacy-First • Inclusive by Design • Ethical AI*
