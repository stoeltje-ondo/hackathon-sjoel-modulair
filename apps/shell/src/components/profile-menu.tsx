import { useApp } from "@pinio/app-context";
import { cn } from "@pinio/ui";
import { Building2, ChevronUp, LogOut } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

export function ProfileMenu() {
  const { user, logout, activeModules } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const showOrganization = activeModules.includes("organization");

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-accent"
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium">{user.name}</div>
          <div className="truncate text-xs text-muted-foreground">{user.role}</div>
        </div>
        <ChevronUp
          className={cn(
            "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
            !open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <div className="absolute bottom-full left-0 right-0 mb-2 overflow-hidden rounded-lg border bg-card shadow-lg">
          {showOrganization && (
            <Link
              to="/organisatie"
              className="flex items-center gap-2 px-3 py-2.5 text-sm transition-colors hover:bg-accent"
              onClick={() => setOpen(false)}
            >
              <Building2 className="h-4 w-4" />
              Organisatie
            </Link>
          )}
          <button
            type="button"
            className="flex w-full items-center gap-2 px-3 py-2.5 text-sm transition-colors hover:bg-accent"
            onClick={() => {
              setOpen(false);
              logout();
            }}
          >
            <LogOut className="h-4 w-4" />
            Uitloggen
          </button>
        </div>
      )}
    </div>
  );
}
