"use client";

import type { KeyboardEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { ProjectScreenshot } from "@/components/ProjectScreenshot";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/ui";
import type { ProjectImage } from "@/data/projects";

type Props = {
  images: ProjectImage[];
  /** 스크린리더용 캐러셀 이름 (예: "ImageGen 스크린샷") */
  label: string;
  /** 첫 화면에 놓일 때 첫 장을 지연 로딩하지 않는다 */
  eager?: boolean;
};

const controlClass =
  "inline-flex size-9 items-center justify-center rounded-lg border border-line text-fg transition hover:cursor-pointer hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent";

/** 썸네일 렌더 너비(w-24 · sm:w-32)에 맞춘 sizes — 기본값이면 원본 크기를 받아 온다 */
const THUMB_SIZES = "(min-width: 640px) 8rem, 6rem";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** 한 장씩 좌우로 넘기는 스크린샷 갤러리. 모바일은 스와이프, 데스크톱은 버튼·방향키, 아래 썸네일로 바로 이동 */
export function ScreenshotCarousel({ images, label, eager }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbsRef = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  // 버튼·썸네일로 이동 중인 목표. 부드러운 스크롤이 지나가는 중간 장으로 index 가 흔들리지 않게 한다
  const targetRef = useRef<number | null>(null);
  const last = images.length - 1;

  // 현재 장의 썸네일을 썸네일 줄 가운데로 — scrollIntoView 는 페이지까지 움직여서 줄만 스크롤한다
  useEffect(() => {
    const strip = thumbsRef.current;
    const thumb = strip?.children[index];
    if (!strip || !(thumb instanceof HTMLElement)) return;
    const left = thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2;
    strip.scrollTo({ left, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [index]);

  if (images.length === 0) return null;

  if (images.length === 1) {
    const [image] = images;
    return (
      <figure>
        <div className="overflow-hidden rounded-xl border border-line">
          <ProjectScreenshot
            src={image.src}
            alt={image.alt}
            variant="detail"
            eager={eager}
          />
        </div>
        <figcaption className="mt-3 text-sm text-muted">{image.alt}</figcaption>
      </figure>
    );
  }

  // 슬라이드가 트랙 너비와 같아서 scrollLeft / 너비 로 현재 위치를 구할 수 있다
  function positionOf(track: HTMLDivElement) {
    return track.scrollLeft / track.clientWidth;
  }

  function handleScroll() {
    const track = trackRef.current;
    if (!track) return;
    const position = positionOf(track);
    const next = Math.min(last, Math.max(0, Math.round(position)));
    // 목표로 가는 중에는 index 를 이미 목표로 맞춰 두었으니 도착만 확인한다
    if (targetRef.current !== null) {
      if (targetRef.current === next && Math.abs(position - next) < 0.02) {
        targetRef.current = null;
      }
      return;
    }
    setIndex(next);
  }

  // 도착 판정이 소수점 오차로 빗나가도 스크롤이 멈추면 실제 위치로 맞춘다
  function handleScrollEnd() {
    const track = trackRef.current;
    if (!track) return;
    targetRef.current = null;
    setIndex(Math.min(last, Math.max(0, Math.round(positionOf(track)))));
  }

  function goTo(next: number) {
    const track = trackRef.current;
    if (!track) return;
    const target = Math.min(last, Math.max(0, next));
    if (target === index && targetRef.current === null) return;
    targetRef.current = target;
    setIndex(target);
    track.scrollTo({
      left: target * track.clientWidth,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }

  function step(delta: number) {
    goTo((targetRef.current ?? index) + delta);
  }

  // 직접 스와이프·휠로 움직이기 시작하면 버튼 목표는 버린다
  function cancelTarget() {
    targetRef.current = null;
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    }
  }

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}>
      <div
        ref={trackRef}
        onScroll={handleScroll}
        onScrollEnd={handleScrollEnd}
        onKeyDown={handleKeyDown}
        onTouchStart={cancelTarget}
        onWheel={cancelTarget}
        tabIndex={0}
        className="scrollbar-hide flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-xl border border-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {images.map((image, i) => (
          <div
            key={image.src}
            className="w-full shrink-0 snap-center"
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${images.length}: ${image.alt}`}
          >
            <ProjectScreenshot
              src={image.src}
              alt={image.alt}
              variant="detail"
              eager={eager && i === 0}
            />
          </div>
        ))}
      </div>

      {/* 줄이 넘치면 가로 스크롤. 강조 테두리·포커스 링이 잘리지 않게 안쪽 여백을 두고 같은 만큼 바깥으로 당긴다 */}
      <ul
        ref={thumbsRef}
        className="scrollbar-hide relative -mx-1 mt-2 flex gap-2 overflow-x-auto overscroll-x-contain p-1"
        aria-label="스크린샷 목록"
      >
        {images.map((image, i) => {
          const active = i === index;
          return (
            <li key={image.src} className="shrink-0">
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-current={active ? "true" : undefined}
                aria-label={`${i + 1}번째 스크린샷 보기: ${image.alt}`}
                className={[
                  "relative block aspect-video w-24 overflow-hidden rounded-lg border bg-surface transition hover:cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:w-32",
                  active
                    ? "border-accent ring-1 ring-accent"
                    : "border-line opacity-50 hover:opacity-100",
                ].join(" ")}
              >
                <ProjectScreenshot
                  src={image.src}
                  alt=""
                  variant="cover"
                  sizes={THUMB_SIZES}
                />
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-3 flex items-center justify-between gap-4">
        <p className="min-w-0 text-sm text-muted" aria-live="polite">
          <span className="mr-3 font-mono text-subtle">
            {index + 1} / {images.length}
          </span>
          {images[index].alt}
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => step(-1)}
            disabled={index === 0}
            className={controlClass}
            aria-label="이전 스크린샷"
          >
            <ArrowLeftIcon />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            disabled={index === last}
            className={controlClass}
            aria-label="다음 스크린샷"
          >
            <ArrowRightIcon />
          </button>
        </div>
      </div>
    </div>
  );
}
