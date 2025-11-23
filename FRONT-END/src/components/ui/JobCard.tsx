
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Job } from '@/types/backend-types';
import { formatDistanceToNow } from 'date-fns';
import { MapPin, Clock, DollarSign } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface JobCardProps {
  job: Job;
  compact?: boolean;
  onClick?: () => void; // Make onClick optional to fix the type error
}

const JobCard = ({ job, compact = false, onClick }: JobCardProps) => {
  const [isHovered, setIsHovered] = useState(false);

  // Safely parse posted date with fallback
  const getTimeAgo = () => {
    if (!job.postedDate) {
      return 'Recently posted';
    }

    try {
      const postedDate = new Date(job.postedDate);
      // Check if date is valid
      if (isNaN(postedDate.getTime())) {
        return 'Recently posted';
      }
      return formatDistanceToNow(postedDate, { addSuffix: true });
    } catch {
      return 'Recently posted';
    }
  };

  const timeAgo = getTimeAgo();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{
        y: -5,
        transition: { duration: 0.2 }
      }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <Card className="overflow-hidden border border-slate-200/60 bg-white transition-all duration-300 h-full">
        <CardContent className={`p-0 ${compact ? 'pb-0' : ''}`}>
          {/* Logo & company header */}
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="bg-primary/5 w-10 h-10 rounded-full flex items-center justify-center">
                {job.companyLogo ? (
                  <img
                    src={job.companyLogo}
                    alt={job.company}
                    className="w-8 h-8 rounded-full object-contain"
                  />
                ) : (
                  <span className="text-primary font-semibold text-sm">
                    {job.company.substring(0, 2).toUpperCase()}
                  </span>
                )}
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">{job.company}</h3>
                {job.source && job.source !== 'Internal' && (
                  <Badge className="text-xs">
                    Via {job.source}
                  </Badge>
                )}
              </div>
            </div>
            <Badge
              className={
                job.type === 'Full-time' || job.experienceLevel === 'Full-time' ? 'bg-green-50 text-green-700 hover:bg-green-50' :
                  job.type === 'Part-time' || job.experienceLevel === 'Part-time' ? 'bg-blue-50 text-blue-700 hover:bg-blue-50' :
                    job.type === 'Contract' || job.experienceLevel === 'Contract' ? 'bg-purple-50 text-purple-700 hover:bg-purple-50' :
                      job.type === 'Internship' || job.experienceLevel === 'Internship' ? 'bg-yellow-50 text-yellow-700 hover:bg-yellow-50' :
                        'bg-teal-50 text-teal-700 hover:bg-teal-50'
              }
            >
              {job.type}
            </Badge>
          </div>

          {/* Job details */}
          <div className="p-5">
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              {job.title}
            </h2>

            <div className="flex flex-wrap gap-3 text-sm text-slate-500 mb-4">
              <div className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                <span>{job.location}</span>
              </div>
              {job.salary && (
                <div className="flex items-center gap-1">
                  <DollarSign className="h-3.5 w-3.5" />
                  <span>{job.salary}</span>
                </div>
              )}
              <div className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                <span>{timeAgo}</span>
              </div>
            </div>

            {!compact && (
              <div className="text-sm text-slate-600 mb-4">
                <p className="line-clamp-3">{job.description}</p>
              </div>
            )}

            {!compact && (
              <div className="flex flex-wrap gap-2 mt-4">
                {(job.requiredSkills || []).slice(0, 3).map((req, index) => (
                  <Badge key={index} className="bg-slate-50">
                    {req}
                  </Badge>
                ))}
                {(job.requiredSkills || []).length > 3 && (
                  <Badge className="bg-slate-50">
                    +{(job.requiredSkills || []).length - 3} more
                  </Badge>
                )}
              </div>
            )}
          </div>
        </CardContent>

        <CardFooter className={`p-5 pt-0 ${compact ? 'pt-5 border-t border-slate-100' : ''}`}>
          <div className="w-full flex justify-between items-center">
            {onClick ? (
              <Button
                className="w-full transition-all duration-300"
                onClick={onClick}
              >
                {compact ? 'View Details' : 'Apply Now'}
              </Button>
            ) : (
              <Link to={`/jobs/${job.id}`} className="w-full">
                <Button
                  className="w-full transition-all duration-300"
                >
                  {compact ? 'View Details' : 'Apply Now'}
                </Button>
              </Link>
            )}
          </div>
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export default JobCard;
