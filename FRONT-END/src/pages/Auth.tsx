
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { authService } from '@/services/auth.service';
import { Eye, EyeOff, User, Mail, Lock, Briefcase, ArrowRight, LogOut, Github } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';

const Auth = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupGithub, setSignupGithub] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(authService.getCurrentUser());

  // Check for user status on mount
  useEffect(() => {
    setCurrentUser(authService.getCurrentUser());
  }, []);

  // If there is a current user, show a sign out card instead
  if (currentUser) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen pt-16 flex items-center justify-center bg-background p-4">
          <div className="w-full max-w-md">
            <div className="text-center mb-8 animate-fade-in">
              <h1 className="text-3xl font-bold bg-gradient-blue bg-clip-text text-transparent">HireFlow</h1>
              <p className="text-muted-foreground mt-2">Welcome back, {currentUser.name}</p>
            </div>

            <Card className="border-border shadow-lg animate-scale-in">
              <CardHeader className="bg-gradient-subtle dark:bg-secondary/50">
                <CardTitle>You're signed in</CardTitle>
                <CardDescription>You are currently signed in as {currentUser.email}</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="flex flex-col items-center justify-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center overflow-hidden">
                    {currentUser.profileImage ? (
                      <img
                        src={currentUser.profileImage}
                        alt={currentUser.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User size={32} />
                    )}
                  </div>
                  <div className="text-center">
                    <h3 className="font-medium text-lg">{currentUser.name}</h3>
                    <p className="text-muted-foreground text-sm">{currentUser.email}</p>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col space-y-2 bg-muted/30">
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={() => {
                    authService.logout();
                    toast({
                      title: "Signed out successfully",
                      description: "You have been signed out of your account",
                    });
                    setCurrentUser(null);
                  }}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </Button>
                <div className="flex w-full space-x-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => navigate('/jobs')}
                  >
                    <Briefcase className="mr-2 h-4 w-4" />
                    Browse Jobs
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => navigate('/profile')}
                  >
                    <User className="mr-2 h-4 w-4" />
                    My Profile
                  </Button>
                </div>
                <div className="text-center w-full">
                  <Button
                    variant="link"
                    className="text-xs text-muted-foreground"
                    onClick={() => navigate('/')}
                  >
                    Back to Home
                    <ArrowRight className="ml-1 h-3 w-3" />
                  </Button>
                </div>
              </CardFooter>
            </Card>
          </div>
        </div>
      </>
    );
  }

  // Original login/signup functionality for non-logged in users
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await authService.login(loginUsername, loginPassword);

      toast({
        title: "Login successful",
        description: `Welcome back, ${response.user.name}!`,
      });

      setCurrentUser(response.user);
      navigate('/jobs');
    } catch (error: any) {
      console.error("Login error:", error);

      const errorMessage = error.response?.data?.message || error.message || "Invalid username or password";

      toast({
        title: "Login failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (!signupName || !signupEmail || !signupPassword) {
        toast({
          title: "Please fill all fields",
          description: "Name, email and password are required",
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }

      const response = await authService.register(
        signupName,
        signupEmail,
        signupPassword,
        signupGithub || undefined
      );

      toast({
        title: "Account created",
        description: `Welcome to UtopiaHire, ${response.user.name}!`,
      });

      setCurrentUser(response.user);
      navigate('/profile');
    } catch (error: any) {
      console.error("Signup error:", error);

      const errorMessage = error.response?.data?.message || error.message || "Email already exists or an error occurred";

      toast({
        title: "Signup failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen pt-16 flex items-center justify-center bg-background p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8 animate-fade-in">
            <h1 className="text-3xl font-bold bg-gradient-blue bg-clip-text text-transparent">HireFlow</h1>
            <p className="text-muted-foreground mt-2">Your journey to the perfect job starts here</p>
          </div>

          <Card className="border-border shadow-lg animate-scale-in">
            <CardHeader className="bg-gradient-subtle dark:bg-secondary/50">
              <CardTitle>Welcome to HireFlow</CardTitle>
              <CardDescription>Login or create an account to get started</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <Tabs defaultValue="login">
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="login">Login</TabsTrigger>
                  <TabsTrigger value="signup">Sign Up</TabsTrigger>
                </TabsList>

                <TabsContent value="login">
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="login-username" className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        Username
                      </Label>
                      <div className="relative">
                        <Input
                          id="login-username"
                          type="text"
                          placeholder="Enter your name"
                          value={loginUsername}
                          onChange={(e) => setLoginUsername(e.target.value)}
                          className="pl-10"
                          required
                        />
                        <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      </div>
                      <p className="text-xs text-muted-foreground">Use the name you provided during registration</p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="login-password" className="flex items-center gap-2">
                        <Lock className="h-4 w-4 text-muted-foreground" />
                        Password
                      </Label>
                      <div className="relative">
                        <Input
                          id="login-password"
                          type={showLoginPassword ? "text" : "password"}
                          placeholder="••••••••"
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          className="pl-10 pr-10"
                          required
                        />
                        <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-1 top-1 h-7 w-7 p-0"
                          onClick={() => setShowLoginPassword(!showLoginPassword)}
                        >
                          {showLoginPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                    <div className="text-right">
                      <a href="#" className="text-sm text-primary hover:underline">
                        Forgot password?
                      </a>
                    </div>
                    <Button type="submit" className="w-full" disabled={isLoading}>
                      {isLoading ? "Logging in..." : "Login"}
                    </Button>
                    <div className="mt-2 text-sm text-center text-muted-foreground">
                      <p className="font-medium">First time? Create an account!</p>
                      <p className="text-xs mt-1">Or try our demo if backend is not running</p>
                    </div>
                  </form>
                </TabsContent>

                <TabsContent value="signup">
                  <form onSubmit={handleSignup} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="signup-name" className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        Full Name
                      </Label>
                      <div className="relative">
                        <Input
                          id="signup-name"
                          type="text"
                          placeholder="John Doe"
                          value={signupName}
                          onChange={(e) => setSignupName(e.target.value)}
                          className="pl-10"
                          required
                        />
                        <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-email" className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        Email
                      </Label>
                      <div className="relative">
                        <Input
                          id="signup-email"
                          type="email"
                          placeholder="your@email.com"
                          value={signupEmail}
                          onChange={(e) => setSignupEmail(e.target.value)}
                          className="pl-10"
                          required
                        />
                        <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-password" className="flex items-center gap-2">
                        <Lock className="h-4 w-4 text-muted-foreground" />
                        Password
                      </Label>
                      <div className="relative">
                        <Input
                          id="signup-password"
                          type={showSignupPassword ? "text" : "password"}
                          placeholder="••••••••"
                          value={signupPassword}
                          onChange={(e) => setSignupPassword(e.target.value)}
                          className="pl-10 pr-10"
                          required
                        />
                        <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-1 top-1 h-7 w-7 p-0"
                          onClick={() => setShowSignupPassword(!showSignupPassword)}
                        >
                          {showSignupPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-github" className="flex items-center gap-2">
                        <Github className="h-4 w-4 text-muted-foreground" />
                        GitHub Username (Optional)
                      </Label>
                      <div className="relative">
                        <Input
                          id="signup-github"
                          type="text"
                          placeholder="your-github-username"
                          value={signupGithub}
                          onChange={(e) => setSignupGithub(e.target.value)}
                          className="pl-10"
                        />
                        <Github className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        🚀 Add your GitHub to boost your job matches with digital footprint analysis!
                      </p>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      By creating an account, you agree to our <a href="#" className="text-primary hover:underline">Terms of Service</a> and <a href="#" className="text-primary hover:underline">Privacy Policy</a>.
                    </div>
                    <Button type="submit" className="w-full" disabled={isLoading}>
                      {isLoading ? "Creating account..." : "Create Account"}
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
            <CardFooter className="flex flex-col space-y-2 bg-muted/30">
              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigate('/jobs')}
              >
                <Briefcase className="mr-2 h-4 w-4" />
                Continue as Guest
              </Button>
              <div className="text-center w-full">
                <Button
                  variant="link"
                  className="text-xs text-muted-foreground"
                  onClick={() => navigate('/')}
                >
                  Back to Home
                  <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>
    </>
  );
};

export default Auth;
