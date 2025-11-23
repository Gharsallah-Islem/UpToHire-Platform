import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ApplicationWithDetails } from "@/utils/types";
import { formatDistanceToNow } from "date-fns";
import { Download } from 'lucide-react';

interface AdminApplicationViewProps {
  application: ApplicationWithDetails;
  onClose: () => void;
  onStatusChange: (applicationId: string, status: ApplicationWithDetails['status']) => void;
}

const AdminApplicationView = ({ application, onClose, onStatusChange }: AdminApplicationViewProps) => {
  const getStatusColor = (status: ApplicationWithDetails['status']) => {
    switch (status) {
      case 'Accepted': return 'bg-green-100 text-green-800';
      case 'Rejected': return 'bg-red-100 text-red-800';
      case 'Reviewed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };
  
  const handleDownload = (dataUrl: string, type: 'resume' | 'profile') => {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${application.user.name}-${type}.${type === 'resume' ? 'pdf' : 'jpg'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">Application Details</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 mt-4">
          {/* Job Info */}
          <div className="bg-slate-50 p-4 rounded-lg">
            <h3 className="text-lg font-medium mb-2">{application.job.title}</h3>
            <p className="text-sm text-slate-600 mb-1">{application.job.company} • {application.job.location}</p>
            <p className="text-sm text-slate-600">
              Applied {formatDistanceToNow(new Date(application.appliedDate), { addSuffix: true })}
            </p>
          </div>
          
          {/* Applicant Info */}
          <div>
            <h3 className="text-lg font-medium mb-3">Applicant</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-slate-500">Name</p>
                <p>{application.user.name}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Email</p>
                <p>{application.user.email}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Phone</p>
                <p>{application.user.phone || "Not provided"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Location</p>
                <p>{application.user.location || "Not provided"}</p>
              </div>
              
              {/* Add file download buttons */}
              {application.user.profileImage && (
                <div>
                  <p className="text-sm font-medium text-slate-500">Profile Image</p>
                  <div className="flex items-center gap-2 mt-1">
                    <img 
                      src={application.user.profileImage} 
                      alt="Profile" 
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleDownload(application.user.profileImage!, 'profile')}
                    >
                      <Download className="h-4 w-4 mr-1" />
                      Download
                    </Button>
                  </div>
                </div>
              )}
              
              {application.user.resumeUrl && (
                <div>
                  <p className="text-sm font-medium text-slate-500">Resume</p>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleDownload(application.user.resumeUrl!, 'resume')}
                    className="mt-1"
                  >
                    <Download className="h-4 w-4 mr-1" />
                    Download Resume
                  </Button>
                </div>
              )}
            </div>
          </div>
          
          {/* Skills */}
          <div>
            <h3 className="text-lg font-medium mb-3">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {application.user.skills.length > 0 ? (
                application.user.skills.map((skill, index) => (
                  <Badge key={index} variant="secondary">{skill}</Badge>
                ))
              ) : (
                <p className="text-slate-500">No skills listed</p>
              )}
            </div>
          </div>
          
          {/* Experience */}
          {application.user.experience.length > 0 && (
            <div>
              <h3 className="text-lg font-medium mb-3">Experience</h3>
              <div className="space-y-3">
                {application.user.experience.map((exp) => (
                  <div key={exp.id} className="border-l-2 border-slate-200 pl-4">
                    <p className="font-medium">{exp.position}</p>
                    <p className="text-sm text-slate-600">{exp.company}</p>
                    <p className="text-xs text-slate-500">
                      {new Date(exp.startDate).toLocaleDateString()} - 
                      {exp.current ? " Present" : exp.endDate ? ` ${new Date(exp.endDate).toLocaleDateString()}` : ""}
                    </p>
                    <p className="text-sm mt-1">{exp.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Cover Letter */}
          {application.coverLetter && (
            <div>
              <h3 className="text-lg font-medium mb-3">Cover Letter</h3>
              <div className="bg-slate-50 p-4 rounded-lg">
                <p className="whitespace-pre-line">{application.coverLetter}</p>
              </div>
            </div>
          )}
          
          {/* Notes */}
          {application.notes && (
            <div>
              <h3 className="text-lg font-medium mb-3">Additional Notes</h3>
              <div className="bg-slate-50 p-4 rounded-lg">
                <p className="whitespace-pre-line">{application.notes}</p>
              </div>
            </div>
          )}
          
          {/* Application Status */}
          <div>
            <h3 className="text-lg font-medium mb-3">Status</h3>
            <div className="flex items-center space-x-2">
              <Badge className={getStatusColor(application.status)}>
                {application.status}
              </Badge>
            </div>
          </div>
        </div>
        
        <DialogFooter className="flex-col sm:flex-row gap-2 sm:gap-0 mt-6">
          {application.status === 'Pending' && (
            <>
              <Button
                variant="outline"
                onClick={() => onStatusChange(application.id, 'Reviewed')}
              >
                Mark as Reviewed
              </Button>
              <Button
                variant="outline"
                className="text-green-600"
                onClick={() => onStatusChange(application.id, 'Accepted')}
              >
                Accept
              </Button>
              <Button
                variant="outline"
                className="text-red-600"
                onClick={() => onStatusChange(application.id, 'Rejected')}
              >
                Reject
              </Button>
            </>
          )}
          
          {application.status === 'Reviewed' && (
            <>
              <Button
                variant="outline"
                className="text-green-600"
                onClick={() => onStatusChange(application.id, 'Accepted')}
              >
                Accept
              </Button>
              <Button
                variant="outline"
                className="text-red-600"
                onClick={() => onStatusChange(application.id, 'Rejected')}
              >
                Reject
              </Button>
            </>
          )}
          
          <Button onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AdminApplicationView;
