"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Link from "next/link";

export interface CarouselSlide {
  id: string;
  imageUrl: string;
  headline: string;
  subheadline: string;
  ctaLabel: string;
  ctaUrl: string;
  durationSec: number;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function CampaignCarousel({ slides }: { slides: CarouselSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(prefersReducedMotion);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const listener = (event: MediaQueryListEvent) => setReduceMotion(event.matches);
    query.addEventListener("change", listener);
    return () => query.removeEventListener("change", listener);
  }, []);

  useEffect(() => {
    if (paused || reduceMotion || slides.length <= 1) return;
    const duration = (slides[index]?.durationSec ?? 5) * 1000;
    const timer = window.setTimeout(
      () => setIndex((v) => (v + 1) % slides.length),
      duration,
    );
    return () => window.clearTimeout(timer);
  }, [index, paused, reduceMotion, slides]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        setIndex((v) => (v - 1 + slides.length) % slides.length);
      }
      if (event.key === "ArrowRight") {
        setIndex((v) => (v + 1) % slides.length);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [slides.length]);

  if (slides.length === 0) {
    return (
      <div className="wrap py-16">
        <div className="card px-6 py-14 text-center">
          <h2>Belum ada campaign tayang</h2>
          <p className="measure mx-auto mt-2 text-sm text-cocoa-600">
            Slide campaign akan tampil setelah admin mempublish di Website Content.
          </p>
          <Link href="/explore" className="btn btn-primary mt-5">
            Lihat Koleksi
          </Link>
        </div>
      </div>
    );
  }

  const active = slides[index];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Campaign Dindelion Hijab"
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="wrap py-8 md:py-12">
        <div className="grid overflow-hidden rounded-[16px] bg-plum-50 md:grid-cols-2">
          <div className="relative flex min-h-[320px] items-center justify-center bg-rose-blush md:min-h-[440px]">
            {active.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={active.imageUrl}
                alt={`Foto campaign ${active.headline}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-plum-700">
                <span className="text-xs font-medium tracking-wide uppercase">
                  Foto campaign
                </span>
              </div>
            )}
          </div>
          <div className="flex flex-col justify-center gap-4 p-8 md:p-12">
            <p className="text-xs font-medium tracking-[0.2em] text-mauve uppercase">
              Campaign
            </p>
            <h1 className="text-[2rem] leading-tight md:text-[3.5rem]">
              {active.headline}
            </h1>
            <p className="measure text-sm text-cocoa-600">{active.subheadline}</p>
            <div className="flex flex-wrap gap-3">
              <Link href={active.ctaUrl || "/explore"} className="btn btn-primary">
                {active.ctaLabel}
              </Link>
              <Link href="/explore" className="btn btn-secondary">
                Jelajahi Katalog
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIndex((v) => (v - 1 + slides.length) % slides.length)}
              aria-label="Slide sebelumnya"
              className="rounded-[8px] border border-mauve p-2 text-cocoa-600 transition-colors hover:bg-plum-50"
            >
              <ChevronLeft aria-hidden="true" size={18} />
            </button>
            <button
              type="button"
              onClick={() => setIndex((v) => (v + 1) % slides.length)}
              aria-label="Slide berikutnya"
              className="rounded-[8px] border border-mauve p-2 text-cocoa-600 transition-colors hover:bg-plum-50"
            >
              <ChevronRight aria-hidden="true" size={18} />
            </button>
            <button
              type="button"
              onClick={() => setPaused((v) => !v)}
              aria-label={paused ? "Putar carousel" : "Jeda carousel"}
              className="rounded-[8px] border border-mauve p-2 text-cocoa-600 transition-colors hover:bg-plum-50"
            >
              {paused ? (
                <Play aria-hidden="true" size={18} />
              ) : (
                <Pause aria-hidden="true" size={18} />
              )}
            </button>
          </div>
          <div className="flex items-center gap-2" role="tablist" aria-label="Pilihan slide">
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Slide ${i + 1}: ${slide.headline}`}
                onClick={() => setIndex(i)}
                className={`h-2.5 rounded-full transition-all ${
                  i === index ? "w-6 bg-plum-600" : "w-2.5 bg-mauve"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
