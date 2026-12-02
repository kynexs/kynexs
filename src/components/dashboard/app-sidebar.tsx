"use client";

import {
  Building2Icon,
  ClipboardList,
  Gamepad2,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Swords,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { authClient } from "@/services/auth-client";
import type { AppRole } from "@/types/auth";

const staffNav = [
  { title: "Overview", href: "/overview", icon: LayoutDashboard },
  { title: "Registration", href: "/registration", icon: ClipboardList },
  { title: "Matches", href: "/total-matches", icon: Swords },
  { title: "Institutes", href: "/institute", icon: Building2Icon },
  { title: "Zones", href: "/gaming-zones", icon: Gamepad2 },
  { title: "Contacts", href: "/contacts", icon: Mail },
] as const;

const zoneNav = [{ title: "My zone", href: "/zone", icon: MapPin }] as const;

const roleLabel: Record<AppRole, string> = {
  admin: "Admin",
  user: "User",
  zone: "Zone owner",
};

export default function AppSidebar({
  userName,
  userRole,
}: {
  userName: string;
  userRole: AppRole;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const homeHref = userRole === "zone" ? "/zone" : "/overview";
  const items = userRole === "zone" ? zoneNav : staffNav;

  async function signOut() {
    await authClient.signOut();
    toast.success("Signed out");
    router.push("/sign-in");
    router.refresh();
  }

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader className="border-b border-sidebar-border px-2 py-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link href={homeHref} />}
              tooltip="Kynexs"
            >
              <Image
                src="/images/kyneks-icon.webp"
                alt=""
                width={32}
                height={34}
                className="size-8 shrink-0 object-contain"
              />
              <span className="font-display text-base font-extrabold tracking-[0.04em] uppercase">
                Kynexs
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {userRole === "admin" && (
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={
                      pathname === "/users" || pathname.startsWith("/users/")
                    }
                    tooltip="Users"
                    render={<Link href="/users" />}
                  >
                    <Users />
                    <span>Users</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
              {items.map((item) => {
                const active =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={active}
                      tooltip={item.title}
                      render={<Link href={item.href} />}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-3">
        <div className="flex items-center gap-2 group-data-[collapsible=icon]:justify-center">
          <button
            type="button"
            onClick={signOut}
            className="flex size-8 items-center justify-center rounded-md text-sidebar-foreground hover:bg-sidebar-accent"
            aria-label="Sign out"
          >
            <LogOut className="size-4" />
          </button>
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-sm font-medium">{userName}</p>
            <p className="truncate text-xs text-muted-foreground">
              {roleLabel[userRole]}
            </p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
