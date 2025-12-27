package by.rozze.weblab4.security;

import java.security.MessageDigest;
import java.util.Base64;

public class CertFingerprintUtil {

    public static String sha256HexFromPem(String pem) {
        try {
            if (pem == null) return null;

            String base64 = pem
                    .replace("-----BEGIN CERTIFICATE-----", "")
                    .replace("-----END CERTIFICATE-----", "")
                    .replaceAll("\\s+", "");

            byte[] bytes = Base64.getDecoder().decode(base64);

            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hash = md.digest(bytes);

            StringBuilder sb = new StringBuilder();
            for (byte b : hash) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();

        } catch (Exception e) {
            return null;
        }
    }
}
