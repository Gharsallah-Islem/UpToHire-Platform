import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from "@/components/ui/progress"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import { CheckCircle2, AlertTriangle } from "lucide-react"
import { getCurrentUser, getSkillAssessments, submitAssessmentResult } from '@/utils/localData';
import { SkillAssessment } from '@/utils/types';
import PageTransition from '@/components/layout/PageTransition';

type AssessmentQuestion = {
  question: string;
  options: string[];
  correctAnswer: string;
};

type Assessment = {
  skillName: string;
  questions: AssessmentQuestion[];
};

const SkillsAssessment: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [assessments, setAssessments] = useState<SkillAssessment[]>([]);
  const [currentAssessment, setCurrentAssessment] = useState<Assessment | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]);
  const [assessmentCompleted, setAssessmentCompleted] = useState(false);
  const [userScore, setUserScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentUser, setCurrentUser] = useState(getCurrentUser());
  
  const assessmentData: Assessment[] = [
    {
      skillName: "JavaScript",
      questions: [
        {
          question: "What is the result of '1' + 2 in JavaScript?",
          options: ["3", "12", "Error", "NaN"],
          correctAnswer: "12",
        },
        {
          question: "Which keyword is used to declare a variable in JavaScript?",
          options: ["var", "int", "string", "variable"],
          correctAnswer: "var",
        },
        {
          question: "What does DOM stand for?",
          options: ["Document Object Model", "Data Object Model", "Digital Object Model", "Direct Object Manipulation"],
          correctAnswer: "Document Object Model",
        },
      ],
    },
    {
      skillName: "React",
      questions: [
        {
          question: "What is React primarily used for?",
          options: ["Building user interfaces", "Server-side scripting", "Database management", "Creating animations"],
          correctAnswer: "Building user interfaces",
        },
        {
          question: "What is JSX?",
          options: ["A JavaScript extension", "A React component", "A data structure", "A styling language"],
          correctAnswer: "A JavaScript extension",
        },
        {
          question: "What is the purpose of 'useState' hook in React?",
          options: ["To manage state in functional components", "To handle events", "To fetch data from an API", "To define component styles"],
          correctAnswer: "To manage state in functional components",
        },
      ],
    },
    {
      skillName: "TypeScript",
      questions: [
        {
          question: "What is TypeScript?",
          options: ["A superset of JavaScript", "A subset of JavaScript", "A completely different language", "A JavaScript library"],
          correctAnswer: "A superset of JavaScript",
        },
        {
          question: "Which feature does TypeScript add to JavaScript?",
          options: ["Static typing", "Dynamic typing", "Functional programming", "Object-oriented programming"],
          correctAnswer: "Static typing",
        },
        {
          question: "What is the purpose of interfaces in TypeScript?",
          options: ["To define contracts for objects", "To create React components", "To style web pages", "To manage application state"],
          correctAnswer: "To define contracts for objects",
        },
      ],
    },
  ];
  
  useEffect(() => {
    if (!currentUser) {
      navigate('/auth');
      return;
    }
    
    // Fetch skill assessments for the user
    const userAssessments = getSkillAssessments(currentUser.id);
    setAssessments(userAssessments);
    
    setLoading(false);
  }, [navigate, currentUser]);
  
  const startAssessment = (skillName: string) => {
    const assessment = assessmentData.find((a) => a.skillName === skillName);
    if (assessment) {
      setCurrentAssessment(assessment);
      setCurrentQuestionIndex(0);
      setSelectedAnswers(Array(assessment.questions.length).fill(''));
      setAssessmentCompleted(false);
      setUserScore(0);
    }
  };
  
  const handleAnswerSelect = (answer: string) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestionIndex] = answer;
    setSelectedAnswers(newAnswers);
  };
  
  const handleNextQuestion = () => {
    if (currentQuestionIndex < (currentAssessment?.questions?.length || 0) - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };
  
  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };
  
  const handleSubmit = async () => {
    if (!currentUser) return;
    
    setSubmitting(true);
    
    // Calculate the score based on selected answers
    const score = selectedAnswers.filter(
      (answer, index) => answer === currentAssessment!.questions[index].correctAnswer
    ).length;
    
    const result = submitAssessmentResult({
      userId: currentUser.id,
      skillName: currentAssessment!.skillName,
      score: score,
      maxScore: currentAssessment!.questions.length,
      completedDate: new Date().toISOString(),
      feedback: `You scored ${score} out of ${currentAssessment!.questions.length} questions correctly.`
    });
    
    setSubmitting(false);
    setAssessmentCompleted(true);
    setUserScore(score);
  };
  
  const getAssessmentStatus = (skillName: string) => {
    const assessment = assessments.find((a) => a.skillName === skillName);
    return assessment ? 'Completed' : 'Not Started';
  };
  
  const getAssessmentScore = (skillName: string) => {
    const assessment = assessments.find((a) => a.skillName === skillName);
    return assessment ? assessment.score : 0;
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto pt-24 px-4 pb-12">
          <div className="animate-pulse">
            <div className="h-8 bg-slate-200 rounded w-1/3 mb-4"></div>
            <div className="h-6 bg-slate-200 rounded w-1/4 mb-6"></div>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-40 bg-slate-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <PageTransition>
      <div className="min-h-screen bg-background">
        <Navbar />
        
        <div className="container mx-auto pt-24 px-4 pb-12">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-3xl font-bold mb-6">Skills Assessment</h1>
            
            {currentAssessment ? (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>{currentAssessment.skillName} Assessment</CardTitle>
                </CardHeader>
                <CardContent>
                  {!assessmentCompleted ? (
                    <>
                      <div className="mb-4">
                        <h2 className="text-xl font-semibold mb-2">
                          Question {currentQuestionIndex + 1} of {currentAssessment.questions.length}
                        </h2>
                        <p className="text-muted-foreground">{currentAssessment.questions[currentQuestionIndex].question}</p>
                      </div>
                      
                      <RadioGroup defaultValue={selectedAnswers[currentQuestionIndex]} onValueChange={handleAnswerSelect} className="mb-4">
                        {currentAssessment.questions[currentQuestionIndex].options.map((option) => (
                          <div className="flex items-center space-x-2" key={option}>
                            <RadioGroupItem value={option} id={option} className="peer h-4 w-4 shrink-0 rounded-full border border-primary ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" />
                            <Label htmlFor={option} className="cursor-pointer peer-checked:text-primary">
                              {option}
                            </Label>
                          </div>
                        ))}
                      </RadioGroup>
                      
                      <div className="flex justify-between">
                        <Button 
                          variant="secondary" 
                          onClick={handlePreviousQuestion} 
                          disabled={currentQuestionIndex === 0}
                        >
                          Previous
                        </Button>
                        {currentQuestionIndex === currentAssessment.questions.length - 1 ? (
                          <Button onClick={handleSubmit} disabled={submitting}>
                            {submitting ? 'Submitting...' : 'Submit Assessment'}
                          </Button>
                        ) : (
                          <Button onClick={handleNextQuestion}>Next</Button>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="text-center">
                      <CheckCircle2 className="mx-auto mb-4 h-10 w-10 text-green-500" />
                      <h2 className="text-2xl font-semibold mb-2">Assessment Completed!</h2>
                      <p className="text-muted-foreground mb-4">
                        You scored {userScore} out of {currentAssessment.questions.length} questions correctly.
                      </p>
                      <Button onClick={() => setCurrentAssessment(null)}>Back to Assessments</Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {assessmentData.map((assessment) => (
                  <Card key={assessment.skillName}>
                    <CardHeader>
                      <CardTitle>{assessment.skillName}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground mb-4">
                        Status: {getAssessmentStatus(assessment.skillName)}
                      </p>
                      {getAssessmentStatus(assessment.skillName) === 'Completed' && (
                        <p className="text-muted-foreground mb-4">
                          Score: {getAssessmentScore(assessment.skillName)} / {assessment.questions.length}
                        </p>
                      )}
                      <Button onClick={() => startAssessment(assessment.skillName)}>
                        {getAssessmentStatus(assessment.skillName) === 'Completed' ? 'Retake Assessment' : 'Start Assessment'}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default SkillsAssessment;
