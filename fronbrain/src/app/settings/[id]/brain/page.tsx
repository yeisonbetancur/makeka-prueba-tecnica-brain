"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { api, ToneConfig, Ducap } from "@/lib/api";
import { BrainSVG } from "@/components/BrainSVG";
import { Button } from "@/components/Button";
import { ArrowLeft, Save, Check } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { NeuronBackground } from "@/components/NeuronBackground";

const PERSONALITIES = [
  "profesional",
  "amigable",
  "enérgico",
  "empático",
  "directo",
  "entusiasta",
  "consultivo",
];

export default function BrainPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [ducap, setDucap] = useState<Ducap | null>(null);
  const [tone, setTone] = useState<ToneConfig | null>(null);
  const [formality, setFormality] = useState<"formal" | "neutral" | "casual">(
    "neutral",
  );
  const [personality, setPersonality] = useState("profesional");
  const [customPersonality, setCustomPersonality] = useState("");
  const [language, setLanguage] = useState("es");
  const [extra, setExtra] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

   const navigateTo = (path: string) => {
  if (!document.startViewTransition) {
    router.push(path)
    return
  }
  document.startViewTransition(() => {
    router.push(path)
  })
}

  useEffect(() => {
    const load = async () => {
      try {
        const [d, t] = await Promise.all([
          api.ducaps.get(id),
          api.tone.get(id),
        ]);
        setDucap(d);
        setTone(t);
        setFormality(t.formality);
        setPersonality(
          PERSONALITIES.includes(t.personality) ? t.personality : "custom",
        );
        if (!PERSONALITIES.includes(t.personality))
          setCustomPersonality(t.personality);
        setLanguage(t.language);
        setExtra(t.extra_instructions || "");
      } catch (e: any) {
        setError(e.message);
      }
    };
    load();
  }, [id]);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current && extra) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height =
        textareaRef.current.scrollHeight + "px";
    }
  }, [tone]); // ← depende de tone, no de extra

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const resolvedPersonality =
        personality === "custom" ? customPersonality : personality;
      await api.tone.update(id, {
        formality,
        personality: resolvedPersonality,
        language,
        extra_instructions: extra,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const formalityOptions: {
    value: "formal" | "neutral" | "casual";
    label: string;
    desc: string;
  }[] = [
    { value: "formal", label: "Formal", desc: "Profesional y estructurado" },
    { value: "neutral", label: "Neutral", desc: "Accesible y claro" },
    { value: "casual", label: "Casual", desc: "Cercano y conversacional" },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--bg)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <NeuronBackground />
      <div style={{ position: "relative", zIndex: 1 }}>
        {/* Header */}
        <header
          style={{
            borderBottom: "1px solid var(--border)",
            background: "var(--bg)",
            backdropFilter: "blur(12px)",
            position: "sticky",
            top: 0,
            zIndex: 40,
          }}
        >
          <div
            style={{
              maxWidth: 760,
              margin: "0 auto",
              padding: "0 24px",
              height: 60,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <button
              onClick={() => navigateTo("/settings")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                color: "var(--text-md)",
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: 13,
                transition: "color 150ms",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.color = "var(--text-hi)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.color = "var(--text-md)")
              }
            >
              <ArrowLeft size={15} />
              Volver a ajustes
            </button>
            <ThemeToggle></ThemeToggle>
            <div style={{ fontSize: 13, color: "var(--text-lo)" }}>
              {ducap?.company_name && (
                <span style={{ color: "var(--text-md)" }}>
                  {ducap.company_name}
                </span>
              )}
            </div>
          </div>
        </header>

        <main
          style={{
            maxWidth: 760,
            margin: "0 auto",
            padding: "0 24px 64px",
            width: "100%",
          }}
        >
          {/* Brain hero section */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              padding: "48px 0 32px",
              position: "relative",
            }}
          >
            {/* Ambient glow behind brain */}
            <div
              style={{
                position: "absolute",
                top: 40,
                left: "50%",
                transform: "translateX(-50%)",
                width: 320,
                height: 280,
                background:
                  "radial-gradient(ellipse at 50% 20%, rgba(239,68,68,0.08) 0%, rgba(124,58,237,0.06) 50%, transparent 75%)",
                pointerEvents: "none",
                filter: "blur(20px)",
              }}
            />

            <BrainSVG />

            <div style={{ textAlign: "center", marginTop: 20 }}>
              <p
                style={{
                  fontSize: 10,
                  letterSpacing: "0.14em",
                  color: "var(--text-lo)",
                  textTransform: "uppercase",
                  marginBottom: 6,
                }}
              >
                configuración de tono
              </p>
              <h1
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 26,
                  fontWeight: 700,
                  color: "var(--text-hi)",
                  letterSpacing: "-0.02em",
                }}
              >
                The Brain
              </h1>
              {ducap && (
                <p
                  style={{
                    fontSize: 13,
                    color: "var(--text-md)",
                    marginTop: 4,
                  }}
                >
                  {ducap.product_name}
                </p>
              )}
            </div>
          </div>

          {/* Divider */}
          <div
            style={{
              height: 1,
              background:
                "linear-gradient(90deg, transparent, var(--border), transparent)",
              marginBottom: 40,
            }}
          />

          {error && (
            <div
              style={{
                background: "var(--danger-bg)",
                border: "1px solid rgba(248,113,113,0.2)",
                borderRadius: "var(--radius-md)",
                padding: "12px 16px",
                marginBottom: 24,
                fontSize: 13,
                color: "var(--danger)",
              }}
            >
              {error}
            </div>
          )}

          {/* Controls */}
          <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
            {/* Formality */}
            <section>
              <div style={{ marginBottom: 16 }}>
                <h2
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 14,
                    fontWeight: 600,
                    color: "var(--text-hi)",
                    marginBottom: 4,
                  }}
                >
                  Formalidad
                </h2>
                <p style={{ fontSize: 12, color: "var(--text-lo)" }}>
                  ¿Qué tan formal debe sonar tu agente?
                </p>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: 10,
                }}
              >
                {formalityOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setFormality(opt.value)}
                    style={{
                      padding: "14px 16px",
                      borderRadius: "var(--radius-md)",
                      border:
                        formality === opt.value
                          ? "1px solid var(--violet)"
                          : "1px solid var(--border)",
                      background:
                        formality === opt.value
                          ? "rgba(124,58,237,0.12)"
                          : "var(--surface)",
                      cursor: "pointer",
                      textAlign: "left",
                      transition: "all 150ms",
                    }}
                    onMouseEnter={(e) => {
                      if (formality !== opt.value)
                        e.currentTarget.style.borderColor = "var(--border-md)";
                    }}
                    onMouseLeave={(e) => {
                      if (formality !== opt.value)
                        e.currentTarget.style.borderColor = "var(--border)";
                    }}
                  >
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color:
                          formality === opt.value
                            ? "var(--violet-lt)"
                            : "var(--text-hi)",
                        marginBottom: 3,
                      }}
                    >
                      {opt.label}
                    </div>
                    <div style={{ fontSize: 11, color: "var(--text-lo)" }}>
                      {opt.desc}
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Personality */}
            <section>
              <div style={{ marginBottom: 16 }}>
                <h2
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 14,
                    fontWeight: 600,
                    color: "var(--text-hi)",
                    marginBottom: 4,
                  }}
                >
                  Personalidad
                </h2>
                <p style={{ fontSize: 12, color: "var(--text-lo)" }}>
                  El carácter principal de tu agente
                </p>
              </div>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 8,
                  marginBottom: 12,
                }}
              >
                {PERSONALITIES.map((p) => (
                  <button
                    key={p}
                    onClick={() => setPersonality(p)}
                    style={{
                      padding: "6px 14px",
                      borderRadius: 999,
                      border:
                        personality === p
                          ? "1px solid var(--violet)"
                          : "1px solid var(--border)",
                      background:
                        personality === p
                          ? "rgba(124,58,237,0.12)"
                          : "transparent",
                      color:
                        personality === p
                          ? "var(--violet-lt)"
                          : "var(--text-md)",
                      fontSize: 12,
                      fontWeight: 500,
                      cursor: "pointer",
                      transition: "all 150ms",
                      textTransform: "capitalize",
                    }}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => setPersonality("custom")}
                  style={{
                    padding: "6px 14px",
                    borderRadius: 999,
                    border:
                      personality === "custom"
                        ? "1px solid var(--violet)"
                        : "1px solid var(--border)",
                    background:
                      personality === "custom"
                        ? "rgba(124,58,237,0.12)"
                        : "transparent",
                    color:
                      personality === "custom"
                        ? "var(--violet-lt)"
                        : "var(--text-lo)",
                    fontSize: 12,
                    cursor: "pointer",
                    transition: "all 150ms",
                  }}
                >
                  + personalizado
                </button>
              </div>
              {personality === "custom" && (
                <input
                  value={customPersonality}
                  onChange={(e) => setCustomPersonality(e.target.value)}
                  placeholder="Describe la personalidad de tu agente..."
                  style={{
                    width: "100%",
                    background: "var(--surface2)",
                    border: "1px solid var(--border)",
                    borderRadius: "var(--radius-md)",
                    padding: "10px 14px",
                    color: "var(--text-hi)",
                    fontSize: 13,
                    outline: "none",
                    fontFamily: "var(--font-body)",
                    transition: "border-color 150ms",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "var(--violet)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "var(--border)";
                  }}
                />
              )}
            </section>

            {/* Language */}
            <section>
              <div style={{ marginBottom: 16 }}>
                <h2
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 14,
                    fontWeight: 600,
                    color: "var(--text-hi)",
                    marginBottom: 4,
                  }}
                >
                  Idioma
                </h2>
                <p style={{ fontSize: 12, color: "var(--text-lo)" }}>
                  Idioma principal del agente
                </p>
              </div>
              <div
                style={{
                  display: "flex",
                  gap: 0,
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius-md)",
                  overflow: "hidden",
                  width: "fit-content",
                }}
              >
                {[
                  { value: "es", label: "🇨🇴 Español" },
                  { value: "en", label: "🇺🇸 English" },
                ].map((lang, i) => (
                  <button
                    key={lang.value}
                    onClick={() => setLanguage(lang.value)}
                    style={{
                      padding: "10px 24px",
                      fontSize: 13,
                      fontWeight: 500,
                      background:
                        language === lang.value
                          ? "rgba(124,58,237,0.15)"
                          : "transparent",
                      color:
                        language === lang.value
                          ? "var(--violet-lt)"
                          : "var(--text-md)",
                      border: "none",
                      borderLeft: i > 0 ? "1px solid var(--border)" : "none",
                      cursor: "pointer",
                      transition: "all 150ms",
                    }}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Extra instructions */}
            <section>
              <div style={{ marginBottom: 16 }}>
                <h2
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 14,
                    fontWeight: 600,
                    color: "var(--text-hi)",
                    marginBottom: 4,
                  }}
                >
                  Instrucciones adicionales
                </h2>
                <p style={{ fontSize: 12, color: "var(--text-lo)" }}>
                  Cualquier comportamiento específico que quieras definir
                </p>
              </div>
              <textarea
                ref={textareaRef}
                value={extra}
                onChange={(e) => {
                  setExtra(e.target.value);
                  e.target.style.height = "auto";
                  e.target.style.height = e.target.scrollHeight + "px";
                }}
                placeholder="Ej: Siempre termina con una pregunta de cierre..."
                style={{
                  width: "100%",
                  background: "var(--surface2)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius-md)",
                  padding: "12px 14px",
                  color: "var(--text-hi)",
                  fontSize: 13,
                  outline: "none",
                  fontFamily: "var(--font-body)",
                  resize: "none",
                  lineHeight: 1.6,
                  transition: "border-color 150ms",
                  overflow: "hidden",
                  minHeight: "96px", // ← en lugar de rows={4}
                  height: "auto", // ← base siempre en auto
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "var(--violet)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "var(--border)";
                }}
              />
            </section>

            {/* Save button */}
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <Button
                variant="cta"
                size="md"
                onClick={handleSave}
                disabled={saving}
                style={{ minWidth: 140 }}
              >
                {saved ? (
                  <>
                    <Check size={15} /> Guardado
                  </>
                ) : saving ? (
                  "Guardando..."
                ) : (
                  <>
                    <Save size={15} /> Guardar cambios
                  </>
                )}
              </Button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
