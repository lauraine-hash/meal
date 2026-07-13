import { useEffect, useState, useCallback } from "react";
import Sidebar from "../components/Sidebar";
import TopNavbar from "../components/TopNavbar";
import ChatWindow from "../components/ChatWindow";
import MobileMoneyModal from "../components/MobileMoneyModal";

import {
  getChatMessages,
  sendChatMessage,
  deleteChatMessage,
  clearChat,
  getAiSubscriptionStatus,
  createAiCheckoutSession,
} from "../services/api";

const AIAssistant = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [subscription, setSubscription] = useState(null);
  const [paywall, setPaywall] = useState(null); // { message, price } when blocked
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentNotice, setPaymentNotice] = useState(null);

  const refreshMessages = useCallback(async () => {
    try {
      const res = await getChatMessages();
      const data = res?.data;
      setMessages(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch error:", error);
      setMessages([]);
    }
  }, []);

  const refreshSubscription = useCallback(async () => {
    try {
      const res = await getAiSubscriptionStatus();
      setSubscription(res?.data || null);
    } catch (error) {
      console.error(error);
    }
  }, []);

  useEffect(() => {
    refreshMessages();
    refreshSubscription();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSend = async (message) => {
    try {
      setLoading(true);
      setPaywall(null);

      await sendChatMessage(message);
      await refreshMessages();
      await refreshSubscription();
    } catch (error) {
      if (error?.response?.status === 402) {
        setPaywall(error.response.data);
      } else {
        console.error(error);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteChatMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
    } catch (error) {
      console.error(error);
    }
  };

  const handleClearChat = async () => {
    if (!window.confirm("Clear your entire conversation? This can't be undone.")) return;
    try {
      await clearChat();
      setMessages([]);
    } catch (error) {
      console.error(error);
    }
  };

  const handlePaymentSuccess = async () => {
    setShowPaymentModal(false);
    await refreshSubscription();
    setPaywall(null);
    setPaymentNotice({ type: "success", text: "Subscription active! Enjoy unlimited access." });
  };

  return (
    <div className="d-flex">
      <Sidebar />

      <div className="flex-grow-1" style={{ marginLeft: "260px" }}>
        <TopNavbar />

        <div className="container p-4">
          <div style={{ maxWidth: 760, margin: "0 auto" }} className="fade-in">
            <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
              <div>
                <span className="eyebrow mb-1 d-block">Ask me anything about food</span>
                <h2 className="page-title mb-1">AI Nutritionist</h2>
                <p className="text-muted mb-0" style={{ fontSize: 13.5, maxWidth: 460 }}>
                  Tell me your location, budget, health condition, and goal, and I'll
                  put together a full day of meals that fit — breakfast, lunch, dinner,
                  and snacks.
                </p>
              </div>

              <div className="d-flex align-items-center gap-2 flex-shrink-0">
                {subscription?.isSubscribed && (
                  <span className="pot-status pot-status--done">
                    Unlimited — renews {new Date(subscription.expiresAt).toLocaleDateString()}
                  </span>
                )}
                {messages.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-outline-soft btn-sm"
                    onClick={handleClearChat}
                  >
                    <i className="bi bi-trash3 me-1" aria-hidden="true"></i>Clear chat
                  </button>
                )}
              </div>
            </div>

            {paymentNotice && (
              <div
                className="mb-3 d-flex align-items-center gap-2 fade-in"
                style={{
                  padding: "12px 16px", borderRadius: "var(--radius-sm)", fontSize: 14,
                  background: paymentNotice.type === "success" ? "var(--cassava-soft)" : "var(--danger-soft)",
                  color: paymentNotice.type === "success" ? "var(--cassava)" : "var(--danger)",
                }}
              >
                <i className="bi bi-check-circle-fill" aria-hidden="true"></i>
                {paymentNotice.text}
              </div>
            )}

            {paywall ? (
              <div className="card-soft text-center fade-in" style={{ padding: 40 }}>
                <div className="icon-badge mx-auto" style={{ borderRadius: "50%", width: 56, height: 56, background: "var(--cassava-soft)", color: "var(--cassava)" }}>
                  <i className="bi bi-lock-fill" aria-hidden="true"></i>
                </div>
                <h4 style={{ marginBottom: 10 }}>You've reached your free question limit</h4>
                <p className="text-muted mb-4" style={{ maxWidth: 420, margin: "0 auto 24px" }}>
                  {paywall.message}
                </p>

                <button
                  className="btn btn-pepper btn-ripple"
                  style={{ padding: "12px 28px", fontSize: 15 }}
                  onClick={() => setShowPaymentModal(true)}
                >
                  <i className="bi bi-phone me-2" aria-hidden="true"></i>Subscribe — {paywall.price} FCFA (Mobile Money)
                </button>

                <p className="text-muted mt-3 mb-0" style={{ fontSize: 12.5 }}>
                  You'll get a payment prompt on your phone. Your subscription activates
                  automatically once you confirm with your Mobile Money PIN.
                </p>
              </div>
            ) : (
              <ChatWindow messages={messages} loading={loading} onSend={handleSend} onDelete={handleDelete} />
            )}

            {showPaymentModal && (
              <MobileMoneyModal
                title="Subscribe to AI Nutritionist"
                amountLabel={`${paywall?.price || 5000} FCFA / month`}
                startCheckout={createAiCheckoutSession}
                onSuccess={handlePaymentSuccess}
                onClose={() => setShowPaymentModal(false)}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
