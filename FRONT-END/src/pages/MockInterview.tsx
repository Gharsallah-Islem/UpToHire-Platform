
import { useState, useEffect } from 'react';
import Navbar from '@/components/layout/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, GraduationCap, BrainCircuit, Monitor, Layers, Clock, BarChart } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { getCurrentUser } from '@/utils/localData';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';

// Interview categories with their associated questions and answers
const interviewCategories = [
  {
    id: 'web-development',
    title: 'Web Development',
    icon: <Monitor className="h-5 w-5" />,
    description: 'Test your knowledge on web development fundamentals, frameworks, and best practices.',
    questions: [
      {
        question: "What does the acronym 'DOM' stand for in web development?",
        options: [
          "Data Object Model",
          "Document Object Model", 
          "Digital Ordinance Management", 
          "Distributed Object Method"
        ],
        correctAnswer: 1,
        explanation: "DOM stands for Document Object Model. It's a programming interface for web documents that represents the page as nodes and objects."
      },
      {
        question: "Which of the following is NOT a JavaScript framework or library?",
        options: [
          "React",
          "Angular", 
          "Flask", 
          "Vue"
        ],
        correctAnswer: 2,
        explanation: "Flask is a Python web framework, not a JavaScript framework or library."
      },
      {
        question: "What does API stand for?",
        options: [
          "Application Programming Interface",
          "Advanced Programming Integration", 
          "Automated Protocol Interface", 
          "Application Protocol Integration"
        ],
        correctAnswer: 0,
        explanation: "API stands for Application Programming Interface. It's a set of rules that allows different software entities to communicate with each other."
      },
      {
        question: "Which protocol is primarily used for secure communication over a computer network?",
        options: [
          "HTTP",
          "FTP", 
          "HTTPS", 
          "SMTP"
        ],
        correctAnswer: 2,
        explanation: "HTTPS (Hypertext Transfer Protocol Secure) is used for secure communication over a computer network."
      },
      {
        question: "Which of the following is a CSS preprocessor?",
        options: [
          "Webpack",
          "SASS", 
          "TypeScript", 
          "jQuery"
        ],
        correctAnswer: 1,
        explanation: "SASS (Syntactically Awesome Style Sheets) is a CSS preprocessor that extends CSS with features like variables, nested rules, and mixins."
      }
    ]
  },
  {
    id: 'frontend',
    title: 'Frontend Development',
    icon: <Layers className="h-5 w-5" />,
    description: 'Questions about HTML, CSS, JavaScript, and frontend frameworks like React, Vue, and Angular.',
    questions: [
      {
        question: "Which CSS property is used to change the text color of an element?",
        options: [
          "text-color",
          "font-color", 
          "color", 
          "text-style"
        ],
        correctAnswer: 2,
        explanation: "The 'color' property is used to set the color of text in CSS."
      },
      {
        question: "In React, what is the correct way to pass a prop called 'name' to a component?",
        options: [
          "<Component name='John' />",
          "<Component props={name: 'John'} />", 
          "<Component name={'John'} />", 
          "Both A and C are correct"
        ],
        correctAnswer: 3,
        explanation: "Both '<Component name='John' />' and '<Component name={'John'} />' are correct ways to pass a prop in React."
      },
      {
        question: "Which of the following is NOT a hook in React?",
        options: [
          "useState",
          "useEffect", 
          "useComponent", 
          "useContext"
        ],
        correctAnswer: 2,
        explanation: "useComponent is not a built-in React hook. The standard hooks include useState, useEffect, useContext, useReducer, etc."
      },
      {
        question: "What does the 'box-sizing: border-box' CSS property do?",
        options: [
          "It includes padding and border in the element's total width and height",
          "It excludes padding and border from the element's total width and height", 
          "It removes the border from the element", 
          "It centers the element in its container"
        ],
        correctAnswer: 0,
        explanation: "The 'box-sizing: border-box' property includes the padding and border in the element's total width and height calculation."
      },
      {
        question: "What is the purpose of 'key' prop in React lists?",
        options: [
          "It's just a naming convention",
          "It helps React identify which items have changed, been added, or removed", 
          "It's required for all React components", 
          "It defines the CSS styling for the list"
        ],
        correctAnswer: 1,
        explanation: "The 'key' prop helps React identify which items have changed, been added, or removed, and plays a crucial role in efficient rendering of lists."
      }
    ]
  },
  {
    id: 'backend',
    title: 'Backend Development',
    icon: <BrainCircuit className="h-5 w-5" />,
    description: 'Questions about server-side programming, databases, APIs, and backend architecture.',
    questions: [
      {
        question: "Which of these is NOT a common database type?",
        options: [
          "SQL",
          "NoSQL", 
          "GraphQL", 
          "NewSQL"
        ],
        correctAnswer: 2,
        explanation: "GraphQL is a query language for APIs, not a database type. SQL, NoSQL, and NewSQL are database types."
      },
      {
        question: "What is the purpose of an ORM in backend development?",
        options: [
          "To optimize database queries",
          "To manage server resources", 
          "To map database records to objects in code", 
          "To handle API authentication"
        ],
        correctAnswer: 2,
        explanation: "ORM (Object-Relational Mapping) maps database records to objects in your programming language, making database interactions more object-oriented."
      },
      {
        question: "In REST API design, what does CRUD stand for?",
        options: [
          "Create, Read, Update, Delete",
          "Connect, Reset, Update, Disconnect", 
          "Cache, Retrieve, Update, Destroy", 
          "Compile, Run, Update, Debug"
        ],
        correctAnswer: 0,
        explanation: "CRUD stands for Create, Read, Update, Delete - the four basic operations that can be performed on data."
      },
      {
        question: "Which HTTP method should be used to update a resource in a RESTful API?",
        options: [
          "GET",
          "POST", 
          "PUT", 
          "DELETE"
        ],
        correctAnswer: 2,
        explanation: "PUT is the HTTP method typically used to update an existing resource in a RESTful API."
      },
      {
        question: "What is a common use for middleware in Express.js?",
        options: [
          "To render HTML pages",
          "To authenticate users", 
          "To define database schemas", 
          "To compile TypeScript code"
        ],
        correctAnswer: 1,
        explanation: "Middleware in Express.js is commonly used for authentication, logging, error handling, and other functions that process requests before they reach route handlers."
      }
    ]
  },
  {
    id: 'ui-ux',
    title: 'UI/UX Design',
    icon: <GraduationCap className="h-5 w-5" />,
    description: 'Questions about user interface design, user experience principles, and design systems.',
    questions: [
      {
        question: "What does UX stand for?",
        options: [
          "User Experience",
          "User Extension", 
          "User Examination", 
          "User Expert"
        ],
        correctAnswer: 0,
        explanation: "UX stands for User Experience, which refers to how a user interacts with and experiences a product, system, or service."
      },
      {
        question: "What is the purpose of a design system?",
        options: [
          "To create unique designs for each project",
          "To provide frameworks for developers only", 
          "To ensure consistency across products and teams", 
          "To replace UI libraries"
        ],
        correctAnswer: 2,
        explanation: "A design system provides a standardized set of design patterns, components, and guidelines to ensure consistency across products and teams."
      },
      {
        question: "Which principle refers to making designs that are accessible to people with disabilities?",
        options: [
          "Responsive design",
          "Inclusive design", 
          "Agile design", 
          "Minimalist design"
        ],
        correctAnswer: 1,
        explanation: "Inclusive design refers to designing products that are accessible to people with a wide range of abilities, including those with disabilities."
      },
      {
        question: "What is the purpose of a wireframe in the design process?",
        options: [
          "To create a polished final design",
          "To code the frontend of an application", 
          "To outline the basic structure and layout", 
          "To test the performance of a website"
        ],
        correctAnswer: 2,
        explanation: "Wireframes are low-fidelity sketches or outlines that focus on the basic structure and layout of a design, without visual details."
      },
      {
        question: "What does 'above the fold' refer to in web design?",
        options: [
          "Content that is visible without scrolling",
          "The header section of a website", 
          "Content that is hidden in accordions", 
          "Features that are premium or paid"
        ],
        correctAnswer: 0,
        explanation: "'Above the fold' refers to the portion of a webpage that is visible without scrolling, originating from newspaper terminology."
      }
    ]
  },
  {
    id: 'game-dev',
    title: 'Game Development',
    icon: <BarChart className="h-5 w-5" />,
    description: 'Questions about game engines, game mechanics, and game development principles.',
    questions: [
      {
        question: "Which of these is NOT a popular game engine?",
        options: [
          "Unity",
          "Unreal Engine", 
          "Django", 
          "Godot"
        ],
        correctAnswer: 2,
        explanation: "Django is a web framework for Python, not a game engine. Unity, Unreal Engine, and Godot are all popular game engines."
      },
      {
        question: "What does 'FPS' commonly stand for in game development?",
        options: [
          "First Person Shooter",
          "Frames Per Second", 
          "Final Player Score", 
          "Both A and B"
        ],
        correctAnswer: 3,
        explanation: "FPS can stand for both 'First Person Shooter' (a game genre) and 'Frames Per Second' (a performance metric) in game development."
      },
      {
        question: "Which programming pattern is commonly used in game development for managing game objects?",
        options: [
          "MVC (Model-View-Controller)",
          "ECS (Entity Component System)", 
          "REST (Representational State Transfer)", 
          "OAuth (Open Authorization)"
        ],
        correctAnswer: 1,
        explanation: "ECS (Entity Component System) is a programming pattern commonly used in game development to manage game objects and their behaviors."
      },
      {
        question: "What is 'ray casting' used for in games?",
        options: [
          "Creating 3D models",
          "Detecting collisions and line-of-sight", 
          "Managing game physics", 
          "Generating random numbers"
        ],
        correctAnswer: 1,
        explanation: "Ray casting is a technique used in game development for detecting collisions, line-of-sight, and rendering perspective in some older 3D games."
      },
      {
        question: "Which term describes the technique of gradually introducing game mechanics to players?",
        options: [
          "Game balancing",
          "Progressive disclosure", 
          "Procedural generation", 
          "Level design"
        ],
        correctAnswer: 1,
        explanation: "Progressive disclosure is a technique where game mechanics are gradually introduced to players to avoid overwhelming them."
      }
    ]
  }
];

const MockInterview = () => {
  const [selectedCategory, setSelectedCategory] = useState(interviewCategories[0]);
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [quizResults, setQuizResults] = useState<Array<{correct: boolean, selectedAnswer: number | null}>>([]);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30); // 30 seconds per question
  const [timerActive, setTimerActive] = useState(false);
  
  const navigate = useNavigate();
  const { toast } = useToast();
  const currentUser = getCurrentUser();
  
  // Reset timer when moving to a new question
  useEffect(() => {
    if (timerActive) {
      setTimeLeft(30);
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            if (!isAnswerSubmitted) {
              handleSubmitAnswer();
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      
      return () => clearInterval(timer);
    }
  }, [currentQuestionIndex, timerActive]);
  
  const handleCategoryChange = (categoryId: string) => {
    const category = interviewCategories.find(c => c.id === categoryId);
    if (category) {
      setSelectedCategory(category);
      // Reset quiz state
      setActiveQuizId(null);
      setCurrentQuestionIndex(0);
      setSelectedAnswer(null);
      setIsAnswerSubmitted(false);
      setQuizResults([]);
      setQuizCompleted(false);
    }
  };
  
  const startQuiz = () => {
    if (!currentUser) {
      toast({
        title: "Login Required",
        description: "Please login to use the mock interview feature",
        variant: "destructive"
      });
      navigate('/auth');
      return;
    }
    
    setActiveQuizId(selectedCategory.id);
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setIsAnswerSubmitted(false);
    setQuizResults([]);
    setQuizCompleted(false);
    setTimerActive(true);
  };
  
  const handleAnswerSelect = (index: number) => {
    if (!isAnswerSubmitted) {
      setSelectedAnswer(index);
    }
  };
  
  const handleSubmitAnswer = () => {
    const currentQuestion = selectedCategory.questions[currentQuestionIndex];
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
    
    setQuizResults([...quizResults, { 
      correct: isCorrect, 
      selectedAnswer 
    }]);
    
    setIsAnswerSubmitted(true);
    setTimerActive(false);
    
    if (isCorrect) {
      toast({
        title: "Correct!",
        description: currentQuestion.explanation,
      });
    } else {
      toast({
        title: "Incorrect",
        description: currentQuestion.explanation,
        variant: "destructive",
      });
    }
  };
  
  const handleNextQuestion = () => {
    if (currentQuestionIndex < selectedCategory.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setIsAnswerSubmitted(false);
      setTimerActive(true);
    } else {
      // Quiz completed
      setQuizCompleted(true);
    }
  };
  
  const resetQuiz = () => {
    setActiveQuizId(null);
    setQuizCompleted(false);
  };
  
  const calculateScore = () => {
    const correctAnswers = quizResults.filter(result => result.correct).length;
    return Math.round((correctAnswers / selectedCategory.questions.length) * 100);
  };
  
  const getGrade = (score: number) => {
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
  };
  
  const formatTime = (seconds: number) => {
    return `${seconds}s`;
  };
  
  const currentQuestion = activeQuizId ? selectedCategory.questions[currentQuestionIndex] : null;
  
  return (
    <div className="min-h-screen bg-background pb-20">
      <Navbar />
      
      <div className="container mx-auto pt-28 px-4">
        <div className="max-w-4xl mx-auto mb-10">
          <h1 className="text-3xl md:text-4xl font-bold mb-2 animate-fade-in">Technical Interview Quiz</h1>
          <p className="text-muted-foreground text-lg animate-fade-in delay-100">
            Test your knowledge with our technical interview questions across different domains
          </p>
        </div>
        
        <div className="max-w-4xl mx-auto">
          {!activeQuizId ? (
            <Card className="shadow-md border-b-2 border-primary/20 overflow-hidden animate-slide-up">
              <CardHeader className="bg-gradient-subtle dark:bg-secondary/50">
                <CardTitle>Choose a Category</CardTitle>
                <CardDescription>Select a technical domain to test your knowledge</CardDescription>
              </CardHeader>
              
              <CardContent className="pt-6">
                <Tabs defaultValue="web-development" onValueChange={handleCategoryChange}>
                  <TabsList className="grid grid-cols-2 md:grid-cols-5 mb-6">
                    <TabsTrigger value="web-development">Web Dev</TabsTrigger>
                    <TabsTrigger value="frontend">Frontend</TabsTrigger>
                    <TabsTrigger value="backend">Backend</TabsTrigger>
                    <TabsTrigger value="ui-ux">UI/UX</TabsTrigger>
                    <TabsTrigger value="game-dev">Game Dev</TabsTrigger>
                  </TabsList>
                  
                  <div className="py-4">
                    <div className="flex items-start gap-4 mb-6">
                      <div className="bg-primary/10 p-3 rounded-full">
                        {selectedCategory.icon}
                      </div>
                      <div>
                        <h3 className="font-medium text-lg">{selectedCategory.title}</h3>
                        <p className="text-muted-foreground">
                          {selectedCategory.description}
                        </p>
                      </div>
                    </div>
                    
                    <Separator className="my-4" />
                    
                    <div>
                      <h4 className="font-medium mb-2">Quiz Details</h4>
                      <ul className="space-y-2 mb-6">
                        <li className="flex items-center gap-2 text-sm">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span>5 questions • 30 seconds per question</span>
                        </li>
                        <li className="flex items-center gap-2 text-sm">
                          <GraduationCap className="h-4 w-4 text-muted-foreground" />
                          <span>Receive grade and feedback at the end</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                  
                  <div className="mt-4">
                    <Button 
                      onClick={startQuiz} 
                      className="w-full"
                      size="lg"
                    >
                      Start Interview Quiz
                    </Button>
                  </div>
                </Tabs>
              </CardContent>
            </Card>
          ) : quizCompleted ? (
            <Card className="shadow-md border-b-2 border-primary/20 overflow-hidden animate-slide-up">
              <CardHeader className="bg-gradient-subtle dark:bg-primary text-primary-foreground">
                <CardTitle className="text-center">Quiz Completed!</CardTitle>
                <CardDescription className="text-center text-primary-foreground/80">
                  Here's how you did on the {selectedCategory.title} quiz
                </CardDescription>
              </CardHeader>
              
              <CardContent className="pt-8">
                <div className="flex flex-col items-center mb-8">
                  <div className="relative mb-4">
                    <div className="w-36 h-36 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-5xl font-bold text-primary">{calculateScore()}%</span>
                    </div>
                    <div className="absolute -right-2 -top-2 w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xl">
                      {getGrade(calculateScore())}
                    </div>
                  </div>
                  <h3 className="text-xl font-medium mb-1">
                    {calculateScore() >= 70 ? 'Great job!' : 'Keep practicing!'}
                  </h3>
                  <p className="text-muted-foreground text-center max-w-md">
                    {calculateScore() >= 90 ? 'You\'re an expert! Impressive knowledge of ' + selectedCategory.title + '.' :
                     calculateScore() >= 70 ? 'You have solid knowledge of ' + selectedCategory.title + '.' :
                     'With more practice, you\'ll improve your ' + selectedCategory.title + ' skills.'}
                  </p>
                </div>
                
                <Separator className="my-6" />
                
                <div className="space-y-4">
                  <h3 className="font-medium">Question Summary</h3>
                  
                  {selectedCategory.questions.map((question, index) => (
                    <div key={index} className="p-4 rounded-lg border">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium text-sm">Question {index + 1}</h4>
                        {quizResults[index]?.correct ? (
                          <Badge className="bg-green-100 text-green-800">Correct</Badge>
                        ) : (
                          <Badge variant="destructive">Incorrect</Badge>
                        )}
                      </div>
                      <p className="text-sm mb-2">{question.question}</p>
                      
                      <div className="text-xs text-muted-foreground mt-2">
                        <span className="font-medium">Correct answer: </span>
                        {question.options[question.correctAnswer]}
                      </div>
                      
                      {quizResults[index]?.selectedAnswer !== null && (
                        <div className="text-xs text-muted-foreground mt-1">
                          <span className="font-medium">Your answer: </span>
                          {question.options[quizResults[index].selectedAnswer || 0]}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                
                <div className="flex justify-between mt-8">
                  <Button 
                    variant="outline" 
                    onClick={resetQuiz}
                  >
                    Try Another Category
                  </Button>
                  <Button
                    onClick={() => {
                      setCurrentQuestionIndex(0);
                      setSelectedAnswer(null);
                      setIsAnswerSubmitted(false);
                      setQuizResults([]);
                      setQuizCompleted(false);
                      setTimerActive(true);
                    }}
                  >
                    Retake Quiz
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="shadow-md border-b-2 border-primary/20 overflow-hidden animate-slide-up">
              <CardHeader className="bg-gradient-subtle dark:bg-secondary/50">
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="flex items-center text-xl">
                      {selectedCategory.icon}
                      <span className="ml-2">{selectedCategory.title}</span>
                    </CardTitle>
                    <CardDescription>
                      Question {currentQuestionIndex + 1} of {selectedCategory.questions.length}
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatTime(timeLeft)}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="pt-6">
                <div className="space-y-6">
                  <div className="mb-6">
                    <h3 className="text-lg font-medium mb-2">{currentQuestion?.question}</h3>
                    
                    <div className="pt-2">
                      <div className="flex justify-between text-xs text-muted-foreground mb-2">
                        <span>Progress</span>
                        <span>{currentQuestionIndex + 1} of {selectedCategory.questions.length}</span>
                      </div>
                      <Progress value={((currentQuestionIndex + 1) / selectedCategory.questions.length) * 100} className="h-2" />
                    </div>
                  </div>
                  
                  <RadioGroup value={selectedAnswer?.toString()} className="space-y-3">
                    {currentQuestion?.options.map((option, index) => (
                      <div
                        key={index}
                        className={`flex items-center space-x-2 rounded-lg border p-4 cursor-pointer ${
                          isAnswerSubmitted && index === currentQuestion.correctAnswer 
                            ? 'bg-green-50 border-green-200' 
                            : isAnswerSubmitted && index === selectedAnswer 
                              ? (index === currentQuestion.correctAnswer ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200')
                              : ''
                        }`}
                        onClick={() => handleAnswerSelect(index)}
                      >
                        <RadioGroupItem
                          value={index.toString()}
                          id={`option-${index}`}
                          disabled={isAnswerSubmitted}
                        />
                        <Label
                          htmlFor={`option-${index}`}
                          className="flex-1 cursor-pointer font-normal"
                        >
                          {option}
                        </Label>
                        
                        {isAnswerSubmitted && index === currentQuestion.correctAnswer && (
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        )}
                        
                        {isAnswerSubmitted && index === selectedAnswer && index !== currentQuestion.correctAnswer && (
                          <XCircle className="h-5 w-5 text-red-600" />
                        )}
                      </div>
                    ))}
                  </RadioGroup>
                  
                  <div className="pt-4 flex justify-between">
                    {!isAnswerSubmitted ? (
                      <Button 
                        onClick={handleSubmitAnswer}
                        disabled={selectedAnswer === null}
                        className="w-full"
                      >
                        Submit Answer
                      </Button>
                    ) : (
                      <Button 
                        onClick={handleNextQuestion}
                        className="w-full"
                      >
                        {currentQuestionIndex < selectedCategory.questions.length - 1 ? 'Next Question' : 'See Results'}
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
              
              <CardFooter className="flex justify-between bg-muted/30 py-3">
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={resetQuiz}
                >
                  Exit Quiz
                </Button>
                
                <div className="text-xs text-muted-foreground">
                  {quizResults.filter(r => r.correct).length} correct out of {quizResults.length}
                </div>
              </CardFooter>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default MockInterview;
