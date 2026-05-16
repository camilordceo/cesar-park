import { NextRequest, NextResponse } from "next/server";
import { loadSet } from "@/lib/content";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const kind = searchParams.get("kind") as "words" | "phrases" | "math" | null;
  const id = searchParams.get("id");
  const subset = searchParams.get("subset"); // p.ej. "sumas_hasta_10"
  if (!kind || !id) return NextResponse.json({ error: "kind and id required" }, { status: 400 });
  try {
    const data = await loadSet(kind, id);

    // Normalizar al formato { items: [...] } que esperan los componentes.
    if (kind === "math") {
      // Los sets de math vienen agrupados por nivel: { sumas_hasta_10: [...], ... }.
      // Tomamos el subset pedido o el primer grupo disponible.
      const groupKey =
        subset ||
        Object.keys(data).find(
          (k) => Array.isArray((data as any)[k]) && (data as any)[k][0]?.q,
        );
      const raw = groupKey ? (data as any)[groupKey] : [];
      const items = (raw || []).map((it: any) => ({
        problem: it.q ?? it.problem,
        answer: it.a ?? it.answer,
      }));
      // Mezcla simple para no mostrar el mismo orden cada sesión.
      const shuffled = [...items].sort(() => Math.random() - 0.5);
      return NextResponse.json({ ...data, items: shuffled });
    }

    return NextResponse.json(data);
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "set not found" }, { status: 404 });
  }
}
