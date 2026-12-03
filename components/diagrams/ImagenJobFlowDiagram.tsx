import {
  ArrowMarkers,
  DiagramSvg,
  Edge,
  EdgeLabel,
  Node,
} from "./svg";

const P = "imagen-job";

function StatePill({
  x,
  y,
  w,
  label,
  refund = false,
}: {
  x: number;
  y: number;
  w: number;
  label: string;
  /** 이 상태로 바뀔 때 크레딧을 돌려준다 */
  refund?: boolean;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={32}
        rx={16}
        className="fill-surface stroke-line"
      />
      <text
        x={x + w / 2}
        y={y + 20}
        textAnchor="middle"
        fontSize={11.5}
        fontWeight={600}
        className="fill-fg font-mono"
      >
        {label}
        {refund ? (
          <tspan className="fill-accent font-sans"> · 환불</tspan>
        ) : null}
      </text>
    </g>
  );
}

/**
 * 생성 요청(ImageJob) 흐름.
 * 위: 로컬·클라우드 모델이 같은 행으로 접수돼 같은 complete/failRunning 으로 끝나는 길.
 * 아래: 그 행이 거치는 상태와 환불 시점.
 */
export function ImagenJobFlowDiagram() {
  return (
    <DiagramSvg
      width={760}
      height={756}
      label="ImageGen 생성 요청 흐름. 모든 생성은 ImageJob 행으로 접수합니다. 로컬 모델은 크레딧 차감과 함께 PENDING 행을 만들고 워커가 한 건씩 가져가 RUNNING으로 바꾼 뒤 ComfyUI나 A1111을 호출합니다. 클라우드 모델은 하루 한도를 잠금으로 확인하고 크레딧을 차감하며 처음부터 RUNNING 행을 만들어 바로 실행합니다. 두 갈래 모두 complete(파일·썸네일·이미지 행 저장, SUCCEEDED)나 failRunning(FAILED와 환불)으로 끝나고, 브라우저는 응답이 아니라 이 행을 폴링해 화면을 그립니다. 상태는 PENDING, RUNNING, SUCCEEDED, FAILED, CANCELED, EXPIRED이며 실패·취소·만료 때 환불합니다."
    >
      <ArrowMarkers prefix={P} />

      {/* ── ① 접수 → 실행 → 기록 ── */}
      <Node x={24} y={16} w={160} h={48} title="브라우저" sub="생성 페이지" />
      <Node
        x={280}
        y={16}
        w={200}
        h={48}
        title="POST /api/generate-image"
        sub="검증 · 인증 · 선정성 검사"
      />
      <Edge prefix={P} d="M184 30 H280" />
      <EdgeLabel x={232} y={25}>
        생성 요청
      </EdgeLabel>
      <Edge prefix={P} d="M280 52 H184" />
      <EdgeLabel x={232} y={67}>
        202 {"{ job }"}
      </EdgeLabel>

      {/* 로컬 · 클라우드 갈래 */}
      <Edge prefix={P} d="M380 64 V84" arrow={false} />
      <Edge prefix={P} d="M380 84 H200 V108" />
      <Edge prefix={P} d="M380 84 H560 V108" />
      <EdgeLabel x={208} y={101} anchor="start">
        로컬 모델 · GPU
      </EdgeLabel>
      <EdgeLabel x={568} y={101} anchor="start">
        클라우드 모델 · 외부 API
      </EdgeLabel>

      <Node
        x={60}
        y={108}
        w={280}
        h={52}
        title="접수 · enqueue"
        sub="크레딧 차감 + PENDING 행 (한 트랜잭션)"
      />
      <Node
        x={420}
        y={108}
        w={280}
        h={52}
        title="접수 · submit"
        sub="하루 한도 잠금 → 크레딧 차감 + RUNNING 행"
      />

      <Edge prefix={P} d="M200 160 V192" />
      <EdgeLabel x={208} y={181} anchor="start">
        worker.wake()
      </EdgeLabel>
      <Edge prefix={P} d="M560 160 V192" />
      <EdgeLabel x={568} y={181} anchor="start">
        run(job) · 응답을 기다리지 않음
      </EdgeLabel>

      <Node
        x={60}
        y={192}
        w={280}
        h={52}
        title="Job 워커 · 한 번에 한 건"
        sub="켜진 모델의 가장 오래된 PENDING → RUNNING"
        tone="accent"
      />
      <Node
        x={420}
        y={192}
        w={280}
        h={52}
        title="공급자 API 호출"
        sub="OpenAI · Google · 3분 제한"
      />

      <Edge prefix={P} d="M200 244 V276" />
      <EdgeLabel x={208} y={265} anchor="start">
        Z-Image·SDXL은 번역 후 제출
      </EdgeLabel>
      <Node
        x={60}
        y={276}
        w={280}
        h={52}
        title="ComfyUI · A1111"
        sub="재시작 시 ComfyUI만 prompt_id로 이어 받기"
      />

      {/* 두 갈래가 같은 결과 처리로 모인다 */}
      <Edge prefix={P} d="M200 328 V356 H560" arrow={false} />
      <Edge prefix={P} d="M560 244 V356" arrow={false} />
      <EdgeLabel x={380} y={349}>
        결과 반영 — id · RUNNING · attempts가 그대로일 때만
      </EdgeLabel>
      <Edge prefix={P} d="M245 356 V388" />
      <Edge prefix={P} d="M515 356 V388" />

      <Node
        x={120}
        y={388}
        w={250}
        h={52}
        title="complete"
        sub="파일·썸네일 + 이미지 행 + SUCCEEDED"
      />
      <Node
        x={390}
        y={388}
        w={250}
        h={52}
        title="failRunning"
        sub="FAILED + 크레딧 환불"
      />
      <Edge prefix={P} d="M245 440 V472" />
      <Edge prefix={P} d="M515 440 V472" />

      <Node
        x={60}
        y={472}
        w={640}
        h={48}
        title="ImageJob 행"
        sub="화면은 HTTP 응답이 아니라 이 행의 상태로 그린다 — 새로고침·재시작해도 이어서 표시"
        tone="accent"
      />

      {/* 브라우저는 행을 폴링한다 */}
      <Edge prefix={P} d="M40 64 V496 H60" dashed />
      <g transform="rotate(-90 34 290)">
        <EdgeLabel x={34} y={290}>
          GET /api/image-jobs · 진행 중 2초 · 서버 대기 15초
        </EdgeLabel>
      </g>

      {/* ── ② 상태 전이 ── */}
      <line x1={16} y1={548} x2={744} y2={548} className="stroke-line" />
      <text
        x={24}
        y={576}
        fontSize={12}
        fontWeight={600}
        className="fill-fg"
      >
        ImageJob 상태
      </text>
      <text
        x={736}
        y={576}
        textAnchor="end"
        fontSize={11}
        className="fill-muted"
      >
        환불은 상태를 바꾼 쿼리와 같은 트랜잭션에서, 실제로 바뀐 경우에만 한 번
      </text>

      <text x={24} y={644} fontSize={11} className="fill-muted">
        로컬 접수
      </text>
      <Edge prefix={P} d="M84 640 H150" />
      <text
        x={440}
        y={598}
        textAnchor="middle"
        fontSize={11}
        className="fill-muted"
      >
        클라우드 접수
      </text>
      <Edge prefix={P} d="M440 604 V624" />

      <StatePill x={150} y={624} w={120} label="PENDING" />
      <StatePill x={380} y={624} w={120} label="RUNNING" />
      <StatePill x={600} y={596} w={136} label="SUCCEEDED" />
      <StatePill x={600} y={656} w={136} label="FAILED" refund />
      <StatePill x={100} y={708} w={116} label="CANCELED" refund />
      <StatePill x={236} y={708} w={116} label="EXPIRED" refund />

      <Edge prefix={P} d="M270 634 H380" />
      <EdgeLabel x={325} y={627}>
        워커 선점
      </EdgeLabel>
      <Edge prefix={P} d="M380 646 H270" />
      <EdgeLabel x={325} y={663}>
        끊김 · 재시작 (로컬)
      </EdgeLabel>

      <Edge prefix={P} d="M500 640 H550" arrow={false} />
      <Edge prefix={P} d="M550 640 V612 H600" />
      <Edge prefix={P} d="M550 640 V672 H600" />
      <EdgeLabel x={575} y={606}>
        성공
      </EdgeLabel>
      <EdgeLabel x={575} y={687}>
        실패
      </EdgeLabel>

      <Edge prefix={P} d="M180 656 V708" />
      <EdgeLabel x={174} y={686} anchor="end">
        사용자 취소
      </EdgeLabel>
      <Edge prefix={P} d="M250 656 V708" />
      <EdgeLabel x={258} y={686} anchor="start">
        72시간 경과
      </EdgeLabel>

      <text x={380} y={728} fontSize={11} className="fill-muted">
        클라우드는 다시 실행하지 않음 → 끊기면 실패 처리 후 환불
      </text>
    </DiagramSvg>
  );
}
