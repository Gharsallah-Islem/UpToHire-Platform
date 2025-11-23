import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Github, Linkedin, Mail, User as UserIcon, TrendingUp, Briefcase, Clock, CheckCircle } from 'lucide-react';
import { authService } from '@/services/auth.service';
import orchestrationService from '@/services/orchestration.service';
import { UserProfile, UpdateProfileRequest, UserStats, DigitalFootprint } from '@/types/backend-types';

const Profile = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [footprint, setFootprint] = useState<DigitalFootprint | null>(null);
  const [linkedinFootprint, setLinkedinFootprint] = useState<DigitalFootprint | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingFootprint, setLoadingFootprint] = useState(false);
  const [loadingLinkedInFootprint, setLoadingLinkedInFootprint] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showLinkedInDetailsModal, setShowLinkedInDetailsModal] = useState(false);
  const [linkedinDetails, setLinkedinDetails] = useState({
    headline: '',
    connections: 0,
    certifications: [] as string[],
    endorsements: [] as string[]
  });
  const [formData, setFormData] = useState<UpdateProfileRequest>({
    email: '',
    githubUsername: '',
    linkedinUrl: ''
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = () => {
    const currentUser = authService.getCurrentUser();

    if (!currentUser) {
      toast.error('Please login first');
      navigate('/auth');
      return;
    }

    const mockProfile: UserProfile = {
      id: parseInt(currentUser.id),
      username: currentUser.name,
      email: currentUser.email,
      githubUsername: currentUser.githubUsername,
      linkedinUrl: undefined,
      role: currentUser.role as 'USER' | 'ADMIN',
      createdAt: currentUser.createdAt
    };

    setProfile(mockProfile);
    setFormData({
      email: mockProfile.email,
      githubUsername: mockProfile.githubUsername || '',
      linkedinUrl: mockProfile.linkedinUrl || ''
    });

    setStats({
      totalApplications: 12,
      pendingApplications: 5,
      reviewedApplications: 4,
      interviewApplications: 3,
      hasGithub: !!mockProfile.githubUsername,
      hasLinkedin: !!mockProfile.linkedinUrl
    });

    if (mockProfile.githubUsername) {
      loadGitHubFootprint(mockProfile.githubUsername);
    }

    if (mockProfile.linkedinUrl) {
      loadLinkedInFootprint(mockProfile.linkedinUrl);
    }

    setLoading(false);
  };

  const loadGitHubFootprint = async (username: string) => {
    setLoadingFootprint(true);
    try {
      const data = await orchestrationService.analyzeGitHubProfile(username);
      setFootprint(data);
    } catch (error) {
      console.error('Error loading GitHub footprint:', error);
      toast.error('Failed to load GitHub profile analysis');
    } finally {
      setLoadingFootprint(false);
    }
  };

  const loadLinkedInFootprint = async (linkedinUrl: string) => {
    setLoadingLinkedInFootprint(true);
    try {
      // First, try auto-fetch to get LinkedIn data automatically
      console.log('🔍 Attempting auto-fetch for LinkedIn profile:', linkedinUrl);
      const autoFetchData = await orchestrationService.analyzeLinkedInProfileAuto(linkedinUrl);

      // Check if auto-fetch succeeded
      if (autoFetchData.status === 'PARTIAL') {
        // API key not configured or auto-fetch failed
        console.log('⚠️ Auto-fetch returned PARTIAL status. Falling back to manual entry.');
        toast.info('Please add LinkedIn profile details manually', {
          description: autoFetchData.errorMessage || 'Auto-fetch requires RapidAPI configuration'
        });

        // Show modal for manual entry
        setShowLinkedInDetailsModal(true);

        // Try manual analysis with saved details
        const savedDetails = localStorage.getItem('linkedinDetails');
        if (savedDetails) {
          const details = JSON.parse(savedDetails);
          setLinkedinDetails(details);

          const manualData = await orchestrationService.analyzeLinkedInProfile(
            linkedinUrl,
            details.headline,
            details.connections,
            details.certifications,
            details.endorsements
          );
          setLinkedinFootprint(manualData);
        }
      } else if (autoFetchData.status === 'FAILED') {
        // Auto-fetch encountered an error
        console.error('❌ Auto-fetch failed:', autoFetchData.errorMessage);
        toast.error('Auto-fetch failed. Please add details manually.');
        setShowLinkedInDetailsModal(true);
      } else {
        // Success! Auto-fetch worked
        console.log('✅ Auto-fetch successful!');
        setLinkedinFootprint(autoFetchData);

        // Save auto-fetched details to localStorage for future use
        if (autoFetchData.headline || autoFetchData.connections) {
          const details = {
            headline: autoFetchData.headline || '',
            connections: autoFetchData.connections || 0,
            certifications: autoFetchData.certifications || [],
            endorsements: autoFetchData.endorsements || []
          };
          localStorage.setItem('linkedinDetails', JSON.stringify(details));
          setLinkedinDetails(details);
        }

        toast.success('LinkedIn profile analyzed successfully!');
      }
    } catch (error) {
      console.error('Error loading LinkedIn footprint:', error);
      toast.error('Failed to analyze LinkedIn profile. Please try manual entry.');
      setShowLinkedInDetailsModal(true);
    } finally {
      setLoadingLinkedInFootprint(false);
    }
  };

  const handleSave = () => {
    if (!profile) return;

    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      const updated = {
        ...currentUser,
        email: formData.email,
        githubUsername: formData.githubUsername,
        linkedinUrl: formData.linkedinUrl
      };
      localStorage.setItem('currentUser', JSON.stringify(updated));

      setProfile({
        ...profile,
        email: formData.email,
        githubUsername: formData.githubUsername || undefined,
        linkedinUrl: formData.linkedinUrl || undefined
      });

      // Reload GitHub footprint if username changed
      if (formData.githubUsername && formData.githubUsername !== profile.githubUsername) {
        loadGitHubFootprint(formData.githubUsername);
      }

      // Reload LinkedIn footprint if URL changed
      if (formData.linkedinUrl && formData.linkedinUrl !== profile.linkedinUrl) {
        loadLinkedInFootprint(formData.linkedinUrl);
      }

      toast.success('Profile updated successfully');
      setIsEditing(false);
    }
  };

  const handleLinkedInDetailsSubmit = () => {
    // Save LinkedIn details to localStorage
    localStorage.setItem('linkedinDetails', JSON.stringify(linkedinDetails));

    // Reload LinkedIn footprint with new details
    if (formData.linkedinUrl) {
      loadLinkedInFootprint(formData.linkedinUrl);
    }

    setShowLinkedInDetailsModal(false);
    toast.success('LinkedIn details saved successfully');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="container mx-auto pt-28 px-4">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3">Loading profile...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="container mx-auto pt-28 px-4">
          <div className="text-center">
            <p>Please login to view your profile</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <Navbar />

      <div className="container mx-auto pt-28 px-4">
        <div className="max-w-5xl mx-auto space-y-6">

          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">My Profile</h1>
              <p className="text-slate-600 mt-1">Manage your account and preferences</p>
            </div>
            {!isEditing && (
              <Button onClick={() => setIsEditing(true)}>
                Edit Profile
              </Button>
            )}
          </div>

          {stats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-600">Total Applications</p>
                      <p className="text-2xl font-bold">{stats.totalApplications}</p>
                    </div>
                    <Briefcase className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-600">Pending</p>
                      <p className="text-2xl font-bold text-orange-600">{stats.pendingApplications}</p>
                    </div>
                    <Clock className="h-8 w-8 text-orange-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-600">Reviewed</p>
                      <p className="text-2xl font-bold text-blue-600">{stats.reviewedApplications}</p>
                    </div>
                    <CheckCircle className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-600">Interviews</p>
                      <p className="text-2xl font-bold text-green-600">{stats.interviewApplications}</p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Your personal details and contact information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <div className="flex items-center gap-2">
                    <UserIcon className="h-4 w-4 text-slate-500" />
                    <Input
                      id="username"
                      value={profile.username}
                      disabled
                      className="bg-slate-100"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-slate-500" />
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      disabled={!isEditing}
                      className={!isEditing ? 'bg-slate-100' : ''}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="github">GitHub Username</Label>
                  <div className="flex items-center gap-2">
                    <Github className="h-4 w-4 text-slate-500" />
                    <Input
                      id="github"
                      value={formData.githubUsername}
                      onChange={(e) => setFormData({ ...formData, githubUsername: e.target.value })}
                      disabled={!isEditing}
                      placeholder="your-github-username"
                      className={!isEditing ? 'bg-slate-100' : ''}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="linkedin">LinkedIn URL</Label>
                  <div className="flex items-center gap-2">
                    <Linkedin className="h-4 w-4 text-slate-500" />
                    <Input
                      id="linkedin"
                      value={formData.linkedinUrl}
                      onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                      disabled={!isEditing}
                      placeholder="https://linkedin.com/in/..."
                      className={!isEditing ? 'bg-slate-100' : ''}
                    />
                  </div>
                </div>
              </div>

              {isEditing && (
                <div className="flex gap-2 pt-4">
                  <Button onClick={handleSave}>
                    Save Changes
                  </Button>
                  <Button
                    onClick={() => {
                      setIsEditing(false);
                      setFormData({
                        email: profile.email,
                        githubUsername: profile.githubUsername || '',
                        linkedinUrl: profile.linkedinUrl || ''
                      });
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {formData.githubUsername && (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Github className="h-5 w-5" />
                  <CardTitle>GitHub Digital Footprint</CardTitle>
                </div>
                <CardDescription>
                  Your GitHub activity analysis helps boost your job matches by up to 10%
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loadingFootprint ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-3">Analyzing GitHub profile...</span>
                  </div>
                ) : footprint ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <div className="flex justify-between mb-2">
                          <span className="text-sm font-medium">Activity Score</span>
                          <span className="text-sm font-bold">{footprint.activityScore}%</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all"
                            style={{ width: `${footprint.activityScore}%` }}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between mb-2">
                          <span className="text-sm font-medium">Diversity Score</span>
                          <span className="text-sm font-bold">{footprint.diversityScore}%</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div
                            className="bg-green-600 h-2 rounded-full transition-all"
                            style={{ width: `${footprint.diversityScore}%` }}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between mb-2">
                          <span className="text-sm font-medium">Impact Score</span>
                          <span className="text-sm font-bold">{footprint.impactScore}%</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div
                            className="bg-purple-600 h-2 rounded-full transition-all"
                            style={{ width: `${footprint.impactScore}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-3 bg-slate-50 rounded-lg">
                        <p className="text-2xl font-bold text-blue-600">{footprint.totalRepositories}</p>
                        <p className="text-sm text-slate-600">Repositories</p>
                      </div>
                      <div className="text-center p-3 bg-slate-50 rounded-lg">
                        <p className="text-2xl font-bold text-yellow-600">{footprint.totalStars}</p>
                        <p className="text-sm text-slate-600">Stars</p>
                      </div>
                      <div className="text-center p-3 bg-slate-50 rounded-lg">
                        <p className="text-2xl font-bold text-green-600">{footprint.totalForks}</p>
                        <p className="text-sm text-slate-600">Forks</p>
                      </div>
                      <div className="text-center p-3 bg-slate-50 rounded-lg">
                        <p className="text-2xl font-bold text-purple-600">
                          {footprint.primaryLanguages ? Object.keys(footprint.primaryLanguages).length : 0}
                        </p>
                        <p className="text-sm text-slate-600">Languages</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-medium mb-2">Programming Languages</p>
                      <div className="flex flex-wrap gap-2">
                        {footprint.primaryLanguages && Object.keys(footprint.primaryLanguages).map((lang, idx) => (
                          <Badge key={idx} className="bg-blue-100 text-blue-800">
                            {lang}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <h4 className="font-semibold text-blue-900 mb-2">How GitHub Boosts Your Profile</h4>
                      <ul className="space-y-1 text-sm text-blue-800">
                        <li>• <strong>Activity Score</strong>: Recent commits and contributions</li>
                        <li>• <strong>Diversity Score</strong>: Variety of languages and projects</li>
                        <li>• <strong>Impact Score</strong>: Stars, forks, and community engagement</li>
                        <li>• Combined, these can boost your job matches by up to 10%!</li>
                      </ul>
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-600 text-center py-8">
                    No GitHub data available. Make sure your username is correct.
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {formData.linkedinUrl && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Linkedin className="h-5 w-5" />
                    <CardTitle>LinkedIn Professional Footprint</CardTitle>
                  </div>
                  <Button
                    onClick={() => setShowLinkedInDetailsModal(true)}
                  >
                    Add Details
                  </Button>
                </div>
                <CardDescription>
                  Your LinkedIn profile helps showcase your professional network and credentials
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loadingLinkedInFootprint ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-3">Analyzing LinkedIn profile...</span>
                  </div>
                ) : linkedinFootprint ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <div className="flex justify-between mb-2">
                          <span className="text-sm font-medium">Network Score</span>
                          <span className="text-sm font-bold">{Math.round(linkedinFootprint.activityScore)}%</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all"
                            style={{ width: `${linkedinFootprint.activityScore}%` }}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between mb-2">
                          <span className="text-sm font-medium">Credibility Score</span>
                          <span className="text-sm font-bold">{Math.round(linkedinFootprint.diversityScore)}%</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div
                            className="bg-green-600 h-2 rounded-full transition-all"
                            style={{ width: `${linkedinFootprint.diversityScore}%` }}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between mb-2">
                          <span className="text-sm font-medium">Professionalism Score</span>
                          <span className="text-sm font-bold">{Math.round(linkedinFootprint.impactScore)}%</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div
                            className="bg-purple-600 h-2 rounded-full transition-all"
                            style={{ width: `${linkedinFootprint.impactScore}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-3 bg-slate-50 rounded-lg">
                        <p className="text-2xl font-bold text-blue-600">{linkedinFootprint.connections || 0}</p>
                        <p className="text-sm text-slate-600">Connections</p>
                      </div>
                      <div className="text-center p-3 bg-slate-50 rounded-lg">
                        <p className="text-2xl font-bold text-green-600">
                          {linkedinFootprint.certifications?.length || 0}
                        </p>
                        <p className="text-sm text-slate-600">Certifications</p>
                      </div>
                      <div className="text-center p-3 bg-slate-50 rounded-lg">
                        <p className="text-2xl font-bold text-purple-600">
                          {linkedinFootprint.endorsements?.length || 0}
                        </p>
                        <p className="text-sm text-slate-600">Endorsements</p>
                      </div>
                      <div className="text-center p-3 bg-slate-50 rounded-lg">
                        <p className="text-2xl font-bold text-orange-600">
                          {Math.round(linkedinFootprint.overallFootprintScore || 0)}
                        </p>
                        <p className="text-sm text-slate-600">Overall Score</p>
                      </div>
                    </div>

                    {linkedinFootprint.headline && (
                      <div>
                        <p className="text-sm font-medium mb-2">Professional Headline</p>
                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                          <p className="text-slate-700">{linkedinFootprint.headline}</p>
                        </div>
                      </div>
                    )}

                    {linkedinFootprint.endorsements && linkedinFootprint.endorsements.length > 0 && (
                      <div>
                        <p className="text-sm font-medium mb-2">Top Endorsements</p>
                        <div className="flex flex-wrap gap-2">
                          {linkedinFootprint.endorsements.slice(0, 10).map((skill, idx) => (
                            <Badge key={idx} className="bg-green-100 text-green-800">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <h4 className="font-semibold text-blue-900 mb-2">How LinkedIn Boosts Your Profile</h4>
                      <ul className="space-y-1 text-sm text-blue-800">
                        <li>• <strong>Network Score</strong>: Professional connections (500+ is ideal)</li>
                        <li>• <strong>Credibility Score</strong>: Certifications and skill endorsements</li>
                        <li>• <strong>Professionalism Score</strong>: Headline quality and completeness</li>
                        <li>• A strong LinkedIn presence can boost your professional credibility!</li>
                      </ul>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-slate-600 mb-4">
                      Add your LinkedIn details to see your professional footprint analysis
                    </p>
                    <Button onClick={() => setShowLinkedInDetailsModal(true)}>
                      Add LinkedIn Details
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* LinkedIn Details Modal */}
          {showLinkedInDetailsModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto m-4">
                <CardHeader>
                  <CardTitle>LinkedIn Profile Details</CardTitle>
                  <CardDescription>
                    Add your LinkedIn information to get a professional footprint analysis
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="headline">Professional Headline</Label>
                    <Input
                      id="headline"
                      value={linkedinDetails.headline}
                      onChange={(e) => setLinkedinDetails({ ...linkedinDetails, headline: e.target.value })}
                      placeholder="e.g., Senior Software Engineer at Tech Company"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="connections">Number of Connections</Label>
                    <Input
                      id="connections"
                      type="number"
                      value={linkedinDetails.connections}
                      onChange={(e) => setLinkedinDetails({ ...linkedinDetails, connections: parseInt(e.target.value) || 0 })}
                      placeholder="e.g., 500"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="certifications">Certifications (comma-separated)</Label>
                    <Input
                      id="certifications"
                      value={linkedinDetails.certifications.join(', ')}
                      onChange={(e) => setLinkedinDetails({
                        ...linkedinDetails,
                        certifications: e.target.value.split(',').map(s => s.trim()).filter(s => s)
                      })}
                      placeholder="e.g., AWS Certified, PMP, Scrum Master"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="endorsements">Top Skills/Endorsements (comma-separated)</Label>
                    <Input
                      id="endorsements"
                      value={linkedinDetails.endorsements.join(', ')}
                      onChange={(e) => setLinkedinDetails({
                        ...linkedinDetails,
                        endorsements: e.target.value.split(',').map(s => s.trim()).filter(s => s)
                      })}
                      placeholder="e.g., JavaScript, React, Node.js, Python"
                    />
                  </div>

                  <div className="flex gap-2 pt-4">
                    <Button onClick={handleLinkedInDetailsSubmit}>
                      Save & Analyze
                    </Button>
                    <Button
                      onClick={() => setShowLinkedInDetailsModal(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button onClick={() => navigate('/cv-scan')} className="w-full">
                  Upload Resume
                </Button>
                <Button onClick={() => navigate('/applications')} className="w-full">
                  View Applications
                </Button>
                <Button onClick={() => navigate('/jobs')} className="w-full">
                  Browse Jobs
                </Button>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
};

export default Profile;
