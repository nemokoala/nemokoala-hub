/**
 * 코드로 그리는 다이어그램 공통 요소.
 * 색은 globals.css 토큰(Tailwind fill-*·stroke-*)만 써서 라이트·다크 테마를 그대로 따른다.
 * 한 페이지에 여러 다이어그램이 함께 놓이므로 marker id 에는 다이어그램별 prefix 를 붙인다.
 */

type Tone = "default" | "accent";

export function DiagramSvg({
  width,
  height,
  label,
  children,
}: {
  width: number;
  height: number;
  /** 그림을 볼 수 없는 사람에게 읽어 줄, 그림이 말하는 내용 */
  label: string;
  children: React.ReactNode;
}) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={label}
      className="block h-auto w-full select-none"
    >
      {children}
    </svg>
  );
}

/** 화살표 marker. arrow(기본)·arrow-accent 두 가지를 만든다 */
export function ArrowMarkers({ prefix }: { prefix: string }) {
  return (
    <defs>
      {(["default", "accent"] as const).map((tone) => (
        <marker
          key={tone}
          id={markerId(prefix, "arrow", tone)}
          viewBox="0 0 10 10"
          refX="10"
          refY="5"
          markerWidth="8"
          markerHeight="8"
          markerUnits="userSpaceOnUse"
          orient="auto-start-reverse"
        >
          <path
            d="M0 1 L10 5 L0 9 Z"
            className={tone === "accent" ? "fill-accent" : "fill-subtle"}
          />
        </marker>
      ))}
    </defs>
  );
}

export function markerId(prefix: string, name: string, tone: Tone = "default") {
  return `${prefix}-${name}${tone === "accent" ? "-accent" : ""}`;
}

export function markerUrl(prefix: string, name: string, tone: Tone = "default") {
  return `url(#${markerId(prefix, name, tone)})`;
}

/** 경계(네트워크·장비·프로세스)를 나타내는 영역. 라벨은 위쪽 모서리에 둔다 */
export function Zone({
  x,
  y,
  w,
  h,
  label,
  labelAlign = "start",
  labelAt = "top",
  dashed = true,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  labelAlign?: "start" | "end";
  /** 위쪽 모서리를 선이 지나갈 때 아래쪽 모서리에 둔다 */
  labelAt?: "top" | "bottom";
  dashed?: boolean;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={10}
        className="fill-none stroke-subtle/45"
        strokeWidth={1.5}
        strokeDasharray={dashed ? "5 4" : undefined}
      />
      <text
        x={labelAlign === "start" ? x + 12 : x + w - 12}
        y={labelAt === "top" ? y + 18 : y + h - 10}
        textAnchor={labelAlign}
        fontSize={11}
        fontWeight={600}
        className="fill-subtle"
      >
        {label}
      </text>
    </g>
  );
}

/** 제목과 보조 설명 한 줄을 가진 상자 */
export function Node({
  x,
  y,
  w,
  h = 44,
  title,
  sub,
  tone = "default",
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  title: string;
  sub?: string;
  tone?: Tone;
}) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={7}
        className={[
          "fill-surface",
          tone === "accent" ? "stroke-accent" : "stroke-line",
        ].join(" ")}
        strokeWidth={tone === "accent" ? 1.5 : 1}
      />
      <text
        x={cx}
        y={sub ? cy - 4 : cy + 4.5}
        textAnchor="middle"
        fontSize={12.5}
        fontWeight={600}
        className="fill-fg"
      >
        {title}
      </text>
      {sub ? (
        <text
          x={cx}
          y={cy + 12}
          textAnchor="middle"
          fontSize={11}
          className="fill-muted"
        >
          {sub}
        </text>
      ) : null}
    </g>
  );
}

/** 연결선. d 는 SVG path. 끝에 화살표를 단다 */
export function Edge({
  d,
  prefix,
  tone = "default",
  dashed = false,
  arrow = true,
}: {
  d: string;
  prefix: string;
  tone?: Tone;
  dashed?: boolean;
  arrow?: boolean;
}) {
  return (
    <path
      d={d}
      className={[
        "fill-none",
        tone === "accent" ? "stroke-accent" : "stroke-subtle",
      ].join(" ")}
      strokeWidth={tone === "accent" ? 1.75 : 1.25}
      strokeDasharray={dashed ? "4 4" : undefined}
      strokeLinejoin="round"
      markerEnd={arrow ? markerUrl(prefix, "arrow", tone) : undefined}
    />
  );
}

/**
 * 선 위·옆에 붙는 라벨. 배경색 테두리(halo)를 둘러 선·경계와 겹쳐도 읽히게 한다.
 */
export function EdgeLabel({
  x,
  y,
  children,
  anchor = "middle",
  tone = "default",
}: {
  x: number;
  y: number;
  children: React.ReactNode;
  anchor?: "start" | "middle" | "end";
  tone?: Tone;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={11}
      className={[
        tone === "accent" ? "fill-accent" : "fill-muted",
        "stroke-bg",
      ].join(" ")}
      strokeWidth={4}
      strokeLinejoin="round"
      style={{ paintOrder: "stroke" }}
    >
      {children}
    </text>
  );
}
