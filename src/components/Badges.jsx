const STATUS_STYLE = {
  Open: 'bg-maroon-100 text-maroon-700',
  'In Review': 'bg-ink text-white',
  Resolved: 'border border-maroon-600 text-maroon-600 bg-white',
  Closed: 'bg-gray-100 text-mist',
}

export function StatusBadge({ status }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[status]}`}>
      {status}
    </span>
  )
}

export function PriorityText({ priority }) {
  const strong = priority === 'High' || priority === 'Urgent'
  return <span className={`text-sm ${strong ? 'font-semibold text-maroon-600' : 'text-mist'}`}>{priority}</span>
}

export function AnonymousTag() {
  return <span className="rounded border border-ink px-1.5 py-0.5 text-xs font-medium">Anonymous</span>
}
