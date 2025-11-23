package com.utopiahire.backend.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.security.SecureRandom;
import java.util.Base64;

/**
 * AES-256 Encryption Service for secure file handling
 * Implements privacy-by-design for resume uploads
 */
@Slf4j
@Service
public class EncryptionService {

    private static final String ALGORITHM = "AES";
    private static final String TRANSFORMATION = "AES/CBC/PKCS5Padding";
    private static final int KEY_SIZE = 256; // AES-256
    private static final int IV_SIZE = 16; // 128 bits

    @Value("${aes.key:MySecretAESKey123456789012345678}")
    private String secretKeyString;

    /**
     * Encrypt byte array data using AES-256
     */
    public byte[] encrypt(byte[] data) throws Exception {
        log.debug("🔒 Encrypting {} bytes with AES-256", data.length);

        try {
            // Generate random IV for each encryption
            byte[] iv = generateIV();

            // Get secret key
            SecretKey secretKey = getSecretKey();

            // Initialize cipher
            Cipher cipher = Cipher.getInstance(TRANSFORMATION);
            IvParameterSpec ivSpec = new IvParameterSpec(iv);
            cipher.init(Cipher.ENCRYPT_MODE, secretKey, ivSpec);

            // Encrypt data
            byte[] encryptedData = cipher.doFinal(data);

            // Combine IV + encrypted data for storage
            byte[] combined = new byte[iv.length + encryptedData.length];
            System.arraycopy(iv, 0, combined, 0, iv.length);
            System.arraycopy(encryptedData, 0, combined, iv.length, encryptedData.length);

            log.debug("✅ Encryption successful: {} bytes → {} bytes", data.length, combined.length);
            return combined;

        } catch (Exception e) {
            log.error("❌ Encryption failed: {}", e.getMessage());
            throw new Exception("Failed to encrypt data: " + e.getMessage());
        }
    }

    /**
     * Decrypt byte array data using AES-256
     */
    public byte[] decrypt(byte[] encryptedData) throws Exception {
        log.debug("🔓 Decrypting {} bytes with AES-256", encryptedData.length);

        try {
            // Extract IV from beginning of encrypted data
            byte[] iv = new byte[IV_SIZE];
            System.arraycopy(encryptedData, 0, iv, 0, IV_SIZE);

            // Extract actual encrypted content
            byte[] actualEncryptedData = new byte[encryptedData.length - IV_SIZE];
            System.arraycopy(encryptedData, IV_SIZE, actualEncryptedData, 0, actualEncryptedData.length);

            // Get secret key
            SecretKey secretKey = getSecretKey();

            // Initialize cipher for decryption
            Cipher cipher = Cipher.getInstance(TRANSFORMATION);
            IvParameterSpec ivSpec = new IvParameterSpec(iv);
            cipher.init(Cipher.DECRYPT_MODE, secretKey, ivSpec);

            // Decrypt data
            byte[] decryptedData = cipher.doFinal(actualEncryptedData);

            log.debug("✅ Decryption successful: {} bytes → {} bytes", encryptedData.length, decryptedData.length);
            return decryptedData;

        } catch (Exception e) {
            log.error("❌ Decryption failed: {}", e.getMessage());
            throw new Exception("Failed to decrypt data: " + e.getMessage());
        }
    }

    /**
     * Encrypt string data
     */
    public String encryptString(String data) throws Exception {
        byte[] encrypted = encrypt(data.getBytes("UTF-8"));
        return Base64.getEncoder().encodeToString(encrypted);
    }

    /**
     * Decrypt string data
     */
    public String decryptString(String encryptedData) throws Exception {
        byte[] decoded = Base64.getDecoder().decode(encryptedData);
        byte[] decrypted = decrypt(decoded);
        return new String(decrypted, "UTF-8");
    }

    /**
     * Generate random IV (Initialization Vector)
     */
    private byte[] generateIV() {
        byte[] iv = new byte[IV_SIZE];
        new SecureRandom().nextBytes(iv);
        return iv;
    }

    /**
     * Get or generate secret key for AES
     */
    private SecretKey getSecretKey() throws Exception {
        // Use configured key (must be 32 bytes for AES-256)
        byte[] keyBytes = secretKeyString.getBytes("UTF-8");

        // Ensure key is exactly 32 bytes
        byte[] key = new byte[32];
        if (keyBytes.length >= 32) {
            System.arraycopy(keyBytes, 0, key, 0, 32);
        } else {
            System.arraycopy(keyBytes, 0, key, 0, keyBytes.length);
        }

        return new SecretKeySpec(key, ALGORITHM);
    }

    /**
     * Generate a new random AES-256 key (for key rotation)
     */
    public String generateNewKey() throws Exception {
        KeyGenerator keyGen = KeyGenerator.getInstance(ALGORITHM);
        keyGen.init(KEY_SIZE, new SecureRandom());
        SecretKey secretKey = keyGen.generateKey();
        return Base64.getEncoder().encodeToString(secretKey.getEncoded());
    }

    /**
     * Securely wipe byte array from memory
     */
    public void secureWipe(byte[] data) {
        if (data != null) {
            for (int i = 0; i < data.length; i++) {
                data[i] = 0;
            }
        }
    }
}
