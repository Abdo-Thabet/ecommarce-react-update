import Icon from "../icons";

interface RatingProps {
  value?: number;
  count?: number;
  showCount?: boolean;
  size?: string;
  countSuffix?: string;
}

export default function Rating({ value = 0, count, showCount = false, size = "", countSuffix = "" }: RatingProps) {
  return (
    <div className="text-yellow-400">
      {Array.from({ length: 5 }, (_, i) => {
        const n = i + 1;
        const name = value >= n ? "fas:star" : value >= n - 0.5 ? "far:star-half-stroke" : "far:star";
        return <Icon key={i} name={name} className={size} />;
      })}
      {showCount && <span className="text-xs text-gray-500 ml-2">{value} ({count}{countSuffix})</span>}
    </div>
  );
}
