import nacl from 'tweetnacl';
import { decodeUTF8, encodeUTF8, encodeBase64, decodeBase64 } from 'tweetnacl-util';

export function generateChatKeyPair() {
  return nacl.box.keyPair();
}

export function encryptMessage(
  message: string,
  nonce: Uint8Array,
  theirPublicKey: Uint8Array,
  mySecretKey: Uint8Array
): string {
  const messageUint8 = decodeUTF8(message);
  const encrypted = nacl.box(messageUint8, nonce, theirPublicKey, mySecretKey);
  return encodeBase64(encrypted);
}

export function decryptMessage(
  ciphertext: string,
  nonce: Uint8Array,
  theirPublicKey: Uint8Array,
  mySecretKey: Uint8Array
): string | null {
  const ciphertextUint8 = decodeBase64(ciphertext);
  const decrypted = nacl.box.open(ciphertextUint8, nonce, theirPublicKey, mySecretKey);
  if (!decrypted) return null;
  return encodeUTF8(decrypted);
}

export function encryptSymmetric(message: string, key: Uint8Array, nonce: Uint8Array): string {
  const messageUint8 = decodeUTF8(message);
  const encrypted = nacl.secretbox(messageUint8, nonce, key);
  return encodeBase64(encrypted);
}

export function decryptSymmetric(ciphertext: string, key: Uint8Array, nonce: Uint8Array): string | null {
  const ciphertextUint8 = decodeBase64(ciphertext);
  const decrypted = nacl.secretbox.open(ciphertextUint8, nonce, key);
  if (!decrypted) return null;
  return encodeUTF8(decrypted);
}

export function generateNonce(): Uint8Array {
  return nacl.randomBytes(nacl.secretbox.nonceLength);
}

export function generateSymmetricKey(): Uint8Array {
  return nacl.randomBytes(nacl.secretbox.keyLength);
}
