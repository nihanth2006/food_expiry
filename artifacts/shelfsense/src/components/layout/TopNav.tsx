import React from "react";
import { useAuth } from "@/lib/auth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export function TopNav() {
  const { user } = useAuth();

  if (!user) return null;

  const initials = user.name
    .split(" ")
    .map(n => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  return (
    <header className="h-16 border-b bg-background flex items-center justify-end px-6 sticky top-0 z-10">
      <div className="flex items-center gap-4">
        <div className="text-right">
          <div className="text-sm font-medium leading-none">{user.name}</div>
          <div className="text-xs text-muted-foreground mt-1 capitalize">
            {user.role.replace("_", " ")}
          </div>
        </div>
        <Avatar>
          <AvatarFallback className="bg-primary/10 text-primary">{initials}</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
