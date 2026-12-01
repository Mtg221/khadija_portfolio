import crypto from "crypto";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { readMessages, writeMessages } from "@/lib/storage";
import { contactMessageInputSchema } from "@/lib/validation";
import type { ContactMessage } from "@/types/portfolio";

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }
  const messages = await readMessages();
  return NextResponse.json(messages, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = contactMessageInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Veuillez vérifier les champs du formulaire.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const entry: ContactMessage = {
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
      createdAt: new Date().toISOString(),
      read: false,
    };

    const existing = await readMessages();
    await writeMessages([entry, ...existing]);

    // Optional email forwarding via Resend if configured in environment
    const resendKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CONTACT_TO_EMAIL;
    if (resendKey && toEmail) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Portfolio Contact <onboarding@resend.dev>",
          to: [toEmail],
          reply_to: entry.email,
          subject: `[Portfolio] ${entry.subject}`,
          text: `De : ${entry.name} (${entry.email})\n\n${entry.message}`,
        }),
      }).catch(() => {
        // Message is already persisted in data/messages.json
      });
    }

    return NextResponse.json({ ok: true, id: entry.id }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Impossible d'enregistrer le message." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { id?: string; read?: boolean };
    if (!body.id) {
      return NextResponse.json({ error: "ID requis." }, { status: 400 });
    }
    const messages = await readMessages();
    const updated = messages.map((m) =>
      m.id === body.id ? { ...m, read: body.read ?? true } : m
    );
    await writeMessages(updated);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "ID requis." }, { status: 400 });
    }
    const messages = await readMessages();
    await writeMessages(messages.filter((m) => m.id !== id));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
