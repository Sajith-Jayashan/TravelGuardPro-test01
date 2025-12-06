import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Bell, AlertTriangle, Plane, ShieldCheck, Info } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

import { useState } from "react";

export function Notifications() {
    const [notifications, setNotifications] = useState([
        {
            id: 1,
            title: "Heavy Rain Alert",
            description: "Heavy rain expected in Colombo within the next 2 hours.",
            time: "10 min ago",
            icon: <AlertTriangle className="h-4 w-4 text-yellow-500" />,
            unread: true,
        },
        {
            id: 2,
            title: "Flight Delayed",
            description: "Flight UL-303 to Tokyo has been delayed by 45 minutes.",
            time: "1 hour ago",
            icon: <Plane className="h-4 w-4 text-blue-500" />,
            unread: true,
        },
        {
            id: 3,
            title: "New Login",
            description: "New login detected from a device in Kandy.",
            time: "2 hours ago",
            icon: <ShieldCheck className="h-4 w-4 text-green-500" />,
            unread: false,
        },
        {
            id: 4,
            title: "Travel Tip",
            description: "Don't forget to check the UV index before heading out today.",
            time: "5 hours ago",
            icon: <Info className="h-4 w-4 text-purple-500" />,
            unread: false,
        },
    ]);

    const unreadCount = notifications.filter(n => n.unread).length;

    const markAllAsRead = () => {
        setNotifications(notifications.map(n => ({ ...n, unread: false })));
    };

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="outline" size="icon" className="rounded-full relative">
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                        <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="end">
                <div className="p-4 border-b border-slate-100 dark:border-slate-800">
                    <h4 className="font-semibold leading-none">Notifications</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                        You have {unreadCount} unread messages.
                    </p>
                </div>
                <ScrollArea className="h-[300px]">
                    <div className="grid gap-1 p-1">
                        {notifications.map((notification) => (
                            <div
                                key={notification.id}
                                className={`flex items-start gap-4 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors cursor-pointer ${notification.unread ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}
                            >
                                <div className="mt-1 bg-white dark:bg-slate-800 p-2 rounded-full shadow-sm">
                                    {notification.icon}
                                </div>
                                <div className="grid gap-1">
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm font-medium leading-none">
                                            {notification.title}
                                        </p>
                                        <span className="text-xs text-muted-foreground">
                                            {notification.time}
                                        </span>
                                    </div>
                                    <p className="text-xs text-muted-foreground line-clamp-2">
                                        {notification.description}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
                <div className="p-2 border-t border-slate-100 dark:border-slate-800">
                    <Button
                        variant="ghost"
                        className="w-full text-xs h-8"
                        onClick={markAllAsRead}
                        disabled={unreadCount === 0}
                    >
                        Mark all as read
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    );
}
