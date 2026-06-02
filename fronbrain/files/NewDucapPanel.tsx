'use client'
import { useEffect, useState } from 'react'
import { api, QAPair } from '@/lib/api'
import { Button } from '@/components/Button'
import { X, ChevronRight } from 'lucide-react'

interface Props {
  open: boolean
  onClose: () => void
  onCreated: () => void
}

export function NewDucapPanel({ open, onClose, onCreated }: Props) {
  const [step, setStep] = useState<'meta' | 'qa'>('meta')
  const [template, setTemplate] = useState<QAPair[]>([])
  const [answers, setAnswers] = useState<string[]>([])
  const [companyName, setCompanyName] = useState('')
  const [productName, setProductName] = useState('')
  const [kbName, setKbName] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open && template.length === 0) {
      api.ducaps.getTemplate().then(res => {
        setTemplate(res.qa_pairs)
        setAnswers(res.qa_pairs.map(() => ''))
      })
    }
  }, [open])

  const reset = () => {
    setStep('meta')
    setCompanyName('')
    setProductName('')
    setKbName('')
    setAnswers(template.map(() => ''))
    setError(null)
  }

  const handleClose = () => {
    reset()
    onClose()
  }

  const handleSave = async () => {
    setError(null)
    setSaving(true)
    try {
      const qa_pairs = template.map((t, i) => ({ question: t.question, answer: answers[i] || '' }))
      await api.ducaps.create({ company_name: companyName, product_name: productName, knowledge_base_name: kbName, qa_pairs })
      reset()
      onCreated()
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  const inputStyle = {
    width: '100%',
    background: 'var(--surface2)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '10px 14px',
    color: 'var(--text-hi)',
    fontSize: 13,
    outline: 'none',
    transition: 'border-color 150ms',
    fontFamily: 'var(--font-body)',
  }

  const labelStyle = {
    display: 'block',
    fontSize: 11,
    fontWeight: 500,
    color: 'var(--text-lo)',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.08em',
    marginBottom: 6,
  }

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={handleClose}
        style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          zIndex: 49, opacity: open ? 1 : 0,
          pointerEvents: open ? 'all' : 'none',
          transition: 'opacity 200ms',
          backdropFilter: 'blur(4px)',
        }}
      />

      {/* Panel */}
      <div style={{
        position: 'fixed', top: 0, right: 0, bottom: 0,
        width: 480, background: 'var(--surface)',
        borderLeft: '1px solid var(--border)',
        zIndex: 50, display: 'flex', flexDirection: 'column',
        transform: open ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 280ms cubic-bezier(0.4,0,0.2,1)',
      }}>

        {/* Panel header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 600, color: 'var(--text-hi)' }}>
              Nuevo DUCAP
            </h2>
            <p style={{ fontSize: 12, color: 'var(--text-lo)', marginTop: 2 }}>
              {step === 'meta' ? 'Paso 1 de 2 — Información general' : 'Paso 2 de 2 — Base de conocimiento'}
            </p>
          </div>
          <button onClick={handleClose} style={{ background: 'none', border: 'none', color: 'var(--text-lo)', cursor: 'pointer', padding: 4 }}>
            <X size={18} />
          </button>
        </div>

        {/* Steps indicator */}
        <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid var(--border)' }}>
          {['General', 'Conocimiento'].map((s, i) => {
            const active = (i === 0 && step === 'meta') || (i === 1 && step === 'qa')
            return (
              <div key={s} style={{
                flex: 1, padding: '8px 0', textAlign: 'center', fontSize: 12,
                color: active ? 'var(--violet-lt)' : 'var(--text-lo)',
                borderBottom: active ? '2px solid var(--violet)' : '2px solid transparent',
                transition: 'all 150ms',
              }}>
                {s}
              </div>
            )
          })}
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          {step === 'meta' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <label style={labelStyle}>Nombre de la empresa</label>
                <input
                  style={inputStyle}
                  value={companyName}
                  onChange={e => setCompanyName(e.target.value)}
                  placeholder="Ej. Fruver Rey del Ahorro"
                  onFocus={e => { e.target.style.borderColor = 'var(--violet)' }}
                  onBlur={e => { e.target.style.borderColor = 'var(--border)' }}
                />
              </div>
              <div>
                <label style={labelStyle}>Nombre del producto / servicio</label>
                <input
                  style={inputStyle}
                  value={productName}
                  onChange={e => setProductName(e.target.value)}
                  placeholder="Ej. Frutas y verduras frescas"
                  onFocus={e => { e.target.style.borderColor = 'var(--violet)' }}
                  onBlur={e => { e.target.style.borderColor = 'var(--border)' }}
                />
              </div>
              <div>
                <label style={labelStyle}>Nombre de la base de conocimiento</label>
                <input
                  style={inputStyle}
                  value={kbName}
                  onChange={e => setKbName(e.target.value)}
                  placeholder="Ej. Fruver Rey del Ahorro KB"
                  onFocus={e => { e.target.style.borderColor = 'var(--violet)' }}
                  onBlur={e => { e.target.style.borderColor = 'var(--border)' }}
                />
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {template.map((item, i) => (
                <div key={i}>
                  <label style={labelStyle}>{item.question}</label>
                  <textarea
                    style={{ ...inputStyle, resize: 'vertical', minHeight: 72, lineHeight: 1.6 }}
                    value={answers[i] || ''}
                    onChange={e => {
                      const next = [...answers]
                      next[i] = e.target.value
                      setAnswers(next)
                    }}
                    placeholder="Tu respuesta..."
                    onFocus={e => { e.target.style.borderColor = 'var(--violet)' }}
                    onBlur={e => { e.target.style.borderColor = 'var(--border)' }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
          {error && <p style={{ fontSize: 12, color: 'var(--danger)', flex: 1 }}>{error}</p>}
          <div style={{ display: 'flex', gap: 10, marginLeft: 'auto' }}>
            <Button variant="ghost" size="sm" onClick={step === 'meta' ? handleClose : () => setStep('meta')}>
              {step === 'meta' ? 'Cancelar' : 'Atrás'}
            </Button>
            {step === 'meta' ? (
              <Button
                variant="primary" size="sm"
                disabled={!companyName.trim() || !productName.trim() || !kbName.trim()}
                onClick={() => setStep('qa')}
              >
                Continuar <ChevronRight size={14} />
              </Button>
            ) : (
              <Button variant="primary" size="sm" disabled={saving} onClick={handleSave}>
                {saving ? 'Guardando...' : 'Crear DUCAP'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
