type SparklineProps = {
  data: number[];
  width?: number;
  height?: number;
  positive: boolean;
  className?: string;
};

export function Sparkline({
  data,
  width = 88,
  height = 28,
  positive,
  className = "",
}: SparklineProps) {
  if (!data || data.length < 2) {
    return <span className={`sparkline sparkline--empty ${className}`.trim()} />;
  }

  const step = Math.max(1, Math.ceil(data.length / 64));
  const values = data.filter((_, index) => index % step === 0);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const padding = 2;
  const usable = height - padding * 2;

  const points = values.map((value, index) => {
    const x = (index / (values.length - 1 || 1)) * width;
    const y = padding + (1 - (value - min) / range) * usable;
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  });

  return (
    <svg
      className={`sparkline ${positive ? "is-up" : "is-down"} ${className}`.trim()}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <polyline
        points={points.join(" ")}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
