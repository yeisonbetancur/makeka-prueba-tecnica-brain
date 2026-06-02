"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api, Ducap, ChatMessage, streamChat } from "@/lib/api";
import { Settings, Send, Zap } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import ReactMarkdown from "react-markdown";

export default function ChatPage() {
  const router = useRouter();
  const [ducap, setDucap] = useState<Ducap | null>(null);
  const [loadingDucap, setLoadingDucap] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messagesRef = useRef<ChatMessage[]>([]);

  const navigateTo = (path: string) => {
    if (!document.startViewTransition) {
      router.push(path);
      return;
    }
    document.startViewTransition(() => {
      router.push(path);
    });
  };

  messagesRef.current = messages;

  useEffect(() => {
    api.ducaps
      .getActive()
      .then((d) => setDucap(d))
      .catch(() => setDucap(null))
      .finally(() => setLoadingDucap(false));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || streaming) return;

    setInput("");
    setError(null);

    const userMsg: ChatMessage = { role: "user", content: text };
    const next = [...messagesRef.current, userMsg];
    setMessages(next);

    const assistantMsg: ChatMessage = { role: "assistant", content: "" };
    setMessages([...next, assistantMsg]);
    setStreaming(true);

    streamChat(
      next,
      (chunk) => {
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: "assistant",
            content: updated[updated.length - 1].content + chunk,
          };
          return updated;
        });
      },
      () => setStreaming(false),
      (err) => {
        setError(err);
        setStreaming(false);
        setMessages((prev) => prev.slice(0, -1));
      },
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = Math.min(e.target.scrollHeight, 140) + "px";
  };

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "var(--bg)",
      }}
    >
      {/* Header */}
      <header
        style={{
          borderBottom: "1px solid var(--border)",
          background: "var(--bg)",
          backdropFilter: "blur(12px)",
          flexShrink: 0,
          zIndex: 40,
        }}
      >
        <div
          style={{
            maxWidth: 800,
            margin: "0 auto",
            padding: "0 20px",
            height: 60,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {loadingDucap ? (
              <span style={{ fontSize: 13, color: "var(--text-lo)" }}>
                Cargando...
              </span>
            ) : ducap ? (
              <>
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 8,
                    background: "rgba(124,58,237,0.15)",
                    border: "1px solid rgba(124,58,237,0.3)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Zap size={13} style={{ color: "var(--violet-lt)" }} />
                </div>
                <div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: "var(--text-hi)",
                      fontFamily: "var(--font-display)",
                      lineHeight: 1.2,
                    }}
                  >
                    {ducap.company_name}
                  </div>
                  <div style={{ fontSize: 11, color: "var(--text-lo)" }}>
                    {ducap.product_name}
                  </div>
                </div>
              </>
            ) : (
              <span style={{ fontSize: 13, color: "var(--amber)" }}>
                Sin DUCAP activo
              </span>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <ThemeToggle />
            <button
              onClick={() => navigateTo("/settings")}
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "transparent",
                border: "1px solid var(--border)",
                color: "var(--text-md)",
                cursor: "pointer",
                transition: "all 150ms",
              }}
              title="Configuración"
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "var(--surface2)";
                e.currentTarget.style.color = "var(--text-hi)";
                e.currentTarget.style.borderColor = "var(--border-md)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.color = "var(--text-md)";
                e.currentTarget.style.borderColor = "var(--border)";
              }}
            >
              <Settings size={15} />
            </button>
          </div>
        </div>
      </header>

      {/* Messages area */}
      <div style={{ flex: 1, overflowY: "auto", padding: "24px 20px" }}>
        <div
          style={{
            maxWidth: 800,
            margin: "0 auto",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            minHeight: "100%",
          }}
        >
          {!loadingDucap && !ducap && (
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 16,
                padding: "80px 0",
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  background: "rgba(251,191,36,0.08)",
                  border: "1px solid rgba(251,191,36,0.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Zap size={22} style={{ color: "var(--amber)" }} />
              </div>
              <div style={{ textAlign: "center" }}>
                <p
                  style={{
                    fontSize: 15,
                    fontWeight: 600,
                    color: "var(--text-hi)",
                    fontFamily: "var(--font-display)",
                    marginBottom: 6,
                  }}
                >
                  No hay DUCAP activo
                </p>
                <p
                  style={{
                    fontSize: 13,
                    color: "var(--text-lo)",
                    maxWidth: 280,
                    lineHeight: 1.6,
                  }}
                >
                  Configura un DUCAP en settings para que tu agente sepa cómo
                  responder
                </p>
              </div>
              <button
                onClick={() => router.push("/settings")}
                style={{
                  padding: "9px 20px",
                  borderRadius: "var(--radius-md)",
                  fontSize: 13,
                  fontWeight: 500,
                  background: "var(--violet)",
                  color: "#fff",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                Ir a Settings
              </button>
            </div>
          )}

          {ducap && messages.length === 0 && (
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 12,
                padding: "80px 0",
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background: "rgba(124,58,237,0.12)",
                  border: "1px solid rgba(124,58,237,0.25)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Zap size={20} style={{ color: "var(--violet-lt)" }} />
              </div>
              <div style={{ textAlign: "center" }}>
                <p
                  style={{
                    fontSize: 15,
                    fontWeight: 600,
                    color: "var(--text-hi)",
                    fontFamily: "var(--font-display)",
                    marginBottom: 6,
                  }}
                >
                  Agente listo
                </p>
                <p
                  style={{
                    fontSize: 13,
                    color: "var(--text-lo)",
                    maxWidth: 300,
                    lineHeight: 1.6,
                  }}
                >
                  Soy el agente de ventas de{" "}
                  <strong style={{ color: "var(--text-md)" }}>
                    {ducap.company_name}
                  </strong>
                  . ¿En qué puedo ayudarte?
                </p>
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
              }}
            >
              {msg.role === "user" ? (
                <div
                  style={{
                    maxWidth: "72%",
                    background: "var(--violet)",
                    color: "#fff",
                    padding: "10px 16px",
                    borderRadius: "18px 18px 4px 18px",
                    fontSize: 14,
                    lineHeight: 1.6,
                    wordBreak: "break-word",
                  }}
                >
                  {msg.content}
                </div>
              ) : (
                <div
                  style={{
                    maxWidth: "72%",
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    color: "var(--text-hi)",
                    padding: "10px 16px",
                    borderRadius: "18px 18px 18px 4px",
                    fontSize: 14,
                    lineHeight: 1.6,
                    wordBreak: "break-word",
                  }}
                >
                  <ReactMarkdown
                    components={{
                      p: ({ children }) => (
                        <p style={{ margin: "0 0 6px", lineHeight: 1.6 }}>
                          {children}
                        </p>
                      ),
                      strong: ({ children }) => (
                        <strong
                          style={{ fontWeight: 600, color: "var(--text-hi)" }}
                        >
                          {children}
                        </strong>
                      ),
                      ul: ({ children }) => (
                        <ul style={{ paddingLeft: 16, margin: "4px 0" }}>
                          {children}
                        </ul>
                      ),
                      ol: ({ children }) => (
                        <ol style={{ paddingLeft: 16, margin: "4px 0" }}>
                          {children}
                        </ol>
                      ),
                      li: ({ children }) => (
                        <li style={{ marginBottom: 3 }}>{children}</li>
                      ),
                      code: ({ children }) => (
                        <code
                          style={{
                            background: "var(--surface2)",
                            padding: "1px 6px",
                            borderRadius: 4,
                            fontSize: 12,
                            fontFamily: "monospace",
                          }}
                        >
                          {children}
                        </code>
                      ),
                    }}
                  >
                    {msg.content}
                  </ReactMarkdown>
                  {streaming && i === messages.length - 1 && (
                    <span
                      style={{
                        display: "inline-block",
                        width: 2,
                        height: 14,
                        background: "var(--violet-lt)",
                        marginLeft: 3,
                        verticalAlign: "middle",
                        animation: "blink 1s step-end infinite",
                      }}
                    />
                  )}
                </div>
              )}
            </div>
          ))}

          {error && (
            <div
              style={{
                fontSize: 12,
                color: "var(--danger)",
                textAlign: "center",
              }}
            >
              {error}
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input bar */}
      <div
        style={{
          borderTop: "1px solid var(--border)",
          background: "var(--bg)",
          backdropFilter: "blur(12px)",
          padding: "14px 20px",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            maxWidth: 800,
            margin: "0 auto",
            display: "flex",
            gap: 10,
            alignItems: "flex-end",
          }}
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            disabled={!ducap || streaming}
            placeholder={
              ducap
                ? "Escribe un mensaje... (Enter para enviar)"
                : "Activa un DUCAP para comenzar"
            }
            rows={1}
            style={{
              flex: 1,
              background: "var(--surface2)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-lg)",
              padding: "10px 16px",
              color: "var(--text-hi)",
              fontSize: 14,
              outline: "none",
              resize: "none",
              fontFamily: "var(--font-body)",
              lineHeight: 1.6,
              transition: "border-color 150ms",
              maxHeight: 140,
              opacity: !ducap ? 0.5 : 1,
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "var(--violet)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "var(--border)";
            }}
          />
          <button
            onClick={handleSend}
            disabled={!ducap || !input.trim() || streaming}
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background:
                input.trim() && ducap && !streaming
                  ? "var(--violet)"
                  : "var(--surface2)",
              border: "1px solid",
              borderColor:
                input.trim() && ducap && !streaming
                  ? "transparent"
                  : "var(--border)",
              color:
                input.trim() && ducap && !streaming ? "#fff" : "var(--text-lo)",
              cursor:
                input.trim() && ducap && !streaming ? "pointer" : "not-allowed",
              transition: "all 150ms",
            }}
          >
            <Send size={15} />
          </button>
        </div>
        <p
          style={{
            maxWidth: 800,
            margin: "6px auto 0",
            fontSize: 11,
            color: "var(--text-lo)",
            textAlign: "center",
          }}
        >
          Shift+Enter para nueva línea
        </p>
      </div>

      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
    </div>
  );
}
