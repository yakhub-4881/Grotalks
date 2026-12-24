import { ReactNode } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Settings, Menu, User, LogOut, UserCircle, GraduationCap, Wallet, Calendar, HelpCircle, ShieldCheck, CreditCard, BarChart3, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAppContext } from '@/lib/app-context';
import logoLight from '@/assets/logo-light.png';
import logoDark from '@/assets/logo-dark.png';

interface LayoutProps {
  children: ReactNode;
  showNav?: boolean;
}

export const Layout = ({ children, showNav = true }: LayoutProps) => {
  const { versionMode, setVersionMode, isAuthenticated, selectedCollege, setSelectedCollege, setIsAuthenticated } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Check for dark mode
  const isDarkMode = document.documentElement.classList.contains('dark');
  const logo = isDarkMode ? logoLight : logoDark;

  // Check if current path is alumni
  const isAlumniPage = location.pathname.startsWith('/alumni');
  const isMenteePage = location.pathname.startsWith('/mentee');

  const handleLogout = () => {
    setIsAuthenticated(false);
    navigate('/');
  };

  const screens = [
    { name: '🏠 Landing', path: '/' },
    { name: '🌐 Universal Landing', path: '/universal' },
    { name: '🚀 Coming Soon', path: '/coming-soon' },
    { name: '👨‍🏫 Alumni Dashboard', path: '/alumni/dashboard' },
    { name: '👨‍🏫 Alumni First Time View', path: '/alumni/first-time' },
    { name: '👨‍🏫 Alumni Profile', path: '/alumni/profile' },
    { name: '👨‍🏫 Alumni Withdraw', path: '/alumni/withdraw' },
    { name: '👨‍🎓 Student Dashboard', path: '/mentee/dashboard' },
    { name: '👨‍🎓 Student First Time View', path: '/mentee/first-time' },
    { name: '👨‍🎓 Student Profile', path: '/mentee/profile' },
  ];

  return (
    <div className="min-h-screen bg-background">
      {showNav && (
        <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container flex h-16 items-center justify-between px-4">
            <Link to="/" className="flex items-center space-x-2">
              <img src={logo} alt="Grotalks" className="h-5 w-5" />
              <span className="text-xl font-semibold text-foreground">Grotalks</span>
            </Link>

            <div className="flex items-center gap-2 md:gap-4">
              {isAlumniPage && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-full">
                      <UserCircle className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>Alumni Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate('/alumni/profile/edit')}>
                      <User className="mr-2 h-4 w-4" />
                      Edit Profile
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive" onClick={handleLogout}>
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              {isAuthenticated && isMenteePage && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-full">
                      <User className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate('/mentee/profile')}>
                      <User className="mr-2 h-4 w-4" />
                      Profile Settings
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/mentee/sessions')}>
                      <Calendar className="mr-2 h-4 w-4" />
                      My Sessions
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/mentee/virtual-card')}>
                      <CreditCard className="mr-2 h-4 w-4" />
                      Virtual Guidance Card
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/mentee/session-allocation')}>
                      <BarChart3 className="mr-2 h-4 w-4" />
                      Session Allocation
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate('/mentee/become-alumni')}>
                      <GraduationCap className="mr-2 h-4 w-4" />
                      Become Alumni?
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive" onClick={handleLogout}>
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              <Button
                variant="ghost"
                size="icon"
                onClick={() => window.open('mailto:support@grotalks.io', '_blank')}
                title="Contact Support"
              >
                <HelpCircle className="h-5 w-5" />
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Settings className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-72 max-h-96 overflow-y-auto">
                  {isAuthenticated && isMenteePage && (
                    <>
                      <DropdownMenuItem onClick={() => navigate('/mentee/ask-ai')} className="text-sm">
                        <Sparkles className="mr-2 h-4 w-4 text-primary" />
                        ✨ Grotalks AI
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}
                  <DropdownMenuItem onClick={() => navigate('/')} className="text-sm">
                    <UserCircle className="mr-2 h-4 w-4" />
                    Version 1 · Current platform
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/v2')} className="text-sm">
                    <Sparkles className="mr-2 h-4 w-4 text-primary" />
                    Version 2 · Placement Outcome
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>📋 Screen Navigator</DropdownMenuLabel>

                  {screens.map((screen) => (
                    <DropdownMenuItem
                      key={screen.path}
                      onClick={() => navigate(screen.path)}
                      className="text-sm"
                    >
                      {screen.name}
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate('/admin/login')} className="text-sm">
                    <ShieldCheck className="mr-2 h-4 w-4" />
                    🏫 University Admin Dashboard
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

            </div>
          </div>
        </nav>
      )}
      <main className="w-full">{children}</main>
    </div>
  );
};
