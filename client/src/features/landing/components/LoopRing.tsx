const STEPS = [
  { number: 4, text: "Edit together, live", side: "left-0" },
  { number: 5, text: "Comment on exact lines", side: "right-0" },
];

function LoopArrows() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 440 440"
      fill="none"
      className="absolute inset-0 h-full w-full"
    >
      <circle cx="220" cy="220" r="168" stroke="#1a2e35" strokeWidth="1.5" />
      <g className="origin-center [animation:spin-slow_80s_linear_infinite] [transform-box:fill-box]">
        <circle
          cx="220"
          cy="220"
          r="202"
          stroke="#26424c"
          strokeWidth="1"
          strokeDasharray="2 10"
        />
      </g>
      <path
        d="M74.5 136 A 168 168 0 0 1 365.5 136"
        stroke="#ff8a5c"
        strokeWidth="2.5"
        strokeDasharray="7 9"
        className="[animation:dash-flow_1.3s_linear_infinite]"
      />
      <path
        d="M352 124l14 13-18 4"
        stroke="#ff8a5c"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M365.5 304 A 168 168 0 0 1 74.5 304"
        stroke="#ff8a5c"
        strokeOpacity=".65"
        strokeWidth="2.5"
        strokeDasharray="7 9"
        className="[animation:dash-flow_1.3s_linear_infinite]"
      />
      <path
        d="M88 316l-14-13 18-4"
        stroke="#ff8a5c"
        strokeOpacity=".65"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function LoopRing() {
  return (
    <div className="reveal relative mx-auto aspect-square w-full max-w-[520px]">
      <div
        aria-hidden="true"
        className="absolute inset-[14%] [animation:breathe_6s_ease-in-out_infinite] rounded-full bg-[radial-gradient(circle,rgba(255,138,92,.18),transparent_68%)]"
      />
      <LoopArrows />
      <p
        aria-hidden="true"
        className="text-muted absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-sm"
      >
        the loop your
        <br />
        team stays in
      </p>
      <ol start={4}>
        {STEPS.map((step) => (
          <li
            key={step.number}
            className={`edge sheen rounded-panel absolute top-1/2 ${step.side} flex w-[34%] -translate-y-1/2 flex-col items-center gap-1 px-3 py-3 text-center [--edge-fill:#0b1a1f]`}
          >
            <span className="font-display text-spark text-3xl font-bold">
              {step.number}
            </span>
            <span className="font-display text-lg leading-tight font-semibold">
              {step.text}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
