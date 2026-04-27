import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useGetMe, useLogout } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { ShoppingCart, LogOut, User as UserIcon, Calendar, Menu, Package, Store } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
export function AppLayout({ children }) {
    const { isAuthenticated, logout } = useAuth();
    const { data: user } = useGetMe({ query: { enabled: isAuthenticated } });
    const logoutMutation = useLogout();
    const [location] = useLocation();
    const handleLogout = () => {
        logoutMutation.mutate(undefined, {
            onSettled: () => {
                logout();
            },
        });
    };
    const navLinks = isAuthenticated
        ? [
            ...(user?.role === "admin"
                ? [{ href: "/admin", label: "Admin", icon: Store }]
                : []),
            ...(user?.role === "vendor"
                ? [{ href: "/vendor-dashboard", label: "Vendor Dashboard", icon: Store }]
                : []),
            { href: "/my-bookings", label: "My Bookings", icon: Calendar },
            { href: "/orders", label: "Orders", icon: Package },
            { href: "/cart", label: "Cart", icon: ShoppingCart },
        ]
        : [
            { href: "/login", label: "Login", icon: UserIcon },
        ];
    return (<div className="min-h-[100dvh] flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center mx-auto px-4 justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center space-x-2">
              <span className="font-bold text-2xl text-primary tracking-tight">LocalBizConnect</span>
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
            {navLinks.map((link) => (<Link key={link.href} href={link.href} className={`transition-colors hover:text-foreground flex items-center gap-2 ${location === link.href ? "text-foreground" : ""}`}>
                <link.icon className="h-4 w-4"/>
                {link.label}
              </Link>))}
            
            {isAuthenticated && user && (<div className="flex items-center gap-4 ml-4 pl-4 border-l">
                <span className="text-foreground">Hi, {user.name}</span>
                <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2">
                  <LogOut className="h-4 w-4"/>
                  Logout
                </Button>
              </div>)}
          </nav>

          <Sheet>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-5 w-5"/>
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <nav className="flex flex-col gap-4 mt-8">
                <Link href="/" className="font-semibold text-lg mb-4">
                  LocalBizConnect
                </Link>
                {navLinks.map((link) => (<Link key={link.href} href={link.href} className="flex items-center gap-2 text-sm font-medium">
                    <link.icon className="h-4 w-4"/>
                    {link.label}
                  </Link>))}
                {isAuthenticated && user && (<div className="mt-4 pt-4 border-t flex flex-col gap-4">
                    <span className="text-sm font-medium">Logged in as {user.name}</span>
                    <Button variant="outline" onClick={handleLogout} className="justify-start gap-2">
                      <LogOut className="h-4 w-4"/>
                      Logout
                    </Button>
                  </div>)}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>
    </div>);
}
