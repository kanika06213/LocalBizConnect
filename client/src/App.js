import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import { AppLayout } from "@/components/layout/AppLayout";
import NotFound from "@/pages/not-found";
// Pages
import Home from "@/pages/home";
import Login from "@/pages/auth/login";
import Register from "@/pages/auth/register";
import Category from "@/pages/category";
import VendorDetail from "@/pages/vendor";
import Booking from "@/pages/booking";
import MyBookings from "@/pages/my-bookings";
import Shop from "@/pages/shop";
import Cart from "@/pages/cart";
import Orders from "@/pages/orders";
import VendorDashboard from "@/pages/vendor-dashboard";
import Admin from "@/pages/admin";
const queryClient = new QueryClient();
function Router() {
    return (<AppLayout>
      <Switch>
        <Route path="/" component={Home}/>
        <Route path="/login" component={Login}/>
        <Route path="/register" component={Register}/>
        <Route path="/category/:category" component={Category}/>
        <Route path="/vendor/:id" component={VendorDetail}/>
        <Route path="/booking" component={Booking}/>
        <Route path="/my-bookings" component={MyBookings}/>
        <Route path="/shop/:vendorId" component={Shop}/>
        <Route path="/cart" component={Cart}/>
        <Route path="/orders" component={Orders}/>
        <Route path="/vendor-dashboard" component={VendorDashboard}/>
        <Route path="/admin" component={Admin}/>
        <Route component={NotFound}/>
      </Switch>
    </AppLayout>);
}
function App() {
    return (<QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>);
}
export default App;
