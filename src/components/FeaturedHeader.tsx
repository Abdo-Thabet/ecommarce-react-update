interface FeaturedHeaderProps {
  title?: string;
  accent?: string;
  href?: string;
  linkLabel?: string;
}

export default function FeaturedHeader({
  title = "Featured",
  accent = "Products",
  href,
  linkLabel,
}: FeaturedHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-3 my-8">
      <div className="flex items-center gap-3">
        <div className="h-8 w-1.5 bg-linear-to-b from-emerald-500 to-emerald-700 rounded-full"></div>
        <h2 className="text-3xl font-bold text-gray-800">{title} <span className="text-emerald-600">{accent}</span></h2>
      </div>
      {href && <a className="text-primary-600 hover:text-primary-700 font-medium flex items-center gap-2" href={href}>{linkLabel}<svg data-prefix="fas" data-icon="arrow-right" className="svg-inline--fa fa-arrow-right" role="img" viewBox="0 0 448 512" aria-hidden="true"><path fill="currentColor" d="M438.6 278.6c12.5-12.5 12.5-32.8 0-45.3l-160-160c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L338.8 224 32 224c-17.7 0-32 14.3-32 32s14.3 32 32 32l306.7 0L233.4 393.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0l160-160z" /></svg></a>}
    </div>
  );
}
