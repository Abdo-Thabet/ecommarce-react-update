import Icon from "../icons";

export interface Crumb {
  label: string;
  href?: string;
}

interface PageHeroProps {
  crumbs?: Crumb[];
  icon?: string;
  title: string;
  subtitle?: string;
  gradient?: string;
  py?: string;
}

export default function PageHero({
  crumbs = [],
  icon = "fas:box-open",
  title,
  subtitle,
  gradient = "from-primary-600 via-primary-500 to-primary-400",
  py = "py-12 sm:py-16",
}: PageHeroProps) {
  return (
    <div className={"bg-gradient-to-br " + gradient + " text-white"}>
      <div className={"container mx-auto px-4 " + py}>
        <nav className="flex items-center gap-2 text-sm text-white/70 mb-6 flex-wrap">
          <a className="hover:text-white transition-colors" href="/">Home</a>
          {crumbs.map((c, i) => (
            <span key={i} className="flex items-center gap-2">
              <span className="text-white/40">/</span>
              {c.href ? <a className="hover:text-white transition-colors" href={c.href}>{c.label}</a> : <span className="text-white font-medium">{c.label}</span>}
            </span>
          ))}
        </nav>
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-xl ring-1 ring-white/30">
            <Icon name={icon} className="text-2xl" />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">{title}</h1>
            {subtitle && <p className="text-white/80 mt-1">{subtitle}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
