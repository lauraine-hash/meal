const crypto = require("crypto");

// Encrypts/decrypts restaurant-owned CamPay credentials before they touch
// the database. These are real secrets (a restaurant's own CamPay
// password) - never store them in plain text, even in a demo/simulation
// build, since this code path is exactly what goes live unchanged when
// CAMPAY_SIMULATE is turned off.
//
// Uses AES-256-GCM: a symmetric cipher with a built-in authentication
// tag, so tampering with the stored ciphertext is detected (decrypt
// throws) rather than silently returning garbage.
const ALGORITHM = "aes-256-gcm";

function getKey() {
  const raw = process.env.CREDENTIAL_ENCRYPTION_KEY;

  if (!raw) {
    throw new Error(
      "CREDENTIAL_ENCRYPTION_KEY is not set in .env - required to store/read restaurant CamPay credentials. " +
      "Generate one with: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\""
    );
  }

  const key = Buffer.from(raw, "hex");

  if (key.length !== 32) {
    throw new Error("CREDENTIAL_ENCRYPTION_KEY must be a 32-byte value, hex-encoded (64 hex characters).");
  }

  return key;
}

// Returns a single string safe to store in one TEXT column:
// "iv:authTag:ciphertext", each hex-encoded.
function encrypt(plainText) {
  const key = getKey();
  const iv = crypto.randomBytes(12); // 96-bit IV, standard for GCM
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  const encrypted = Buffer.concat([cipher.update(String(plainText), "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
}

function decrypt(stored) {
  const key = getKey();
  const [ivHex, authTagHex, encryptedHex] = String(stored).split(":");

  if (!ivHex || !authTagHex || !encryptedHex) {
    throw new Error("Malformed encrypted credential - expected 'iv:authTag:ciphertext' format.");
  }

  const decipher = crypto.createDecipheriv(ALGORITHM, key, Buffer.from(ivHex, "hex"));
  decipher.setAuthTag(Buffer.from(authTagHex, "hex"));

  const decrypted = Buffer.concat([decipher.update(Buffer.from(encryptedHex, "hex")), decipher.final()]);
  return decrypted.toString("utf8");
}

module.exports = { encrypt, decrypt };
