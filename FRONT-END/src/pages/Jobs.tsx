
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import { Card, CardContent } from '@/components/ui/card';
import { jobService } from '@/services/job.service';
import { Job } from '@/types/backend-types';
import SearchBar from '@/components/ui/SearchBar';
import JobCard from '@/components/ui/JobCard';
import { useToast } from '@/components/ui/use-toast';
import { Loader2 } from 'lucide-react';

const Jobs = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = async () => {
    setIsLoading(true);
    try {
      const data = await jobService.getAllJobs();
      setJobs(Array.isArray(data) ? data : []);
      console.log(`Loaded ${data?.length || 0} jobs from backend`);
    } catch (error: any) {
      console.error("Failed to load jobs:", error);
      setJobs([]); // Set empty array on error
      toast({
        title: "Failed to load jobs",
        description: error.message || "Could not connect to backend. Make sure the server is running.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    setIsLoading(true);

    try {
      if (query.trim() === '') {
        const data = await jobService.getAllJobs();
        setJobs(Array.isArray(data) ? data : []);
      } else {
        const data = await jobService.searchJobs(query);
        setJobs(Array.isArray(data) ? data : []);
      }
    } catch (error: any) {
      console.error("Search error:", error);
      setJobs([]); // Set empty array on error
      toast({
        title: "Search failed",
        description: error.message || "Could not search jobs",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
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
          <h1 className="text-3xl font-bold mb-2 animate-fade-in">Find Your Next Opportunity</h1>
          <p className="text-muted-foreground animate-fade-in delay-100">
            Browse through our curated list of jobs
          </p>

          <div className="mt-6 animate-slide-up">
            <SearchBar
              placeholder="Search for jobs, companies, or keywords..."
              onSearch={handleSearch}
            />
          </div>
        </div>

        <div className="max-w-4xl mx-auto">
          {isLoading ? (
            <Card className="text-center py-10 animate-fade-in">
              <CardContent className="flex flex-col items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
                <p className="text-muted-foreground">Loading jobs from backend...</p>
              </CardContent>
            </Card>
          ) : jobs.length === 0 ? (
            <Card className="text-center py-10 animate-fade-in">
              <CardContent>
                <p className="text-muted-foreground">
                  {searchQuery ? `No jobs found for "${searchQuery}". Try another search term.` : 'No jobs available.'}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              <p className="text-sm text-muted-foreground animate-fade-in">
                Found {jobs?.length || 0} job{(jobs?.length || 0) !== 1 ? 's' : ''}
                {searchQuery && ` matching "${searchQuery}"`}
              </p>
              {jobs.map((job, index) => (
                <div key={job.id} className="animate-slide-up" style={{ animationDelay: `${index * 0.05}s` }}>
                  <JobCard
                    job={job}
                    onClick={() => handleViewJob(job.id)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Jobs;
