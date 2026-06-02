"use client";
import { useEffect, useState } from "react";
import { api, Ducap } from "@/lib/api";
import { DucapTable } from "@/components/DucapTable";
import { NewDucapPanel } from "@/components/NewDucapPanel";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { useRouter } from "next/navigation";
import { Settings, ArrowLeft, Plus, Zap } from "lucide-react";
import { unstable_viewTransition as viewTransition } from "next/navigation";

export default function SettingsPage() {
  const router = useRouter();
  const [ducaps, setDucaps] = useState<Ducap[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const data = await api.ducaps.list();
      setDucaps(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const navigateTo = (path: string) => {
    if (!document.startViewTransition) {
      router.push(path);
      return;
    }
    document.startViewTransition(() => {
      router.push(path);
    });
  };
  useEffect(() => {
    load();
  }, []);

  const handleActivate = async (id: string) => {
    await api.ducaps.activate(id);
    await load();
  };
  const handleDelete = async (id: string) => {
    await api.ducaps.delete(id);
    await load();
  };
  const handleCreated = () => {
    setPanelOpen(false);
    load();
  };

  const activeCount = ducaps.filter((d) => d.is_active).length;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      {/* Header — surface color so it adapts to theme */}
      <header
        style={{
          borderBottom: "1px solid var(--border)",
          background: "var(--surface)",
          backdropFilter: "blur(12px)",
          position: "sticky",
          top: 0,
          zIndex: 40,
        }}
      >
        <div
          style={{
            maxWidth: 1100,
            margin: "0 auto",
            padding: "0 24px",
            height: 60,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button
              // En el onClick del botón que navega a /brain:
              onClick={() => {
                navigateTo("/");
              }}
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
              Volver al chat
            </button>
            <span style={{ color: "var(--border-md)", fontSize: 16 }}>|</span>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Settings size={15} style={{ color: "var(--violet-lt)" }} />
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 15,
                  fontWeight: 600,
                  color: "var(--text-hi)",
                }}
              >
                Mis DUCAPs
              </span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <ThemeToggle />
            <Button variant="cta" size="sm" onClick={() => setPanelOpen(true)}>
              <Plus size={14} />
              Nuevo DUCAP
            </Button>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>
        {/* Active banner */}
        {activeCount > 0 && (
          <div
            style={{
              background: "rgba(22,163,74,0.07)",
              border: "1px solid rgba(22,163,74,0.2)",
              borderRadius: 14,
              padding: "14px 20px",
              marginBottom: 28,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Zap size={15} style={{ color: "#16a34a" }} />
              <span style={{ fontSize: 13, color: "#16a34a" }}>
                {activeCount} DUCAP activo alimentando tu IA de ventas
              </span>
            </div>
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 22,
                fontWeight: 700,
                color: "#16a34a",
              }}
            >
              {activeCount}
            </span>
          </div>
        )}

        {/* Table */}
        <div
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 14,
            overflow: "hidden",
          }}
        >
          {/* Table header */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.5fr 1.2fr 140px 1fr 100px 120px",
              padding: "10px 20px",
              borderBottom: "1px solid var(--border)",
              gap: 12,
            }}
          >
            {[
              "Producto",
              "Empresa",
              "Estado",
              "Base de conocimiento",
              "Fecha",
              "Acciones",
            ].map((h) => (
              <span
                key={h}
                style={{
                  fontSize: 11,
                  fontWeight: 500,
                  color: "var(--text-lo)",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                }}
              >
                {h}
              </span>
            ))}
          </div>

          {loading ? (
            <div
              style={{
                padding: "48px 20px",
                textAlign: "center",
                color: "var(--text-lo)",
                fontSize: 13,
              }}
            >
              Cargando...
            </div>
          ) : error ? (
            <div
              style={{
                padding: "48px 20px",
                textAlign: "center",
                color: "var(--danger)",
                fontSize: 13,
              }}
            >
              {error}
            </div>
          ) : ducaps.length === 0 ? (
            <div style={{ padding: "64px 20px", textAlign: "center" }}>
              <p
                style={{
                  color: "var(--text-lo)",
                  fontSize: 13,
                  marginBottom: 16,
                }}
              >
                No tienes DUCAPs todavía
              </p>
              <Button
                variant="cta"
                size="sm"
                onClick={() => setPanelOpen(true)}
              >
                <Plus size={14} /> Crear tu primer DUCAP
              </Button>
            </div>
          ) : (
            <DucapTable
              ducaps={ducaps}
              onActivate={handleActivate}
              onDelete={handleDelete}
            />
          )}
        </div>
      </main>

      <NewDucapPanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        onCreated={handleCreated}
      />
    </div>
  );
}
