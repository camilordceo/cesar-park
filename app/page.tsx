import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 gap-8">
      <div className="text-center max-w-md">
        <h1 className="text-5xl font-bold mb-4">Cesar-Park</h1>
        <p className="text-muted text-body mb-10">
          Rehabilitación cognitiva, día a día.
        </p>
      </div>

      <div className="w-full max-w-md flex flex-col gap-4">
        <Link href="/p/today" className="btn-big">
          Soy el paciente
        </Link>
        <Link href="/c/dashboard" className="btn-big-secondary">
          Soy el cuidador
        </Link>
      </div>

      <p className="text-sm text-muted mt-8">
        Hecho con cuidado para César.
      </p>
    </main>
  );
}
