import {
  ArrowMarkers,
  DiagramSvg,
  Edge,
  EdgeLabel,
  Node,
  Zone,
} from "./svg";

const P = "imagen-infra";

/** 홈 네트워크 영역을 인터넷 영역 아래로 내리는 거리. 영역을 넘는 선은 이 값을 더해 그린다 */
const HOME_DY = 60;

/**
 * ImageGen Home Lab 구성.
 * 들어오는 길(브라우저 → 공유기 443 → Nginx → Next.js)은 accent, 배포 경로는 점선으로 구분한다.
 * Cloudflare는 DNS만 맡고 프록시는 쓰지 않는다.
 */
export function ImagenInfraDiagram() {
  return (
    <DiagramSvg
      width={760}
      height={628}
      label="ImageGen 인프라 구성. 사용자 브라우저는 Cloudflare DNS에서 집 공인 IP를 받아 공유기의 443 포트로 바로 들어와 미니 PC의 Nginx와 PM2가 띄운 Next.js 프로세스에 닿습니다. 같은 프로세스의 Job 워커가 AI 워크스테이션의 ComfyUI, A1111, Ollama를 호출하고, 클라우드 모델은 OpenAI·Google API를 호출합니다. 배포는 미니 PC의 Self-hosted Runner가 GitHub Actions에서 Job을 가져와 빌드한 뒤 pm2 restart 합니다."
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
        x={226}
        y={56}
        w={160}
        title="GitHub Actions"
        sub="main 푸시 시 워크플로"
      />
      <Node
        x={520}
        y={56}
        w={224}
        title="OpenAI · Google API"
        sub="DALL·E 3 · Imagen · Nano Banana"
      />

      {/* ── 홈 네트워크 (안쪽 좌표는 HOME_DY 만큼 내려 그린다) ── */}
      <g transform={`translate(0 ${HOME_DY})`}>
        <Zone
          x={8}
          y={104}
          w={744}
          h={456}
          label="홈 네트워크 · 192.168.219.0/24"
          labelAlign="end"
        />
        <Node x={32} y={124} w={120} title="공유기" sub="80 · 443만 개방" />

        {/* 미니 PC */}
        <Zone
          x={20}
          y={188}
          w={420}
          h={356}
          label="미니 PC · WSL2 Ubuntu (미러링 모드)"
          labelAt="bottom"
        />
        <Node
          x={226}
          y={220}
          w={160}
          title="Self-hosted Runner"
          sub="빌드 후 pm2 restart"
        />
        <Node x={32} y={322} w={120} title="Nginx" sub="SSL 종료 · 프록시" />
        <Zone
          x={192}
          y={292}
          w={236}
          h={144}
          label="PM2 · Next.js 프로세스 1개"
          dashed={false}
        />
        <Node
          x={208}
          y={322}
          w={204}
          title="웹 · API 라우트 :3000"
          sub="SSR · 클라우드 모델 실행"
        />
        <Node
          x={208}
          y={378}
          w={204}
          title="Job 워커"
          sub="로컬 모델 대기열 · 한 건씩"
          tone="accent"
        />
        <Node x={192} y={468} w={112} title="MySQL :3306" sub="Prisma" />
        <Node x={316} y={468} w={112} title="uploads/" sub="원본 + 썸네일" />

        {/* AI 워크스테이션 */}
        <Zone
          x={532}
          y={284}
          w={212}
          h={214}
          label="AI 워크스테이션 · RTX 5090"
          labelAlign="end"
        />
        <Node
          x={548}
          y={322}
          w={180}
          title="Ollama :11434"
          sub="Gemma 3 4B · 프롬프트 번역"
        />
        <Node
          x={548}
          y={378}
          w={180}
          title="ComfyUI :8188"
          sub="Z-Image · Qwen Image 2.1"
        />
        <Node
          x={548}
          y={434}
          w={180}
          title="A1111 :7860"
          sub="Stable Diffusion XL"
        />

        {/* 들어오는 요청 (홈 네트워크 안) */}
        <Edge prefix={P} d="M92 168 V322" tone="accent" />
        <EdgeLabel x={100} y={250} anchor="start" tone="accent">
          포트포워딩
        </EdgeLabel>
        <Edge prefix={P} d="M152 344 H208" tone="accent" />
        <EdgeLabel x={180} y={337} tone="accent">
          :3000
        </EdgeLabel>

        {/* 배포: Runner → PM2 */}
        <Edge prefix={P} d="M306 264 V292" dashed />

        {/* 저장소 */}
        <Edge prefix={P} d="M248 436 V468" />
        <Edge prefix={P} d="M372 436 V468" />

        {/* 로컬 모델: 워커 → AI 워크스테이션 */}
        <Edge prefix={P} d="M412 400 H548" />
        <Edge prefix={P} d="M512 400 V344 H548" />
        <Edge prefix={P} d="M512 400 V456 H548" />
        <EdgeLabel x={474} y={392}>
          생성 요청
        </EdgeLabel>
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

      {/* Runner가 먼저 GitHub에 묻는다(아웃바운드). 화살표도 Runner → GitHub */}
      <Edge prefix={P} d={`M306 ${220 + HOME_DY} V100`} dashed />
      <EdgeLabel x={298} y={152 + HOME_DY} anchor="end">
        Job 폴링 (아웃바운드)
      </EdgeLabel>

      <Edge prefix={P} d={`M428 ${300 + HOME_DY} H476 V78 H520`} />
      <EdgeLabel x={484} y={160 + HOME_DY} anchor="start">
        클라우드 모델 호출
      </EdgeLabel>
    </DiagramSvg>
  );
}
