// src/shared/ui/PageCard.tsx
export function PageCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="bg-white rounded-xl shadow-sm border border-eschool-border-soft">
      <div className="px-4 py-3 border-b border-eschool-border-soft flex items-center justify-between">
        <h2 className="text-sm font-semibold">{title}</h2>
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}
