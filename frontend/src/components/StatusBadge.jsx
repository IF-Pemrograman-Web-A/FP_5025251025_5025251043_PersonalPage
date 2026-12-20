export default function StatusBadge({ status }) {
  const published = status === 'published'
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${published ? 'bg-[#d1fadf] text-[#054f31]' : 'bg-[#fef0c7] text-[#6b3a06]'}`}>
      {published ? 'Published' : 'Draft'}
    </span>
  )
}
