
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { isAdmin } from '@/utils/localData';
import { useToast } from '@/components/ui/use-toast';
import { X, Plus, Save, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import adminService from '@/services/admin.service';
import jobService from '@/services/job.service';
import { Job, CreateJobRequest } from '@/types/backend-types';

const AdminEditJob = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast: oldToast } = useToast();
  const [job, setJob] = useState<Job | null>(null);
  const [requirements, setRequirements] = useState<string[]>([]);
  const [newRequirement, setNewRequirement] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // Check if user is admin
    if (!isAdmin()) {
      oldToast({
        title: "Access Denied",
        description: "You don't have permission to access this page.",
        variant: "destructive",
      });
      navigate('/');
      return;
    }

    // Fetch job data
    if (id) {
      loadJob(id);
    }
  }, [id, navigate, oldToast]);

  const loadJob = async (jobId: string) => {
    try {
      const jobData = await jobService.getJobById(jobId);
      setJob(jobData);
      setRequirements(jobData.requiredSkills || []);
    } catch (error) {
      console.error('Error loading job:', error);
      toast.error('Failed to load job');
      navigate('/admin');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (job) {
      setJob({ ...job, [name]: value });
    }
  };

  const handleTypeChange = (value: string) => {
    if (job) {
      setJob({ ...job, type: value });
    }
  };

  const addRequirement = () => {
    if (newRequirement.trim()) {
      setRequirements([...requirements, newRequirement.trim()]);
      setNewRequirement('');
    }
  };

  const removeRequirement = (index: number) => {
    setRequirements(requirements.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!job || !id) return;

    // Validation
    if (!job.title || !job.company || !job.location || !job.description) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (requirements.length === 0) {
      toast.error('Please add at least one requirement');
      return;
    }

    setSubmitting(true);

    try {
      const updatedJob: CreateJobRequest = {
        title: job.title,
        company: job.company,
        location: job.location,
        type: job.type,
        description: job.description,
        requiredSkills: requirements,
        experienceLevel: job.experienceLevel,
      };

      await adminService.updateJob(id, updatedJob);
      toast.success('Job updated successfully');
      navigate('/admin');
    } catch (error) {
      console.error('Error updating job:', error);
      toast.error('Failed to update job');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="container mx-auto pt-28 px-4">
          <div className="max-w-4xl mx-auto">
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-slate-200 rounded w-1/3"></div>
              <div className="h-4 bg-slate-200 rounded w-1/4"></div>
              <div className="h-64 bg-slate-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!job) return null;

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <Navbar />

      <div className="container mx-auto pt-28 px-4">
        <div className="max-w-4xl mx-auto mb-6">
          <Button onClick={() => navigate('/admin')} className="mb-2 bg-transparent hover:bg-slate-100">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Admin
          </Button>
          <h1 className="text-3xl font-bold">Edit Job</h1>
        </div>

        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Job Details</CardTitle>
              <CardDescription>
                Update the information for this job listing
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Job Title</Label>
                  <Input
                    id="title"
                    name="title"
                    value={job.title}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company">Company</Label>
                  <Input
                    id="company"
                    name="company"
                    value={job.company}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    name="location"
                    value={job.location}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="type">Job Type</Label>
                  <Select value={job.type} onValueChange={handleTypeChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select job type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Full-time">Full-time</SelectItem>
                      <SelectItem value="Part-time">Part-time</SelectItem>
                      <SelectItem value="Contract">Contract</SelectItem>
                      <SelectItem value="Internship">Internship</SelectItem>
                      <SelectItem value="Remote">Remote</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="experienceLevel">Experience Level</Label>
                  <Select
                    value={job.experienceLevel}
                    onValueChange={(value) => setJob({ ...job, experienceLevel: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select experience level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Entry-Level">Entry-Level</SelectItem>
                      <SelectItem value="Mid-Level">Mid-Level</SelectItem>
                      <SelectItem value="Senior">Senior</SelectItem>
                      <SelectItem value="Lead">Lead</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Job Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={job.description}
                  onChange={handleChange}
                  required
                  rows={8}
                />
              </div>

              <div className="space-y-4">
                <Label>Requirements</Label>
                <div className="space-y-2">
                  {requirements.map((req, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="bg-slate-100 rounded px-3 py-2 flex-1">
                        {req}
                      </div>
                      <Button
                        type="button"
                        onClick={() => removeRequirement(index)}
                        className="bg-transparent hover:bg-slate-100"
                      >
                        <X className="h-4 w-4 text-slate-500" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Input
                    value={newRequirement}
                    onChange={(e) => setNewRequirement(e.target.value)}
                    placeholder="Add a requirement"
                  />
                  <Button
                    type="button"
                    onClick={addRequirement}
                    className="border border-slate-300"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add
                  </Button>
                </div>
              </div>
            </CardContent>

            <CardFooter className="flex justify-between">
              <Button
                type="button"
                onClick={() => navigate('/admin')}
                className="border border-slate-300"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                <Save className="mr-2 h-4 w-4" />
                {submitting ? 'Saving...' : 'Save Changes'}
              </Button>
            </CardFooter>
          </Card>
        </form>
      </div>
    </div>
  );
};

export default AdminEditJob;
