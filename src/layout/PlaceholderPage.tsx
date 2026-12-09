interface PlaceholderPageProps {
  title: string
  description: string
}

/** Pantalla provisional: se reemplaza por la real cuando exista su diseño implementado y su API. */
export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="flex flex-col gap-1">
      <h1 className="m-0 text-[26px] font-bold tracking-tight">{title}</h1>
      <p className="m-0 text-sm text-muted">{description}</p>
      <p className="mt-6 text-sm text-muted">Esta pantalla aún no está implementada.</p>
    </div>
  )
}
