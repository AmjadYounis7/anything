const ROWS = [48, 160, 272];

export function MergeArrows() {
  return (
    <svg
      aria-hidden="true"
      className="hidden lg:block"
      width="180"
      height="320"
      viewBox="0 0 180 320"
      fill="none"
    >
      {ROWS.map((y, i) => (
        <path
          key={y}
          d={`M0 ${y} C 90 ${y}, 90 160, 180 160`}
          stroke={i === 1 ? "#3c8caa" : "#26424c"}
          strokeWidth="2"
          strokeDasharray="6 8"
          className="[animation:dash-flow_1.2s_linear_infinite]"
        />
      ))}
      <circle cx="176" cy="160" r="5" fill="#3c8caa" />
    </svg>
  );
}
