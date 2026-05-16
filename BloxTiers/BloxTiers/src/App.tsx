import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import NotFound from "./pages/not-found";
import Home from "./pages/Home";
import Admin from "./pages/Admin";
import Rules from "./pages/Rules";
import { MouseGlow } from "./components/effects/MouseGlow";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    }
  }
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/admin" component={Admin} />
      <Route path="/rules" component={Rules} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MouseGlow />
      <WouterRouter base="">
        <Router />
      </WouterRouter>
      <Toaster theme="dark" position="bottom-right" className="font-sans" />
      <div className="credits">Made by @btwyumii &amp; @degrecoks</div>
    </QueryClientProvider>
  );
}

export default App;
