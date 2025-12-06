
import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Plane, Lock, Mail, ArrowRight, User } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function AuthPage() {
    const [, setLocation] = useLocation();
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

    // Parse query params manually since wouter doesn't provide a hook for it
    const searchParams = new URLSearchParams(window.location.search);
    const initialMode = searchParams.get("mode");
    const [isLogin, setIsLogin] = useState(initialMode !== "signup");

    // Form State
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [displayName, setDisplayName] = useState("");

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            if (isLogin) {
                await apiRequest("POST", "/api/login", { username, password });
                toast({
                    title: "Welcome back!",
                    description: "You have successfully logged in.",
                });
            } else {
                await apiRequest("POST", "/api/register", { username, password, displayName });
                toast({
                    title: "Account created!",
                    description: "You have successfully registered.",
                });
            }

            // Invalidate user query to refresh sidebar
            queryClient.invalidateQueries({ queryKey: ["/api/user"] });
            setLocation("/");
        } catch (error: any) {
            toast({
                title: "Authentication failed",
                description: error.message || "Please check your credentials and try again.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-slate-950 relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=2074&auto=format&fit=crop')] bg-cover bg-center opacity-20" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent" />

            <div className="relative z-10 w-full max-w-md px-4">
                <div className="mb-8 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/20 mb-4">
                        <Plane className="w-8 h-8 text-white transform -rotate-45" />
                    </div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">TravelGuard Pro</h1>
                    <p className="text-slate-400 mt-2">Your AI-powered travel safety companion</p>
                </div>

                <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-xl shadow-2xl">
                    <CardHeader className="space-y-1">
                        <CardTitle className="text-2xl text-white">
                            {isLogin ? "Welcome back" : "Create an account"}
                        </CardTitle>
                        <CardDescription className="text-slate-400">
                            {isLogin ? "Enter your credentials to access your dashboard" : "Enter your details to get started"}
                        </CardDescription>
                    </CardHeader>
                    <form onSubmit={handleAuth}>
                        <CardContent className="space-y-4">
                            {!isLogin && (
                                <div className="space-y-2">
                                    <Label htmlFor="name" className="text-slate-200">Full Name</Label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                                        <Input
                                            id="name"
                                            type="text"
                                            placeholder="John Doe"
                                            className="pl-10 bg-slate-950/50 border-slate-800 text-white placeholder:text-slate-600 focus:border-blue-500 focus:ring-blue-500/20"
                                            required
                                            value={displayName}
                                            onChange={(e) => setDisplayName(e.target.value)}
                                        />
                                    </div>
                                </div>
                            )}
                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-slate-200">Username / Email</Label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                                    <Input
                                        id="email"
                                        type="text"
                                        placeholder="username"
                                        className="pl-10 bg-slate-950/50 border-slate-800 text-white placeholder:text-slate-600 focus:border-blue-500 focus:ring-blue-500/20"
                                        required
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="password" className="text-slate-200">Password</Label>
                                    {isLogin && (
                                        <a href="#" className="text-xs text-blue-400 hover:text-blue-300">Forgot password?</a>
                                    )}
                                </div>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                                    <Input
                                        id="password"
                                        type="password"
                                        className="pl-10 bg-slate-950/50 border-slate-800 text-white placeholder:text-slate-600 focus:border-blue-500 focus:ring-blue-500/20"
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button
                                type="submit"
                                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white border-0"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    "Please wait..."
                                ) : (
                                    <>
                                        {isLogin ? "Sign In" : "Sign Up"} <ArrowRight className="ml-2 h-4 w-4" />
                                    </>
                                )}
                            </Button>
                        </CardFooter>
                    </form>
                </Card>

                <p className="text-center text-sm text-slate-500 mt-6">
                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                    <button
                        onClick={() => setIsLogin(!isLogin)}
                        className="text-blue-400 hover:text-blue-300 font-medium hover:underline focus:outline-none"
                    >
                        {isLogin ? "Sign up" : "Sign in"}
                    </button>
                </p>
            </div>
        </div>
    );
}

