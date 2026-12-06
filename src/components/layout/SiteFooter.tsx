import { Link } from "@tanstack/react-router";
import { mainNav } from "./nav";
import logo from "../../assets/jamos_logo_full.png.asset.json";

export function SiteFooter() {
  return (
    <footer className="bg-sidebar text-sidebar-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <img src={logo.url} alt="JAMOS Chicken Hub" loading="lazy" width={240} height={135} className="w-48 rounded-lg bg-card" />
          <p className="mt-2 text-sm opacity-80">Chicken Your Way. Cook It Better.</p>
          <p className="mt-2 text-sm opacity-80">Nabusugwe Trading Centre, Uganda</p>
        </div>
        <ul className="space-y-1 text-sm">
          {mainNav.map((n) => <li key={n.to}><Link to={n.to} className="opacity-80 hover:opacity-100">{n.label}</Link></li>)}
        </ul>
        <div className="text-sm opacity-80">
          <p>Phone: +256 7XX XXX XXX</p>
          <p>Email: hello@jamoschickenhub.com</p>
        </div>
      </div>
      <p className="border-t border-sidebar-border py-4 text-center text-xs opacity-70">© {new Date().getFullYear()} JAMOS Chicken Hub</p>
    </footer>
  );
}
