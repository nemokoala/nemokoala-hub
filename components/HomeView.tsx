import { ProjectCard, ProjectRow } from "@/components/ProjectCard";
import { ArrowRightIcon, buttonClass } from "@/components/ui";
import { visibleProjects } from "@/data/projects";

const featuredProjects = visibleProjects.filter((project) => !project.compact);
const compactProjects = visibleProjects.filter((project) => project.compact);

export function HomeView() {
  return (
    <main className="flex flex-1 flex-col">
      <section
        id="about"
        className="mx-auto w-full max-w-5xl scroll-mt-14 px-5 pb-20 pt-20 sm:px-8 sm:pb-28 sm:pt-28"
      >
        <div className="fade-up max-w-2xl">
          <p className="text-sm font-medium text-accent">Frontend Developer</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-fg sm:text-5xl">
            박재연
          </h1>
          <p className="mt-8 text-xl font-medium leading-relaxed text-fg sm:text-2xl sm:leading-relaxed">
            불편한 지점을 스스로 찾아 측정하며 개선합니다.
          </p>
          <p className="mt-4 text-base leading-7 text-muted sm:text-[17px] sm:leading-8">
            직접 만들고 운영해 온 웹 서비스와 데스크톱 앱을 모은
            포트폴리오입니다. 각 프로젝트의 아키텍처와 개발·운영 과정에서
            마주한 문제, 해결 과정을 정리했습니다.
          </p>
          <div className="mt-10 flex flex-wrap gap-2.5">
            <a href="#projects" className={buttonClass.primary}>
              프로젝트 보기
              <ArrowRightIcon />
            </a>
            <a
              href="https://github.com/nemokoala"
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass.secondary}
            >
              GitHub
            </a>
            <a href="mailto:fdxguy2@gmail.com" className={buttonClass.secondary}>
              Email
            </a>
          </div>
        </div>
      </section>

      <section
        id="projects"
        className="mx-auto w-full max-w-5xl scroll-mt-14 px-5 pb-24 sm:px-8"
      >
        <div className="border-t border-line pt-16 sm:pt-20">
          <h2 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">
            Projects
          </h2>
        </div>
        <div className="mt-6">
          {featuredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>

        {compactProjects.length > 0 ? (
          <div className="mt-6 border-t border-line pt-10">
            <h3 className="text-sm font-semibold text-fg">그 밖의 프로젝트</h3>
            <ul className="mt-2 divide-y divide-line">
              {compactProjects.map((project) => (
                <ProjectRow key={project.id} project={project} />
              ))}
            </ul>
          </div>
        ) : null}
      </section>
    </main>
  );
}
