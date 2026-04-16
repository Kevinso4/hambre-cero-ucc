import * as Crypto from 'expo-crypto';

export async function hashPassword(plainText) {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    plainText
  );
}
