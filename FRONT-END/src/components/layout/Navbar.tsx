
import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { getCurrentUser, isAdmin, logout } from '@/utils/localData';
import { 
  User as UserIcon, 
  Briefcase, 
  FileText, 
  Settings, 
  LogOut,
  Menu, 
  X 
} from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/components/ui/use-toast';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState(getCurrentUser());
  const [adminMode, setAdminMode] = useState(isAdmin());
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  useEffect(() => {
    // Update current user on navigation
    setCurrentUser(getCurrentUser());
    setAdminMode(isAdmin());
    
    // Close mobile menu on navigation
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Force refresh of user data when profile page is loaded or left
  useEffect(() => {
    const checkUserData = () => {
      const user = getCurrentUser();
      setCurrentUser(user);
      setAdminMode(isAdmin());
    };

    // Check immediately and set up interval
    checkUserData();
    const intervalId = setInterval(checkUserData, 2000);

    return () => clearInterval(intervalId);
  }, []);
  
  const handleAdminToggle = () => {
    const newState = !adminMode;
    setAdminMode(newState);
    localStorage.setItem('hireflow_is_admin', newState.toString());
    
    // Force a UI update
    setTimeout(() => {
      if (newState && location.pathname !== '/admin') {
        navigate('/admin');
      } else if (!newState && location.pathname === '/admin') {
        navigate('/jobs');
      }
    }, 100);
  };
  
  const handleLogout = () => {
    logout();
    setCurrentUser(null);
    setAdminMode(false);
    toast({
      title: "Signed out successfully",
      description: "You have been signed out of your account",
    });
    navigate('/');
  };
  
  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };
  
  return (
    <nav className="fixed top-0 left-0 right-0 bg-background/70 backdrop-blur-md z-50 border-b border-border shadow-sm transition-all duration-300">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center">
            <Link 
              to="/" 
              className="flex items-center space-x-2 text-primary font-heading font-bold text-xl"
            >
              <img src="/lovable-uploads/27970f89-fe62-4a73-af66-147fcea4763a.png" alt="HireFlow Logo" className="h-8 w-8" />
              <span className="bg-gradient-blue bg-clip-text text-transparent">HireFlow</span>
            </Link>
            
            <div className="hidden md:flex md:items-center md:space-x-6 ml-10">
              {!adminMode && (
                <Link 
                  to="/jobs" 
                  className={`text-sm font-medium transition-colors hover:text-primary ${
                    location.pathname === '/jobs' ? 'text-primary' : 'text-foreground/80'
                  }`}
                >
                  Jobs
                </Link>
              )}
              
              {currentUser && !adminMode && (
                <>
                  <Link 
                    to="/applications" 
                    className={`text-sm font-medium transition-colors hover:text-primary ${
                      location.pathname === '/applications' ? 'text-primary' : 'text-foreground/80'
                    }`}
                  >
                    My Applications
                  </Link>
                  <Link 
                    to="/profile" 
                    className={`text-sm font-medium transition-colors hover:text-primary ${
                      location.pathname === '/profile' ? 'text-primary' : 'text-foreground/80'
                    }`}
                  >
                    Profile
                  </Link>
                  <Link 
                    to="/cv-scan" 
                    className={`text-sm font-medium transition-colors hover:text-primary ${
                      location.pathname === '/cv-scan' ? 'text-primary' : 'text-foreground/80'
                    }`}
                  >
                    CV Analyzer
                  </Link>
                  <Link 
                    to="/mock-interview" 
                    className={`text-sm font-medium transition-colors hover:text-primary ${
                      location.pathname === '/mock-interview' ? 'text-primary' : 'text-foreground/80'
                    }`}
                  >
                    Mock Interview
                  </Link>
                </>
              )}
              
              {adminMode && (
                <Link 
                  to="/admin" 
                  className={`text-sm font-medium transition-colors hover:text-primary ${
                    location.pathname === '/admin' ? 'text-primary' : 'text-foreground/80'
                  }`}
                >
                  Admin
                </Link>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {currentUser ? (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleLogout} 
                    className="flex items-center gap-1 text-destructive border-destructive/30 hover:bg-destructive/10"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </Button>
                </div>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                      <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center overflow-hidden">
                        {currentUser.profileImage ? (
                          <img
                            src={currentUser.profileImage}
                            alt={currentUser.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <UserIcon size={16} />
                        )}
                      </div>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {!adminMode && (
                      <>
                        <DropdownMenuItem onClick={() => navigate('/profile')}>
                          <UserIcon className="mr-2 h-4 w-4" />
                          <span>Profile</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate('/applications')}>
                          <FileText className="mr-2 h-4 w-4" />
                          <span>Applications</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                      </>
                    )}
                    {adminMode ? (
                      <DropdownMenuItem onClick={handleAdminToggle}>
                        <Settings className="mr-2 h-4 w-4" />
                        <span>Exit Admin Mode</span>
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem onClick={handleAdminToggle}>
                        <Settings className="mr-2 h-4 w-4" />
                        <span>Admin Mode</span>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:bg-destructive/10">
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Sign Out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                
                <div className="md:hidden">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={toggleMobileMenu}
                    className="ml-1"
                  >
                    {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <Link to="/auth">
                  <Button variant="default" size="sm" className="hidden sm:inline-flex">Sign In</Button>
                </Link>
                <div className="md:hidden">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={toggleMobileMenu}
                    className="ml-1"
                  >
                    {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      
      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-border animate-slide-down">
          <div className="py-2 px-4 space-y-1">
            {!adminMode && (
              <Link 
                to="/jobs" 
                className={`block py-2 px-3 rounded-md text-base font-medium ${
                  location.pathname === '/jobs' ? 'bg-primary/10 text-primary' : 'text-foreground/80 hover:bg-secondary'
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Jobs
              </Link>
            )}
            
            {currentUser && !adminMode && (
              <>
                <Link 
                  to="/applications" 
                  className={`block py-2 px-3 rounded-md text-base font-medium ${
                    location.pathname === '/applications' ? 'bg-primary/10 text-primary' : 'text-foreground/80 hover:bg-secondary'
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  My Applications
                </Link>
                <Link 
                  to="/profile" 
                  className={`block py-2 px-3 rounded-md text-base font-medium ${
                    location.pathname === '/profile' ? 'bg-primary/10 text-primary' : 'text-foreground/80 hover:bg-secondary'
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Profile
                </Link>
                <Link 
                  to="/cv-scan" 
                  className={`block py-2 px-3 rounded-md text-base font-medium ${
                    location.pathname === '/cv-scan' ? 'bg-primary/10 text-primary' : 'text-foreground/80 hover:bg-secondary'
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  CV Analyzer
                </Link>
                <Link 
                  to="/mock-interview" 
                  className={`block py-2 px-3 rounded-md text-base font-medium ${
                    location.pathname === '/mock-interview' ? 'bg-primary/10 text-primary' : 'text-foreground/80 hover:bg-secondary'
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Mock Interview
                </Link>
              </>
            )}
            
            {adminMode && (
              <Link 
                to="/admin" 
                className={`block py-2 px-3 rounded-md text-base font-medium ${
                  location.pathname === '/admin' ? 'bg-primary/10 text-primary' : 'text-foreground/80 hover:bg-secondary'
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Admin
              </Link>
            )}
            
            {!currentUser ? (
              <Link 
                to="/auth" 
                className="block py-2 px-3 rounded-md text-base font-medium bg-primary text-primary-foreground"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Sign In
              </Link>
            ) : (
              <button 
                className="block w-full text-left py-2 px-3 rounded-md text-base font-medium text-destructive hover:bg-destructive/10"
                onClick={() => {
                  handleLogout();
                  setIsMobileMenuOpen(false);
                }}
              >
                <div className="flex items-center gap-2">
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </div>
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
