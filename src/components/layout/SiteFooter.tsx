import { Link } from "@tanstack/react-router";
import { mainNav } from "./nav";

export function SiteFooter() {
  return (
    <footer className="bg-sidebar text-sidebar-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="font-display text-xl font-bold">JAMOS Chicken Hub</p>
          <p className="mt-2 text-sm opacity-80">Chicken Your Way. Cook It Better.</p>
          <p className="mt-2 text-sm opacity-80">Nabusugwe Trading Centre, Uganda</p>
        </div>
        <ul className="space-y-1 text-sm">
          {mainNav.map((n) => <li key={n.to}><Link to={n.to} className="opacity-80 hover:opacity-100">{n.label}</Link></li>)}
        </ul>
        <div className="text-sm opacity-80">
          <p>Phone: <a href="tel:+256703980570">+256 703 980 570</a></p>
          <p>Email: <a href="mailto:jamoschickenhub@gmail.com" className="break-all">jamoschickenhub@gmail.com</a></p>
        </div>
      </div>
      <p className="border-t border-sidebar-border py-4 text-center text-xs opacity-70">© {new Date().getFullYear()} JAMOS Chicken Hub</p>
    </footer>
  );
}
