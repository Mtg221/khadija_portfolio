"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  FileText,
  Github,
  Maximize2,
  X,
} from "lucide-react";
import type { Locale, ProjectItem } from "@/types/portfolio";
import { CATEGORY_LABELS, UI_TEXT } from "@/lib/i18n";
import { ProjectCoverArt } from "./ProjectCoverArt";

interface ProjectModalProps {
  project: ProjectItem | null;
  projectIndex: number;
  locale: Locale;
  onClose: () => void;
}

export function ProjectModal({
  project,
  projectIndex,
  locale,
  onClose,
}: ProjectModalProps) {
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const t = UI_TEXT[locale].projects.modal;

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lightboxImage) {
          setLightboxImage(null);
        } else {
          onClose();
        }
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [project, lightboxImage, onClose]);

  if (!project) return null;

  const categoryLabel = CATEGORY_LABELS[project.category][locale];
  const allImages = [
    ...(project.coverImage ? [project.coverImage] : []),
    ...project.galleryImages.filter(Boolean),
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171012]/70 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="editorial-card relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)]/90 text-[var(--text-primary)] backdrop-blur-sm transition hover:border-[var(--brand)] hover:text-[var(--brand)]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header cover */}
        <div
          className={project.coverImage ? "cursor-zoom-in" : ""}
          onClick={() => {
            if (project.coverImage) setLightboxImage(project.coverImage);
          }}
        >
          <ProjectCoverArt
            index={projectIndex}
            category={project.category}
            categoryLabel={categoryLabel}
            period={project.period}
            coverImage={project.coverImage}
            title={project.title[locale]}
          />
        </div>

        <div className="space-y-8 p-6 sm:p-10">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-widest text-[var(--text-muted)]">
              <span className="text-[var(--brand)]">{categoryLabel}</span>
              <span>·</span>
              <span>{project.period}</span>
            </div>
            <h3
              id="project-modal-title"
              className="font-serif text-3xl font-medium leading-tight text-[var(--text-primary)] sm:text-4xl"
            >
              {project.title[locale]}
            </h3>
            <p className="text-base leading-relaxed text-[var(--text-secondary)]">
              {project.summary[locale]}
            </p>
          </div>

          <div className="editorial-divider" />

          {/* Context & Role */}
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <h4 className="font-mono text-xs uppercase tracking-widest text-[var(--brand)]">
                {t.context}
              </h4>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {project.context[locale]}
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-mono text-xs uppercase tracking-widest text-[var(--brand)]">
                {t.role}
              </h4>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {project.role[locale]}
              </p>
            </div>
          </div>

          {/* Highlights */}
          {project.highlights.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-mono text-xs uppercase tracking-widest text-[var(--brand)]">
                {t.highlights}
              </h4>
              <ul className="space-y-2.5">
                {project.highlights.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--text-secondary)]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" />
                    <span>{item[locale]}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Tools */}
          {project.tools.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-mono text-xs uppercase tracking-widest text-[var(--brand)]">
                {t.tools}
              </h4>
              <div className="flex flex-wrap gap-2">
                {project.tools.map((tool) => (
                  <span
                    key={tool}
                    className="rounded-full border border-[var(--border-subtle)] bg-[var(--accent-blush-soft)] px-3.5 py-1 text-xs font-medium text-[var(--text-primary)]"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Gallery with Lightbox Zoom */}
          {allImages.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-mono text-xs uppercase tracking-widest text-[var(--brand)]">
                  {t.gallery}
                </h4>
                <span className="text-xs text-[var(--text-muted)]">
                  {t.zoomHint}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {allImages.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setLightboxImage(imgUrl)}
                    className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
                  >
                    <img
                      src={imgUrl}
                      alt={`${project.title[locale]} — ${idx + 1}`}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-[#171012]/0 transition group-hover:bg-[#171012]/35">
                      <Maximize2 className="h-5 w-5 text-[#faf7f2] opacity-0 transition group-hover:opacity-100" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* External Links */}
          {(project.liveUrl || project.repoUrl || project.pdfUrl) && (
            <div className="flex flex-wrap gap-3 pt-2">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-burgundy inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium"
                >
                  {t.openLive}
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline-editorial inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium"
                >
                  <Github className="h-4 w-4" />
                  {t.openRepo}
                </a>
              )}
              {project.pdfUrl && (
                <a
                  href={project.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline-editorial inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium"
                >
                  <FileText className="h-4 w-4" />
                  {t.openPdf}
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Fullscreen Lightbox Zoom */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#120b0d]/92 p-4 backdrop-blur-md"
          onClick={(e) => {
            e.stopPropagation();
            setLightboxImage(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            aria-label={t.close}
            className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-[#e8cfcb]/30 bg-[#171012]/80 text-[#faf7f2] transition hover:border-[#e8cfcb]"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightboxImage}
            alt={project.title[locale]}
            className="max-h-[88vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
