'use client'
import { Ducap } from '@/lib/api'
import { Badge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { useRouter } from 'next/navigation'
import { Brain, Trash2, Zap, Eye } from 'lucide-react'
import { useState } from 'react'

interface Props {
  ducaps: Ducap[]
  onActivate: (id: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

export function DucapTable({ ducaps, onActivate, onDelete }: Props) {
  const router = useRouter()
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  const handleActivate = async (id: string) => {
    setLoadingId(id)
    await onActivate(id)
    setLoadingId(null)
  }
  const navigateTo = (path: string) => {
  if (!document.startViewTransition) {
    router.push(path)
    return
  }
  document.startViewTransition(() => {
    router.push(path)
  })
}

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    await onDelete(id)
    setDeletingId(null)
    setConfirmDelete(null)
  }

  const fmt = (date: string) =>
    new Date(date).toLocaleDateString('es-CO', { day: 'numeric', month: 'numeric', year: 'numeric' })

  return (
    <div>
      {ducaps.map((d, i) => (
        <div
          key={d.id}
          style={{
            display: 'grid',
            gridTemplateColumns: '1.5fr 1.2fr 140px 1fr 100px 120px',
            padding: '14px 20px',
            gap: 12,
            alignItems: 'center',
            borderBottom: i < ducaps.length - 1 ? '1px solid var(--border)' : 'none',
            transition: 'background 150ms',
            background: d.is_active ? 'rgba(74,222,128,0.03)' : 'transparent',
          }}
          onMouseEnter={e => { if (!d.is_active) e.currentTarget.style.background = 'rgba(255,255,255,0.02)' }}
          onMouseLeave={e => { e.currentTarget.style.background = d.is_active ? 'rgba(74,222,128,0.03)' : 'transparent' }}
        >
          {/* Product */}
          <div>
            <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-hi)', fontFamily: 'var(--font-display)' }}>
              {d.product_name}
            </div>
          </div>

          {/* Company */}
          <div style={{ fontSize: 13, color: 'var(--text-md)' }}>
            {d.company_name || '—'}
          </div>

          {/* Status */}
          <div>
            <Badge status={d.is_active ? 'active' : "in_review"} />
          </div>

          {/* KB name */}
          <div style={{ fontSize: 13, color: 'var(--text-md)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {d.knowledge_base_name}
          </div>

          {/* Date */}
          <div style={{ fontSize: 12, color: 'var(--text-lo)' }}>
            {fmt(d.created_at)}
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {/* Brain */}
            <button
              title="Configurar personalidad"
              onClick={() => navigateTo(`/settings/${d.id}/brain`)}
              style={{
                width: 28, height: 28, borderRadius: 8,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'transparent', border: '1px solid var(--border)',
                color: 'var(--violet-lt)', cursor: 'pointer', transition: 'all 150ms',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(124,58,237,0.15)'; e.currentTarget.style.borderColor = 'var(--violet)' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'var(--border)' }}
            >
              <Brain size={13} />
            </button>

            {/* Activate */}
            {!d.is_active && (
              <button
                title="Activar DUCAP"
                onClick={() => handleActivate(d.id)}
                disabled={loadingId === d.id}
                style={{
                  width: 28, height: 28, borderRadius: 8,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'transparent', border: '1px solid var(--border)',
                  color: 'var(--active)', cursor: 'pointer', transition: 'all 150ms',
                  opacity: loadingId === d.id ? 0.5 : 1,
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'var(--active-bg)'; e.currentTarget.style.borderColor = 'var(--active-border)' }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'var(--border)' }}
              >
                <Zap size={13} />
              </button>
            )}

            {/* Delete */}
            {confirmDelete === d.id ? (
              <button
                onClick={() => handleDelete(d.id)}
                disabled={deletingId === d.id}
                style={{
                  padding: '2px 8px', borderRadius: 8, fontSize: 11,
                  background: 'var(--danger-bg)', border: '1px solid rgba(248,113,113,0.3)',
                  color: 'var(--danger)', cursor: 'pointer', transition: 'all 150ms',
                  opacity: deletingId === d.id ? 0.5 : 1,
                }}
                onMouseLeave={() => setConfirmDelete(null)}
              >
                ¿Confirmar?
              </button>
            ) : (
              <button
                title="Eliminar"
                onClick={() => setConfirmDelete(d.id)}
                style={{
                  width: 28, height: 28, borderRadius: 8,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'transparent', border: '1px solid var(--border)',
                  color: 'var(--text-lo)', cursor: 'pointer', transition: 'all 150ms',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'var(--danger-bg)'; e.currentTarget.style.borderColor = 'rgba(248,113,113,0.3)'; e.currentTarget.style.color = 'var(--danger)' }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-lo)' }}
              >
                <Trash2 size={13} />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
