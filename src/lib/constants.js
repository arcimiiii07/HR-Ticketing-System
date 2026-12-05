export const CATEGORIES = [
  'Workplace Environment and Facilities',
  'Salary and Compensation',
  'Attendance and Scheduling',
  'Management and Supervisor Concerns',
  'Interpersonal Conflicts',
  'Discrimination and Harassment',
  'Leave, Benefits and Employee Welfare',
  'Others',
]
export const STATUSES = ['Open', 'In Review', 'Resolved', 'Closed']
export const PRIORITIES = ['Low', 'Normal', 'High', 'Urgent']

export const ticketCode = (n) => `GRV-${String(n).padStart(5, '0')}`

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' })

export const fmtDateTime = (d) =>
  new Date(d).toLocaleString('en-PH', { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
