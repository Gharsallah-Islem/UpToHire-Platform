import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { MapPin, Briefcase, Clock, ArrowLeft, CheckCircle } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { jobService } from '@/services/job.service';
import { applicationService } from '@/services/application.service';
import { authService } from '@/services/auth.service';
import { Job, CVAnalysisResult } from '@/types/backend-types';

const JobDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState<string | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(false);

  const analysisResult = location.state?.analysisResult as CVAnalysisResult | undefined;
  const currentUser = authService.getCurrentUser();

  useEffect(() => {
    loadJobDetails();
    if (id && currentUser) {
      checkApplicationStatus();
    }
  }, [id]);

  const loadJobDetails = async () => {
    if (!id) return;

    try {
      const jobData = await jobService.getJobById(id);
      setJob(jobData);
    } catch (error) {
      console.error('Error loading job:', error);
      toast.error('Failed to load job details');
    } finally {
      setLoading(false);
    }
  };

  const checkApplicationStatus = async () => {
    if (!id) return;

    setCheckingStatus(true);
    try {
      const statusResponse = await applicationService.checkApplicationStatus(id);
      if (statusResponse.hasApplied && statusResponse.status) {
        setApplicationStatus(statusResponse.status);
      }
    } catch (error) {
      console.error('Error checking application status:', error);
    } finally {
      setCheckingStatus(false);
    }
  };

  const handleApply = async () => {
    if (!currentUser) {
      toast.error('Please login to apply for jobs');
      navigate('/auth');
      return;
    }

    if (!id) return;

    setApplying(true);
    try {
      await applicationService.applyToJob(
        id,
        `I am interested in the ${job?.title} position at ${job?.company}.`
      );

      toast.success('Application submitted successfully!');
      setApplicationStatus('PENDING');
    } catch (error: any) {
      console.error('Error applying to job:', error);
      toast.error(error.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="container mx-auto pt-28 px-4">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3">Loading job details...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="container mx-auto pt-28 px-4">
          <Card className="max-w-2xl mx-auto">
            <CardContent className="pt-6">
              <div className="text-center py-10">
                <h2 className="text-2xl font-semibold mb-2">Job Not Found</h2>
                <p className="text-slate-600 mb-6">The job you're looking for doesn't exist or has been removed.</p>
                <Button onClick={() => navigate('/jobs')}>
                  Browse Other Jobs
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const matchScore = analysisResult?.matches?.find(m => m.jobId === id)?.matchScore;

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <Navbar />

      <div className="container mx-auto pt-28 px-4">
        <div className="max-w-4xl mx-auto">
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>

          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-6">
                <div className="flex-1">
                  <h1 className="text-3xl font-bold mb-2">{job.title}</h1>
                  <div className="flex items-center gap-2 text-slate-600 mb-4">
                    <Briefcase className="h-4 w-4" />
                    <span className="font-medium">{job.company}</span>
                    <span>•</span>
                    <MapPin className="h-4 w-4" />
                    <span>{job.location}</span>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    <Badge className="bg-blue-100 text-blue-800">
                      {job.type}
                    </Badge>
                    {job.experienceLevel && (
                      <Badge variant="outline">
                        {job.experienceLevel}
                      </Badge>
                    )}
                    <Badge variant="outline" className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Posted recently
                    </Badge>
                  </div>

                  {matchScore !== undefined && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-green-900">Match Score</p>
                          <p className="text-2xl font-bold text-green-700">{matchScore}%</p>
                        </div>
                        <CheckCircle className="h-8 w-8 text-green-600" />
                      </div>
                      <p className="text-xs text-green-700 mt-2">
                        Based on your CV analysis
                      </p>
                    </div>
                  )}
                </div>

                <div className="lg:w-64">
                  {applicationStatus ? (
                    <div className="bg-slate-100 border border-slate-300 rounded-lg p-4">
                      <p className="text-sm font-medium text-slate-600 mb-1">Application Status</p>
                      <Badge className={
                        applicationStatus === 'PENDING' ? 'bg-orange-100 text-orange-800' :
                          applicationStatus === 'REVIEWED' ? 'bg-blue-100 text-blue-800' :
                            applicationStatus === 'INTERVIEW' ? 'bg-green-100 text-green-800' :
                              applicationStatus === 'REJECTED' ? 'bg-red-100 text-red-800' :
                                'bg-slate-100 text-slate-800'
                      }>
                        {applicationStatus}
                      </Badge>
                      <Button
                        onClick={() => navigate('/applications')}
                        variant="outline"
                        className="w-full mt-3"
                      >
                        View All Applications
                      </Button>
                    </div>
                  ) : (
                    <Button
                      onClick={handleApply}
                      disabled={applying || checkingStatus}
                      className="w-full"
                    >
                      {applying ? 'Submitting...' : 'Apply Now'}
                    </Button>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold mb-3">Job Description</h2>
                  <p className="text-slate-700 whitespace-pre-line">{job.description}</p>
                </div>

                {job.requiredSkills && job.requiredSkills.length > 0 && (
                  <div>
                    <h2 className="text-xl font-semibold mb-3">Required Skills</h2>
                    <div className="flex flex-wrap gap-2">
                      {job.requiredSkills.map((skill, index) => (
                        <Badge key={index} variant="outline" className="bg-slate-50">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {analysisResult && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="font-semibold text-blue-900 mb-2">CV Analysis Insights</h3>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-blue-700">Overall Score</p>
                        <p className="text-2xl font-bold text-blue-900">{analysisResult.overallScore}%</p>
                      </div>
                      <div>
                        <p className="text-blue-700">Total Matches</p>
                        <p className="text-2xl font-bold text-blue-900">{analysisResult.matches.length}</p>
                      </div>
                    </div>
                    {analysisResult.recommendations && analysisResult.recommendations.length > 0 && (
                      <div className="mt-3">
                        <p className="text-blue-800 font-medium text-sm mb-1">Recommendations:</p>
                        <ul className="text-xs text-blue-700 space-y-1">
                          {analysisResult.recommendations.slice(0, 3).map((rec, idx) => (
                            <li key={idx}>• {rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {!applicationStatus && (
                <div className="mt-8 pt-6 border-t">
                  <Button
                    onClick={handleApply}
                    disabled={applying}
                    className="w-full sm:w-auto"
                    size="lg"
                  >
                    {applying ? 'Submitting Application...' : 'Apply for this Position'}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default JobDetails;
