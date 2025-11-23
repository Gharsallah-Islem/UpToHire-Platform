
import { useState } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Job, User } from '@/utils/types';
import { submitApplication, getUserApplications } from '@/utils/localData';
import { Download } from 'lucide-react';

interface ApplicationFormProps {
  job: Job;
  user: User;
  onSubmitted: () => void;
  onCancel?: () => void;
}

const ApplicationForm = ({ job, user, onSubmitted, onCancel }: ApplicationFormProps) => {
  const { toast } = useToast();
  const [coverLetter, setCoverLetter] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Check if user has already applied
  const userApplications = getUserApplications(user.id);
  const hasApplied = userApplications.some(app => app.jobId === job.id);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (hasApplied) {
      toast({
        title: "Already applied",
        description: "You have already applied to this job",
        variant: "destructive"
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      submitApplication({
        jobId: job.id,
        userId: user.id,
        coverLetter
      });
      
      toast({
        title: "Application submitted",
        description: "Your application has been submitted successfully",
      });
      
      onSubmitted();
    } catch (error) {
      console.error('Error submitting application:', error);
      toast({
        title: "Submission failed",
        description: "There was an error submitting your application",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownload = (dataUrl: string, type: 'resume' | 'profile') => {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${user.name}-${type}.${type === 'resume' ? 'pdf' : 'jpg'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  return (
    <Card className="overflow-hidden backdrop-blur-sm bg-white/70">
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle>Apply for {job.title}</CardTitle>
          <CardDescription>
            Complete your application for {job.company}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="p-4 bg-primary/5 rounded-md space-y-2">
            <h3 className="font-medium text-sm">Application Overview</h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-muted-foreground">Name:</span> {user.name}
              </div>
              <div>
                <span className="text-muted-foreground">Email:</span> {user.email}
              </div>
              <div>
                <span className="text-muted-foreground">Phone:</span> {user.phone || 'Not provided'}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Resume:</span>
                {user.resumeUrl ? (
                  <Button 
                    type="button"
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleDownload(user.resumeUrl!, 'resume')}
                  >
                    <Download className="h-4 w-4 mr-1" />
                    Download
                  </Button>
                ) : (
                  'Not uploaded'
                )}
              </div>
              {user.profileImage && (
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">Photo:</span>
                  <Button 
                    type="button"
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleDownload(user.profileImage!, 'profile')}
                  >
                    <Download className="h-4 w-4 mr-1" />
                    Download
                  </Button>
                </div>
              )}
            </div>
          </div>
          
          {hasApplied ? (
            <div className="bg-yellow-50 text-yellow-800 p-4 rounded-md">
              You have already applied to this position.
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="coverLetter">Cover Letter</Label>
              <Textarea
                id="coverLetter"
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Explain why you're a good fit for this position..."
                rows={6}
              />
              <p className="text-xs text-muted-foreground">
                Personalize your application with a cover letter to stand out to the employer.
              </p>
            </div>
          )}
        </CardContent>
        
        <CardFooter className="flex flex-col space-y-4">
          <div className="text-sm text-muted-foreground">
            By submitting this application, you confirm that all information provided is accurate and complete.
          </div>
          <div className="flex gap-3 w-full">
            {onCancel && (
              <Button 
                type="button" 
                variant="outline" 
                onClick={onCancel}
                className="flex-1" 
              >
                Cancel
              </Button>
            )}
            <Button 
              type="submit" 
              className="flex-1" 
              disabled={isSubmitting || hasApplied}
            >
              {isSubmitting ? 'Submitting...' : hasApplied ? 'Already Applied' : 'Submit Application'}
            </Button>
          </div>
        </CardFooter>
      </form>
    </Card>
  );
};

export default ApplicationForm;
