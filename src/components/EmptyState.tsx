import Icon from "../icons";

export interface EmptyStateLink {
  label: string;
  href: string;
  icon?: string;
}

interface EmptyStateProps {
  icon?: string;
  title: string;
  text: string;
  primary?: EmptyStateLink | null;
  secondary?: EmptyStateLink | null;
}

export default function EmptyState({
  icon = "fas:box-open",
  title,
  text,
  primary,
  secondary,
}: EmptyStateProps) {
  return (
    <div className="container mx-auto px-4 py-20">
      <div className="max-w-sm mx-auto text-center">
        <div className="w-20 h-20 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-6">
          <Icon name={icon} className="text-3xl text-gray-400" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">{title}</h2>
        <p className="text-gray-500 text-sm mb-6">{text}</p>
        <div className="flex flex-col gap-3">
          {primary && (
            <a
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary-600 text-white font-semibold hover:bg-primary-700 transition-colors"
              href={primary.href}
            >
              <Icon name={primary.icon || "fas:cart-shopping"} />
              {primary.label}
            </a>
          )}
          {secondary && (
            <a
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition-colors"
              href={secondary.href}
            >
              {secondary.label}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
