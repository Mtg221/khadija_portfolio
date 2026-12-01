"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  Briefcase,
  Check,
  Copy,
  Download,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Moon,
  Send,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import type {
  Locale,
  PortfolioData,
  ProjectCategory,
  ProjectItem,
} from "@/types/portfolio";
import { CATEGORY_LABELS, UI_TEXT } from "@/lib/i18n";
import { ProjectCoverArt } from "./ProjectCoverArt";
import { ProjectModal } from "./ProjectModal";

interface PortfolioViewProps {
  data: PortfolioData;
}

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.12 as const },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
};

export function PortfolioView({ data }: PortfolioViewProps) {
  const [locale, setLocale] = useState<Locale>("fr");
  const [darkMode, setDarkMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | ProjectCategory
  >("all");
  const [activeProject, setActiveProject] = useState<{
    project: ProjectItem;
    index: number;
  } | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Contact form state
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    const savedLocale = localStorage.getItem("kmd-locale");
    if (savedLocale === "fr" || savedLocale === "en") {
      setLocale(savedLocale);
    }
    setDarkMode(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleLocale = () => {
    const next: Locale = locale === "fr" ? "en" : "fr";
    setLocale(next);
    localStorage.setItem("kmd-locale", next);
    document.documentElement.lang = next;
  };

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("kmd-theme", next ? "dark" : "light");
  };

  const handleCopyEmail = async () => {
    if (!data.profile.email) return;
    try {
      await navigator.clipboard.writeText(data.profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      window.location.href = `mailto:${data.profile.email}`;
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitStatus("sending");
    setSubmitError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formState),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        setSubmitError(err.error || UI_TEXT[locale].contact.form.error);
        setSubmitStatus("error");
        return;
      }
      setSubmitStatus("success");
      setFormState({ name: "", email: "", subject: "", message: "" });
    } catch {
      setSubmitError(UI_TEXT[locale].contact.form.error);
      setSubmitStatus("error");
    }
  };

  const t = UI_TEXT[locale];
  const { profile } = data;

  const availableCategories = useMemo(() => {
    const present = new Set(data.projects.map((p) => p.category));
    const ordered: ("all" | ProjectCategory)[] = [
      "all",
      "dev",
      "finance",
      "data",
      "management",
      "social",
    ];
    return ordered.filter((c) => c === "all" || present.has(c));
  }, [data.projects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === "all") return data.projects;
    return data.projects.filter((p) => p.category === selectedCategory);
  }, [data.projects, selectedCategory]);

  const nameParts = profile.name.trim().split(" ");
  const lastName = nameParts.length > 1 ? nameParts.pop() : "";
  const firstNames = nameParts.join(" ");

  const navItems = [
    { href: "#projets", label: t.nav.projects },
    { href: "#apropos", label: t.nav.about },
    { href: "#competences", label: t.nav.skills },
    { href: "#parcours", label: t.nav.journey },
    { href: "#certifications", label: t.nav.certifications },
    { href: "#contact", label: t.nav.contact },
  ];

  const whatsappUrl = profile.whatsapp
    ? `https://wa.me/${profile.whatsapp.replace(/[^0-9]/g, "")}`
    : "";

  const activeCvUrl =
    locale === "en"
      ? profile.cvUrlEn || profile.cvUrl
      : profile.cvUrl || profile.cvUrlEn;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* =====================================================================
          HEADER / NAVIGATION
      ===================================================================== */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/85 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-5 sm:px-8">
          <a
            href="#top"
            className="group flex items-center gap-3 focus:outline-none"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--brand)]/40 bg-[var(--accent-blush-soft)] font-serif text-sm font-semibold tracking-wider text-[var(--brand)] transition group-hover:bg-[#702d43] group-hover:text-[#faf7f2]">
              {profile.monogram}
            </span>
            <span className="hidden font-serif text-lg font-medium tracking-tight sm:inline">
              {profile.name}
            </span>
          </a>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 lg:flex"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm text-[var(--text-secondary)] transition hover:text-[var(--brand)]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Language Switch */}
            <button
              type="button"
              onClick={toggleLocale}
              aria-label="Changer de langue / Switch language"
              className="rounded-full border border-[var(--border-strong)] px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-[var(--text-primary)] transition hover:border-[var(--brand)] hover:bg-[var(--accent-blush-soft)]"
            >
              {locale === "fr" ? "EN" : "FR"}
            </button>

            {/* Theme Switch */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Basculer mode clair / sombre"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-strong)] text-[var(--text-primary)] transition hover:border-[var(--brand)] hover:bg-[var(--accent-blush-soft)]"
            >
              {darkMode ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {activeCvUrl && (
              <a
                href={activeCvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-burgundy hidden items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium tracking-wide sm:inline-flex"
              >
                <Download className="h-3.5 w-3.5" />
                {t.nav.downloadCv}
              </a>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menu"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-strong)] lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] px-6 py-5 lg:hidden">
            <nav className="flex flex-col gap-3">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-1.5 text-base text-[var(--text-secondary)] transition hover:text-[var(--brand)]"
                >
                  {item.label}
                </a>
              ))}
              {activeCvUrl && (
                <a
                  href={activeCvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-burgundy mt-2 inline-flex w-fit items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium"
                >
                  <Download className="h-4 w-4" />
                  {t.hero.downloadCv}
                </a>
              )}
            </nav>
          </div>
        )}
      </header>

      <main id="top">
        {/* ===================================================================
            HERO SECTION — EDITORIAL MAGAZINE SPREAD
        =================================================================== */}
        <section className="relative overflow-hidden pb-20 pt-14 sm:pb-28 sm:pt-20">
          {/* Warm soft blush ambient glow (strictly Rose Champagne, zero blue/green) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#e8cfcb]/45 blur-3xl dark:bg-[#702d43]/20"
          />

          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-7 lg:col-span-7"
            >
              <div className="space-y-4">
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">
                  {t.hero.eyebrow}
                </p>
                <h1 className="font-serif text-5xl font-medium leading-[1.04] tracking-tight text-[var(--text-primary)] sm:text-6xl lg:text-7xl">
                  {firstNames}{" "}
                  <span className="italic text-[#702d43] dark:text-[#e8cfcb]">
                    {lastName}
                  </span>
                </h1>
                <p className="text-base font-medium leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                  {profile.title[locale]}
                </p>
              </div>

              <p className="max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
                {profile.pitch[locale]}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <a
                  href="#projets"
                  className="btn-burgundy inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium"
                >
                  {t.hero.viewProjects}
                  <ArrowDownRight className="h-4 w-4" />
                </a>

                {activeCvUrl ? (
                  <a
                    href={activeCvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline-editorial inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium"
                  >
                    <Download className="h-4 w-4" />
                    {t.hero.downloadCv}
                  </a>
                ) : (
                  <a
                    href="#contact"
                    className="btn-outline-editorial inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium"
                  >
                    <Mail className="h-4 w-4" />
                    {t.hero.contactMe}
                  </a>
                )}
              </div>

              {/* Quick social row */}
              <div className="flex flex-wrap items-center gap-5 pt-3 text-sm text-[var(--text-muted)]">
                {profile.linkedin && (
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 transition hover:text-[var(--brand)]"
                  >
                    <Linkedin className="h-4 w-4" />
                    <span>LinkedIn</span>
                  </a>
                )}
                {profile.github && (
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 transition hover:text-[var(--brand)]"
                  >
                    <Github className="h-4 w-4" />
                    <span>GitHub</span>
                  </a>
                )}
                {profile.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" />
                    <span>{profile.location}</span>
                  </span>
                )}
              </div>
            </motion.div>

            {/* Editorial Portrait / Monogram Card */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.75,
                delay: 0.12,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="lg:col-span-5"
            >
              <div className="editorial-card relative mx-auto max-w-md overflow-hidden rounded-3xl p-6 sm:p-8">
                {profile.photoUrl ? (
                  <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-[var(--bg-secondary)]">
                    <img
                      src={profile.photoUrl}
                      alt={profile.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-2xl border border-[#702d43]/15 bg-gradient-to-b from-[#f3ece4] via-[#e8cfcb]/60 to-[#dfd0c7] p-7 dark:border-[#e8cfcb]/20 dark:from-[#261a1e] dark:via-[#382129] dark:to-[#22171b]">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#702d43] dark:text-[#e8cfcb]">
                        MIAGE · CESAG
                      </span>
                      <span className="font-mono text-[11px] text-[#5c4b47] dark:text-[#d7cac4]">
                        EDITION 2026
                      </span>
                    </div>

                    <div className="my-auto text-center">
                      <div className="mx-auto mb-4 flex h-28 w-28 items-center justify-center rounded-full border border-[#702d43]/30 bg-[#faf7f2]/75 font-serif text-4xl font-medium italic text-[#702d43] shadow-sm dark:border-[#e8cfcb]/30 dark:bg-[#171012]/65 dark:text-[#e8cfcb]">
                        {profile.monogram}
                      </div>
                      <p className="font-serif text-2xl font-medium text-[#2b1d20] dark:text-[#faf7f2]">
                        {profile.name}
                      </p>
                      <p className="mt-1 font-mono text-[11px] uppercase tracking-widest text-[#702d43] dark:text-[#e8cfcb]">
                        Junior Business Analyst
                      </p>
                    </div>

                    <div className="space-y-2 border-t border-[#702d43]/15 pt-4 dark:border-[#e8cfcb]/15">
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#5c4b47] dark:text-[#a3948b]">
                        {t.hero.focusAreas}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {t.hero.focusList.map((item) => (
                          <span
                            key={item}
                            className="rounded-full bg-[#faf7f2]/85 px-2.5 py-1 text-[11px] font-medium text-[#2b1d20] dark:bg-[#171012]/70 dark:text-[#faf7f2]"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </section>

        <div className="editorial-divider mx-auto max-w-6xl" />

        {/* ===================================================================
            01 — PROJECTS SECTION (FILTERABLE + MODAL + LIGHTBOX)
        =================================================================== */}
        <section id="projets" className="scroll-mt-20 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <motion.div
              {...fadeUp}
              className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
            >
              <div className="max-w-2xl space-y-3">
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--brand)]">
                  {t.projects.eyebrow}
                </p>
                <h2 className="font-serif text-4xl font-medium tracking-tight sm:text-5xl">
                  {t.projects.title}
                </h2>
                <p className="text-base leading-relaxed text-[var(--text-secondary)]">
                  {t.projects.subtitle}
                </p>
              </div>

              {/* Domain Filters */}
              <div className="flex flex-wrap gap-2">
                {availableCategories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                        active
                          ? "bg-[#702d43] text-[#faf7f2] shadow-sm"
                          : "border border-[var(--border-strong)] bg-transparent text-[var(--text-secondary)] hover:border-[var(--brand)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {CATEGORY_LABELS[cat][locale]}
                    </button>
                  );
                })}
              </div>
            </motion.div>

            {filteredProjects.length === 0 ? (
              <p className="mt-12 text-center text-sm text-[var(--text-muted)]">
                {t.projects.empty}
              </p>
            ) : (
              <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {filteredProjects.map((project, idx) => (
                  <motion.article
                    key={project.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{
                      duration: 0.5,
                      delay: idx * 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    onClick={() => setActiveProject({ project, index: idx })}
                    className="editorial-card group flex cursor-pointer flex-col overflow-hidden rounded-2xl transition duration-300 hover:-translate-y-1 hover:border-[var(--brand)]/50"
                  >
                    <ProjectCoverArt
                      index={idx}
                      category={project.category}
                      categoryLabel={CATEGORY_LABELS[project.category][locale]}
                      period={project.period}
                      coverImage={project.coverImage}
                      title={project.title[locale]}
                    />

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div className="space-y-3">
                        <h3 className="font-serif text-2xl font-medium leading-snug text-[var(--text-primary)] transition group-hover:text-[var(--brand)]">
                          {project.title[locale]}
                        </h3>
                        <p className="line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                          {project.summary[locale]}
                        </p>
                      </div>

                      <div className="mt-6 space-y-4">
                        <div className="flex flex-wrap gap-1.5">
                          {project.tools.slice(0, 3).map((tool) => (
                            <span
                              key={tool}
                              className="rounded-full bg-[var(--accent-blush-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]"
                            >
                              {tool}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-xs font-medium text-[var(--brand)]">
                          <span>{t.projects.viewDetails}</span>
                          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </div>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </div>
        </section>

        <div className="editorial-divider mx-auto max-w-6xl" />

        {/* ===================================================================
            02 — ABOUT & PERSONALITY SECTION
        =================================================================== */}
        <section
          id="apropos"
          className="scroll-mt-20 bg-[var(--bg-secondary)]/55 py-20 sm:py-28"
        >
          <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-12">
            <motion.div {...fadeUp} className="space-y-4 lg:col-span-5">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--brand)]">
                {t.about.eyebrow}
              </p>
              <h2 className="font-serif text-4xl font-medium leading-tight tracking-tight sm:text-5xl">
                {t.about.title}
              </h2>
              {profile.location && (
                <p className="inline-flex items-center gap-2 pt-2 text-sm text-[var(--text-muted)]">
                  <MapPin className="h-4 w-4 text-[var(--brand)]" />
                  <span>
                    {t.about.locationLabel}{" "}
                    <strong className="font-medium text-[var(--text-primary)]">
                      {profile.location}
                    </strong>
                  </span>
                </p>
              )}
            </motion.div>

            <motion.div
              {...fadeUp}
              className="space-y-6 lg:col-span-7"
            >
              <div className="space-y-4 text-base leading-relaxed text-[var(--text-secondary)]">
                {profile.about.map((para, idx) => (
                  <p key={idx}>{para[locale]}</p>
                ))}
              </div>

              {/* Personality Traits */}
              <div className="pt-4">
                <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
                  {t.about.traitsLabel}
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  {profile.traits.map((trait, idx) => (
                    <div
                      key={idx}
                      className="editorial-card flex items-center gap-3 rounded-2xl px-5 py-4"
                    >
                      <Sparkles className="h-4 w-4 shrink-0 text-[var(--brand)]" />
                      <span className="font-serif text-xl font-medium italic text-[var(--text-primary)]">
                        {trait[locale]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <div className="editorial-divider mx-auto max-w-6xl" />

        {/* ===================================================================
            03 — SKILLS & TOOLS SECTION
        =================================================================== */}
        <section id="competences" className="scroll-mt-20 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <motion.div {...fadeUp} className="max-w-2xl space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--brand)]">
                {t.skills.eyebrow}
              </p>
              <h2 className="font-serif text-4xl font-medium tracking-tight sm:text-5xl">
                {t.skills.title}
              </h2>
              <p className="text-base leading-relaxed text-[var(--text-secondary)]">
                {t.skills.subtitle}
              </p>
            </motion.div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {data.skills.map((group, idx) => (
                <motion.div
                  key={group.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.5, delay: idx * 0.08 }}
                  className="editorial-card rounded-2xl p-7"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <span className="font-serif text-3xl italic text-[var(--brand)]/50">
                      0{idx + 1}
                    </span>
                    <span className="h-[1px] w-12 bg-[var(--border-strong)]" />
                  </div>
                  <h3 className="font-serif text-2xl font-medium text-[var(--text-primary)]">
                    {group.title[locale]}
                  </h3>
                  <ul className="mt-5 space-y-2.5">
                    {group.items.map((skill) => (
                      <li
                        key={skill}
                        className="flex items-center gap-2.5 text-sm text-[var(--text-secondary)]"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-[#702d43] dark:bg-[#e8cfcb]" />
                        <span>{skill}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <div className="editorial-divider mx-auto max-w-6xl" />

        {/* ===================================================================
            04 — JOURNEY (TIMELINE) & DOWNLOADABLE CV
        =================================================================== */}
        <section
          id="parcours"
          className="scroll-mt-20 bg-[var(--bg-secondary)]/55 py-20 sm:py-28"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <motion.div {...fadeUp} className="max-w-2xl space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--brand)]">
                {t.journey.eyebrow}
              </p>
              <h2 className="font-serif text-4xl font-medium tracking-tight sm:text-5xl">
                {t.journey.title}
              </h2>
            </motion.div>

            <div className="mt-12 grid gap-10 lg:grid-cols-12">
              {/* Vertical Timeline */}
              <div className="space-y-6 lg:col-span-8">
                {data.timeline.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.5, delay: idx * 0.08 }}
                    className="editorial-card relative rounded-2xl p-6 sm:p-8"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-blush-soft)] px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[var(--brand)]">
                        {item.type === "education" ? (
                          <GraduationCap className="h-3.5 w-3.5" />
                        ) : (
                          <Briefcase className="h-3.5 w-3.5" />
                        )}
                        {item.type === "education"
                          ? t.journey.education
                          : t.journey.experience}
                      </span>
                      <span className="font-mono text-xs text-[var(--text-muted)]">
                        {item.period}
                      </span>
                    </div>

                    <h3 className="mt-4 font-serif text-2xl font-medium text-[var(--text-primary)]">
                      {item.title[locale]}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-[var(--brand)]">
                      {item.organization}
                      {item.location ? ` · ${item.location}` : ""}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {item.description[locale]}
                    </p>
                  </motion.div>
                ))}
              </div>

              {/* CV Download Card */}
              <motion.div {...fadeUp} className="lg:col-span-4">
                <div className="sticky top-24 overflow-hidden rounded-2xl bg-[#702d43] p-8 text-[#faf7f2] shadow-xl">
                  <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#e8cfcb]">
                    PDF · CV
                  </p>
                  <h3 className="mt-3 font-serif text-3xl font-medium leading-tight">
                    {t.journey.cvCardTitle}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#f3e6e3]">
                    {t.journey.cvCardDesc}
                  </p>
                  <div className="mt-7 space-y-2.5">
                    {profile.cvUrl && profile.cvUrlEn ? (
                      <>
                        <a
                          href={profile.cvUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#faf7f2] px-5 py-3 text-sm font-semibold text-[#702d43] transition hover:bg-[#e8cfcb]"
                        >
                          <Download className="h-4 w-4" />
                          CV Français (PDF)
                        </a>
                        <a
                          href={profile.cvUrlEn}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#e8cfcb]/55 bg-transparent px-5 py-2.5 text-sm font-medium text-[#faf7f2] transition hover:bg-[#faf7f2]/10"
                        >
                          <Download className="h-4 w-4" />
                          Resume English (PDF)
                        </a>
                      </>
                    ) : activeCvUrl ? (
                      <a
                        href={activeCvUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#faf7f2] px-5 py-3 text-sm font-semibold text-[#702d43] transition hover:bg-[#e8cfcb]"
                      >
                        <Download className="h-4 w-4" />
                        {t.journey.cvButton}
                      </a>
                    ) : (
                      <a
                        href="#contact"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#e8cfcb]/50 bg-transparent px-5 py-3 text-center text-xs font-medium text-[#faf7f2] transition hover:bg-[#faf7f2]/10"
                      >
                        <Mail className="h-4 w-4 shrink-0" />
                        {t.journey.cvUnavailable}
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        <div className="editorial-divider mx-auto max-w-6xl" />

        {/* ===================================================================
            05 — DISTINCTIONS & CERTIFICATIONS
        =================================================================== */}
        <section id="certifications" className="scroll-mt-20 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <motion.div {...fadeUp} className="max-w-2xl space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--brand)]">
                {t.certifications.eyebrow}
              </p>
              <h2 className="font-serif text-4xl font-medium tracking-tight sm:text-5xl">
                {t.certifications.title}
              </h2>
            </motion.div>

            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {data.certifications.map((cert, idx) => (
                <motion.div
                  key={cert.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.5, delay: idx * 0.08 }}
                  className="editorial-card flex flex-col justify-between rounded-2xl p-7"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent-blush-soft)] text-[var(--brand)]">
                        <Award className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-xs text-[var(--text-muted)]">
                        {cert.date}
                      </span>
                    </div>
                    <h3 className="mt-4 font-serif text-2xl font-medium text-[var(--text-primary)]">
                      {cert.title[locale]}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-[var(--brand)]">
                      {cert.issuer}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {cert.description[locale]}
                    </p>
                  </div>

                  {cert.credentialUrl && (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--brand)] hover:underline"
                    >
                      {t.certifications.viewCredential}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <div className="editorial-divider mx-auto max-w-6xl" />

        {/* ===================================================================
            06 — CONTACT SECTION (EMAIL COPY + WHATSAPP + FORM)
        =================================================================== */}
        <section
          id="contact"
          className="scroll-mt-20 bg-[var(--bg-secondary)]/55 py-20 sm:py-28"
        >
          <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-12">
            {/* Left Info Column */}
            <motion.div {...fadeUp} className="space-y-8 lg:col-span-5">
              <div className="space-y-3">
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--brand)]">
                  {t.contact.eyebrow}
                </p>
                <h2 className="font-serif text-4xl font-medium leading-tight tracking-tight sm:text-5xl">
                  {t.contact.title}
                </h2>
                <p className="text-base leading-relaxed text-[var(--text-secondary)]">
                  {t.contact.subtitle}
                </p>
              </div>

              <div className="space-y-3.5">
                {/* Direct Email + Copy Button */}
                {profile.email && (
                  <div className="editorial-card flex items-center justify-between gap-3 rounded-2xl p-4">
                    <a
                      href={`mailto:${profile.email}`}
                      className="flex min-w-0 items-center gap-3"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent-blush-soft)] text-[var(--brand)]">
                        <Mail className="h-4 w-4" />
                      </span>
                      <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                        {profile.email}
                      </span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-strong)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--brand)] hover:bg-[var(--accent-blush-soft)]"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[var(--brand)]" />
                          {t.contact.copied}
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          {t.contact.copyEmail}
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* WhatsApp / Phone */}
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-card flex items-center justify-between rounded-2xl p-4 transition hover:border-[var(--brand)]/60"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent-blush-soft)] text-[var(--brand)]">
                        <MessageCircle className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs text-[var(--text-muted)]">
                          {t.contact.whatsappLabel}
                        </p>
                        <p className="text-sm font-medium text-[var(--text-primary)]">
                          {profile.phone || t.contact.whatsappCta}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-[var(--brand)]" />
                  </a>
                )}

                {/* LinkedIn & GitHub */}
                <div className="grid grid-cols-2 gap-3.5 pt-1">
                  {profile.linkedin && (
                    <a
                      href={profile.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="editorial-card flex items-center justify-between rounded-2xl p-4 transition hover:border-[var(--brand)]/60"
                    >
                      <span className="inline-flex items-center gap-2 text-sm font-medium">
                        <Linkedin className="h-4 w-4 text-[var(--brand)]" />
                        LinkedIn
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)]" />
                    </a>
                  )}
                  {profile.github && (
                    <a
                      href={profile.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="editorial-card flex items-center justify-between rounded-2xl p-4 transition hover:border-[var(--brand)]/60"
                    >
                      <span className="inline-flex items-center gap-2 text-sm font-medium">
                        <Github className="h-4 w-4 text-[var(--brand)]" />
                        GitHub
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)]" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Right Contact Form */}
            <motion.div {...fadeUp} className="lg:col-span-7">
              <form
                onSubmit={handleContactSubmit}
                className="editorial-card space-y-5 rounded-3xl p-7 sm:p-10"
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]"
                    >
                      {t.contact.form.name}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      minLength={2}
                      value={formState.name}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, name: e.target.value }))
                      }
                      placeholder={t.contact.form.namePlaceholder}
                      className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70 focus:border-[var(--brand)] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]"
                    >
                      {t.contact.form.email}
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={formState.email}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, email: e.target.value }))
                      }
                      placeholder={t.contact.form.emailPlaceholder}
                      className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70 focus:border-[var(--brand)] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]"
                  >
                    {t.contact.form.subject}
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    minLength={2}
                    value={formState.subject}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, subject: e.target.value }))
                    }
                    placeholder={t.contact.form.subjectPlaceholder}
                    className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70 focus:border-[var(--brand)] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]"
                  >
                    {t.contact.form.message}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    minLength={10}
                    value={formState.message}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, message: e.target.value }))
                    }
                    placeholder={t.contact.form.messagePlaceholder}
                    className="w-full resize-none rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70 focus:border-[var(--brand)] focus:outline-none"
                  />
                </div>

                {submitStatus === "success" && (
                  <p className="rounded-xl border border-[#702d43]/30 bg-[var(--accent-blush-soft)] px-4 py-3 text-sm text-[var(--brand)]">
                    {t.contact.form.success}
                  </p>
                )}

                {submitStatus === "error" && (
                  <p className="rounded-xl border border-[#702d43]/50 bg-[#702d43]/10 px-4 py-3 text-sm text-[#702d43] dark:text-[#e8cfcb]">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitStatus === "sending"}
                  className="btn-burgundy inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-medium disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {submitStatus === "sending"
                    ? t.contact.form.sending
                    : t.contact.form.submit}
                </button>
              </form>
            </motion.div>
          </div>
        </section>
      </main>

      {/* =====================================================================
          FOOTER
      ===================================================================== */}
      <footer className="border-t border-[var(--border-subtle)] py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-xs text-[var(--text-muted)] sm:flex-row sm:px-8">
          <p>
            © {new Date().getFullYear()} {profile.name}. {t.footer.rights}
          </p>
          <div className="flex items-center gap-5">
            <span>{t.footer.crafted}</span>
            <Link
              href="/admin"
              className="underline decoration-[var(--border-strong)] underline-offset-4 transition hover:text-[var(--brand)]"
            >
              {t.footer.admin}
            </Link>
          </div>
        </div>
      </footer>

      {/* Project Detail Modal + Lightbox */}
      <ProjectModal
        project={activeProject?.project ?? null}
        projectIndex={activeProject?.index ?? 0}
        locale={locale}
        onClose={() => setActiveProject(null)}
      />
    </div>
  );
}
