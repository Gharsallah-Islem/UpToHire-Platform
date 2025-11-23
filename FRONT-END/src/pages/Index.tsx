
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowRight, Briefcase, CheckCircle, Users, Star, ChevronRight, GraduationCap, Zap } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import { isAdmin, setAdmin } from '@/utils/localData';

const Index = () => {
  const navigate = useNavigate();
  
  // Enable direct admin access from root - for development only
  const handleAdminAccess = () => {
    setAdmin(true);
    navigate('/admin');
  };
  
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-32 pb-16 md:pt-40 md:pb-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-subtle opacity-60 -z-10"></div>
        <div className="absolute top-0 left-0 right-0 h-40 bg-gradient-to-b from-white to-transparent -z-10"></div>
        
        {/* Animated background elements */}
        <motion.div 
          className="absolute -right-20 top-40 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl"
          animate={{ 
            x: [0, 20, 0], 
            y: [0, -30, 0],
            opacity: [0.4, 0.6, 0.4] 
          }} 
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="absolute -left-20 bottom-40 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl"
          animate={{ 
            x: [0, -20, 0], 
            y: [0, 20, 0],
            opacity: [0.3, 0.5, 0.3] 
          }} 
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        />
        
        <div className="container px-4 mx-auto relative z-10">
          <div className="max-w-5xl mx-auto text-center">
            <motion.div 
              className="inline-block px-4 py-1 mb-6 rounded-full bg-blue-100 text-blue-700 text-sm font-medium"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              Find Your Dream Career Today
            </motion.div>
            
            <motion.h1 
              className="text-4xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              Your Career Journey Starts Here
            </motion.h1>
            
            <motion.p 
              className="text-lg md:text-xl text-slate-600 mb-8 max-w-3xl mx-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              HireFlow connects talented professionals with their dream jobs. Browse opportunities, 
              create your profile, and start applying today.
            </motion.p>
            
            <motion.div 
              className="flex flex-col sm:flex-row gap-4 justify-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <Button 
                size="lg" 
                onClick={() => navigate('/jobs')}
                className="px-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 shadow-md hover:shadow-lg"
              >
                Browse Jobs
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              
              <Button 
                variant="outline" 
                size="lg" 
                onClick={() => navigate('/auth')}
                className="px-6 border-blue-300 hover:border-blue-400 hover:bg-blue-50 transition-all duration-300"
              >
                Create Account
              </Button>
              
              {/* Admin Access Button - for demonstration purposes */}
              <Button 
                variant="ghost" 
                size="sm"
                onClick={handleAdminAccess}
                className="mt-2 text-xs text-slate-500 hover:text-slate-700"
              >
                Admin Access
              </Button>
            </motion.div>
          </div>
        </div>
      </section>
      
      {/* Stats Section */}
      <section className="py-12 bg-white border-y border-slate-100">
        <div className="container px-4 mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <motion.div 
              className="p-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <p className="text-3xl font-bold text-blue-600 mb-1">1,000+</p>
              <p className="text-slate-600">Active Jobs</p>
            </motion.div>
            <motion.div 
              className="p-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <p className="text-3xl font-bold text-blue-600 mb-1">500+</p>
              <p className="text-slate-600">Companies</p>
            </motion.div>
            <motion.div 
              className="p-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <p className="text-3xl font-bold text-blue-600 mb-1">10,000+</p>
              <p className="text-slate-600">Job Seekers</p>
            </motion.div>
            <motion.div 
              className="p-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <p className="text-3xl font-bold text-blue-600 mb-1">85%</p>
              <p className="text-slate-600">Success Rate</p>
            </motion.div>
          </div>
        </div>
      </section>
      
      {/* Features Section */}
      <section className="py-16 bg-slate-50">
        <div className="container px-4 mx-auto">
          <motion.div 
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl font-bold mb-4">Why Use HireFlow?</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">Our platform streamlines the job search and application process, helping you find opportunities that match your skills and career goals.</p>
          </motion.div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <motion.div 
              className="bg-white p-6 rounded-lg shadow-sm border border-slate-100 hover:shadow-md transition-all duration-300"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-4">
                <Briefcase size={24} />
              </div>
              <h3 className="text-xl font-semibold mb-2">Curated Job Listings</h3>
              <p className="text-slate-600">Browse through quality job opportunities from top companies in your industry.</p>
            </motion.div>
            
            <motion.div 
              className="bg-white p-6 rounded-lg shadow-sm border border-slate-100 hover:shadow-md transition-all duration-300"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <div className="w-12 h-12 bg-green-100 text-green-600 rounded-lg flex items-center justify-center mb-4">
                <CheckCircle size={24} />
              </div>
              <h3 className="text-xl font-semibold mb-2">Easy Application</h3>
              <p className="text-slate-600">Submit applications with just a few clicks after setting up your profile once.</p>
            </motion.div>
            
            <motion.div 
              className="bg-white p-6 rounded-lg shadow-sm border border-slate-100 hover:shadow-md transition-all duration-300"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center mb-4">
                <Users size={24} />
              </div>
              <h3 className="text-xl font-semibold mb-2">Career Growth</h3>
              <p className="text-slate-600">Find opportunities that match your skills and help you advance your career path.</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Tools Section */}
      <section className="py-16 bg-white">
        <div className="container px-4 mx-auto">
          <motion.div 
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl font-bold mb-4">Powerful Career Tools</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">Gain an edge in your job search with our specialized tools designed to improve your chances.</p>
          </motion.div>
          
          <div className="grid md:grid-cols-2 gap-10 max-w-5xl mx-auto">
            <motion.div 
              className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-100"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="w-14 h-14 bg-blue-500 text-white rounded-xl flex items-center justify-center mb-4 shadow-sm">
                <GraduationCap size={28} />
              </div>
              <h3 className="text-2xl font-semibold mb-3">CV Analyzer</h3>
              <p className="text-slate-600 mb-4">Upload your resume to get personalized feedback, optimization tips, and match scores for job listings.</p>
              <Button 
                onClick={() => navigate('/cv-scan')}
                variant="outline" 
                className="border-blue-200 hover:border-blue-300"
              >
                Analyze Your CV
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </motion.div>
            
            <motion.div 
              className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-xl border border-indigo-100"
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <div className="w-14 h-14 bg-indigo-500 text-white rounded-xl flex items-center justify-center mb-4 shadow-sm">
                <Zap size={28} />
              </div>
              <h3 className="text-2xl font-semibold mb-3">Mock Interviews</h3>
              <p className="text-slate-600 mb-4">Practice with our AI-powered interview simulator and receive feedback to improve your interview skills.</p>
              <Button 
                onClick={() => navigate('/mock-interview')}
                variant="outline"
                className="border-indigo-200 hover:border-indigo-300"
              >
                Practice Interviews
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </motion.div>
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="container px-4 mx-auto">
          <div className="max-w-3xl mx-auto text-center">
            <motion.h2 
              className="text-3xl font-bold mb-6"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              Ready to Start Your New Career Journey?
            </motion.h2>
            <motion.p 
              className="text-lg mb-8 text-blue-100"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              Create an account today and take the first step toward your dream job.
              Our platform makes it easy to find and apply to positions that match your skills.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Button 
                size="lg" 
                onClick={() => navigate('/auth')}
                className="bg-white text-blue-600 hover:bg-blue-50"
              >
                Get Started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
