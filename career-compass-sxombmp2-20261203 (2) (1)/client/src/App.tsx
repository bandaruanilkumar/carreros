import { Route, Switch, Link } from "wouter";
import Protected from "./_core/Protected";
import { Button } from "@/components/ui/button";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Onboarding from "./pages/Onboarding";
import Assessment from "./pages/Assessment";
import Results from "./pages/Results";
import Dashboard from "./pages/Dashboard";
import Roadmap from "./pages/Roadmap";
import Explore from "./pages/Explore";
import Opportunities from "./pages/Opportunities";
import Profile from "./pages/Profile";

function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="cc-card max-w-sm p-8 text-center">
        <h1 className="t-section">Page not found</h1>
        <p className="t-body mt-2 text-muted-foreground">
          That page does not exist. Your dashboard is where everything lives.
        </p>
        <Button asChild className="mt-5 h-10 rounded-xl">
          <Link to="/dashboard">Go to dashboard</Link>
        </Button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />

      <Route path="/onboarding">
        <Protected>
          <Onboarding />
        </Protected>
      </Route>

      <Route path="/assessment">
        <Protected>
          <Assessment />
        </Protected>
      </Route>

      <Route path="/results">
        <Protected>
          <Results />
        </Protected>
      </Route>

      <Route path="/dashboard">
        <Protected>
          <Dashboard />
        </Protected>
      </Route>

      <Route path="/roadmap">
        <Protected>
          <Roadmap />
        </Protected>
      </Route>

      <Route path="/explore">
        <Protected>
          <Explore />
        </Protected>
      </Route>

      <Route path="/opportunities">
        <Protected>
          <Opportunities />
        </Protected>
      </Route>

      <Route path="/profile">
        <Protected>
          <Profile />
        </Protected>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}
