const STORAGE_KEY = "mockClientCertPem";
export async function getOrCreateMockClientCertPem(): Promise<string> {
    const existing = localStorage.getItem(STORAGE_KEY);
    if (existing && existing.includes("BEGIN CERTIFICATE")) return existing;
    const keyPair = await crypto.subtle.generateKey(
        {
            name: "ECDSA",
            namedCurve: "P-256",
        },
        true,
        ["sign", "verify"]
    );
    const spki = await crypto.subtle.exportKey("spki", keyPair.publicKey);
    const b64 = arrayBufferToBase64(spki);

    const pem =
        "-----BEGIN CERTIFICATE-----\n" +
        wrap64(b64) +
        "\n-----END CERTIFICATE-----";

    localStorage.setItem(STORAGE_KEY, pem);
    return pem;
}

function wrap64(s: string): string {
    return s.match(/.{1,64}/g)?.join("\n") ?? s;
}

function arrayBufferToBase64(buf: ArrayBuffer): string {
    const bytes = new Uint8Array(buf);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
}
