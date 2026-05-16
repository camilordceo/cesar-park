export default function PatientLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-paper">
      <main className="max-w-xl mx-auto p-6">{children}</main>
    </div>
  );
}
