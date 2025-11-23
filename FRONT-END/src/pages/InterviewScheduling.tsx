import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { CalendarIcon, Clock, MapPin, User, Video, Smartphone, Building, Calendar as CalendarIcon2, ChevronRight, CheckCircle, XCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { getCurrentUser, getUserApplicationsWithJobs, scheduleInterview, getInterviews, getUserInterviews, updateInterview } from '@/utils/localData';
import { Interview, ApplicationWithJob } from '@/utils/types';
import PageTransition from '@/components/layout/PageTransition';

const InterviewScheduling: React.FC = () => {
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [applications, setApplications] = useState<ApplicationWithJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [activeTab, setActiveTab] = useState('upcoming');
  
  const form = useForm({
    defaultValues: {
      applicationId: '',
      dateTime: new Date(),
      time: '10:00',
      duration: 60,
      location: '',
      locationType: 'video',
      interviewerName: '',
      interviewerEmail: '',
      meetingLink: '',
      notes: ''
    }
  });
  
  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      navigate('/auth');
      return;
    }
    
    // Get user's applications with job details
    const userApplications = getUserApplicationsWithJobs(user.id);
    setApplications(userApplications);
    
    // Get user's interviews
    const userInterviews = getUserInterviews(user.id);
    setInterviews(userInterviews);
    
    setLoading(false);
  }, [navigate]);
  
  const onSubmit = (values: any) => {
    const user = getCurrentUser();
    if (!user) return;
    
    const application = applications.find(app => app.id === values.applicationId);
    if (!application) return;
    
    // Combine date and time
    const dateTime = new Date(values.dateTime);
    const [hours, minutes] = values.time.split(':').map(Number);
    dateTime.setHours(hours, minutes, 0, 0);
    
    const interviewData = {
      applicationId: values.applicationId,
      jobId: application.jobId,
      userId: user.id,
      dateTime: dateTime.toISOString(),
      duration: Number(values.duration),
      location: values.locationType === 'inperson' 
        ? values.location 
        : values.locationType === 'video' 
          ? 'Video Call' 
          : 'Phone Call',
      status: 'Scheduled' as 'Scheduled' | 'Completed' | 'Canceled',
      interviewerName: values.interviewerName,
      interviewerEmail: values.interviewerEmail,
      meetingLink: values.locationType === 'video' ? values.meetingLink : undefined,
      notes: values.notes
    };
    
    const newInterview = scheduleInterview(interviewData);
    setInterviews(prev => [...prev, newInterview]);
    setShowScheduleDialog(false);
    form.reset();
  };
  
  const handleCancel = (interviewId: string) => {
    const interviewToUpdate = interviews.find(i => i.id === interviewId);
    if (!interviewToUpdate) return;
    
    const updatedInterview = { 
      ...interviewToUpdate, 
      status: 'Canceled' as 'Scheduled' | 'Completed' | 'Canceled' 
    };
    updateInterview(updatedInterview);
    
    setInterviews(prev =>
      prev.map(interview => interview.id === interviewId ? updatedInterview : interview)
    );
  };
  
  const filteredInterviews = interviews.filter(interview => {
    const interviewDate = new Date(interview.dateTime);
    const now = new Date();
    
    if (activeTab === 'upcoming') {
      return interviewDate > now && interview.status !== 'Canceled';
    } else if (activeTab === 'past') {
      return interviewDate < now || interview.status === 'Completed';
    } else if (activeTab === 'canceled') {
      return interview.status === 'Canceled';
    }
    
    return true;
  });
  
  const getJobTitle = (jobId: string) => {
    const application = applications.find(app => app.jobId === jobId);
    return application ? application.job.title : 'Unknown Position';
  };
  
  const getCompanyName = (jobId: string) => {
    const application = applications.find(app => app.jobId === jobId);
    return application ? application.job.company : 'Unknown Company';
  };
  
  const getInterviewTypeIcon = (location: string) => {
    if (location.includes('Video')) {
      return <Video className="h-4 w-4" />;
    } else if (location.includes('Phone')) {
      return <Smartphone className="h-4 w-4" />;
    } else {
      return <Building className="h-4 w-4" />;
    }
  };
  
  const formatDateTime = (dateTimeString: string) => {
    const dateTime = new Date(dateTimeString);
    return format(dateTime, "MMMM d, yyyy 'at' h:mm a");
  };
  
  const handleAddToCalendar = (interview: Interview) => {
    // In a real app, this would generate a calendar file or link to a calendar service
    // For now, we'll just show an alert
    alert('Calendar integration would be implemented here');
    
    // In a real implementation, we might do something like:
    // const element = document.createElement('a');
    // element.setAttribute('href', 'calendar-url-or-file');
    // element.setAttribute('download', 'interview.ics');
    // document.body.appendChild(element);
    // element.click();
    // document.body.removeChild(element);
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
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold mb-2">Interview Scheduling</h1>
                <p className="text-muted-foreground">Manage and schedule your job interviews</p>
              </div>
              
              <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
                <DialogTrigger asChild>
                  <Button className="mt-4 md:mt-0">Schedule Interview</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[550px]">
                  <DialogHeader>
                    <DialogTitle>Schedule New Interview</DialogTitle>
                  </DialogHeader>
                  
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="applicationId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Select Job Application</FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              value={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select a job application" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {applications.map(app => (
                                  <SelectItem key={app.id} value={app.id}>
                                    {app.job.title} at {app.job.company}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="dateTime"
                          render={({ field }) => (
                            <FormItem className="flex flex-col">
                              <FormLabel>Date</FormLabel>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <Button
                                    variant="outline"
                                    className="justify-start text-left font-normal"
                                  >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {field.value ? (
                                      format(field.value, "PPP")
                                    ) : (
                                      <span>Pick a date</span>
                                    )}
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                  <Calendar
                                    mode="single"
                                    selected={field.value}
                                    onSelect={field.onChange}
                                    initialFocus
                                  />
                                </PopoverContent>
                              </Popover>
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="time"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Time</FormLabel>
                              <FormControl>
                                <Input type="time" {...field} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="duration"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Duration (minutes)</FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              value={field.value.toString()}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select duration" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="30">30 minutes</SelectItem>
                                <SelectItem value="45">45 minutes</SelectItem>
                                <SelectItem value="60">60 minutes</SelectItem>
                                <SelectItem value="90">90 minutes</SelectItem>
                                <SelectItem value="120">120 minutes</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="locationType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Interview Type</FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              value={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select interview type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="video">Video Call</SelectItem>
                                <SelectItem value="phone">Phone Call</SelectItem>
                                <SelectItem value="inperson">In-Person</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                      
                      {form.watch('locationType') === 'inperson' && (
                        <FormField
                          control={form.control}
                          name="location"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Physical Location</FormLabel>
                              <FormControl>
                                <Input placeholder="Enter address" {...field} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      )}
                      
                      {form.watch('locationType') === 'video' && (
                        <FormField
                          control={form.control}
                          name="meetingLink"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Meeting Link</FormLabel>
                              <FormControl>
                                <Input placeholder="Enter meeting URL" {...field} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      )}
                      
                      <FormField
                        control={form.control}
                        name="interviewerName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Interviewer Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter interviewer's name" {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="interviewerEmail"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Interviewer Email</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter interviewer's email" {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="notes"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Notes</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Add any additional information about the interview" 
                                {...field} 
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <DialogFooter>
                        <Button variant="outline" type="button" onClick={() => setShowScheduleDialog(false)}>
                          Cancel
                        </Button>
                        <Button type="submit">Schedule Interview</Button>
                      </DialogFooter>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>
            
            <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
              <TabsList className="grid grid-cols-3 w-full md:w-auto">
                <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
                <TabsTrigger value="past">Past</TabsTrigger>
                <TabsTrigger value="canceled">Canceled</TabsTrigger>
              </TabsList>
            </Tabs>
            
            {filteredInterviews.length === 0 ? (
              <Card className="text-center py-12">
                <CardContent>
                  <div className="mx-auto mb-4 h-16 w-16 text-muted-foreground flex items-center justify-center rounded-full bg-muted">
                    <CalendarIcon2 className="h-8 w-8" />
                  </div>
                  <h3 className="text-lg font-medium mb-2">No interviews found</h3>
                  <p className="text-muted-foreground mb-6">You don't have any interviews in this category.</p>
                  <Button onClick={() => setShowScheduleDialog(true)}>Schedule Interview</Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {filteredInterviews.map((interview) => (
                  <Card key={interview.id} className="overflow-hidden">
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row md:items-center gap-6">
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold mb-1">
                            {getJobTitle(interview.jobId)}
                          </h3>
                          <p className="text-muted-foreground mb-4">
                            {getCompanyName(interview.jobId)}
                          </p>
                          
                          <div className="flex flex-wrap gap-2 mb-4">
                            <Badge variant={interview.status === 'Scheduled' ? 'default' : interview.status === 'Completed' ? 'secondary' : 'destructive'}>
                              {interview.status}
                            </Badge>
                            <Badge variant="outline" className="bg-blue-50 text-blue-700">
                              <Clock className="h-3 w-3 mr-1" />
                              {interview.duration} minutes
                            </Badge>
                            <Badge variant="outline">
                              {getInterviewTypeIcon(interview.location)}
                              <span className="ml-1">{interview.location}</span>
                            </Badge>
                          </div>
                          
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center text-muted-foreground">
                              <CalendarIcon2 className="h-4 w-4 mr-2" />
                              {formatDateTime(interview.dateTime)}
                            </div>
                            
                            {interview.meetingLink && (
                              <div className="flex items-center text-muted-foreground">
                                <Video className="h-4 w-4 mr-2" />
                                <a href={interview.meetingLink} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                                  Video Conference Link
                                </a>
                              </div>
                            )}
                            
                            <div className="flex items-center text-muted-foreground">
                              <User className="h-4 w-4 mr-2" />
                              Interviewer: {interview.interviewerName}
                              {interview.interviewerEmail && ` (${interview.interviewerEmail})`}
                            </div>
                            
                            {interview.notes && (
                              <div className="mt-2 border-t pt-2">
                                <p className="text-sm text-muted-foreground">{interview.notes}</p>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex flex-col gap-2">
                          {interview.status === 'Scheduled' && (
                            <>
                              <Button 
                                variant="outline" 
                                className="whitespace-nowrap"
                                onClick={() => handleAddToCalendar(interview)}
                              >
                                <CalendarIcon2 className="mr-2 h-4 w-4" />
                                Add to Calendar
                              </Button>
                              
                              <Button 
                                variant="outline" 
                                className="text-red-600 border-red-200 hover:bg-red-50"
                                onClick={() => handleCancel(interview.id)}
                              >
                                <XCircle className="mr-2 h-4 w-4" />
                                Cancel
                              </Button>
                            </>
                          )}
                          
                          {interview.status === 'Completed' && (
                            <Badge variant="outline" className="py-1 px-3 bg-green-50 text-green-700 border-green-200">
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Completed
                            </Badge>
                          )}
                          
                          {interview.status === 'Canceled' && (
                            <Badge variant="outline" className="py-1 px-3 bg-red-50 text-red-700 border-red-200">
                              <XCircle className="mr-2 h-4 w-4" />
                              Canceled
                            </Badge>
                          )}
                        </div>
                      </div>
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

export default InterviewScheduling;
