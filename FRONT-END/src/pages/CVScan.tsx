import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/components/ui/use-toast';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { authService } from '@/services/auth.service';
import { orchestrationService } from '@/services/orchestration.service';
import { ComprehensiveAnalysis } from '@/types/backend-types';
import { Document, Page, pdfjs } from 'react-pdf';
import {
    FileText, Upload, CheckCircle, Award, AlertCircle, Download,
    Github, TrendingUp, Target, Brain, ShieldAlert, Star,
    GitBranch, Code, Zap, BarChart3, Briefcase, Loader2, BookOpen
} from 'lucide-react';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

const CVScan = () => {
    const [pdfFile, setPdfFile] = useState<File | null>(null);
    const [numPages, setNumPages] = useState<number | null>(null);
    const [pageNumber, setPageNumber] = useState<number>(1);
    const [githubUsername, setGithubUsername] = useState<string>('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysis, setAnalysis] = useState<ComprehensiveAnalysis | null>(null);
    const [activeTab, setActiveTab] = useState('overview');
    const navigate = useNavigate();
    const { toast } = useToast();
    const currentUser = authService.getCurrentUser();

    useEffect(() => {
        if (!currentUser) {
            toast({
                title: "Login Required",
                description: "Please login to use the AI CV Analysis feature",
                variant: "destructive"
            });
            navigate('/auth');
        } else if (currentUser.githubUsername) {
            setGithubUsername(currentUser.githubUsername);
        }
    }, [currentUser, navigate, toast]);

    const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
        setNumPages(numPages);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && file.type === 'application/pdf') {
            setPdfFile(file);
            setPageNumber(1);
            setAnalysis(null);
        } else {
            toast({
                title: "Invalid File",
                description: "Please select a valid PDF file.",
                variant: "destructive",
            });
        }
    };

    const analyzeCV = async () => {
        if (!pdfFile) {
            toast({
                title: "No File Selected",
                description: "Please upload a PDF resume first.",
                variant: "destructive",
            });
            return;
        }

        setIsAnalyzing(true);
        try {
            const result = await orchestrationService.analyzeResume(
                pdfFile,
                githubUsername || undefined,
                5
            );

            setAnalysis(result);
            setActiveTab('overview');

            toast({
                title: "Analysis Complete! 🎉",
                description: `Candidate Score: ${result.candidateScore}/100 - ${result.marketReadiness}`,
            });
        } catch (error: any) {
            console.error("Analysis error:", error);
            toast({
                title: "Analysis Failed",
                description: error.response?.data?.message || "Could not analyze resume. Make sure backend is running.",
                variant: "destructive",
            });
        } finally {
            setIsAnalyzing(false);
        }
    };

    const downloadReport = async () => {
        if (!pdfFile) return;

        try {
            toast({
                title: "Generating Report...",
                description: "Please wait while we create your PDF career insights report.",
            });

            const blob = await orchestrationService.generateCareerReport(
                pdfFile,
                githubUsername || undefined
            );

            orchestrationService.downloadReport(blob, `career-insights-${Date.now()}.pdf`);

            toast({
                title: "Report Downloaded! 📄",
                description: "Your career insights report has been downloaded.",
            });
        } catch (error) {
            console.error("Report generation error:", error);
            toast({
                title: "Report Generation Failed",
                description: "Could not generate PDF report. Please try again.",
                variant: "destructive",
            });
        }
    };

    const getScoreColor = (score: number) => {
        if (score >= 80) return 'text-green-600 bg-green-50';
        if (score >= 60) return 'text-blue-600 bg-blue-50';
        if (score >= 40) return 'text-yellow-600 bg-yellow-50';
        return 'text-red-600 bg-red-50';
    };

    const getScoreBadgeColor = (score: number) => {
        if (score >= 80) return 'bg-green-500';
        if (score >= 60) return 'bg-blue-500';
        if (score >= 40) return 'bg-yellow-500';
        return 'bg-red-500';
    };

    return (
        <div className="min-h-screen bg-background pb-20">
            <Navbar />

            <div className="container mx-auto pt-28 px-4">
                <div className="max-w-6xl mx-auto mb-10">
                    <h1 className="text-3xl md:text-4xl font-bold mb-2 animate-fade-in flex items-center gap-3">
                        <Brain className="h-8 w-8 text-primary" />
                        AI-Powered Resume Analysis
                    </h1>
                    <p className="text-muted-foreground text-lg animate-fade-in delay-100">
                        Upload your resume for comprehensive AI analysis with job matching, bias detection, and GitHub footprint scoring
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-6xl mx-auto">
                    {/* Upload Section */}
                    <div className="lg:col-span-5">
                        <Card className="shadow-md border-b-2 border-primary/20 animate-slide-up sticky top-24">
                            <CardHeader className="bg-gradient-subtle dark:bg-secondary/50">
                                <CardTitle className="flex items-center gap-2">
                                    <FileText className="h-5 w-5" />
                                    Upload Resume
                                </CardTitle>
                                <CardDescription>PDF format, maximum 10MB</CardDescription>
                            </CardHeader>

                            <CardContent className="space-y-4 pt-6">
                                {/* GitHub Username Input */}
                                <div className="space-y-2">
                                    <Label htmlFor="github" className="flex items-center gap-2">
                                        <Github className="h-4 w-4" />
                                        GitHub Username (Optional)
                                    </Label>
                                    <Input
                                        id="github"
                                        type="text"
                                        placeholder="your-github-username"
                                        value={githubUsername}
                                        onChange={(e) => setGithubUsername(e.target.value)}
                                        disabled={isAnalyzing}
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        🚀 Add your GitHub to boost job matches by up to 10%!
                                    </p>
                                </div>

                                {/* File Upload */}
                                {!pdfFile && (
                                    <div className="border-2 border-dashed border-muted rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
                                        <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                                        <p className="mb-2 text-sm font-medium">Upload your resume PDF</p>
                                        <Input
                                            type="file"
                                            accept=".pdf"
                                            onChange={handleFileChange}
                                            disabled={isAnalyzing}
                                            className="mt-2"
                                        />
                                    </div>
                                )}

                                {/* PDF Preview */}
                                {pdfFile && (
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between bg-muted/50 p-3 rounded-md">
                                            <div className="flex items-center gap-2">
                                                <FileText className="h-4 w-4 text-primary" />
                                                <span className="text-sm font-medium truncate max-w-[200px]">
                                                    {pdfFile.name}
                                                </span>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => {
                                                    setPdfFile(null);
                                                    setAnalysis(null);
                                                }}
                                                disabled={isAnalyzing}
                                            >
                                                Remove
                                            </Button>
                                        </div>

                                        <div className="border rounded-md overflow-hidden shadow-sm">
                                            <Document
                                                file={pdfFile}
                                                onLoadSuccess={onDocumentLoadSuccess}
                                                className="w-full"
                                            >
                                                <Page
                                                    pageNumber={pageNumber}
                                                    width={400}
                                                    renderTextLayer={false}
                                                    renderAnnotationLayer={false}
                                                    className="mx-auto"
                                                />
                                            </Document>

                                            <div className="flex justify-between items-center bg-muted/50 text-muted-foreground py-2 px-4 text-sm">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => setPageNumber(p => Math.max(1, p - 1))}
                                                    disabled={pageNumber <= 1}
                                                >
                                                    Previous
                                                </Button>
                                                <span>Page {pageNumber} of {numPages || 1}</span>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => setPageNumber(p => Math.min(numPages || 1, p + 1))}
                                                    disabled={!numPages || pageNumber >= numPages}
                                                >
                                                    Next
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Analyze Button */}
                                <Button
                                    onClick={analyzeCV}
                                    disabled={!pdfFile || isAnalyzing}
                                    className="w-full"
                                    size="lg"
                                >
                                    {isAnalyzing ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Analyzing with AI...
                                        </>
                                    ) : (
                                        <>
                                            <Brain className="mr-2 h-4 w-4" />
                                            Analyze Resume
                                        </>
                                    )}
                                </Button>

                                {isAnalyzing && (
                                    <div className="space-y-2">
                                        <Progress value={33} className="h-2" />
                                        <p className="text-xs text-center text-muted-foreground">
                                            Processing with Stanford CoreNLP + HuggingFace Transformers...
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Results Section */}
                    <div className="lg:col-span-7">
                        {!analysis && !isAnalyzing && (
                            <Card className="shadow-md border-dashed animate-fade-in">
                                <CardContent className="flex flex-col items-center justify-center py-16">
                                    <Brain className="h-16 w-16 text-muted-foreground/30 mb-4" />
                                    <h3 className="text-lg font-semibold mb-2">No Analysis Yet</h3>
                                    <p className="text-muted-foreground text-center max-w-md">
                                        Upload your resume and click "Analyze Resume" to get comprehensive AI-powered insights,
                                        job matching scores, and bias detection results.
                                    </p>
                                </CardContent>
                            </Card>
                        )}

                        {analysis && (
                            <div className="space-y-6 animate-slide-up">
                                {/* Overview Card */}
                                <Card className="shadow-lg border-b-4 border-primary/30">
                                    <CardHeader className="bg-gradient-subtle dark:bg-secondary/50">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <CardTitle className="text-2xl">Analysis Results</CardTitle>
                                                <CardDescription className="text-base mt-1">
                                                    Processed in {orchestrationService.formatProcessingTime(analysis.processingTimeMs)}
                                                </CardDescription>
                                            </div>
                                            <div className={`${getScoreBadgeColor(analysis.candidateScore)} text-white rounded-full h-20 w-20 flex flex-col items-center justify-center shadow-lg ring-4 ring-background`}>
                                                <span className="text-3xl font-bold">{analysis.candidateScore}</span>
                                                <span className="text-[10px] uppercase">Score</span>
                                            </div>
                                        </div>
                                    </CardHeader>

                                    <CardContent className="pt-6">
                                        <div className="grid grid-cols-2 gap-4 mb-6">
                                            <div className="bg-muted/50 p-4 rounded-lg">
                                                <p className="text-sm text-muted-foreground mb-1">Market Readiness</p>
                                                <p className={`text-2xl font-bold ${orchestrationService.getMarketReadinessColor(analysis.marketReadiness)}`}>
                                                    {analysis.marketReadiness}
                                                </p>
                                            </div>
                                            <div className="bg-muted/50 p-4 rounded-lg">
                                                <p className="text-sm text-muted-foreground mb-1">Top Matches</p>
                                                <p className="text-2xl font-bold text-primary">
                                                    {analysis.topMatches.length} Jobs
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex gap-2">
                                            <Button onClick={downloadReport} variant="default" className="flex-1">
                                                <Download className="mr-2 h-4 w-4" />
                                                Download PDF Report
                                            </Button>
                                            <Button onClick={() => navigate('/jobs')} variant="outline" className="flex-1">
                                                <Briefcase className="mr-2 h-4 w-4" />
                                                Browse All Jobs
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Detailed Analysis Tabs */}
                                <Card className="shadow-md">
                                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                                        <CardHeader className="pb-3">
                                            <TabsList className="grid w-full grid-cols-5">
                                                <TabsTrigger value="overview">Overview</TabsTrigger>
                                                <TabsTrigger value="improvements">AI Rewrite</TabsTrigger>
                                                <TabsTrigger value="matches">Job Matches</TabsTrigger>
                                                <TabsTrigger value="github">GitHub</TabsTrigger>
                                                <TabsTrigger value="bias">Bias Audit</TabsTrigger>
                                            </TabsList>
                                        </CardHeader>

                                        <CardContent>
                                            {/* Overview Tab */}
                                            <TabsContent value="overview" className="space-y-4 mt-0">
                                                <div>
                                                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                                                        <Award className="h-4 w-4" />
                                                        Detected Skills ({analysis.resume?.skills?.length || 0})
                                                    </h3>
                                                    <div className="flex flex-wrap gap-2">
                                                        {analysis.resume?.skills?.map((skill, idx) => (
                                                            <Badge key={idx} variant="secondary">
                                                                {skill}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div>
                                                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                                                        <Target className="h-4 w-4" />
                                                        Skill Gaps
                                                    </h3>
                                                    <ul className="space-y-2">
                                                        {analysis.skillGaps?.slice(0, 5).map((gap, idx) => (
                                                            <li key={idx} className="flex items-start gap-2 text-sm">
                                                                <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                                                                <span>{gap}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>

                                                <div>
                                                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                                                        <TrendingUp className="h-4 w-4" />
                                                        Career Recommendations
                                                    </h3>
                                                    <ul className="space-y-2">
                                                        {analysis.careerRecommendations?.map((rec, idx) => (
                                                            <li key={idx} className="flex items-start gap-2 text-sm bg-blue-50 dark:bg-blue-950/20 p-3 rounded-md">
                                                                <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                                                <span>{rec}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>

                                                {analysis.learningPath && analysis.learningPath.length > 0 && (
                                                    <div>
                                                        <h3 className="font-semibold mb-3 flex items-center gap-2">
                                                            <BookOpen className="h-4 w-4" />
                                                            Learning Path
                                                        </h3>
                                                        <ul className="space-y-2">
                                                            {analysis.learningPath.map((path, idx) => (
                                                                <div key={idx} className="flex items-center gap-3 p-3 bg-muted/50 rounded-md">
                                                                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
                                                                        {idx + 1}
                                                                    </div>
                                                                    <span className="text-sm">{path}</span>
                                                                </div>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}
                                            </TabsContent>

                                            {/* Resume Improvements Tab - NEW */}
                                            <TabsContent value="improvements" className="space-y-4 mt-0">
                                                {analysis.atsScores && (
                                                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 p-6 rounded-lg border border-blue-200 dark:border-blue-800">
                                                        <h3 className="font-semibold mb-4 flex items-center gap-2">
                                                            <Target className="h-5 w-5 text-blue-600" />
                                                            ATS Compatibility Score
                                                        </h3>
                                                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                                                            <div className="text-center">
                                                                <div className={`text-3xl font-bold ${analysis.atsScores.overall >= 70 ? 'text-green-600' : analysis.atsScores.overall >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                                                                    {Math.round(analysis.atsScores.overall)}
                                                                </div>
                                                                <div className="text-xs text-muted-foreground mt-1">Overall</div>
                                                            </div>
                                                            <div className="text-center">
                                                                <div className="text-2xl font-semibold text-blue-600">{Math.round(analysis.atsScores.format)}</div>
                                                                <div className="text-xs text-muted-foreground mt-1">Format</div>
                                                            </div>
                                                            <div className="text-center">
                                                                <div className="text-2xl font-semibold text-purple-600">{Math.round(analysis.atsScores.content)}</div>
                                                                <div className="text-xs text-muted-foreground mt-1">Content</div>
                                                            </div>
                                                            <div className="text-center">
                                                                <div className="text-2xl font-semibold text-indigo-600">{Math.round(analysis.atsScores.keywords)}</div>
                                                                <div className="text-xs text-muted-foreground mt-1">Keywords</div>
                                                            </div>
                                                            <div className="text-center">
                                                                <div className="text-2xl font-semibold text-cyan-600">{Math.round(analysis.atsScores.structure)}</div>
                                                                <div className="text-xs text-muted-foreground mt-1">Structure</div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {analysis.resumeImprovement && analysis.resumeImprovement.suggestions && analysis.resumeImprovement.suggestions.length > 0 ? (
                                                    <>
                                                        <div className="bg-amber-50 dark:bg-amber-950/20 p-4 rounded-lg border border-amber-200 dark:border-amber-800">
                                                            <div className="flex items-center gap-2 mb-2">
                                                                <Zap className="h-5 w-5 text-amber-600" />
                                                                <h3 className="font-semibold text-amber-900 dark:text-amber-100">
                                                                    {analysis.resumeImprovement.totalSuggestions} Improvement Suggestions
                                                                </h3>
                                                            </div>
                                                            <p className="text-sm text-amber-700 dark:text-amber-300">
                                                                Improvement potential: <span className="font-bold">{Math.round(analysis.resumeImprovement.improvementPotential)}/100</span>
                                                            </p>
                                                        </div>

                                                        <div className="space-y-3">
                                                            {analysis.resumeImprovement.suggestions.map((suggestion, idx) => (
                                                                <div
                                                                    key={idx}
                                                                    className={`p-4 rounded-lg border-l-4 ${suggestion.severity === 'CRITICAL' ? 'bg-red-50 dark:bg-red-950/20 border-red-500' :
                                                                        suggestion.severity === 'HIGH' ? 'bg-orange-50 dark:bg-orange-950/20 border-orange-500' :
                                                                            suggestion.severity === 'MEDIUM' ? 'bg-yellow-50 dark:bg-yellow-950/20 border-yellow-500' :
                                                                                'bg-blue-50 dark:bg-blue-950/20 border-blue-500'
                                                                        }`}
                                                                >
                                                                    <div className="flex items-start gap-3">
                                                                        <AlertCircle className={`h-5 w-5 mt-0.5 flex-shrink-0 ${suggestion.severity === 'CRITICAL' ? 'text-red-600' :
                                                                            suggestion.severity === 'HIGH' ? 'text-orange-600' :
                                                                                suggestion.severity === 'MEDIUM' ? 'text-yellow-600' :
                                                                                    'text-blue-600'
                                                                            }`} />
                                                                        <div className="flex-1">
                                                                            <div className="flex items-center gap-2 mb-1">
                                                                                <Badge variant={suggestion.severity === 'CRITICAL' ? 'destructive' : 'secondary'} className="text-xs">
                                                                                    {suggestion.severity}
                                                                                </Badge>
                                                                                <span className="font-semibold text-sm">{suggestion.category}</span>
                                                                            </div>
                                                                            <p className="text-sm text-foreground/80 mb-2">{suggestion.description}</p>
                                                                            <div className="bg-white/50 dark:bg-black/20 p-3 rounded border border-dashed border-current/20">
                                                                                <p className="text-xs font-medium text-green-700 dark:text-green-400 mb-1">✓ Recommendation:</p>
                                                                                <p className="text-sm text-foreground/90">{suggestion.recommendation}</p>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>

                                                        {analysis.resumeImprovement.rewrittenSections && analysis.resumeImprovement.rewrittenSections.length > 0 && (
                                                            <div>
                                                                <h3 className="font-semibold mb-3 flex items-center gap-2">
                                                                    <FileText className="h-4 w-4 text-green-600" />
                                                                    AI-Rewritten Sections
                                                                </h3>
                                                                <div className="space-y-4">
                                                                    {analysis.resumeImprovement.rewrittenSections.map((section, idx) => (
                                                                        <div key={idx} className="bg-muted/50 p-4 rounded-lg border">
                                                                            <Badge className="mb-3">{section.sectionType}</Badge>
                                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                                                <div>
                                                                                    <p className="text-xs font-semibold text-red-600 mb-2">❌ Original:</p>
                                                                                    <p className="text-sm text-muted-foreground italic border-l-2 border-red-300 pl-3">
                                                                                        {section.originalText}
                                                                                    </p>
                                                                                </div>
                                                                                <div>
                                                                                    <p className="text-xs font-semibold text-green-600 mb-2">✓ Improved:</p>
                                                                                    <p className="text-sm border-l-2 border-green-500 pl-3 font-medium">
                                                                                        {section.improvedText}
                                                                                    </p>
                                                                                </div>
                                                                            </div>
                                                                            {section.improvements && section.improvements.length > 0 && (
                                                                                <div className="mt-3 pt-3 border-t">
                                                                                    <p className="text-xs font-semibold mb-2">Improvements Applied:</p>
                                                                                    <ul className="text-xs text-muted-foreground space-y-1">
                                                                                        {section.improvements.map((imp, i) => (
                                                                                            <li key={i} className="flex items-center gap-2">
                                                                                                <CheckCircle className="h-3 w-3 text-green-600" />
                                                                                                {imp}
                                                                                            </li>
                                                                                        ))}
                                                                                    </ul>
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </>
                                                ) : (
                                                    <div className="text-center py-8 text-muted-foreground">
                                                        <CheckCircle className="h-12 w-12 mx-auto mb-3 text-green-500" />
                                                        <p className="font-semibold">Your resume looks great!</p>
                                                        <p className="text-sm">No major improvements needed.</p>
                                                    </div>
                                                )}
                                            </TabsContent>

                                            {/* Job Matches Tab */}
                                            <TabsContent value="matches" className="space-y-4 mt-0">
                                                <p className="text-sm text-muted-foreground mb-4">
                                                    Top {analysis.topMatches?.length || 0} jobs matched using semantic analysis + skill scoring
                                                    {analysis.digitalFootprint && ' + GitHub boost'}
                                                </p>

                                                {analysis.topMatches?.map((match, idx) => (
                                                    <Card key={idx} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate(`/jobs/${match.job.id}`)}>
                                                        <CardHeader className="pb-3">
                                                            <div className="flex justify-between items-start">
                                                                <div className="flex-1">
                                                                    <CardTitle className="text-lg">{match.job.title}</CardTitle>
                                                                    <CardDescription>{match.job.company} • {match.job.location}</CardDescription>
                                                                </div>
                                                                <div className={`${getScoreColor(match.finalScore || 0)} px-3 py-1 rounded-full font-bold text-lg`}>
                                                                    {(match.finalScore || 0).toFixed(1)}%
                                                                </div>
                                                            </div>
                                                        </CardHeader>

                                                        <CardContent className="space-y-3">
                                                            <div className="grid grid-cols-3 gap-2 text-sm">
                                                                <div className="bg-muted/50 p-2 rounded">
                                                                    <p className="text-xs text-muted-foreground">Match</p>
                                                                    <p className="font-semibold">{(match.matchScore || 0).toFixed(0)}%</p>
                                                                </div>
                                                                <div className="bg-muted/50 p-2 rounded">
                                                                    <p className="text-xs text-muted-foreground">Skills</p>
                                                                    <p className="font-semibold">{(match.skillScore || 0).toFixed(0)}%</p>
                                                                </div>
                                                                <div className="bg-muted/50 p-2 rounded">
                                                                    <p className="text-xs text-muted-foreground">Semantic</p>
                                                                    <p className="font-semibold">{(match.semanticScore || 0).toFixed(0)}%</p>
                                                                </div>
                                                            </div>

                                                            {match.githubBoost && match.githubBoost > 0 && (
                                                                <div className="flex items-center gap-2 text-sm bg-green-50 dark:bg-green-950/20 p-2 rounded">
                                                                    <Zap className="h-4 w-4 text-green-600" />
                                                                    <span className="text-green-700 dark:text-green-400">
                                                                        +{(match.githubBoost || 0).toFixed(1)}% GitHub boost applied!
                                                                    </span>
                                                                </div>
                                                            )}

                                                            <div>
                                                                <p className="text-xs font-semibold text-green-600 mb-1">
                                                                    Matching Skills ({match.matchingSkills?.length || 0}):
                                                                </p>
                                                                <div className="flex flex-wrap gap-1">
                                                                    {match.matchingSkills?.slice(0, 8).map((skill, i) => (
                                                                        <Badge key={i} variant="default" className="text-xs">
                                                                            {skill}
                                                                        </Badge>
                                                                    ))}
                                                                    {match.matchingSkills && match.matchingSkills.length > 8 && (
                                                                        <Badge variant="outline" className="text-xs">
                                                                            +{match.matchingSkills.length - 8} more
                                                                        </Badge>
                                                                    )}
                                                                </div>
                                                            </div>

                                                            {match.missingSkills && match.missingSkills.length > 0 && (
                                                                <div>
                                                                    <p className="text-xs font-semibold text-yellow-600 mb-1">
                                                                        Missing Skills ({match.missingSkills.length}):
                                                                    </p>
                                                                    <div className="flex flex-wrap gap-1">
                                                                        {match.missingSkills?.slice(0, 5).map((skill, i) => (
                                                                            <Badge key={i} variant="outline" className="text-xs">
                                                                                {skill}
                                                                            </Badge>
                                                                        ))}
                                                                        {match.missingSkills && match.missingSkills.length > 5 && (
                                                                            <Badge variant="outline" className="text-xs">
                                                                                +{match.missingSkills.length - 5} more
                                                                            </Badge>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </CardContent>
                                                    </Card>
                                                ))}
                                            </TabsContent>

                                            {/* GitHub Tab */}
                                            <TabsContent value="github" className="mt-0">
                                                {analysis.digitalFootprint ? (
                                                    <div className="space-y-4">
                                                        <div className="flex items-center gap-3 mb-4">
                                                            <Github className="h-8 w-8" />
                                                            <div>
                                                                <h3 className="font-semibold text-lg">@{analysis.digitalFootprint.githubUsername}</h3>
                                                                <p className="text-sm text-muted-foreground">Digital Footprint Analysis</p>
                                                            </div>
                                                        </div>

                                                        <div className="grid grid-cols-2 gap-4">
                                                            <Card>
                                                                <CardContent className="pt-6 text-center">
                                                                    <GitBranch className="h-8 w-8 mx-auto mb-2 text-primary" />
                                                                    <p className="text-3xl font-bold">{analysis.digitalFootprint.totalRepositories}</p>
                                                                    <p className="text-sm text-muted-foreground">Repositories</p>
                                                                </CardContent>
                                                            </Card>

                                                            <Card>
                                                                <CardContent className="pt-6 text-center">
                                                                    <Star className="h-8 w-8 mx-auto mb-2 text-yellow-500" />
                                                                    <p className="text-3xl font-bold">{analysis.digitalFootprint.totalStars}</p>
                                                                    <p className="text-sm text-muted-foreground">Total Stars</p>
                                                                </CardContent>
                                                            </Card>
                                                        </div>

                                                        <Card>
                                                            <CardHeader>
                                                                <CardTitle className="text-base">Score Breakdown</CardTitle>
                                                            </CardHeader>
                                                            <CardContent className="space-y-3">
                                                                <div>
                                                                    <div className="flex justify-between text-sm mb-1">
                                                                        <span>Activity Score</span>
                                                                        <span className="font-semibold">{analysis.digitalFootprint.activityScore}/100</span>
                                                                    </div>
                                                                    <Progress value={analysis.digitalFootprint.activityScore} className="h-2" />
                                                                </div>

                                                                <div>
                                                                    <div className="flex justify-between text-sm mb-1">
                                                                        <span>Diversity Score</span>
                                                                        <span className="font-semibold">{analysis.digitalFootprint.diversityScore}/100</span>
                                                                    </div>
                                                                    <Progress value={analysis.digitalFootprint.diversityScore} className="h-2" />
                                                                </div>

                                                                <div>
                                                                    <div className="flex justify-between text-sm mb-1">
                                                                        <span>Impact Score</span>
                                                                        <span className="font-semibold">{analysis.digitalFootprint.impactScore}/100</span>
                                                                    </div>
                                                                    <Progress value={analysis.digitalFootprint.impactScore} className="h-2" />
                                                                </div>

                                                                <div className="pt-3 border-t">
                                                                    <div className="flex justify-between text-sm mb-1">
                                                                        <span className="font-semibold">Overall Score</span>
                                                                        <span className={`font-bold ${getScoreColor(analysis.digitalFootprint.overallScore)}`}>
                                                                            {analysis.digitalFootprint.overallScore}/100
                                                                        </span>
                                                                    </div>
                                                                    <Progress value={analysis.digitalFootprint.overallScore} className="h-3" />
                                                                </div>
                                                            </CardContent>
                                                        </Card>

                                                        <Card>
                                                            <CardHeader>
                                                                <CardTitle className="text-base flex items-center gap-2">
                                                                    <Code className="h-4 w-4" />
                                                                    Primary Languages
                                                                </CardTitle>
                                                            </CardHeader>
                                                            <CardContent>
                                                                <div className="space-y-2">
                                                                    {analysis.digitalFootprint.primaryLanguages && Object.entries(analysis.digitalFootprint.primaryLanguages)
                                                                        .sort(([, a], [, b]) => b - a)
                                                                        .slice(0, 5)
                                                                        .map(([lang, percent]) => (
                                                                            <div key={lang}>
                                                                                <div className="flex justify-between text-sm mb-1">
                                                                                    <span>{lang}</span>
                                                                                    <span className="font-semibold">{percent.toFixed(1)}%</span>
                                                                                </div>
                                                                                <Progress value={percent} className="h-2" />
                                                                            </div>
                                                                        ))}
                                                                </div>
                                                            </CardContent>
                                                        </Card>

                                                        {analysis.digitalFootprint.recentActivity && analysis.digitalFootprint.recentActivity.length > 0 && (
                                                            <Card>
                                                                <CardHeader>
                                                                    <CardTitle className="text-base">Recent Activity</CardTitle>
                                                                </CardHeader>
                                                                <CardContent>
                                                                    <div className="space-y-3">
                                                                        {analysis.digitalFootprint.recentActivity.slice(0, 5).map((repo, idx) => (
                                                                            <div key={idx} className="flex items-start gap-3 p-3 bg-muted/50 rounded-md">
                                                                                <GitBranch className="h-4 w-4 mt-0.5 text-muted-foreground" />
                                                                                <div className="flex-1 min-w-0">
                                                                                    <p className="font-medium truncate">{repo.name}</p>
                                                                                    <p className="text-xs text-muted-foreground truncate">{repo.description || 'No description'}</p>
                                                                                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                                                                                        <span>{repo.language}</span>
                                                                                        <span className="flex items-center gap-1">
                                                                                            <Star className="h-3 w-3" /> {repo.stars}
                                                                                        </span>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                </CardContent>
                                                            </Card>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <div className="text-center py-12">
                                                        <Github className="h-16 w-16 mx-auto mb-4 text-muted-foreground/30" />
                                                        <h3 className="font-semibold mb-2">No GitHub Analysis</h3>
                                                        <p className="text-muted-foreground max-w-md mx-auto">
                                                            Add your GitHub username before analyzing to see your digital footprint
                                                            and get up to 10% boost on job matches!
                                                        </p>
                                                    </div>
                                                )}
                                            </TabsContent>

                                            {/* Bias Audit Tab */}
                                            <TabsContent value="bias" className="space-y-4 mt-0">
                                                <p className="text-sm text-muted-foreground mb-4">
                                                    Bias audit results for top {analysis.biasReports?.length || 0} matched jobs
                                                </p>

                                                {analysis.biasReports?.map((report, idx) => (
                                                    <Card key={idx} className={report.isCompliant ? 'border-green-200' : 'border-yellow-200'}>
                                                        <CardHeader className="pb-3">
                                                            <div className="flex justify-between items-start">
                                                                <div>
                                                                    <CardTitle className="text-lg">{report.jobTitle}</CardTitle>
                                                                    <CardDescription>Job ID: {report.jobId}</CardDescription>
                                                                </div>
                                                                <div className="flex items-center gap-2">
                                                                    <Badge variant={report.isCompliant ? 'default' : 'destructive'} className="gap-1">
                                                                        <ShieldAlert className="h-3 w-3" />
                                                                        {report.isCompliant ? 'Compliant' : 'Issues Found'}
                                                                    </Badge>
                                                                    <div className={`${getScoreColor(report.overallScore)} px-3 py-1 rounded-full font-bold`}>
                                                                        {report.overallScore}/100
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </CardHeader>

                                                        {report.totalIssues > 0 && (
                                                            <CardContent>
                                                                <div className="space-y-3">
                                                                    <div className="flex gap-2 text-xs">
                                                                        {Object.entries(report.issuesBySeverity).map(([severity, count]) => (
                                                                            count > 0 && (
                                                                                <Badge
                                                                                    key={severity}
                                                                                    variant="outline"
                                                                                    className={orchestrationService.getBiasSeverityColor(severity)}
                                                                                >
                                                                                    {count} {severity}
                                                                                </Badge>
                                                                            )
                                                                        ))}
                                                                    </div>

                                                                    {report.issues.slice(0, 3).map((issue, i) => (
                                                                        <div key={i} className={`p-3 rounded-md text-sm ${orchestrationService.getBiasSeverityColor(issue.severity)}`}>
                                                                            <div className="font-semibold mb-1">{issue.category}</div>
                                                                            <div className="text-xs mb-2">"{issue.text}"</div>
                                                                            <div className="text-xs opacity-80">{issue.reason}</div>
                                                                        </div>
                                                                    ))}

                                                                    {report.issues.length > 3 && (
                                                                        <p className="text-xs text-muted-foreground">
                                                                            +{report.issues.length - 3} more issues
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </CardContent>
                                                        )}
                                                    </Card>
                                                ))}
                                            </TabsContent>
                                        </CardContent>
                                    </Tabs>
                                </Card>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CVScan;
