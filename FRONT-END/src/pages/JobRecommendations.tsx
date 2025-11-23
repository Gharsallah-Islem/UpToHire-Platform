
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { getCurrentUser, getJobs, getSkillsAnalysis } from '@/utils/localData';
import { Job, Skill } from '@/utils/types';
import JobCard from '@/components/ui/JobCard';

const JobRecommendations = () => {
  const [cvText, setCvText] = useState('');
  const [skills, setSkills] = useState<Skill[]>([]);
  const [recommendedJobs, setRecommendedJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const currentUser = getCurrentUser();

  useEffect(() => {
    if (!currentUser) {
      toast({
        title: "Login Required",
        description: "Please login to view job recommendations",
        variant: "destructive"
      });
      navigate('/auth');
    }
  }, [currentUser, navigate, toast]);

  const analyzeCV = () => {
    if (!cvText.trim()) {
      toast({
        title: "Error",
        description: "Please paste your CV text first",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    // Extract skills from CV text
    const extractedSkills = getSkillsAnalysis(cvText);
    setSkills(extractedSkills);

    // Get job matches based on skills
    const jobs = getJobs();
    const matchedJobs = jobs.filter(job => {
      let matchScore = 0;
      const jobText = [
        job.title,
        job.description,
        ...job.requirements
      ].join(' ').toLowerCase();

      // Check how many extracted skills are mentioned in the job
      extractedSkills.forEach(skill => {
        if (jobText.includes(skill.name.toLowerCase())) {
          matchScore += skill.value / 100; // Weight by skill value
        }
      });

      return matchScore > 0.5; // Return jobs with a reasonable match score
    });

    // Sort jobs by relevance
    matchedJobs.sort((a, b) => {
      const aText = [a.title, a.description, ...a.requirements].join(' ').toLowerCase();
      const bText = [b.title, b.description, ...b.requirements].join(' ').toLowerCase();
      
      let aScore = 0;
      let bScore = 0;
      
      extractedSkills.forEach(skill => {
        if (aText.includes(skill.name.toLowerCase())) {
          aScore += skill.value / 100;
        }
        if (bText.includes(skill.name.toLowerCase())) {
          bScore += skill.value / 100;
        }
      });
      
      return bScore - aScore;
    });

    setRecommendedJobs(matchedJobs);
    setLoading(false);

    if (matchedJobs.length === 0) {
      toast({
        title: "No matches found",
        description: "Try adding more details to your CV or explore all jobs instead",
        variant: "default"
      });
    } else {
      toast({
        title: "Analysis Complete",
        description: `Found ${matchedJobs.length} matching jobs based on your skills`,
      });
    }
  };

  const handleViewJob = (jobId: string) => {
    navigate(`/jobs/${jobId}`);
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navbar />
      
      <div className="container mx-auto pt-28 px-4">
        <div className="max-w-4xl mx-auto mb-10">
          <h1 className="text-3xl md:text-4xl font-bold mb-2 animate-fade-in">
            Job Recommendations
          </h1>
          <p className="text-muted-foreground text-lg animate-fade-in delay-100">
            Get personalized job recommendations based on your CV
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-6xl mx-auto">
          <div className="lg:col-span-5">
            <Card className="shadow-md border-b-2 border-primary/20 h-full">
              <CardHeader>
                <CardTitle>Paste Your CV Text</CardTitle>
                <CardDescription>
                  We'll analyze your CV to find matching jobs
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea 
                  placeholder="Paste the full text from your CV or resume here..."
                  className="min-h-[300px]"
                  value={cvText}
                  onChange={(e) => setCvText(e.target.value)}
                />
                <Button 
                  onClick={analyzeCV} 
                  className="w-full"
                  disabled={loading || !cvText.trim()}
                >
                  {loading ? 'Analyzing...' : 'Find Matching Jobs'}
                </Button>
              </CardContent>
            </Card>
          </div>
          
          <div className="lg:col-span-7">
            <Card className="shadow-md h-full">
              <CardHeader>
                <CardTitle>Recommended Jobs</CardTitle>
                <CardDescription>
                  Jobs that match your skills and experience
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground animate-pulse">Analyzing your CV...</p>
                  </div>
                ) : recommendedJobs.length > 0 ? (
                  <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                    {recommendedJobs.map((job) => (
                      <JobCard 
                        key={job.id}
                        job={job}
                        onClick={() => handleViewJob(job.id)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">
                      {cvText.trim() 
                        ? "No matching jobs found. Try adding more details to your CV." 
                        : "Paste your CV and click 'Find Matching Jobs' to see recommendations."}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobRecommendations;
