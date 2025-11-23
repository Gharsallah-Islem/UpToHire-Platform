import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import EmailMonitoringSettings from '@/components/EmailMonitoringSettings';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import {
    Briefcase, MapPin, Calendar, TrendingUp, Clock, CheckCircle,
    XCircle, Eye, AlertCircle
} from 'lucide-react';
import { Application } from '@/types/backend-types';
import applicationService from '@/services/application.service';
import { authService } from '@/services/auth.service';

const Applications = () => {
    const navigate = useNavigate();
    const [applications, setApplications] = useState<Application[]>([]);
    const [filteredApplications, setFilteredApplications] = useState<Application[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        const currentUser = authService.getCurrentUser();
        if (!currentUser) {
            toast.error('Please login to view applications');
            navigate('/auth');
            return;
        }

        loadApplications();
    }, []);

    useEffect(() => {
        filterApplications();
    }, [statusFilter, applications]);

    const loadApplications = async () => {
        try {
            const data = await applicationService.getMyApplications();
            setApplications(data);
        } catch (error) {
            console.error('Error loading applications:', error);
            toast.error('Failed to load applications');
        } finally {
            setLoading(false);
        }
    };

    const filterApplications = () => {
        if (statusFilter === 'all') {
            setFilteredApplications(applications);
        } else {
            setFilteredApplications(
                applications.filter(app => app.status === statusFilter.toUpperCase())
            );
        }
    };

    const handleWithdraw = async (applicationId: number) => {
        if (!confirm('Are you sure you want to withdraw this application?')) {
            return;
        }

        try {
            await applicationService.withdrawApplication(applicationId);
            toast.success('Application withdrawn successfully');
            loadApplications();
        } catch (error) {
            console.error('Error withdrawing application:', error);
            toast.error('Failed to withdraw application');
        }
    };

    const getStatusBadge = (status: string) => {
        const statusConfig: Record<string, { color: string; icon: any; label: string }> = {
            PENDING: { color: 'bg-orange-100 text-orange-800', icon: Clock, label: 'Pending' },
            REVIEWED: { color: 'bg-blue-100 text-blue-800', icon: CheckCircle, label: 'Reviewed' },
            INTERVIEW: { color: 'bg-green-100 text-green-800', icon: TrendingUp, label: 'Interview' },
            REJECTED: { color: 'bg-red-100 text-red-800', icon: XCircle, label: 'Rejected' },
            WITHDRAWN: { color: 'bg-gray-100 text-gray-800', icon: AlertCircle, label: 'Withdrawn' }
        };

        const config = statusConfig[status] || statusConfig.PENDING;
        const Icon = config.icon;

        return (
            <Badge className={`${config.color} flex items-center gap-1`}>
                <Icon className="w-3 h-3" />
                {config.label}
            </Badge>
        );
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getStatusCounts = () => {
        return {
            all: applications.length,
            pending: applications.filter(a => a.status === 'PENDING').length,
            reviewed: applications.filter(a => a.status === 'REVIEWED').length,
            interview: applications.filter(a => a.status === 'INTERVIEW').length,
            rejected: applications.filter(a => a.status === 'REJECTED').length,
        };
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50">
                <Navbar />
                <div className="container mx-auto pt-28 px-4">
                    <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        <span className="ml-3">Loading applications...</span>
                    </div>
                </div>
            </div>
        );
    }

    const counts = getStatusCounts();

    return (
        <div className="min-h-screen bg-slate-50 pb-20">
            <Navbar />

            <div className="container mx-auto pt-28 px-4">
                <div className="max-w-6xl mx-auto space-y-6">

                    {/* Header */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold">My Applications</h1>
                            <p className="text-slate-600 mt-1">Track your job applications and their status</p>
                        </div>
                        <Button onClick={() => navigate('/jobs')}>
                            Browse More Jobs
                        </Button>
                    </div>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        <Card className="cursor-pointer hover:bg-slate-50" onClick={() => setStatusFilter('all')}>
                            <CardContent className="pt-6">
                                <div className="text-center">
                                    <p className="text-2xl font-bold">{counts.all}</p>
                                    <p className="text-sm text-slate-600">Total</p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="cursor-pointer hover:bg-slate-50" onClick={() => setStatusFilter('pending')}>
                            <CardContent className="pt-6">
                                <div className="text-center">
                                    <p className="text-2xl font-bold text-orange-600">{counts.pending}</p>
                                    <p className="text-sm text-slate-600">Pending</p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="cursor-pointer hover:bg-slate-50" onClick={() => setStatusFilter('reviewed')}>
                            <CardContent className="pt-6">
                                <div className="text-center">
                                    <p className="text-2xl font-bold text-blue-600">{counts.reviewed}</p>
                                    <p className="text-sm text-slate-600">Reviewed</p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="cursor-pointer hover:bg-slate-50" onClick={() => setStatusFilter('interview')}>
                            <CardContent className="pt-6">
                                <div className="text-center">
                                    <p className="text-2xl font-bold text-green-600">{counts.interview}</p>
                                    <p className="text-sm text-slate-600">Interviews</p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="cursor-pointer hover:bg-slate-50" onClick={() => setStatusFilter('rejected')}>
                            <CardContent className="pt-6">
                                <div className="text-center">
                                    <p className="text-2xl font-bold text-red-600">{counts.rejected}</p>
                                    <p className="text-sm text-slate-600">Rejected</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Email Monitoring Settings */}
                    <EmailMonitoringSettings />

                    {/* Filter */}
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center gap-4">
                                <label className="text-sm font-medium">Filter by Status:</label>
                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger className="w-[200px]">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Applications</SelectItem>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="reviewed">Reviewed</SelectItem>
                                        <SelectItem value="interview">Interview</SelectItem>
                                        <SelectItem value="rejected">Rejected</SelectItem>
                                        <SelectItem value="withdrawn">Withdrawn</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Applications List */}
                    {filteredApplications.length === 0 ? (
                        <Card>
                            <CardContent className="pt-6 text-center py-12">
                                <Briefcase className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold mb-2">No Applications Found</h3>
                                <p className="text-slate-600 mb-6">
                                    {statusFilter === 'all'
                                        ? "You haven't applied to any jobs yet."
                                        : `No applications with status "${statusFilter}".`
                                    }
                                </p>
                                <Button onClick={() => navigate('/jobs')}>
                                    Browse Jobs
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-4">
                            {filteredApplications.map((application) => (
                                <Card key={application.id} className="hover:shadow-md transition-shadow">
                                    <CardContent className="pt-6">
                                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">

                                            {/* Job Info */}
                                            <div className="flex-1">
                                                <div className="flex items-start justify-between mb-2">
                                                    <div>
                                                        <h3 className="text-xl font-semibold mb-1">{application.jobTitle}</h3>
                                                        <p className="text-slate-600 mb-2">{application.jobCompany}</p>
                                                    </div>
                                                    {getStatusBadge(application.status)}
                                                </div>

                                                <div className="flex flex-wrap gap-3 text-sm text-slate-600 mb-3">
                                                    <div className="flex items-center gap-1">
                                                        <MapPin className="w-4 h-4" />
                                                        {application.jobLocation}
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <Calendar className="w-4 h-4" />
                                                        Applied {formatDate(application.appliedAt)}
                                                    </div>
                                                </div>

                                                {/* Match Scores */}
                                                {(application.matchScore || application.skillMatchScore || application.semanticScore) && (
                                                    <div className="flex gap-4 text-sm">
                                                        {application.matchScore && (
                                                            <div>
                                                                <span className="text-slate-600">Match: </span>
                                                                <span className="font-semibold text-blue-600">
                                                                    {Math.round(application.matchScore)}%
                                                                </span>
                                                            </div>
                                                        )}
                                                        {application.skillMatchScore && (
                                                            <div>
                                                                <span className="text-slate-600">Skills: </span>
                                                                <span className="font-semibold text-green-600">
                                                                    {Math.round(application.skillMatchScore)}%
                                                                </span>
                                                            </div>
                                                        )}
                                                        {application.semanticScore && (
                                                            <div>
                                                                <span className="text-slate-600">Semantic: </span>
                                                                <span className="font-semibold text-purple-600">
                                                                    {Math.round(application.semanticScore)}%
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Actions */}
                                            <div className="flex flex-col gap-2">
                                                <Button
                                                    onClick={() => navigate(`/jobs/${application.jobId}`)}
                                                    className="flex items-center gap-2 border border-slate-300"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                    View Job
                                                </Button>

                                                {application.status === 'PENDING' && (
                                                    <Button
                                                        onClick={() => handleWithdraw(application.id)}
                                                        className="text-red-600 hover:text-red-700 hover:bg-red-50 border border-red-300"
                                                    >
                                                        Withdraw
                                                    </Button>
                                                )}
                                            </div>
                                        </div>

                                        {/* Cover Letter Preview */}
                                        {application.coverLetter && (
                                            <div className="mt-4 pt-4 border-t">
                                                <p className="text-sm font-medium text-slate-700 mb-1">Cover Letter:</p>
                                                <p className="text-sm text-slate-600 line-clamp-2">
                                                    {application.coverLetter}
                                                </p>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default Applications;
