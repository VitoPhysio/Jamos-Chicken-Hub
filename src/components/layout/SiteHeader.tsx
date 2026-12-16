import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronDown, LayoutDashboard, Menu, ShoppingCart, User, X } from "lucide-react";
import { mainNav } from "./nav";
import { useCustomerAuth } from "../../features/auth/AuthProvider";
import logo from "../../assets/jamos_logo.png";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const { user, isAdmin } = useCustomerAuth();
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
        <Link to="/" className="min-w-0" aria-label="JAMOS Chicken Hub home">
          <img src={logo} alt="JAMOS Chicken Hub" width={96} height={58} fetchPriority="high" className="h-14 w-auto" />
        </Link>
        <div className="flex shrink-0 items-center gap-1">
          <Link to="/cart" aria-label="Cart" className="rounded-full p-2 text-primary hover:bg-secondary"><ShoppingCart className="h-5 w-5" /></Link>
          <div className="relative">
            <button aria-label={user ? "Open account menu" : "Open sign-in menu"} aria-expanded={accountOpen} onClick={() => setAccountOpen(!accountOpen)} className="flex items-center rounded-full p-2 text-primary hover:bg-secondary"><User className="h-5 w-5" /><span className="ml-1 text-xs font-semibold">{user ? "My account" : "Sign in"}</span><ChevronDown className="ml-1 h-3 w-3" /></button>
            {accountOpen && <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-border bg-card p-2 shadow-lg">
              <Link to="/account" onClick={() => setAccountOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-primary hover:bg-secondary"><User className="h-4 w-4" />{user ? "My account" : "Sign in"}</Link>
              {isAdmin && <Link to="/admin" onClick={() => setAccountOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-primary hover:bg-secondary"><LayoutDashboard className="h-4 w-4" />Admin dashboard</Link>}
            </div>}
          </div>
          <button aria-label="Menu" onClick={() => setOpen(!open)} className="rounded-full p-2 text-primary hover:bg-secondary lg:hidden">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      <nav className={`${open ? "block" : "hidden"} border-t border-border lg:block`}>
        <ul className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-2 lg:flex-row lg:gap-4">
          {mainNav.map((n) => (
            <li key={n.to}>
              <Link to={n.to} onClick={() => setOpen(false)} activeOptions={{ exact: n.to === "/" }}
                className="block rounded-md px-2 py-1.5 text-sm font-semibold text-foreground hover:text-accent [&.active]:text-accent">
                {n.label}{n.to === "/kits" && <span className="ml-1 rounded bg-highlight px-1 text-[10px] text-foreground">Soon</span>}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
