import Link from "next/link";
import { PingLink } from "@/components/PingLink";
import { ProjectCover } from "@/components/ProjectCover";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/ui";
import type { Project } from "@/data/projects";
import {
  projectBody,
  projectCategoryLabel,
  projectLiveAction,
  projectLiveLabel,
} from "@/data/projects";

type Props = {
  project: Project;
};

const externalLinkClass =
  "relative z-10 inline-flex items-center gap-1 text-muted transition hover:text-fg";

// 항목 전체를 클릭 영역으로 쓰는 제목 링크. 안쪽 외부 링크는 z-10 으로 위에 둔다
const stretchedLinkClass =
  "after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent";

/** 서비스 열기·GitHub 외부 링크 */
function ProjectExternalLinks({ project }: Props) {
  return (
    <>
      {project.liveUrl ? (
        <PingLink
          pingInfo={{
            project: project.title,
            action: projectLiveAction(project),
          }}
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={externalLinkClass}
        >
          {projectLiveLabel(project)}
          <ArrowUpRightIcon className="size-3.5" />
        </PingLink>
      ) : null}
      {project.repoUrl ? (
        <PingLink
          pingInfo={{ project: project.title, action: "GitHub" }}
          href={project.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={externalLinkClass}
        >
          GitHub
          <ArrowUpRightIcon className="size-3.5" />
        </PingLink>
      ) : null}
    </>
  );
}

export function ProjectCard({ project }: Props) {
  const { lead } = projectBody(project);
  const href = `/services/${project.id}`;

  return (
    <article className="group relative grid gap-6 border-b border-line py-10 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center sm:gap-10 sm:py-12">
      <div className="overflow-hidden rounded-2xl">
        <ProjectCover project={project} />
      </div>

      <div className="flex min-w-0 flex-col">
        <p className="text-xs font-medium text-subtle">
          {projectCategoryLabel(project)}
          {project.professional ? " · Work" : null}
        </p>
        <h3 className="mt-2 text-xl font-semibold tracking-tight text-fg">
          <Link href={href} className={stretchedLinkClass}>
            {project.title}
          </Link>
        </h3>
        <p className="mt-1 text-[15px] text-muted">{project.tagline}</p>
        <p className="mt-4 line-clamp-3 text-[15px] leading-7 text-muted">
          {lead}
        </p>
        <p className="mt-4 text-sm leading-6 text-subtle">
          {project.stack.join(" · ")}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium">
          <span className="inline-flex items-center gap-1 text-fg transition group-hover:text-accent">
            자세히 보기
            <ArrowRightIcon className="size-3.5 transition group-hover:translate-x-0.5" />
          </span>
          <ProjectExternalLinks project={project} />
        </div>
      </div>
    </article>
  );
}

/** 이미지 없이 이름·한 줄 소개·링크만 두는 목록 항목 */
export function ProjectRow({ project }: Props) {
  return (
    <li className="group relative flex flex-col gap-2 py-5 sm:flex-row sm:items-center sm:gap-6">
      <p className="min-w-0 flex-1">
        <Link
          href={`/services/${project.id}`}
          className={["font-semibold text-fg", stretchedLinkClass].join(" ")}
        >
          {project.title}
        </Link>
        <span className="ml-2.5 text-[15px] text-muted">
          {project.tagline}
        </span>
      </p>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium">
        <ProjectExternalLinks project={project} />
        <ArrowRightIcon className="hidden size-4 text-subtle transition group-hover:translate-x-0.5 group-hover:text-fg sm:block" />
      </div>
    </li>
  );
}
