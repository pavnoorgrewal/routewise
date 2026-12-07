"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brand } from "@/components/brand";
import { AccountMenu } from "@/components/account-menu";

export function Navbar() {
  const pathname = usePathname();
  return (
    <header className="site-nav fixed inset-x-0 top-0 z-50 border-b border-black/[0.06] bg-background/80 backdrop-blur-2xl">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 md:px-10"
      >
        <Brand />
        <AccountMenu />
        <Link
          href="/proposal"
          aria-current={pathname === "/proposal" ? "page" : undefined}
          className="nav-story order-2 ml-auto text-xs font-medium text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
        >
          <span className="sm:hidden">Why Routewise</span>
          <span className="hidden sm:inline">Why use Routewise</span>
        </Link>
      </nav>
    </header>
  );
}
