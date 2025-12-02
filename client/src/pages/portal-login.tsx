import { useState } from "react";
import { useLocation } from "wouter";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ArrowRight, Store } from "lucide-react";

export default function PortalLogin() {
  const [, setLocation] = useLocation();
  const { customers } = useStore();
  const { toast } = useToast();
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate delay
    setTimeout(() => {
      const customer = customers.find(c => c.customerCode === code.trim().toUpperCase());
      
      if (customer) {
        setLocation(`/portal/${customer.id}`);
      } else {
        toast({
          variant: "destructive",
          title: "Invalid Access Code",
          description: "Please check your code and try again.",
        });
      }
      setIsLoading(false);
    }, 800);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md shadow-lg border-none">
        <CardHeader className="text-center pb-2">
          <div className="w-12 h-12 bg-primary text-primary-foreground rounded-xl flex items-center justify-center mx-auto mb-4">
            <Store className="w-6 h-6" />
          </div>
          <CardTitle className="font-display text-2xl">Customer Portal</CardTitle>
          <CardDescription>Enter your unique access code to view your balance.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="code">Access Code</Label>
              <Input 
                id="code" 
                placeholder="e.g. JP-1928" 
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="text-center font-mono uppercase tracking-widest text-lg"
                maxLength={10}
              />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading || !code}>
              {isLoading ? "Verifying..." : "Access Dashboard"}
              {!isLoading && <ArrowRight className="w-4 h-4 ml-2" />}
            </Button>
            <div className="text-center mt-4">
               <Button variant="link" type="button" onClick={() => setLocation('/auth')}>
                 Are you a seller? Login here
               </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
