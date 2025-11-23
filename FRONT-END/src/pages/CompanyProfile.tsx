
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { getCompanyProfile, getCompanyJobs } from '@/utils/localData';
import { CompanyProfile as CompanyProfileType, Job } from '@/utils/types';
import JobCard from '@/components/ui/JobCard';
import { Building, Users, Flag, MapPin, Globe, CheckCircle2 } from 'lucide-react';
import PageTransition from '@/components/layout/PageTransition';

const CompanyProfile = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [company, setCompany] = useState<CompanyProfileType | null>(null);
  const [companyJobs, setCompanyJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    if (id) {
      const companyData = getCompanyProfile(id);
      setCompany(companyData);
      
      const jobs = getCompanyJobs(id);
      setCompanyJobs(jobs);
    }
    setLoading(false);
  }, [id]);
  
  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto pt-28 px-4">
          <div className="animate-pulse max-w-4xl mx-auto">
            <div className="h-10 bg-secondary rounded w-3/4 mb-4"></div>
            <div className="h-6 bg-secondary rounded w-1/2 mb-10"></div>
            <div className="h-64 bg-secondary rounded mb-6"></div>
          </div>
        </div>
      </div>
    );
  }
  
  if (!company) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto pt-28 px-4">
          <Card className="max-w-4xl mx-auto">
            <CardContent className="pt-6">
              <div className="text-center py-10">
                <h2 className="text-2xl font-semibold mb-2">Company Not Found</h2>
                <p className="text-muted-foreground mb-6">The company you're looking for doesn't exist or has been removed.</p>
                <Button onClick={() => navigate('/jobs')}>
                  Browse Jobs
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }
  
  return (
    <PageTransition>
      <div className="min-h-screen bg-background pb-20">
        <Navbar />
        
        <div className="container mx-auto pt-28 px-4">
          <div className="max-w-4xl mx-auto">
            <Card className="mb-6 overflow-hidden">
              <div className="h-32 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
              <div className="relative px-6">
                <Avatar className="absolute -top-16 border-4 border-background w-32 h-32">
                  <div className="flex items-center justify-center w-full h-full bg-slate-100 text-slate-600 text-3xl font-bold">
                    {company.name.charAt(0)}
                  </div>
                </Avatar>
                
                <div className="pt-20 pb-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h1 className="text-3xl font-bold mb-2">{company.name}</h1>
                      <div className="flex items-center text-muted-foreground mb-4">
                        <MapPin className="w-4 h-4 mr-1" />
                        <span>{company.headquarters}</span>
                        <span className="mx-2">•</span>
                        <Globe className="w-4 h-4 mr-1" />
                        <a href={company.website} className="text-blue-600 hover:underline" target="_blank" rel="noopener noreferrer">
                          Website
                        </a>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2">
                      <Badge variant="outline" className="bg-blue-50 text-blue-700">
                        {company.size}
                      </Badge>
                      <Badge variant="outline" className="bg-green-50 text-green-700">
                        {company.industry}
                      </Badge>
                    </div>
                  </div>
                  
                  <p className="mt-4">{company.description}</p>
                </div>
              </div>
            </Card>
            
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="mb-6 grid w-full grid-cols-3">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="culture">Culture & Benefits</TabsTrigger>
                <TabsTrigger value="jobs">Open Positions ({companyJobs.length})</TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview">
                <Card>
                  <CardContent className="pt-6">
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-lg font-semibold mb-2 flex items-center">
                          <Building className="mr-2 h-5 w-5 text-blue-600" />
                          About {company.name}
                        </h3>
                        <p className="text-muted-foreground">{company.about}</p>
                      </div>
                      
                      <div>
                        <h3 className="text-lg font-semibold mb-2 flex items-center">
                          <Users className="mr-2 h-5 w-5 text-blue-600" />
                          Leadership
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {company.leadership.map((leader, index) => (
                            <div key={index} className="flex items-center space-x-3">
                              <Avatar className="w-10 h-10">
                                <div className="flex items-center justify-center w-full h-full bg-slate-200 text-slate-600 font-medium">
                                  {leader.name.charAt(0)}
                                </div>
                              </Avatar>
                              <div>
                                <div className="font-medium">{leader.name}</div>
                                <div className="text-sm text-muted-foreground">{leader.position}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="text-lg font-semibold mb-2 flex items-center">
                          <Flag className="mr-2 h-5 w-5 text-blue-600" />
                          Mission & Vision
                        </h3>
                        <p className="text-muted-foreground">{company.mission}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="culture">
                <Card>
                  <CardContent className="pt-6">
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-lg font-semibold mb-2">Company Culture</h3>
                        <p className="text-muted-foreground">{company.culture}</p>
                      </div>
                      
                      <div>
                        <h3 className="text-lg font-semibold mb-2">Benefits & Perks</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {company.benefits.map((benefit, index) => (
                            <div key={index} className="flex items-start space-x-2">
                              <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
                              <div>
                                <div className="font-medium">{benefit.title}</div>
                                <div className="text-sm text-muted-foreground">{benefit.description}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="text-lg font-semibold mb-2">Work-Life Balance</h3>
                        <p className="text-muted-foreground">{company.workLifeBalance}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="jobs">
                {companyJobs.length === 0 ? (
                  <Card className="text-center py-10">
                    <CardContent>
                      <p className="text-muted-foreground">No open positions at the moment.</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {companyJobs.map((job) => (
                      <JobCard 
                        key={job.id}
                        job={job}
                        onClick={() => navigate(`/jobs/${job.id}`)}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default CompanyProfile;
