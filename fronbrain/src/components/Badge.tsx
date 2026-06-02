'use client'

interface BadgeProps {
  status: 'active' | 'in_review'
  className?: string
}

export function Badge({ status }: BadgeProps) {
  const base: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '3px 10px',
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 500,
    whiteSpace: 'nowrap',
  }

  if (status === 'active') {
    return (
      <span style={{ ...base, background: '#16a34a', color: '#fff', border: '1px solid #15803d' }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'rgba(255,255,255,0.7)', display: 'inline-block', flexShrink: 0 }} />
        Activo
      </span>
    )
  }

  return (
    <span style={{ ...base, background: 'var(--amber-bg)', color: 'var(--amber)', border: '1px solid var(--amber-bd)' }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--amber)', display: 'inline-block', flexShrink: 0 }} />
      En revisión
    </span>
  )
}
