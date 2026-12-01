import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/auth";
import { readPortfolioData, writePortfolioData } from "@/lib/storage";
import { portfolioSchema } from "@/lib/validation";

export async function GET() {
  try {
    const data = await readPortfolioData();
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "Impossible de charger les données du portfolio." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = portfolioSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Données invalides.",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    await writePortfolioData(parsed.data);
    revalidatePath("/");
    return NextResponse.json({ ok: true, data: parsed.data });
  } catch {
    return NextResponse.json(
      { error: "Erreur lors de l'enregistrement." },
      { status: 500 }
    );
  }
}
