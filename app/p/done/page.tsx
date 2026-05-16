import Link from "next/link";

export default function DonePage() {
  return (
    <div className="text-center mt-16 flex flex-col items-center gap-6">
      <div className="text-7xl">⭐</div>
      <h1 className="text-prompt font-semibold">Lograste la sesión de hoy.</h1>
      <p className="text-body text-muted">Mañana seguimos.</p>
      <Link href="/p/calendar" className="btn-big-secondary mt-6 max-w-sm">
        Ver mi calendario
      </Link>
    </div>
  );
}
