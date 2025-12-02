import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useStore } from "@/lib/store";

import AuthPage from "@/pages/auth";
import ForgotPassword from "@/pages/forgot-password"; // Added import
import Dashboard from "@/pages/dashboard";
import Customers from "@/pages/customers";
import CustomerDetails from "@/pages/customer-details";
import Settings from "@/pages/settings";
import PortalLogin from "@/pages/portal-login";
import CustomerPortal from "@/pages/portal";
import NotFound from "@/pages/not-found";

function PrivateRoute({ component: Component, ...rest }: any) {
  const { isAuthenticated } = useStore();
  return isAuthenticated ? <Component {...rest} /> : <Redirect to="/auth" />;
}

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/auth" component={AuthPage} />
      <Route path="/forgot-password" component={ForgotPassword} /> 
      <Route path="/portal-login" component={PortalLogin} />
      <Route path="/portal/:id" component={CustomerPortal} />

      {/* Protected Seller Routes */}
      <Route path="/" component={() => <Redirect to="/dashboard" />} />
      
      <Route path="/dashboard">
         <PrivateRoute component={Dashboard} />
      </Route>
      <Route path="/customers">
         <PrivateRoute component={Customers} />
      </Route>
      <Route path="/customers/:id">
         <PrivateRoute component={CustomerDetails} />
      </Route>
      <Route path="/payments">
         <PrivateRoute component={Dashboard} /> {/* Reuse dashboard for now or add placeholder */}
      </Route>
      <Route path="/settings">
         <PrivateRoute component={Settings} />
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
