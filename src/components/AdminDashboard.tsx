"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Check,
  FolderKanban,
  GraduationCap,
  Inbox,
  Lock,
  LogOut,
  Plus,
  Save,
  Trash2,
  Upload,
  User,
} from "lucide-react";
import type {
  CertificationItem,
  ContactMessage,
  PortfolioData,
  ProjectCategory,
  ProjectItem,
  SkillGroup,
  TimelineItem,
} from "@/types/portfolio";

interface AdminDashboardProps {
  initialAuthenticated: boolean;
  initialData: PortfolioData;
  initialMessages: ContactMessage[];
}

type AdminTab = "profile" | "projects" | "skills" | "certifications" | "messages";

export function AdminDashboard({
  initialAuthenticated,
  initialData,
  initialMessages,
}: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<AdminTab>("projects");
  const [data, setData] = useState<PortfolioData>(initialData);
  const [messages, setMessages] = useState<ContactMessage[]>(initialMessages);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3500);
  };

  useEffect(() => {
    if (!authenticated) return;
    fetch("/api/contact")
      .then((r) => (r.ok ? r.json() : []))
      .then((list: ContactMessage[]) => setMessages(list))
      .catch(() => {});
  }, [authenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        setAuthError(err.error || "Mot de passe incorrect.");
        setAuthLoading(false);
        return;
      }
      setAuthenticated(true);
      setPassword("");
    } catch {
      setAuthError("Erreur de connexion.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthenticated(false);
  };

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/portfolio", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        showToast(err.error || "Erreur lors de la sauvegarde.");
        return;
      }
      showToast("Modifications enregistrées et publiées !");
    } catch {
      showToast("Erreur réseau lors de la sauvegarde.");
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (
    file: File,
    key: string,
    onSuccess: (url: string) => void
  ) => {
    setUploadingKey(key);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        showToast(err.error || "Échec de l'upload.");
        return;
      }
      const { url } = (await res.json()) as { url: string };
      onSuccess(url);
      showToast("Fichier importé ! Pense à cliquer sur « Enregistrer ».");
    } catch {
      showToast("Erreur lors de l'import du fichier.");
    } finally {
      setUploadingKey(null);
    }
  };

  const addProject = () => {
    const id = `proj-${Date.now().toString(36)}`;
    const newProj: ProjectItem = {
      id,
      slug: id,
      title: { fr: "Nouveau projet", en: "New Project" },
      category: "dev",
      period: "2026",
      summary: { fr: "", en: "" },
      context: { fr: "", en: "" },
      role: { fr: "", en: "" },
      tools: [],
      highlights: [],
      coverImage: "",
      galleryImages: [],
      liveUrl: "",
      repoUrl: "",
      pdfUrl: "",
      featured: false,
    };
    setData((d) => ({ ...d, projects: [newProj, ...d.projects] }));
  };

  const updateProject = (idx: number, patch: Partial<ProjectItem>) => {
    setData((d) => ({
      ...d,
      projects: d.projects.map((p, i) => (i === idx ? { ...p, ...patch } : p)),
    }));
  };

  const deleteProject = (idx: number) => {
    setData((d) => ({
      ...d,
      projects: d.projects.filter((_, i) => i !== idx),
    }));
  };

  const addSkillGroup = () => {
    const newGroup: SkillGroup = {
      id: `skill-${Date.now().toString(36)}`,
      title: { fr: "Nouveau domaine", en: "New Domain" },
      items: ["Compétence 1"],
    };
    setData((d) => ({ ...d, skills: [...d.skills, newGroup] }));
  };

  const addTimelineItem = () => {
    const newItem: TimelineItem = {
      id: `tl-${Date.now().toString(36)}`,
      type: "education",
      period: "2026",
      title: { fr: "Nouveau poste / diplôme", en: "New Role / Degree" },
      organization: "",
      location: "Dakar, Sénégal",
      description: { fr: "", en: "" },
    };
    setData((d) => ({ ...d, timeline: [newItem, ...d.timeline] }));
  };

  const addCertification = () => {
    const newCert: CertificationItem = {
      id: `cert-${Date.now().toString(36)}`,
      title: { fr: "Nouvelle certification", en: "New Certification" },
      issuer: "",
      date: "2026",
      credentialUrl: "",
      description: { fr: "", en: "" },
    };
    setData((d) => ({ ...d, certifications: [newCert, ...d.certifications] }));
  };

  const handleDeleteMessage = async (id: string) => {
    const res = await fetch(`/api/contact?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMessages((m) => m.filter((item) => item.id !== id));
    }
  };

  const handleMarkRead = async (id: string) => {
    const res = await fetch("/api/contact", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, read: true }),
    });
    if (res.ok) {
      setMessages((m) =>
        m.map((item) => (item.id === id ? { ...item, read: true } : item))
      );
    }
  };

  // =========================================================================
  // LOGIN VIEW
  // =========================================================================
  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)] px-4">
        <div className="editorial-card w-full max-w-md rounded-3xl p-8 sm:p-10">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] transition hover:text-[var(--brand)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Retour au portfolio
          </Link>

          <div className="mt-6 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-blush-soft)] text-[var(--brand)]">
            <Lock className="h-5 w-5" />
          </div>

          <h1 className="mt-4 font-serif text-3xl font-medium text-[var(--text-primary)]">
            Espace Administration
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Connecte-toi pour gérer tes projets, ton CV, tes liens et lire tes
            messages.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]"
              >
                Mot de passe
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-4 py-3 text-sm focus:border-[var(--brand)] focus:outline-none"
              />
            </div>

            {authError && (
              <p className="rounded-xl bg-[#702d43]/10 px-3.5 py-2.5 text-xs text-[#702d43] dark:text-[#e8cfcb]">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="btn-burgundy w-full rounded-full py-3 text-sm font-medium disabled:opacity-60"
            >
              {authLoading ? "Connexion…" : "Se connecter"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const unreadCount = messages.filter((m) => !m.read).length;

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: "projects", label: `Projets (${data.projects.length})`, icon: <FolderKanban className="h-4 w-4" /> },
    { id: "profile", label: "Profil & Liens", icon: <User className="h-4 w-4" /> },
    { id: "skills", label: "Compétences & Parcours", icon: <GraduationCap className="h-4 w-4" /> },
    { id: "certifications", label: "Certifications", icon: <Award className="h-4 w-4" /> },
    {
      id: "messages",
      label: unreadCount > 0 ? `Messages (${unreadCount})` : `Messages (${messages.length})`,
      icon: <Inbox className="h-4 w-4" />,
    },
  ];

  // =========================================================================
  // AUTHENTICATED ADMIN DASHBOARD
  // =========================================================================
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] pb-20 text-[var(--text-primary)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] px-3.5 py-1.5 text-xs font-medium transition hover:border-[var(--brand)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Voir le site
            </Link>
            <h1 className="font-serif text-2xl font-medium">
              Studio Admin · {data.profile.monogram}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            {tab !== "messages" && (
              <button
                type="button"
                onClick={handleSaveAll}
                disabled={saving}
                className="btn-burgundy inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-medium disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" />
                {saving ? "Enregistrement…" : "Enregistrer & Publier"}
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="btn-outline-editorial inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium"
            >
              <LogOut className="h-3.5 w-3.5" />
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      {/* Toast */}
      {statusMsg && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-[#702d43] px-5 py-3 text-xs font-medium text-[#faf7f2] shadow-xl">
          <Check className="h-4 w-4" />
          <span>{statusMsg}</span>
        </div>
      )}

      <div className="mx-auto max-w-6xl px-5 pt-8 sm:px-8">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-4">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition ${
                tab === item.id
                  ? "bg-[#702d43] text-[#faf7f2]"
                  : "border border-[var(--border-strong)] text-[var(--text-secondary)] hover:border-[var(--brand)]"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>

        {/* ===================================================================
            TAB 1 : PROJECTS CRUD
        =================================================================== */}
        {tab === "projects" && (
          <div className="mt-8 space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[var(--text-secondary)]">
                Ajoute, modifie ou supprime tes projets (en français et en anglais).
              </p>
              <button
                type="button"
                onClick={addProject}
                className="btn-burgundy inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium"
              >
                <Plus className="h-4 w-4" />
                Nouveau projet
              </button>
            </div>

            {data.projects.map((proj, idx) => (
              <div
                key={proj.id}
                className="editorial-card space-y-5 rounded-2xl p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
                  <span className="font-mono text-xs uppercase tracking-widest text-[var(--brand)]">
                    Projet #{idx + 1} · {proj.title.fr || "Sans titre"}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteProject(idx)}
                    className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] transition hover:text-[#702d43]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Supprimer
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Titre (FR)"
                    value={proj.title.fr}
                    onChange={(v) =>
                      updateProject(idx, { title: { ...proj.title, fr: v } })
                    }
                  />
                  <Field
                    label="Title (EN)"
                    value={proj.title.en}
                    onChange={(v) =>
                      updateProject(idx, { title: { ...proj.title, en: v } })
                    }
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-[var(--text-muted)]">
                      Catégorie
                    </label>
                    <select
                      value={proj.category}
                      onChange={(e) =>
                        updateProject(idx, {
                          category: e.target.value as ProjectCategory,
                        })
                      }
                      className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm"
                    >
                      <option value="dev">Développement & IT</option>
                      <option value="finance">Finance & Comptabilité</option>
                      <option value="data">Data & BI</option>
                      <option value="management">Gestion de Projet</option>
                      <option value="social">Impact Social</option>
                    </select>
                  </div>
                  <Field
                    label="Période (ex: 06/2026)"
                    value={proj.period}
                    onChange={(v) => updateProject(idx, { period: v })}
                  />
                  <Field
                    label="Outils (séparés par virgule)"
                    value={proj.tools.join(", ")}
                    onChange={(v) =>
                      updateProject(idx, {
                        tools: v
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <TextAreaField
                    label="Résumé (FR)"
                    value={proj.summary.fr}
                    onChange={(v) =>
                      updateProject(idx, { summary: { ...proj.summary, fr: v } })
                    }
                  />
                  <TextAreaField
                    label="Summary (EN)"
                    value={proj.summary.en}
                    onChange={(v) =>
                      updateProject(idx, { summary: { ...proj.summary, en: v } })
                    }
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <TextAreaField
                    label="Contexte & Objectif (FR)"
                    value={proj.context.fr}
                    onChange={(v) =>
                      updateProject(idx, { context: { ...proj.context, fr: v } })
                    }
                  />
                  <TextAreaField
                    label="Context & Objective (EN)"
                    value={proj.context.en}
                    onChange={(v) =>
                      updateProject(idx, { context: { ...proj.context, en: v } })
                    }
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Ton rôle (FR)"
                    value={proj.role.fr}
                    onChange={(v) =>
                      updateProject(idx, { role: { ...proj.role, fr: v } })
                    }
                  />
                  <Field
                    label="Your role (EN)"
                    value={proj.role.en}
                    onChange={(v) =>
                      updateProject(idx, { role: { ...proj.role, en: v } })
                    }
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <Field
                    label="Lien GitHub"
                    value={proj.repoUrl}
                    onChange={(v) => updateProject(idx, { repoUrl: v })}
                  />
                  <Field
                    label="Lien site live"
                    value={proj.liveUrl}
                    onChange={(v) => updateProject(idx, { liveUrl: v })}
                  />
                  <div className="space-y-1">
                    <Field
                      label="Document PDF (URL ou upload)"
                      value={proj.pdfUrl}
                      onChange={(v) => updateProject(idx, { pdfUrl: v })}
                    />
                    <UploadButton
                      label="Importer un PDF"
                      accept=".pdf"
                      loading={uploadingKey === `pdf-${proj.id}`}
                      onFile={(file) =>
                        handleFileUpload(file, `pdf-${proj.id}`, (url) =>
                          updateProject(idx, { pdfUrl: url })
                        )
                      }
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Field
                      label="Image de couverture (URL ou upload)"
                      value={proj.coverImage}
                      onChange={(v) => updateProject(idx, { coverImage: v })}
                    />
                    <UploadButton
                      label="Importer une image"
                      accept=".png,.jpg,.jpeg,.webp"
                      loading={uploadingKey === `cover-${proj.id}`}
                      onFile={(file) =>
                        handleFileUpload(file, `cover-${proj.id}`, (url) =>
                          updateProject(idx, { coverImage: url })
                        )
                      }
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ===================================================================
            TAB 2 : PROFILE, LINKS, CV & PHOTO
        =================================================================== */}
        {tab === "profile" && (
          <div className="editorial-card mt-8 space-y-6 rounded-2xl p-6 sm:p-8">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field
                label="Nom affiché"
                value={data.profile.name}
                onChange={(v) =>
                  setData((d) => ({ ...d, profile: { ...d.profile, name: v } }))
                }
              />
              <Field
                label="Monogramme (ex: KMD)"
                value={data.profile.monogram}
                onChange={(v) =>
                  setData((d) => ({
                    ...d,
                    profile: { ...d.profile, monogram: v },
                  }))
                }
              />
              <Field
                label="Localisation"
                value={data.profile.location}
                onChange={(v) =>
                  setData((d) => ({
                    ...d,
                    profile: { ...d.profile, location: v },
                  }))
                }
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Titre / Accroche (FR)"
                value={data.profile.title.fr}
                onChange={(v) =>
                  setData((d) => ({
                    ...d,
                    profile: {
                      ...d.profile,
                      title: { ...d.profile.title, fr: v },
                    },
                  }))
                }
              />
              <Field
                label="Headline (EN)"
                value={data.profile.title.en}
                onChange={(v) =>
                  setData((d) => ({
                    ...d,
                    profile: {
                      ...d.profile,
                      title: { ...d.profile.title, en: v },
                    },
                  }))
                }
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <TextAreaField
                label="Pitch 10 secondes (FR)"
                value={data.profile.pitch.fr}
                onChange={(v) =>
                  setData((d) => ({
                    ...d,
                    profile: {
                      ...d.profile,
                      pitch: { ...d.profile.pitch, fr: v },
                    },
                  }))
                }
              />
              <TextAreaField
                label="10-second Pitch (EN)"
                value={data.profile.pitch.en}
                onChange={(v) =>
                  setData((d) => ({
                    ...d,
                    profile: {
                      ...d.profile,
                      pitch: { ...d.profile.pitch, en: v },
                    },
                  }))
                }
              />
            </div>

            <div className="editorial-divider" />

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Email de contact"
                value={data.profile.email}
                onChange={(v) =>
                  setData((d) => ({ ...d, profile: { ...d.profile, email: v } }))
                }
              />
              <Field
                label="Téléphone affiché"
                value={data.profile.phone}
                onChange={(v) =>
                  setData((d) => ({ ...d, profile: { ...d.profile, phone: v } }))
                }
              />
              <Field
                label="Numéro WhatsApp (format international sans +, ex: 221771234567)"
                value={data.profile.whatsapp}
                onChange={(v) =>
                  setData((d) => ({
                    ...d,
                    profile: { ...d.profile, whatsapp: v },
                  }))
                }
              />
              <Field
                label="Lien LinkedIn"
                value={data.profile.linkedin}
                onChange={(v) =>
                  setData((d) => ({
                    ...d,
                    profile: { ...d.profile, linkedin: v },
                  }))
                }
              />
              <Field
                label="Lien GitHub"
                value={data.profile.github}
                onChange={(v) =>
                  setData((d) => ({
                    ...d,
                    profile: { ...d.profile, github: v },
                  }))
                }
              />
              <Field
                label="Mots-clés SEO"
                value={data.profile.seoKeywords}
                onChange={(v) =>
                  setData((d) => ({
                    ...d,
                    profile: { ...d.profile, seoKeywords: v },
                  }))
                }
              />
            </div>

            <div className="editorial-divider" />

            <div className="grid gap-6 sm:grid-cols-3">
              <div className="space-y-2">
                <Field
                  label="CV Français PDF (URL ou upload)"
                  value={data.profile.cvUrl}
                  onChange={(v) =>
                    setData((d) => ({
                      ...d,
                      profile: { ...d.profile, cvUrl: v },
                    }))
                  }
                />
                <UploadButton
                  label="Importer CV FR (PDF)"
                  accept=".pdf"
                  loading={uploadingKey === "cv"}
                  onFile={(file) =>
                    handleFileUpload(file, "cv", (url) =>
                      setData((d) => ({
                        ...d,
                        profile: { ...d.profile, cvUrl: url },
                      }))
                    )
                  }
                />
              </div>

              <div className="space-y-2">
                <Field
                  label="Resume English PDF (URL ou upload)"
                  value={data.profile.cvUrlEn}
                  onChange={(v) =>
                    setData((d) => ({
                      ...d,
                      profile: { ...d.profile, cvUrlEn: v },
                    }))
                  }
                />
                <UploadButton
                  label="Importer CV EN (PDF)"
                  accept=".pdf"
                  loading={uploadingKey === "cv-en"}
                  onFile={(file) =>
                    handleFileUpload(file, "cv-en", (url) =>
                      setData((d) => ({
                        ...d,
                        profile: { ...d.profile, cvUrlEn: url },
                      }))
                    )
                  }
                />
              </div>

              <div className="space-y-2">
                <Field
                  label="Photo de portrait (optionnelle — URL ou upload)"
                  value={data.profile.photoUrl}
                  onChange={(v) =>
                    setData((d) => ({
                      ...d,
                      profile: { ...d.profile, photoUrl: v },
                    }))
                  }
                />
                <UploadButton
                  label="Importer une photo"
                  accept=".png,.jpg,.jpeg,.webp"
                  loading={uploadingKey === "photo"}
                  onFile={(file) =>
                    handleFileUpload(file, "photo", (url) =>
                      setData((d) => ({
                        ...d,
                        profile: { ...d.profile, photoUrl: url },
                      }))
                    )
                  }
                />
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB 3 : SKILLS & TIMELINE
        =================================================================== */}
        {tab === "skills" && (
          <div className="mt-8 space-y-10">
            {/* Skills */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-medium">Compétences</h2>
                <button
                  type="button"
                  onClick={addSkillGroup}
                  className="btn-outline-editorial inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Ajouter un groupe
                </button>
              </div>
              {data.skills.map((group, idx) => (
                <div
                  key={group.id}
                  className="editorial-card space-y-4 rounded-2xl p-5"
                >
                  <div className="flex justify-between">
                    <span className="font-mono text-xs text-[var(--brand)]">
                      Groupe #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setData((d) => ({
                          ...d,
                          skills: d.skills.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-xs text-[var(--text-muted)] hover:text-[#702d43]"
                    >
                      Supprimer
                    </button>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      label="Titre (FR)"
                      value={group.title.fr}
                      onChange={(v) =>
                        setData((d) => ({
                          ...d,
                          skills: d.skills.map((g, i) =>
                            i === idx ? { ...g, title: { ...g.title, fr: v } } : g
                          ),
                        }))
                      }
                    />
                    <Field
                      label="Title (EN)"
                      value={group.title.en}
                      onChange={(v) =>
                        setData((d) => ({
                          ...d,
                          skills: d.skills.map((g, i) =>
                            i === idx ? { ...g, title: { ...g.title, en: v } } : g
                          ),
                        }))
                      }
                    />
                  </div>
                  <Field
                    label="Compétences (séparées par virgule)"
                    value={group.items.join(", ")}
                    onChange={(v) =>
                      setData((d) => ({
                        ...d,
                        skills: d.skills.map((g, i) =>
                          i === idx
                            ? {
                                ...g,
                                items: v
                                  .split(",")
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              }
                            : g
                        ),
                      }))
                    }
                  />
                </div>
              ))}
            </div>

            {/* Timeline */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-medium">
                  Parcours (Formations & Expériences)
                </h2>
                <button
                  type="button"
                  onClick={addTimelineItem}
                  className="btn-outline-editorial inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Ajouter une étape
                </button>
              </div>
              {data.timeline.map((item, idx) => (
                <div
                  key={item.id}
                  className="editorial-card space-y-4 rounded-2xl p-5"
                >
                  <div className="flex justify-between">
                    <span className="font-mono text-xs text-[var(--brand)]">
                      Étape #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setData((d) => ({
                          ...d,
                          timeline: d.timeline.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-xs text-[var(--text-muted)] hover:text-[#702d43]"
                    >
                      Supprimer
                    </button>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-1">
                      <label className="block text-xs font-medium text-[var(--text-muted)]">
                        Type
                      </label>
                      <select
                        value={item.type}
                        onChange={(e) =>
                          setData((d) => ({
                            ...d,
                            timeline: d.timeline.map((t, i) =>
                              i === idx
                                ? {
                                    ...t,
                                    type: e.target.value as
                                      | "education"
                                      | "experience",
                                  }
                                : t
                            ),
                          }))
                        }
                        className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm"
                      >
                        <option value="education">Formation</option>
                        <option value="experience">Expérience</option>
                      </select>
                    </div>
                    <Field
                      label="Période"
                      value={item.period}
                      onChange={(v) =>
                        setData((d) => ({
                          ...d,
                          timeline: d.timeline.map((t, i) =>
                            i === idx ? { ...t, period: v } : t
                          ),
                        }))
                      }
                    />
                    <Field
                      label="Organisation / École"
                      value={item.organization}
                      onChange={(v) =>
                        setData((d) => ({
                          ...d,
                          timeline: d.timeline.map((t, i) =>
                            i === idx ? { ...t, organization: v } : t
                          ),
                        }))
                      }
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      label="Intitulé (FR)"
                      value={item.title.fr}
                      onChange={(v) =>
                        setData((d) => ({
                          ...d,
                          timeline: d.timeline.map((t, i) =>
                            i === idx ? { ...t, title: { ...t.title, fr: v } } : t
                          ),
                        }))
                      }
                    />
                    <Field
                      label="Title (EN)"
                      value={item.title.en}
                      onChange={(v) =>
                        setData((d) => ({
                          ...d,
                          timeline: d.timeline.map((t, i) =>
                            i === idx ? { ...t, title: { ...t.title, en: v } } : t
                          ),
                        }))
                      }
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <TextAreaField
                      label="Description (FR)"
                      value={item.description.fr}
                      onChange={(v) =>
                        setData((d) => ({
                          ...d,
                          timeline: d.timeline.map((t, i) =>
                            i === idx
                              ? { ...t, description: { ...t.description, fr: v } }
                              : t
                          ),
                        }))
                      }
                    />
                    <TextAreaField
                      label="Description (EN)"
                      value={item.description.en}
                      onChange={(v) =>
                        setData((d) => ({
                          ...d,
                          timeline: d.timeline.map((t, i) =>
                            i === idx
                              ? { ...t, description: { ...t.description, en: v } }
                              : t
                          ),
                        }))
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB 4 : CERTIFICATIONS
        =================================================================== */}
        {tab === "certifications" && (
          <div className="mt-8 space-y-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[var(--text-secondary)]">
                Ajoute tes certifications, prix ou distinctions académiques.
              </p>
              <button
                type="button"
                onClick={addCertification}
                className="btn-burgundy inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium"
              >
                <Plus className="h-4 w-4" />
                Nouvelle certification
              </button>
            </div>

            {data.certifications.map((cert, idx) => (
              <div
                key={cert.id}
                className="editorial-card space-y-4 rounded-2xl p-5"
              >
                <div className="flex justify-between">
                  <span className="font-mono text-xs text-[var(--brand)]">
                    Certification #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setData((d) => ({
                        ...d,
                        certifications: d.certifications.filter(
                          (_, i) => i !== idx
                        ),
                      }))
                    }
                    className="text-xs text-[var(--text-muted)] hover:text-[#702d43]"
                  >
                    Supprimer
                  </button>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Titre (FR)"
                    value={cert.title.fr}
                    onChange={(v) =>
                      setData((d) => ({
                        ...d,
                        certifications: d.certifications.map((c, i) =>
                          i === idx ? { ...c, title: { ...c.title, fr: v } } : c
                        ),
                      }))
                    }
                  />
                  <Field
                    label="Title (EN)"
                    value={cert.title.en}
                    onChange={(v) =>
                      setData((d) => ({
                        ...d,
                        certifications: d.certifications.map((c, i) =>
                          i === idx ? { ...c, title: { ...c.title, en: v } } : c
                        ),
                      }))
                    }
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field
                    label="Organisme"
                    value={cert.issuer}
                    onChange={(v) =>
                      setData((d) => ({
                        ...d,
                        certifications: d.certifications.map((c, i) =>
                          i === idx ? { ...c, issuer: v } : c
                        ),
                      }))
                    }
                  />
                  <Field
                    label="Date"
                    value={cert.date}
                    onChange={(v) =>
                      setData((d) => ({
                        ...d,
                        certifications: d.certifications.map((c, i) =>
                          i === idx ? { ...c, date: v } : c
                        ),
                      }))
                    }
                  />
                  <Field
                    label="Lien justificatif (optionnel)"
                    value={cert.credentialUrl}
                    onChange={(v) =>
                      setData((d) => ({
                        ...d,
                        certifications: d.certifications.map((c, i) =>
                          i === idx ? { ...c, credentialUrl: v } : c
                        ),
                      }))
                    }
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextAreaField
                    label="Description (FR)"
                    value={cert.description.fr}
                    onChange={(v) =>
                      setData((d) => ({
                        ...d,
                        certifications: d.certifications.map((c, i) =>
                          i === idx
                            ? { ...c, description: { ...c.description, fr: v } }
                            : c
                        ),
                      }))
                    }
                  />
                  <TextAreaField
                    label="Description (EN)"
                    value={cert.description.en}
                    onChange={(v) =>
                      setData((d) => ({
                        ...d,
                        certifications: d.certifications.map((c, i) =>
                          i === idx
                            ? { ...c, description: { ...c.description, en: v } }
                            : c
                        ),
                      }))
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ===================================================================
            TAB 5 : RECEIVED CONTACT MESSAGES
        =================================================================== */}
        {tab === "messages" && (
          <div className="mt-8 space-y-4">
            {messages.length === 0 ? (
              <div className="editorial-card rounded-2xl p-10 text-center text-sm text-[var(--text-muted)]">
                Aucun message reçu pour le moment. Les messages envoyés depuis le
                formulaire de contact apparaîtront ici.
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`editorial-card rounded-2xl p-6 ${
                    !msg.read ? "border-l-4 border-l-[#702d43]" : ""
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-serif text-xl font-medium">
                        {msg.subject}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)]">
                        De <strong className="text-[var(--text-primary)]">{msg.name}</strong> ({msg.email}) ·{" "}
                        {new Date(msg.createdAt).toLocaleString("fr-FR")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {!msg.read && (
                        <button
                          type="button"
                          onClick={() => handleMarkRead(msg.id)}
                          className="rounded-full border border-[var(--border-strong)] px-3 py-1 text-xs hover:border-[var(--brand)]"
                        >
                          Marquer comme lu
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteMessage(msg.id)}
                        className="rounded-full border border-[var(--border-strong)] p-1.5 text-[var(--text-muted)] hover:text-[#702d43]"
                        aria-label="Supprimer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-secondary)]">
                    {msg.message}
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-medium text-[var(--text-muted)]">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--brand)] focus:outline-none"
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-medium text-[var(--text-muted)]">
        {label}
      </label>
      <textarea
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full resize-y rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--brand)] focus:outline-none"
      />
    </div>
  );
}

function UploadButton({
  label,
  accept,
  loading,
  onFile,
}: {
  label: string;
  accept: string;
  loading: boolean;
  onFile: (file: File) => void;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--brand)] hover:bg-[var(--accent-blush-soft)]">
      <Upload className="h-3.5 w-3.5 text-[var(--brand)]" />
      <span>{loading ? "Import en cours…" : label}</span>
      <input
        type="file"
        accept={accept}
        className="hidden"
        disabled={loading}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
          e.target.value = "";
        }}
      />
    </label>
  );
}
