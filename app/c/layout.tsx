import Link from "next/link";

export default function CaregiverLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-paper flex">
      <aside className="hidden md:block w-64 bg-white border-r border-soft p-6">
        <Link href="/c/dashboard" className="text-2xl font-bold mb-8 block">
          Cesar-Park
        </Link>
        <nav className="flex flex-col gap-2 text-body">
          <Link href="/c/dashboard" className="hover:text-primary">Resumen</Link>
          <Link href="/c/sessions" className="hover:text-primary">Sesiones</Link>
          <Link href="/c/trends" className="hover:text-primary">Tendencias</Link>
          <Link href="/c/messages" className="hover:text-primary">Mensajes</Link>
          <Link href="/c/settings" className="hover:text-primary">Configuración</Link>
        </nav>
      </aside>
      <main className="flex-1 p-6 max-w-4xl">{children}</main>
    </div>
  );
}
