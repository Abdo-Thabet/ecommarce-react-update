interface SpinnerProps {
  label?: string;
}

export default function Spinner({ label = "Loading..." }: SpinnerProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-gray-500">
      <div className="w-10 h-10 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin"></div>
      <div className="mt-4 text-sm">{label}</div>
    </div>
  );
}
