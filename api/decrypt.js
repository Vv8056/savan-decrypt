import CryptoJS from "crypto-js";

function decryptMediaUrl(encryptedUrl) {
    try {
        const key = CryptoJS.enc.Utf8.parse("38346591");
        const encrypted = CryptoJS.enc.Base64.parse(encryptedUrl.trim());

        const decrypted = CryptoJS.DES.decrypt(
            { ciphertext: encrypted },
            key,
            {
                mode: CryptoJS.mode.ECB,
                padding: CryptoJS.pad.Pkcs7
            }
        );

        return decrypted.toString(CryptoJS.enc.Utf8)
            .replace("_96.mp4", "_320.mp4");
    } catch {
        return null;
    }
}

export default async function handler(req, res) {
    /* CORS HEADERS */
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    /* Handle preflight */
    if (req.method === "OPTIONS") {
        return res.status(200).end();
    }

    if (req.method !== "POST") {
        return res.status(405).json({ error: "Only POST allowed" });
    }

    const body =
        typeof req.body === "string"
            ? JSON.parse(req.body)
            : req.body;

    const { encrypted_media_url, quality = "320" } = body || {};

    if (!encrypted_media_url) {
        return res.status(400).json({
            error: "encrypted_media_url is required"
        });
    }

    // const mediaUrl = decryptMediaUrl(encrypted_media_url);

    // if (!mediaUrl) {
    //     return res.status(400).json({
    //         error: "Decryption failed"
    //     });
    // }

    // return res.json({
    //     success: true,
    //     media_url:
    //         quality === "160"
    //             ? mediaUrl.replace("_320.mp4", "_160.mp4")
    //             : mediaUrl
    // });
    const mediaUrl = decryptMediaUrl(encrypted_media_url);

    if (!mediaUrl) {
        return res.status(400).json({
            error: "Decryption failed"
        });
    }

    let finalUrl = mediaUrl;

    // Normalize to 320 first
    finalUrl = finalUrl.replace("_96.mp4", "_320.mp4")
                   .replace("_160.mp4", "_320.mp4");

    // Apply requested quality
    if (quality === "160") {
        finalUrl = finalUrl.replace("_320.mp4", "_160.mp4");
    }

    if (quality === "96") {
        finalUrl = finalUrl.replace("_320.mp4", "_96.mp4");
    }

    return res.json({
        success: true,
        media_url: finalUrl
    });
}
