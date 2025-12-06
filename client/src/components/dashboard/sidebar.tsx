import { LayoutDashboard, History, Map as MapIcon, Calendar as CalendarIcon, User, LogOut, Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface SidebarProps {
    date?: Date;
    onDateSelect?: (date: Date | undefined) => void;
}

export function Sidebar({ date, onDateSelect }: SidebarProps) {
    const [location, setLocation] = useLocation();
    const { toast } = useToast();

    const { data: userResponse } = useQuery<{ user: { id: string; username: string; displayName: string } | null }>({
        queryKey: ["/api/user"],
        retry: false,
    });

    const user = userResponse?.user;

    const isActive = (path: string) => location === path;

    const handleLogout = async () => {
        try {
            await apiRequest("POST", "/api/logout");
            queryClient.setQueryData(["/api/user"], null);
            toast({
                title: "Logged out",
                description: "You have been successfully logged out.",
            });
            setLocation("/auth");
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    const handleAddUser = () => {
        setLocation("/auth?mode=signup");
    };

    return (
        <div className="w-64 bg-card border-r border-border h-screen flex flex-col p-4 fixed left-0 top-0 overflow-y-auto">
            <div className="flex items-center gap-2 mb-8 px-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center shadow-md">
                    <Globe className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-xl font-bold">Global Travel Safety</h1>
            </div>

            <div className="space-y-1 mb-8">
                <p className="text-xs text-muted-foreground px-2 mb-2 uppercase font-semibold">Platform</p>
                <nav className="space-y-1">
                    <Link href="/">
                        <a className={cn("flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors", isActive("/") ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-accent-foreground")}>
                            <LayoutDashboard className="w-4 h-4" />
                            Dashboard
                        </a>
                    </Link>
                    <Link href="/history">
                        <a className={cn("flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors", isActive("/history") ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-accent-foreground")}>
                            <History className="w-4 h-4" />
                            History
                        </a>
                    </Link>
                    <Link href="/map">
                        <a className={cn("flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors", isActive("/map") ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-accent-foreground")}>
                            <MapIcon className="w-4 h-4" />
                            Map
                        </a>
                    </Link>
                </nav>
            </div>

            <div className="mt-auto">
                <div className="mb-6 flex justify-center">
                    <Calendar
                        mode="single"
                        selected={date}
                        onSelect={onDateSelect}
                        className="rounded-md border shadow-sm p-2"
                    />
                </div>

                <div className="flex items-center gap-3 px-2 pt-4 border-t border-border">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center overflow-hidden">
                        {user ? (
                            <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.displayName}`} alt="User" />
                        ) : (
                            <User className="w-4 h-4 text-muted-foreground" />
                        )}
                    </div>
                    <div className="flex-1 min-w-0">
                        {user ? (
                            <>
                                <p className="text-sm font-medium truncate">{user.displayName}</p>
                                <p className="text-xs text-muted-foreground truncate">@{user.username}</p>
                            </>
                        ) : (
                            <Link href="/auth">
                                <a className="text-sm font-medium hover:underline">Sign In</a>
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
