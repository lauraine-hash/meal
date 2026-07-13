import { useEffect, useRef, useState } from "react";

const SUGGESTED_PROMPTS = [
  "Plan my meals for today — I'll share my budget and goal",
  "I have diabetes, help me plan low-sugar meals",
  "I want to lose weight on a tight budget",
  "What's a balanced breakfast using local foods?",
];

function formatTime(timestamp) {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

const ChatWindow = ({ messages, onSend, onDelete, loading }) => {
  const [message, setMessage] = useState("");
  const [hoveredId, setHoveredId] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim() || loading) return;
    onSend(message.trim());
    setMessage("");
  };

  const handlePromptClick = (prompt) => {
    if (loading) return;
    onSend(prompt);
  };

  return (
    <div className="card-soft" style={{ padding: 0, overflow: "hidden", borderRadius: "var(--radius-lg)" }}>
      {/* DISCLAIMER STRIP */}
      <div
        className="d-flex align-items-center gap-2"
        style={{
          padding: "10px 18px",
          background: "var(--cassava-soft)",
          color: "var(--cassava)",
          fontSize: 12.5,
          fontWeight: 500,
          borderBottom: "1px solid var(--line)",
        }}
      >
        <i className="bi bi-info-circle" aria-hidden="true"></i>
        General nutrition guidance only - not a substitute for advice from a doctor or registered dietitian.
      </div>

      {/* MESSAGES */}
      <div
        ref={scrollRef}
        className="p-3"
        style={{
          height: "560px",
          overflowY: "auto",
          background: "var(--canvas-soft)",
        }}
      >
        {messages.length === 0 ? (
          <div className="d-flex flex-column align-items-center justify-content-center h-100 text-center px-3 fade-in">
            <div className="icon-badge" style={{ background: "var(--cassava)", color: "#fff", width: 56, height: 56 }}>
              <i className="bi bi-heart-pulse" aria-hidden="true"></i>
            </div>
            <p className="fw-semibold mb-1" style={{ fontSize: 15 }}>Let's build your meal plan</p>
            <p className="text-muted mb-3" style={{ fontSize: 13.5, maxWidth: 360 }}>
              Share your location, budget, health condition, and goal, and I'll put
              together breakfast, lunch, dinner, and snacks that fit — with a reason
              for each pick.
            </p>

            <div className="d-flex flex-wrap justify-content-center gap-2" style={{ maxWidth: 480 }}>
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="btn btn-outline-soft btn-sm"
                  style={{ background: "#fff" }}
                  onClick={() => handlePromptClick(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg) => {
              const isUser = msg.sender === "user";
              return (
                <div
                  key={msg.id}
                  className={`d-flex mb-3 fade-in ${isUser ? "justify-content-end" : "justify-content-start"}`}
                  onMouseEnter={() => setHoveredId(msg.id)}
                  onMouseLeave={() => setHoveredId((prev) => (prev === msg.id ? null : prev))}
                >
                  {!isUser && (
                    <div
                      className="icon-badge"
                      style={{
                        width: 30, height: 30, flexShrink: 0, borderRadius: "50%",
                        background: "var(--cassava)", color: "#fff", fontSize: 14, marginRight: 8, marginBottom: 0,
                      }}
                      aria-hidden="true"
                    >
                      <i className="bi bi-heart-pulse"></i>
                    </div>
                  )}

                  <div style={{ maxWidth: "80%" }}>
                    <div
                      className="p-3"
                      style={{
                        borderRadius: "var(--radius-md)",
                        background: isUser ? "var(--pepper-dark)" : "#fff",
                        color: isUser ? "#fff" : "var(--ink)",
                        border: isUser ? "none" : "1px solid var(--line)",
                        boxShadow: isUser ? "var(--shadow-sm)" : "none",
                        whiteSpace: "pre-line",
                        fontSize: 14.5,
                      }}
                    >
                      {msg.message}
                    </div>

                    <div
                      className={`d-flex align-items-center gap-2 mt-1 ${isUser ? "justify-content-end" : "justify-content-start"}`}
                      style={{ fontSize: 11, color: "var(--muted)" }}
                    >
                      {msg.created_at && <span>{formatTime(msg.created_at)}</span>}
                      {onDelete && hoveredId === msg.id && (
                        <button
                          type="button"
                          onClick={() => onDelete(msg.id)}
                          className="btn p-0"
                          style={{ fontSize: 11, color: "var(--muted)", lineHeight: 1, background: "none", border: "none" }}
                          title="Delete message"
                          aria-label="Delete message"
                        >
                          <i className="bi bi-trash3" aria-hidden="true"></i>
                        </button>
                      )}
                    </div>
                  </div>

                  {isUser && (
                    <div
                      className="icon-badge"
                      style={{
                        width: 30, height: 30, flexShrink: 0, borderRadius: "50%",
                        background: "var(--aubergine)", color: "#fff", fontSize: 13, fontWeight: 700,
                        marginLeft: 8, marginBottom: 0, fontFamily: "var(--font-display)",
                      }}
                      aria-hidden="true"
                    >
                      {(JSON.parse(localStorage.getItem("user") || "{}")?.username || "U").charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="d-flex justify-content-start mb-3 fade-in">
                <div
                  className="icon-badge"
                  style={{
                    width: 30, height: 30, flexShrink: 0, borderRadius: "50%",
                    background: "var(--cassava)", color: "#fff", fontSize: 14, marginRight: 8, marginBottom: 0,
                  }}
                  aria-hidden="true"
                >
                  <i className="bi bi-heart-pulse"></i>
                </div>
                <div
                  className="p-3 d-flex gap-1 align-items-center"
                  style={{ borderRadius: "var(--radius-md)", background: "#fff", border: "1px solid var(--line)" }}
                  aria-label="AI is typing"
                >
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* INPUT */}
      <div className="p-3" style={{ background: "#fff", borderTop: "1px solid var(--line)" }}>
        <form onSubmit={handleSubmit} className="d-flex gap-2">
          <input
            type="text"
            className="form-control"
            placeholder="Ask about a meal, ingredient, or nutrition goal..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={loading}
            aria-label="Message the AI nutritionist"
          />

          <button className="btn btn-pepper btn-ripple" disabled={loading || !message.trim()}>
            {loading ? "Sending..." : "Send"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatWindow;
