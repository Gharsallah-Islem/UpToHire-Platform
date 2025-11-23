
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getApplicationDetails, isAdmin, updateApplicationStatus, getJobs, addJob } from '@/utils/localData';
import { ApplicationWithDetails, Job } from '@/utils/types';
import { formatDistanceToNow } from 'date-fns';
import { useToast } from '@/components/ui/use-toast';
import AdminApplicationView from '@/components/ui/AdminApplicationView';
import { toast } from 'sonner';
import adminService from '@/services/admin.service';
import { Job as BackendJob } from '@/types/backend-types';

const Admin = () => {
  const [applications, setApplications] = useState<ApplicationWithDetails[]>([]);
  const [jobs, setJobs] = useState<BackendJob[]>([]);
  const [selectedApplication, setSelectedApplication] = useState<ApplicationWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [deletingJobId, setDeletingJobId] = useState<string | null>(null);
  const navigate = useNavigate();
  const { toast: oldToast } = useToast();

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

    // Fetch data
    const allApplications = getApplicationDetails();
    setApplications(allApplications);

    loadJobs();
  }, [navigate]);

  const loadJobs = async () => {
    try {
      const data = await adminService.getAllJobs();
      setJobs(data);
    } catch (error) {
      console.error('Error loading jobs:', error);
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (applicationId: string, newStatus: ApplicationWithDetails['status']) => {
    updateApplicationStatus(applicationId, newStatus);

    // Update local state
    setApplications(apps =>
      apps.map(app =>
        app.id === applicationId
          ? { ...app, status: newStatus }
          : app
      )
    );

    if (selectedApplication?.id === applicationId) {
      setSelectedApplication(prev => prev ? { ...prev, status: newStatus } : null);
    }

    toast.success(`Application status changed to ${newStatus}`);
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm('Are you sure you want to delete this job? This action cannot be undone.')) {
      return;
    }

    setDeletingJobId(jobId);
    try {
      await adminService.deleteJob(jobId);
      toast.success('Job deleted successfully');
      loadJobs();
    } catch (error) {
      console.error('Error deleting job:', error);
      toast.error('Failed to delete job');
    } finally {
      setDeletingJobId(null);
    }
  };

  const handleViewApplication = (application: ApplicationWithDetails) => {
    setSelectedApplication(application);
  };

  const handleCloseApplicationView = () => {
    setSelectedApplication(null);
  };

  const getStatusColor = (status: ApplicationWithDetails['status']) => {
    switch (status) {
      case 'Accepted': return 'bg-green-100 text-green-800';
      case 'Rejected': return 'bg-red-100 text-red-800';
      case 'Reviewed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="container mx-auto pt-28 px-4">
          <div className="max-w-6xl mx-auto">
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

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <Navbar />

      <div className="container mx-auto pt-28 px-4">
        <div className="max-w-6xl mx-auto mb-10">
          <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-slate-600">
            Manage job listings and applicant data
          </p>
        </div>

        <div className="max-w-6xl mx-auto">
          <Tabs defaultValue="applications" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="applications">Applications</TabsTrigger>
              <TabsTrigger value="jobs">Jobs</TabsTrigger>
            </TabsList>

            <TabsContent value="applications" className="space-y-6">
              {applications.length === 0 ? (
                <Card className="text-center py-10">
                  <CardContent>
                    <p className="text-slate-500">No applications have been submitted yet.</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 gap-6">
                  {applications.map((app) => (
                    <Card key={app.id} className="overflow-hidden">
                      <CardHeader className="pb-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="mb-1">
                              {app.job.title} - {app.job.company}
                            </CardTitle>
                            <CardDescription>
                              Applicant: {app.user.name}
                            </CardDescription>
                          </div>
                          <Badge className={getStatusColor(app.status)}>
                            {app.status}
                          </Badge>
                        </div>
                      </CardHeader>

                      <CardContent className="pb-6">
                        <div className="flex flex-wrap gap-4 text-sm text-slate-600 mb-4">
                          <div>
                            Applied {formatDistanceToNow(new Date(app.appliedDate), { addSuffix: true })}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 mt-4">
                          <Button
                            size="sm"
                            onClick={() => handleViewApplication(app)}
                          >
                            View Details
                          </Button>

                          {app.status === 'Pending' && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleStatusChange(app.id, 'Reviewed')}
                              >
                                Mark as Reviewed
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-green-600"
                                onClick={() => handleStatusChange(app.id, 'Accepted')}
                              >
                                Accept
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-red-600"
                                onClick={() => handleStatusChange(app.id, 'Rejected')}
                              >
                                Reject
                              </Button>
                            </>
                          )}

                          {app.status === 'Reviewed' && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-green-600"
                                onClick={() => handleStatusChange(app.id, 'Accepted')}
                              >
                                Accept
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-red-600"
                                onClick={() => handleStatusChange(app.id, 'Rejected')}
                              >
                                Reject
                              </Button>
                            </>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="jobs" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Job Listings</CardTitle>
                  <CardDescription>
                    Manage and track all job listings
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-4">
                    <Button
                      onClick={() => navigate('/admin/new-job')}
                    >
                      Add New Job
                    </Button>
                  </div>

                  {jobs.length === 0 ? (
                    <p className="text-slate-500 text-center py-4">No jobs have been posted yet.</p>
                  ) : (
                    <div className="space-y-4">
                      {jobs.map((job) => (
                        <div
                          key={job.id}
                          className="flex justify-between items-center p-4 border rounded-lg hover:bg-slate-50"
                        >
                          <div>
                            <h3 className="font-medium">{job.title}</h3>
                            <p className="text-sm text-slate-600">{job.company}</p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              onClick={() => navigate(`/jobs/${job.id}`)}
                              className="border border-slate-300"
                            >
                              View
                            </Button>
                            <Button
                              onClick={() => navigate(`/admin/edit-job/${job.id}`)}
                              className="border border-slate-300"
                            >
                              Edit
                            </Button>
                            <Button
                              onClick={() => handleDeleteJob(job.id)}
                              disabled={deletingJobId === job.id}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 border border-red-300"
                            >
                              {deletingJobId === job.id ? 'Deleting...' : 'Delete'}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {selectedApplication && (
        <AdminApplicationView
          application={selectedApplication}
          onClose={handleCloseApplicationView}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
};

export default Admin;
