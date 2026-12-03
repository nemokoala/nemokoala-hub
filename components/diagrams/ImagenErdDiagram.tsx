import { DiagramSvg, EdgeLabel, Node, Zone } from "./svg";

const P = "imagen-erd";
const HEADER = 26;
const ROW = 18;

type Column = [name: string, tag?: string];

/** 행 i 의 세로 중심 (관계선을 FK 행에 정확히 꽂기 위해 쓴다) */
function rowY(tableY: number, index: number) {
  return tableY + HEADER + ROW * index + ROW / 2;
}

function tableHeight(rows: number) {
  return HEADER + ROW * rows + 6;
}

function Table({
  x,
  y,
  w,
  name,
  columns,
  accent = false,
}: {
  x: number;
  y: number;
  w: number;
  name: string;
  columns: Column[];
  accent?: boolean;
}) {
  const h = tableHeight(columns.length);
  const r = 6;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={r} className="fill-bg" />
      <path
        d={`M${x} ${y + HEADER} V${y + r} Q${x} ${y} ${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + HEADER} Z`}
        className="fill-surface"
      />
      <line
        x1={x}
        y1={y + HEADER}
        x2={x + w}
        y2={y + HEADER}
        className="stroke-line"
      />
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={r}
        className={[
          "fill-none",
          accent ? "stroke-accent" : "stroke-line",
        ].join(" ")}
        strokeWidth={accent ? 1.5 : 1}
      />
      <text
        x={x + 9}
        y={y + 17}
        fontSize={11.5}
        fontWeight={700}
        className={accent ? "fill-accent" : "fill-fg"}
      >
        {name}
      </text>
      {columns.map(([column, tag], index) => {
        const baseline = rowY(y, index) + 4;
        return (
          <g key={column}>
            <text
              x={x + 10}
              y={baseline}
              fontSize={11}
              className={["font-mono", tag ? "fill-fg" : "fill-muted"].join(
                " ",
              )}
            >
              {column}
            </text>
            {tag ? (
              <text
                x={x + w - 10}
                y={baseline}
                textAnchor="end"
                fontSize={10}
                fontWeight={600}
                className="fill-subtle font-mono"
              >
                {tag}
              </text>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

/** 까마귀발 표기: one(1) · many(N) · zeroOne(0..1) */
function RelationMarkers() {
  const common = {
    markerUnits: "userSpaceOnUse",
    orient: "auto-start-reverse",
  } as const;
  const stroke = "fill-none stroke-subtle";
  return (
    <defs>
      <marker
        id={`${P}-one`}
        viewBox="0 0 12 12"
        refX={12}
        refY={6}
        markerWidth={12}
        markerHeight={12}
        {...common}
      >
        <path d="M7 1 V11" className={stroke} strokeWidth={1.25} />
      </marker>
      <marker
        id={`${P}-many`}
        viewBox="0 0 12 12"
        refX={12}
        refY={6}
        markerWidth={12}
        markerHeight={12}
        {...common}
      >
        <path
          d="M0 6 L12 0.5 M0 6 L12 6 M0 6 L12 11.5"
          className={stroke}
          strokeWidth={1.25}
        />
      </marker>
      <marker
        id={`${P}-zero-one`}
        viewBox="0 0 18 12"
        refX={18}
        refY={6}
        markerWidth={18}
        markerHeight={12}
        {...common}
      >
        <path d="M13 1 V11" className={stroke} strokeWidth={1.25} />
        <circle
          cx={5}
          cy={6}
          r={3.5}
          className="fill-bg stroke-subtle"
          strokeWidth={1.25}
        />
      </marker>
    </defs>
  );
}

function Relation({
  d,
  start,
  end,
}: {
  d: string;
  start?: "one" | "many" | "zero-one";
  end?: "one" | "many" | "zero-one";
}) {
  return (
    <path
      d={d}
      className="fill-none stroke-subtle"
      strokeWidth={1.25}
      strokeLinejoin="round"
      markerStart={start ? `url(#${P}-${start})` : undefined}
      markerEnd={end ? `url(#${P}-${end})` : undefined}
    />
  );
}

// 배치 기준 (x: 열, y: 표 위쪽)
const USER = { x: 12, y: 40, w: 188 };
const AUTH_X = 44;
const AUTH_W = 156;
const AUTH_Y = [212, 314, 416, 518];
const MID_X = 248;
const MID_W = 184;
const JOB_Y = 40;
const LIKE_Y = 204;
const COMMENT_Y = 332;
const NOTI_Y = 476;
const IMAGE = { x: 520, y: 40, w: 200 };
const CATEGORY_Y = 236;
const USER_BUS_X = 224;
const IMAGE_BUS_X = 468;

/**
 * ImageGen DB 관계도 (prisma/schema.prisma 기준).
 * User·GeneratedImage 두 축 사이에 좋아요·댓글·알림·생성 요청이 놓이고,
 * 계정 관련 표는 User 아래, 설정 단일 행은 관계 없이 따로 둔다.
 */
export function ImagenErdDiagram() {
  const midRight = MID_X + MID_W;
  const userTicks = [
    rowY(JOB_Y, 1),
    rowY(LIKE_Y, 1),
    rowY(COMMENT_Y, 1),
    rowY(NOTI_Y, 1),
    rowY(NOTI_Y, 2),
  ];
  const imageTicks = [rowY(LIKE_Y, 2), rowY(COMMENT_Y, 2), rowY(NOTI_Y, 3)];
  const jobImageY = rowY(JOB_Y, 2);
  const authTicks = AUTH_Y.map((y) => rowY(y, 1));
  const commentBottom = COMMENT_Y + tableHeight(4);

  return (
    <DiagramSvg
      width={760}
      height={632}
      label="ImageGen 데이터베이스 관계도. User가 GeneratedImage를 1대 N으로 작성하고, 두 표 사이에 ImageJob, ImageLike, ImageComment, Notification이 각각 userId와 imageId로 연결됩니다. ImageJob은 imageId가 unique라 이미지 하나에 생성 요청이 최대 하나입니다. Notification은 User를 받는 사람(userId)과 행위자(actorId)로 두 번 참조하고 commentId로 ImageComment를 참조합니다. ImageComment는 parentId로 자기 자신을 참조해 대댓글을 만듭니다. Category와 GeneratedImage는 N대 M입니다. RefreshToken, EmailVerificationToken, LoginAttempt, AttendanceCheckIn은 User에 1대 N으로 붙고, credit_settings, llm_settings, attendance_settings는 관계 없는 단일 행 설정 표입니다."
    >
      <RelationMarkers />

      {/* ── 관계선 (표보다 먼저 그려 표 아래에 깔리게) ── */}
      {/* User 1 ─ N GeneratedImage */}
      <Relation
        d={`M${USER.x + USER.w / 2} ${USER.y} V20 H${IMAGE.x + IMAGE.w / 2} V${IMAGE.y}`}
        start="one"
        end="many"
      />
      <EdgeLabel x={360} y={15}>
        작성
      </EdgeLabel>

      {/* User 1 ─ N 가운데 표들 (userId · actorId) */}
      <Relation
        d={`M${USER.x + USER.w} ${rowY(USER.y, 0)} H${USER_BUS_X} V${Math.max(...userTicks)}`}
        start="one"
      />
      {userTicks.map((y) => (
        <Relation key={y} d={`M${USER_BUS_X} ${y} H${MID_X}`} end="many" />
      ))}

      {/* GeneratedImage 1 ─ N 가운데 표들 (imageId) */}
      <Relation
        d={`M${IMAGE.x} ${rowY(IMAGE.y, 0)} H${IMAGE_BUS_X} V${Math.max(...imageTicks)}`}
        start="one"
      />
      {imageTicks.map((y) => (
        <Relation key={y} d={`M${IMAGE_BUS_X} ${y} H${midRight}`} end="many" />
      ))}
      {/* GeneratedImage 1 ─ 0..1 ImageJob (imageId unique) */}
      <Relation
        d={`M${IMAGE_BUS_X} ${jobImageY} H${midRight}`}
        end="zero-one"
      />

      {/* ImageComment 1 ─ N Notification (commentId) */}
      <Relation
        d={`M300 ${commentBottom} V${NOTI_Y}`}
        start="one"
        end="many"
      />
      <EdgeLabel x={308} y={commentBottom + 24} anchor="start">
        commentId
      </EdgeLabel>
      {/* ImageComment 자기 참조 (parentId) */}
      <Relation
        d={`M392 ${commentBottom} V${commentBottom + 22} H416 V${commentBottom}`}
        start="one"
        end="many"
      />
      <EdgeLabel x={424} y={commentBottom + 24} anchor="start">
        대댓글
      </EdgeLabel>

      {/* Category N ─ M GeneratedImage */}
      <Relation
        d={`M${IMAGE.x + IMAGE.w / 2} ${IMAGE.y + tableHeight(5)} V${CATEGORY_Y}`}
        start="many"
        end="many"
      />
      <EdgeLabel x={IMAGE.x + IMAGE.w / 2 + 8} y={203} anchor="start">
        N:M (조인 테이블)
      </EdgeLabel>

      {/* User 1 ─ N 계정 표들 */}
      <Relation
        d={`M24 ${USER.y + tableHeight(6)} V${Math.max(...authTicks)}`}
        start="one"
      />
      {authTicks.map((y) => (
        <Relation key={y} d={`M24 ${y} H${AUTH_X}`} end="many" />
      ))}

      {/* ── 표 ── */}
      <Table
        {...USER}
        name="User"
        columns={[
          ["id", "PK"],
          ["email", "UQ"],
          ["nickname", "UQ"],
          ["kakaoId", "UQ"],
          ["credits"],
          ["role · provider"],
        ]}
      />
      <Table
        x={AUTH_X}
        y={AUTH_Y[0]}
        w={AUTH_W}
        name="RefreshToken"
        columns={[
          ["id", "PK"],
          ["userId", "FK"],
          ["tokenHash", "UQ"],
        ]}
      />
      <Table
        x={AUTH_X}
        y={AUTH_Y[1]}
        w={AUTH_W}
        name="EmailVerificationToken"
        columns={[
          ["id", "PK"],
          ["userId", "FK"],
          ["tokenHash", "UQ"],
        ]}
      />
      <Table
        x={AUTH_X}
        y={AUTH_Y[2]}
        w={AUTH_W}
        name="LoginAttempt"
        columns={[["id", "PK"], ["userId", "FK"], ["failedAt · ipAddress"]]}
      />
      <Table
        x={AUTH_X}
        y={AUTH_Y[3]}
        w={AUTH_W}
        name="AttendanceCheckIn"
        columns={[
          ["id", "PK"],
          ["userId", "FK"],
          ["(userId, dateKey)", "UQ"],
        ]}
      />

      <Table
        x={MID_X}
        y={JOB_Y}
        w={MID_W}
        name="ImageJob"
        accent
        columns={[
          ["id", "PK"],
          ["userId", "FK"],
          ["imageId", "FK · UQ"],
          ["status"],
          ["creditCost"],
          ["attempts"],
        ]}
      />
      <Table
        x={MID_X}
        y={LIKE_Y}
        w={MID_W}
        name="ImageLike"
        columns={[
          ["id", "PK"],
          ["userId", "FK"],
          ["imageId", "FK"],
          ["(userId, imageId)", "UQ"],
        ]}
      />
      <Table
        x={MID_X}
        y={COMMENT_Y}
        w={MID_W}
        name="ImageComment"
        columns={[
          ["id", "PK"],
          ["userId", "FK"],
          ["imageId", "FK"],
          ["parentId", "FK"],
        ]}
      />
      <Table
        x={MID_X}
        y={NOTI_Y}
        w={MID_W}
        name="Notification"
        columns={[
          ["id", "PK"],
          ["userId", "FK"],
          ["actorId", "FK"],
          ["imageId", "FK"],
          ["commentId", "FK"],
          ["type · isRead"],
        ]}
      />

      <Table
        {...IMAGE}
        name="GeneratedImage"
        columns={[
          ["id", "PK"],
          ["userId", "FK"],
          ["prompt"],
          ["imageUrl"],
          ["model · ratio"],
        ]}
      />
      <Table
        x={IMAGE.x}
        y={CATEGORY_Y}
        w={IMAGE.w}
        name="Category"
        columns={[
          ["id", "PK"],
          ["name", "UQ"],
          ["slug", "UQ"],
        ]}
      />

      {/* ── 설정 단일 행: 관계 없음 ── */}
      <Zone x={504} y={356} w={240} h={182} label="설정 단일 행 · id = 1" />
      <Node
        x={520}
        y={384}
        w={208}
        h={40}
        title="credit_settings"
        sub="모델별 크레딧 · 클라우드 하루 한도"
      />
      <Node
        x={520}
        y={432}
        w={208}
        h={40}
        title="llm_settings"
        sub="Ollama ↔ Gemini · 번역·분류 on/off"
      />
      <Node
        x={520}
        y={480}
        w={208}
        h={40}
        title="attendance_settings"
        sub="출석 보상 크레딧"
      />

      {/* ── 표기 ── */}
      <text x={516} y={568} fontSize={11} className="fill-subtle">
        관계 표기
      </text>
      {(
        [
          ["one", "1", 516],
          ["many", "N", 588],
          ["zero-one", "0..1", 660],
        ] as const
      ).map(([marker, text, x]) => (
        <g key={marker}>
          <Relation d={`M${x} 588 H${x + 30}`} end={marker} />
          <text x={x + 38} y={592} fontSize={11} className="fill-muted">
            {text}
          </text>
        </g>
      ))}
    </DiagramSvg>
  );
}
