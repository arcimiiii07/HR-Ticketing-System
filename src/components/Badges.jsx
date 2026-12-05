const STATUS_STYLE = {
  Open: 'bg-maroon-100 text-accent',
  'In Review': 'bg-ink text-surface',
  Resolved: 'border border-maroon-600 text-accent bg-surface',
  Closed: 'bg-line text-mist',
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
  return <span className={`whitespace-nowrap text-sm ${strong ? 'font-semibold text-accent' : 'text-mist'}`}>{priority}</span>
}

export function AnonymousTag() {
  return <span className="inline-block whitespace-nowrap rounded border border-ink px-1.5 py-0.5 text-xs font-medium">Anonymous</span>
}
