import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { UserPlus, LogOut, User } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function UserNav() {
    const [, setLocation] = useLocation();
    const { toast } = useToast();

    const { data: userResponse } = useQuery<{ user: { id: string; username: string; displayName: string } | null }>({
        queryKey: ["/api/user"],
        retry: false,
    });

    const user = userResponse?.user;

    const handleAddUser = () => {
        setLocation("/auth?mode=signup");
    };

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

    if (!user) {
        return (
            <Button variant="ghost" size="icon" onClick={() => setLocation("/auth")}>
                <User className="h-5 w-5" />
            </Button>
        );
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full p-0 overflow-hidden">
                    <img
                        src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.displayName}`}
                        alt={user.displayName}
                        className="h-full w-full object-cover"
                    />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{user.displayName}</p>
                        <p className="text-xs leading-none text-muted-foreground">
                            @{user.username}
                        </p>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleAddUser}>
                    <UserPlus className="mr-2 h-4 w-4" />
                    <span>Add User</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="text-red-600" onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
