import {
  ArrowMarkers,
  DiagramSvg,
  Edge,
  EdgeLabel,
  Node,
  Zone,
} from "./svg";

const P = "nemodrop-infra";

/** 홈 네트워크 영역을 인터넷 영역 아래로 내리는 거리. 영역을 넘는 선은 이 값을 더해 그린다 */
const HOME_DY = 60;

/**
 * NemoDrop 배포 구성.
 * 업로드가 들어오는 길(브라우저 → 공유기 443 → Nginx → API 라우트)은 accent, 배포 경로는 점선으로 구분한다.
 * Cloudflare는 DNS만 맡는다. 무료 플랜 프록시는 요청 본문을 100MB까지만 받아 꺼 두었다.
 */
export function NemodropInfraDiagram() {
  return (
    <DiagramSvg
      width={760}
      height={566}
      label="NemoDrop 배포 구성. 사용자 브라우저는 Cloudflare DNS에서 집 공인 IP를 받아 공유기의 443 포트로 바로 들어와 미니 PC의 Nginx와 PM2가 띄운 Next.js 프로세스에 닿습니다. API 라우트는 업로드 파일을 uploads 폴더에 스트리밍으로 쓰고 세션과 파일 정보는 SQLite에 두며, 업로드·다운로드 로그를 Discord Webhook으로 보냅니다. 같은 프로세스의 node-cron 정리 작업이 매시간 만료된 세션을 지웁니다. 배포는 미니 PC의 Self-hosted Runner가 GitHub Actions에서 Job을 가져와 빌드한 뒤 pm2 restart 합니다."
    >
      <ArrowMarkers prefix={P} />

      {/* ── 인터넷 ── */}
      <Zone x={8} y={8} w={744} h={140} label="인터넷" />
      <Node
        x={32}
        y={32}
        w={120}
        title="Cloudflare DNS"
        sub="DNS만 · 프록시 끔"
      />
      <Node x={32} y={96} w={120} title="사용자 브라우저" />
      <Node
        x={340}
        y={56}
        w={160}
        title="Discord Webhook"
        sub="업로드·다운로드 로그"
      />
      <Node
        x={548}
        y={56}
        w={160}
        title="GitHub Actions"
        sub="main 푸시 시 워크플로"
      />

      {/* ── 홈 네트워크 (안쪽 좌표는 HOME_DY 만큼 내려 그린다) ── */}
      <g transform={`translate(0 ${HOME_DY})`}>
        <Zone
          x={8}
          y={104}
          w={744}
          h={394}
          label="홈 네트워크"
          labelAlign="end"
        />
        <Node x={32} y={124} w={120} title="공유기" sub="80 · 443만 개방" />

        {/* 미니 PC */}
        <Zone
          x={20}
          y={188}
          w={720}
          h={294}
          label="미니 PC · WSL2 Ubuntu"
          labelAt="bottom"
        />
        <Node
          x={548}
          y={220}
          w={160}
          title="Self-hosted Runner"
          sub="빌드 후 pm2 restart"
        />
        <Node x={32} y={322} w={120} title="Nginx" sub="SSL 종료 · 본문 6GB" />
        <Zone
          x={192}
          y={292}
          w={532}
          h={90}
          label="PM2 · Next.js 프로세스 1개"
          dashed={false}
        />
        <Node
          x={208}
          y={322}
          w={236}
          title="웹 · API 라우트 :3001"
          sub="업로드·다운로드 스트리밍"
          tone="accent"
        />
        <Node
          x={468}
          y={322}
          w={240}
          title="정리 작업 · node-cron"
          sub="매시간 만료 세션·파일 삭제"
        />
        <Node
          x={208}
          y={414}
          w={236}
          title="uploads/"
          sub="세션 코드별 폴더 · UUID 파일명"
        />
        <Node
          x={468}
          y={414}
          w={240}
          title="SQLite"
          sub="Prisma · 세션·파일 정보"
        />

        {/* 들어오는 요청 (홈 네트워크 안) */}
        <Edge prefix={P} d="M92 168 V322" tone="accent" />
        <EdgeLabel x={100} y={250} anchor="start" tone="accent">
          포트포워딩
        </EdgeLabel>
        <Edge prefix={P} d="M152 344 H208" tone="accent" />
        <EdgeLabel x={180} y={337} tone="accent">
          :3001
        </EdgeLabel>

        {/* 배포: Runner → PM2 */}
        <Edge prefix={P} d="M628 264 V292" dashed />

        {/* 저장소: API 라우트와 정리 작업이 둘 다 쓰므로 노드 사이에서 갈라 프로세스 → 두 저장소로 그린다 */}
        <Edge prefix={P} d="M456 382 V398 H326 V414" />
        <Edge prefix={P} d="M456 382 V398 H588 V414" />
      </g>

      {/* ── 영역을 넘는 선 (전체 좌표) ── */}
      {/* 브라우저가 DNS에서 집 IP를 받아 공유기로 바로 접속한다 */}
      <Edge prefix={P} d="M92 96 V76" />
      <EdgeLabel x={100} y={90} anchor="start">
        DNS 조회
      </EdgeLabel>
      <Edge prefix={P} d={`M92 140 V${124 + HOME_DY}`} tone="accent" />
      <EdgeLabel x={100} y={160} anchor="start" tone="accent">
        HTTPS · 443 직결
      </EdgeLabel>

      {/* API 라우트가 업로드·다운로드 이벤트를 Discord로 보낸다 */}
      <Edge prefix={P} d={`M420 ${322 + HOME_DY} V100`} />
      <EdgeLabel x={428} y={196} anchor="start">
        로그 전송
      </EdgeLabel>

      {/* Runner가 먼저 GitHub에 묻는다(아웃바운드). 화살표도 Runner → GitHub */}
      <Edge prefix={P} d={`M628 ${220 + HOME_DY} V100`} dashed />
      <EdgeLabel x={620} y={152 + HOME_DY} anchor="end">
        Job 폴링 (아웃바운드)
      </EdgeLabel>
    </DiagramSvg>
  );
}
