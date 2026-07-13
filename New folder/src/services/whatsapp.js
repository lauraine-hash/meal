// Admin's WhatsApp number for discussing restaurant owner requests before
// approval. Stored with the country code, no leading +, per wa.me's format.
export const ADMIN_WHATSAPP_NUMBER = "237656815083";

// Builds a wa.me link that opens a chat pre-filled with a message, so
// whoever opens it (customer or admin) lands straight in the right
// conversation with context already visible - no typing needed.
export function buildWhatsAppLink(phoneNumber, message) {
  const digitsOnly = String(phoneNumber || "").replace(/\D/g, "");
  const encodedMessage = encodeURIComponent(message || "");
  return `https://wa.me/${digitsOnly}${encodedMessage ? `?text=${encodedMessage}` : ""}`;
}

// Message the customer sends to the admin after submitting an owner request.
export function ownerRequestCustomerMessage({ username, restaurantName, phone }) {
  return (
    `Hi, I'm ${username || "a customer"} and I just submitted a request to become a restaurant owner ` +
    `for "${restaurantName}" on the app. My contact number is ${phone}. ` +
    `I'd like to discuss it before it gets approved.`
  );
}

// Message the admin can send to the requester (pre-filled when the admin
// taps "Chat" from the Owner Requests tab), so the requester immediately
// knows who's messaging them and why.
export function ownerRequestAdminMessage({ username, restaurantName }) {
  return (
    `Hi ${username || "there"}, this is the admin from the app. ` +
    `I'm reaching out about your request to register "${restaurantName}" as a restaurant owner. ` +
    `Do you have a few minutes to talk it through?`
  );
}

// Message the admin can send to a restaurant owner when paying out their
// share of collected orders (settlement flow). Sent from the admin's own
// WhatsApp, using the owner's phone number as the chat target.
export function settlementPayoutMessage({ ownerName, restaurantName, amount, orderCount }) {
  const formattedAmount = Number(amount || 0).toLocaleString();
  return (
    `Hi ${ownerName || "there"}, this is the admin from the app. ` +
    `I'm sending you ${formattedAmount} FCFA now for ${orderCount} order${orderCount === 1 ? "" : "s"} ` +
    `from "${restaurantName}". Let me know once you've received it.`
  );
}
