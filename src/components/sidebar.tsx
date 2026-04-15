"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

const navItems = [
  { href: "/overview", label: "Overview" },
  { href: "/disease-map", label: "Disease Map" },
  { href: "/workers", label: "Workers" },
  { href: "/alerts", label: "Alerts" },
  { href: "/reports", label: "Reports" },
  { href: "/abdm", label: "ABDM" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar-shell">
      <div className="sidebar-brand">
        <p className="sidebar-kicker">PravasiCare</p>
        <h1>Gov Dashboard</h1>
      </div>
      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link key={item.href} href={item.href} className={active ? "nav-link active" : "nav-link"}>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <button className="signout-button" onClick={() => signOut({ callbackUrl: "/login" })}>
        Sign Out
      </button>
    </aside>
  );
}
