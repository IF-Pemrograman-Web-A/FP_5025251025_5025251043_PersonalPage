export default function EmptyNote({ children, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-[#8b94a5] p-10 text-center">
      <p className="text-muted">{children}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
