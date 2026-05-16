import { useState } from "react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Shield } from "lucide-react";
import { toast } from "sonner";

interface AdminLoginProps {
  onSuccess: () => void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "14250879") {
      localStorage.setItem("admin_auth", "true");
      onSuccess();
    } else {
      toast.error("Invalid password");

      setPassword("");
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-card/40 border-white/10 backdrop-blur-xl">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30 mb-2">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <CardTitle className="text-2xl font-display font-bold tracking-wider">RESTRICTED ACCESS</CardTitle>
          <CardDescription>Enter administrator credentials to manage players.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Input 
                type="password"
                placeholder="Enter password..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-black/40 border-white/10 text-center font-mono tracking-widest"
                autoFocus
              />
            </div>
            <Button type="submit" className="w-full font-display font-bold tracking-widest">
              AUTHENTICATE
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
