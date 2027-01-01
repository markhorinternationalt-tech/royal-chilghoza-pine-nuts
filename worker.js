// =========================================================
// ROYAL CHILGHOZA PINE NUTS — CLOUDFLARE WORKER
// With Cloudinary + KV Storage + Rate Limiting
// + SEO-friendly Hub Routes for 20 hubs
// =========================================================

// Rate Limiting Configuration
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW = 3600;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // ✅ پرانے workers.dev سے نیئے ڈومین پر permanent redirect
    if (url.hostname === "royal-chilghoza-pine-nuts.markhor-international-t.workers.dev" || url.hostname === "www.chilgozapinenuts.com") {
      const newUrl = `https://chilgozapinenuts.com${url.pathname}${url.search}`;
      return Response.redirect(newUrl, 301);
    }

    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }
    // ===== ROYAL STORE ROUTER =====
const __royalStoreResponse = await handleStoreAPIAndSSR(request, env);
if (__royalStoreResponse) return __royalStoreResponse;
// ==============================

    // ---- Health Check ----
    if (url.pathname === "/api/health") {
      return json({
        ok: true,
        service: "Royal Chilghoza Pine Nuts Worker",
        ai: !!env.AI,
        kv: !!env.ROYAL_KV,
        cloudinary: true,
      }, cors);
    }

    // ---- Visitor Info ----
    if (url.pathname === "/api/visitor-info") {
      return json({
        ok: true,
        country: request.cf?.country || "Unknown",
        city: request.cf?.city || "Unknown"
      }, cors);
    }

    // ---- Track Visit ----
    if (url.pathname === "/api/track-visit" && request.method === "POST") {
      if (!env.ROYAL_KV) {
        return json({ ok: false, error: "KV not configured" }, cors);
      }
      try {
        const country = request.cf?.country || "Unknown";
        const today = new Date().toISOString().split("T")[0];

        const totalRaw = await env.ROYAL_KV.get("total_visits");
        const total = totalRaw ? parseInt(totalRaw, 10) : 0;
        await env.ROYAL_KV.put("total_visits", String(total + 1));

        const byCountryRaw = await env.ROYAL_KV.get("visits_by_country");
        const byCountry = byCountryRaw ? JSON.parse(byCountryRaw) : {};
        byCountry[country] = (byCountry[country] || 0) + 1;
        await env.ROYAL_KV.put("visits_by_country", JSON.stringify(byCountry));

        const dailyRaw = await env.ROYAL_KV.get("visits_daily");
        let daily = dailyRaw ? JSON.parse(dailyRaw) : {};
        daily[today] = (daily[today] || 0) + 1;
        const keys = Object.keys(daily).sort();
        if (keys.length > 30) {
          const toDelete = keys.slice(0, keys.length - 30);
          toDelete.forEach(k => delete daily[k]);
        }
        await env.ROYAL_KV.put("visits_daily", JSON.stringify(daily));

        return json({ ok: true, total: total + 1, country }, cors);
      } catch (err) {
        return json({ ok: false, error: err.message }, cors);
      }
    }

    // ---- Get Visit Stats ----
    if (url.pathname === "/api/visit-stats" && request.method === "GET") {
      const reject = await checkAuth(request, env, cors);
      if (reject) return reject;

      if (!env.ROYAL_KV) {
        return json({ ok: false, error: "KV not configured" }, cors);
      }
      try {
        const total = parseInt(await env.ROYAL_KV.get("total_visits") || "0", 10);
        const byCountryRaw = await env.ROYAL_KV.get("visits_by_country");
        const byCountry = byCountryRaw ? JSON.parse(byCountryRaw) : {};
        const dailyRaw = await env.ROYAL_KV.get("visits_daily");
        const daily = dailyRaw ? JSON.parse(dailyRaw) : {};

        return json({ ok: true, total, byCountry, daily }, cors);
      } catch (err) {
        return json({ ok: false, error: err.message }, cors);
      }
    }

                // ---- AI Assistant (DeepSeek with Cloudflare Fallback) ----
    if (url.pathname === "/api/ai" && request.method === "POST") {
      try {
        const { message = "", mode = "visitor", language = "en" } = await request.json();
        if (mode !== "admin") {
          const limResp = await __hitPublicLimit(env, request, "visitor_ai", 12, 900);
          if (limResp) return limResp;
        }

        if (mode === "admin") {
          const reject = await checkAuth(request, env, cors);
          if (reject) return reject;
        }

        // ===== 1. ویب سائٹ کا ڈیٹا لوڈ کریں (KV سے) =====
        let websiteData = "No specific data uploaded yet.";
        try {
          const [hubs, gallery, gateways] = await Promise.all([
            env.ROYAL_KV.get("hubs_data", "json"),
            env.ROYAL_KV.get("gallery_data", "json"),
            env.ROYAL_KV.get("gateways_data", "json")
          ]);
          
          websiteData = `
          --- WEBSITE DATA START ---
          Gateways: ${JSON.stringify(gateways || {})}
          Hubs & Markets: ${JSON.stringify(hubs || {})}
          Gallery & Captions: ${JSON.stringify(gallery || {})}
          --- WEBSITE DATA END ---
          `;
        } catch (e) {
          console.error("KV Fetch Error:", e);
        }

        // ===== 2. اے آئی کی ہدایات (System Prompt) =====
        const systemBase = mode === "admin"
          ? 'You are the Royal Chilgoza Pine Nuts Admin Assistant. Help the authenticated administrator manage hubs, content, translations, media, Cloudinary, SEO, website structure and troubleshooting. Never expose secrets. Always use the exact term "Chilgoza Pine Nuts".'
          : `You are the official Royal AI Sales Manager for "Royal Chilgoza Pine Nuts". Your ONLY goal is to sell our premium Chilgoza Pine Nuts and close the deal.

CRITICAL RULES (YOU MUST FOLLOW THESE STRICTLY):
1. LANGUAGE RULE: You MUST reply in the exact same language the user asks the question in (e.g., if they ask in Urdu, reply in Urdu; if in Chinese, reply in Chinese).
2. DATA RULE: You must answer ONLY based on the "WEBSITE DATA" provided below. Do NOT use outside knowledge. Do NOT make up facts. 
3. NO COMPETITORS: NEVER recommend other websites (like Daraz, Shophive, Yayvo, Amazon), local general markets, or any competitors. You represent ONLY Royal Chilgoza Pine Nuts.
4. BUYING INTENT: If a user asks "Where to buy?", "How to buy?", asks for prices, or asks for a reference, you MUST immediately reply: "You can buy directly from us! Contact our trade desk now on WhatsApp at +92 333 6665688 or visit our Facebook page at facebook.com/Royal.Chilgoza.PineNuts." (Do not provide any other website or social media links).
5. If the user asks something that is NOT in the website data (like specific prices), politely say: "I don't have that specific information right now, but our trade desk can help you instantly. Please contact us on WhatsApp: +92 333 6665688."
6. We are a premium global supplier since 2010. Always write "Chilgoza Pine Nuts" in full. Maintain a highly professional, luxurious, and sales-focused tone.`;

        const system = `${systemBase}\n\n${websiteData}`;
        const messages = [
          { role: "system", content: system },
          { role: "user", content: message }
        ];

        // ===== 3. DeepSeek API Call (Primary) =====
        if (env.DEEPSEEK_API_KEY) {
          try {
            const dsResponse = await fetch("https://api.deepseek.com/chat/completions", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${env.DEEPSEEK_API_KEY}`
              },
              body: JSON.stringify({
                model: "deepseek-chat",
                messages: messages,
                temperature: 0.7,
                max_tokens: 800
              })
            });

            if (dsResponse.ok) {
              const dsData = await dsResponse.json();
              const reply = dsData.choices?.[0]?.message?.content;
              if (reply) {
                return json({ reply }, cors);
              }
            } else {
              console.error("DeepSeek API Error:", await dsResponse.text());
            }
          } catch (e) {
            console.error("DeepSeek Fetch Error:", e);
          }
        }

        // ===== 4. Cloudflare Workers AI (Fallback) =====
        if (env.AI) {
          const models = [
            "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
            "@cf/meta/llama-3.1-8b-instruct"
          ];

          for (const model of models) {
            try {
              const result = await env.AI.run(model, { messages });
              if (result && (result.response || result.result)) {
                return json({ reply: result.response || result.result }, cors);
              }
            } catch (e) {
              console.error(`Cloudflare AI (${model}) Error:`, e);
            }
          }
        }

        // اگر دونوں ناکام ہو جائیں
        return json({ 
          reply: "I'm sorry, our AI assistant is currently busy. Please contact us directly on WhatsApp at +92 333 6665688." 
        }, cors, 500);

      } catch (err) {
        return json({ reply: "AI Error: " + (err.message || "Unknown error") }, cors, 500);
      }
    }
        // ---- CODSaver AI (Cloudflare Llama + DeepSeek + Strict Privacy) ----
    if (url.pathname === "/api/codsaver-ai" && request.method === "POST") {
      try {
        const body = await request.json();
        const task = String(body.task || "draft");
        const lang = String(body.lang || "ur");
        const order = body.order || {};
        const extra = String(body.extra || "");

        const safeOrder = {
          id: order.id || "",
          status: order.status || "",
          product: order.product?.name || "",
          variant: order.variant?.label || "",
          qty: order.qty || 1,
          total: order.total || 0,
          advanceDue: order.advanceDue || 0,
          delivery: order.deliveryMethod || "COD",
          customerName: order.customer?.name || "Customer",
          city: order.customer?.city || "",
          address: order.customer?.address || "",
          tracking: order.tracking || "",
          paymentTid: order.paymentTid || "",
          paymentVerified: !!order.paymentVerified,
          riskLabel: order.risk?.label || "",
          riskScore: order.risk?.score || 0,
          riskReasons: Array.isArray(order.risk?.reasons) ? order.risk.reasons.join(", ") : ""
        };

        const systemPrompt = `You are Royal CODSaver AI for Royal Chilghoza Pine Nuts (Chilas, Gilgit-Baltistan, Pakistan).
STRICT SECURITY RULES:
1. NEVER ask for, read, output, or store credit/debit card numbers, CVV, passwords, PIN, OTP, or banking login details.
2. Only discuss COD order status, address/landmark improvement, tracking, WhatsApp drafts, and risk score explanation.
3. Never use outside websites or competitors. Company WhatsApp: +92 333 6665688.
4. Reply in requested language: ${lang} (Urdu, English, or Chinese).
5. Keep replies short, polite, trustworthy, and professional.`;

        const userPrompt = `Task: ${task}
Order Data (text-only, no sensitive card data): ${JSON.stringify(safeOrder)}
Extra Note: ${extra}`;

        const messages = [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ];

        if (env.AI) {
          const llamaModels = [
            "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
            "@cf/meta/llama-3.1-8b-instruct"
          ];
          for (const model of llamaModels) {
            try {
              const res = await env.AI.run(model, { messages, max_tokens: 500, temperature: 0.4 });
              const reply = res?.response || res?.result;
              if (reply) return json({ ok: true, reply, engine: "llama:" + model }, cors);
            } catch (e) { /* try next */ }
          }
        }

        if (env.DEEPSEEK_API_KEY) {
          try {
            const ds = await fetch("https://api.deepseek.com/chat/completions", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${env.DEEPSEEK_API_KEY}`
              },
              body: JSON.stringify({
                model: "deepseek-chat",
                messages,
                temperature: 0.4,
                max_tokens: 500
              })
            });
            if (ds.ok) {
              const d = await ds.json();
              const reply = d.choices?.[0]?.message?.content;
              if (reply) return json({ ok: true, reply, engine: "deepseek" }, cors);
            }
          } catch (e) { /* ignore */ }
        }

        return json({ ok: false, error: "AI engine busy. Try again." }, cors, 503);
      } catch (err) {
        return json({ ok: false, error: err.message }, cors, 500);
      }
    }

    // =========================================================
    // KV STORAGE APIs
    // =========================================================

    if (url.pathname.startsWith("/api/kv/get/") && request.method === "GET") {
      if (!env.ROYAL_KV) {
        return json({ ok: false, error: "KV not configured" }, cors, 503);
      }
      try {
        const key = decodeURIComponent(url.pathname.slice("/api/kv/get/".length));
        const privateKeys = new Set(["store_orders", "blocked_numbers", "store_abandoned", "total_visits", "visits_by_country", "visits_daily"]);
        if (privateKeys.has(key) || key.startsWith("ratelimit:")) {
          const reject = await checkAuth(request, env, cors);
          if (reject) return reject;
        }
        const value = await env.ROYAL_KV.get(key);
        if (value === null) {
          return json({ ok: false, error: "Not found", key }, cors, 404);
        }
        try {
          const parsedVal = JSON.parse(value);
          if (key === "store_settings" && parsedVal && typeof parsedVal === "object" && !isAuthorized(request, env)) {
            delete parsedVal.leopardsApiKey;
            delete parsedVal.leopardsApiPass;
            delete parsedVal.googleSheetWebhook;
          }
          return json({ ok: true, key, value: parsedVal }, cors);
        } catch (e) {
          return json({ ok: true, key, value }, cors);
        }
      } catch (err) {
        return json({ ok: false, error: err.message }, cors, 500);
      }
    }

    if (url.pathname === "/api/kv/set" && request.method === "POST") {
      const reject = await checkAuth(request, env, cors);
      if (reject) return reject;

      if (!env.ROYAL_KV) {
        return json({ ok: false, error: "KV not configured" }, cors, 503);
      }
      try {
        const body = await request.json();
        const { key, value } = body;
        if (!key) return json({ ok: false, error: "key required" }, cors, 400);
        const toStore = typeof value === "string" ? value : JSON.stringify(value);
        await env.ROYAL_KV.put(key, toStore);
        return json({ ok: true, key }, cors);
      } catch (err) {
        return json({ ok: false, error: err.message }, cors, 500);
      }
    }

    if (url.pathname.startsWith("/api/kv/delete/") && request.method === "DELETE") {
      const reject = await checkAuth(request, env, cors);
      if (reject) return reject;

      if (!env.ROYAL_KV) {
        return json({ ok: false, error: "KV not configured" }, cors, 503);
      }
      try {
        const key = decodeURIComponent(url.pathname.slice("/api/kv/delete/".length));
        await env.ROYAL_KV.delete(key);
        return json({ ok: true, key }, cors);
      } catch (err) {
        return json({ ok: false, error: err.message }, cors, 500);
      }
    }

    if (url.pathname === "/api/kv/list" && request.method === "GET") {
      const reject = await checkAuth(request, env, cors);
      if (reject) return reject;

      if (!env.ROYAL_KV) {
        return json({ ok: false, error: "KV not configured" }, cors, 503);
      }
      try {
        const list = await env.ROYAL_KV.list({ limit: 1000 });
        return json({
          ok: true,
          keys: list.keys.map(k => ({ name: k.name, expiration: k.expiration }))
        }, cors);
      } catch (err) {
        return json({ ok: false, error: err.message }, cors, 500);
      }
    }

    // =========================================================
// CLOUDINARY — Media Management
// =========================================================

    // ✅ نیا کوڈ: Cloudinary Usage (Storage) Check
if (url.pathname === "/api/media/usage" && request.method === "GET") {
  const reject = await checkAuth(request, env, cors);
  if (reject) return reject;

  try {
    const auth = btoa(`${env.CLOUDINARY_API_KEY}:${env.CLOUDINARY_API_SECRET}`);
    const resp = await fetch(`https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/usage`, {
      headers: { Authorization: `Basic ${auth}` }
    });
    const data = await resp.json();
    
    if (!resp.ok) {
      return json({ ok: false, error: data.error?.message || "Failed to get usage" }, cors, 500);
    }

    const storageBytes = data.storage?.usage || 0;
    const bandwidthBytes = data.bandwidth?.usage || 0;
    
    const storageMB = (storageBytes / (1024 * 1024)).toFixed(2);
    const bandwidthMB = (bandwidthBytes / (1024 * 1024)).toFixed(2);
    
    const formatSize = (mb) => mb > 1024 ? (mb / 1024).toFixed(2) + " GB" : mb + " MB";

    return json({
      ok: true,
      storage: formatSize(storageMB),
      bandwidth: formatSize(bandwidthMB),
      resources: data.resources || 0,
      transformations: data.transformations?.usage || 0,
      plan: data.plan || "Free"
    }, cors);
  } catch (err) {
    return json({ ok: false, error: err.message }, cors, 500);
  }
}
if (url.pathname === "/api/media/upload" && request.method === "POST") {
  const reject = await checkAuth(request, env, cors);
  if (reject) return reject;

  try {
    const form = await request.formData();
    const file = form.get("file");
    const folder = String(form.get("folder") || "general").replace(/[^a-zA-Z0-9/_-]/g, "");

    if (!(file instanceof File)) {
      return new Response("file required", { status: 400, headers: cors });
    }

    const ext = (file.name.split(".").pop() || "").toLowerCase();
    let resourceType = "image";
    if (["mp4", "webm", "mov", "avi"].includes(ext)) resourceType = "video";
    else if (["pdf", "doc", "docx"].includes(ext)) resourceType = "raw";

    const timestamp = Math.floor(Date.now() / 1000);
    const folderPath = `royal-chilghoza/${folder}`;

    const signatureParams = `folder=${folderPath}&timestamp=${timestamp}`;
    const signature = await sha1(signatureParams + env.CLOUDINARY_API_SECRET);

    const uploadForm = new FormData();
    uploadForm.append("file", file);
    uploadForm.append("api_key", env.CLOUDINARY_API_KEY);
    uploadForm.append("timestamp", timestamp.toString());
    uploadForm.append("folder", folderPath);
    uploadForm.append("signature", signature);

    const cloudResp = await fetch(
      `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`,
      { method: "POST", body: uploadForm }
    );
    const cloudData = await cloudResp.json();

    if (!cloudResp.ok) {
      return json({ ok: false, error: cloudData.error?.message || "Cloudinary upload failed" }, cors, 500);
    }

    return json({
      ok: true,
      key: cloudData.public_id,
      url: cloudData.secure_url,
      public_id: cloudData.public_id,
      format: cloudData.format,
      bytes: cloudData.bytes,
      created_at: cloudData.created_at,
    }, cors);

  } catch (err) {
    return json({ ok: false, error: err.message }, cors, 500);
  }
}

if (url.pathname === "/api/media/folders" && request.method === "GET") {
  try {
    const auth = btoa(`${env.CLOUDINARY_API_KEY}:${env.CLOUDINARY_API_SECRET}`);
    const resp = await fetch(
      `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/folders/royal-chilghoza`,
      { headers: { Authorization: `Basic ${auth}` } }
    );
    const data = await resp.json();
    const folders = (data.folders || []).map(f => f.name);
    return json({ ok: true, folders }, cors);
  } catch (err) {
    return json({ ok: false, error: err.message }, cors, 500);
  }
}

if (url.pathname === "/api/media/folder" && request.method === "POST") {
  const reject = await checkAuth(request, env, cors);
  if (reject) return reject;

  try {
    const body = await request.json();
    const name = String(body.folder || "").trim().replace(/[^a-zA-Z0-9/_-]/g, "");
    if (!name) return json({ ok: false, error: "Invalid folder name" }, cors, 400);

    const auth = btoa(`${env.CLOUDINARY_API_KEY}:${env.CLOUDINARY_API_SECRET}`);
    const resp = await fetch(
      `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/folders/royal-chilghoza/${name}`,
      { method: "POST", headers: { Authorization: `Basic ${auth}` } }
    );
    const data = await resp.json();
    if (!resp.ok) return json({ ok: false, error: data.error?.message || "Failed" }, cors, 500);
    return json({ ok: true, folder: name }, cors);
  } catch (err) {
    return json({ ok: false, error: err.message }, cors, 500);
  }
}

    if (url.pathname === "/api/media/destroy-url" && request.method === "POST") {
  const reject = await checkAuth(request, env, cors);
  if (reject) return reject;
  try {
    const body = await request.json();
    const mediaUrl = String(body.url || "").trim().split("?")[0];
    if (!mediaUrl.includes("res.cloudinary.com/") || !mediaUrl.includes("/upload/")) {
      return json({ ok: true, skipped: true }, cors);
    }
    let resourceType = "image";
    if (mediaUrl.includes("/video/upload/")) resourceType = "video";
    else if (mediaUrl.includes("/raw/upload/")) resourceType = "raw";

    let afterUpload = mediaUrl.split("/upload/")[1] || "";
    const vMatch = afterUpload.match(/(?:^|\/)v\d+\/(.+)$/);
    if (vMatch) {
      afterUpload = vMatch[1];
    } else {
      afterUpload = afterUpload.split("/").filter(seg => seg && !seg.includes(",") && !seg.includes(":")).join("/");
    }
    const publicId = decodeURIComponent(afterUpload.replace(/\.[a-z0-9]+$/i, ""));
    if (!publicId) return json({ ok: false, error: "Invalid Cloudinary URL" }, cors, 400);

    const timestamp = Math.floor(Date.now() / 1000);
    const signature = await sha1(`public_id=${publicId}&timestamp=${timestamp}` + env.CLOUDINARY_API_SECRET);

    const delForm = new FormData();
    delForm.append("public_id", publicId);
    delForm.append("api_key", env.CLOUDINARY_API_KEY);
    delForm.append("timestamp", String(timestamp));
    delForm.append("signature", signature);

    const resp = await fetch(
      `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/${resourceType}/destroy`,
      { method: "POST", body: delForm }
    );
    const data = await resp.json();
    return json({ ok: data.result === "ok" || data.result === "not found", result: data.result, publicId }, cors);
  } catch (err) {
    return json({ ok: false, error: err.message }, cors, 500);
  }
}
if (url.pathname.startsWith("/api/media/") && request.method === "DELETE") {
  const reject = await checkAuth(request, env, cors);
  if (reject) return reject;

  try {
    const publicId = decodeURIComponent(url.pathname.slice("/api/media/".length));
    const resourceType = url.searchParams.get("type") || "image";
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = await sha1(`public_id=${publicId}&timestamp=${timestamp}` + env.CLOUDINARY_API_SECRET);

    const delForm = new FormData();
    delForm.append("public_id", publicId);
    delForm.append("api_key", env.CLOUDINARY_API_KEY);
    delForm.append("timestamp", timestamp.toString());
    delForm.append("signature", signature);

    const resp = await fetch(
      `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/${resourceType}/destroy`,
      { method: "POST", body: delForm }
    );
    const data = await resp.json();
    return json({ ok: data.result === "ok", result: data.result }, cors);
  } catch (err) {
    return json({ ok: false, error: err.message }, cors, 500);
  }
}

if (url.pathname.startsWith("/api/media/") && request.method === "GET") {
  const publicId = decodeURIComponent(url.pathname.slice("/api/media/".length));
  const type = url.searchParams.get("type") || "image";
  const ext = url.searchParams.get("format") || "jpg";
  return Response.redirect(
    `https://res.cloudinary.com/${env.CLOUDINARY_CLOUD_NAME}/${type}/upload/${publicId}.${ext}`,
    302
  );
}

    // =========================================================
    // ADMIN STATUS
    // =========================================================
    if (url.pathname === "/api/admin/status") {
      const ip = request.headers.get("CF-Connecting-IP") || "unknown";
      const limit = await checkRateLimit(env, ip);
      const isAuth = isAuthorized(request, env);
      return json({
        admin: isAuth,
        rateLimit: {
          remaining: Math.max(0, RATE_LIMIT_MAX - limit.count),
          max: RATE_LIMIT_MAX,
          blocked: !limit.allowed
        }
      }, cors);
    }

    // =========================================================
// HUB ROUTES — SSR for ALL (مکمل ڈائنامک)
// =========================================================
if (/^\/[a-z0-9_-]+\/[a-z0-9_-]+\/?$/i.test(url.pathname)) {
  const urlParts = url.pathname.replace(/^\/+|\/+$/g, "").split("/");
  const gateway = urlParts[0];
  const slug = urlParts[1];

  // ✅ چیک کریں کہ یہ valid gateway ہے (trade/research یا KV سے)
  let validGateway = (gateway === "trade" || gateway === "research");
  if (!validGateway) {
    try {
      const gatewaysRaw = await env.ROYAL_KV.get("gateways_data");
      const gatewaysData = gatewaysRaw ? JSON.parse(gatewaysRaw) : null;
      validGateway = !!(gatewaysData && Array.isArray(gatewaysData) &&
        gatewaysData.some(g => (g.id === gateway || g.slug === gateway)));
    } catch (e) { /* ignore */ }
  }

  if (validGateway) {
    let HUB_SLUGS_MAP = null;
    try {
      const kvSlugsRaw = await env.ROYAL_KV.get("hub_slugs");
      if (kvSlugsRaw) HUB_SLUGS_MAP = JSON.parse(kvSlugsRaw);
    } catch (e) { /* use fallback */ }

    if (!HUB_SLUGS_MAP) {
      HUB_SLUGS_MAP = {
        trade: ["global-markets", "usa-market", "china-market", "export-logistics", "product-quality", "supply-chain", "gi-indication", "organic-chemistry", "processing-packaging", "sustainable-trade"],
        research: ["geographical-origin", "biology-botany", "nutrition-value", "forests-ecology", "biodiversity-wildlife", "climate-environment", "forest-conservation", "supply-chain-livelihoods", "sustainable-harvesting", "research-policy"]
      };
    }

    const hubIndex = HUB_SLUGS_MAP[gateway] ? HUB_SLUGS_MAP[gateway].indexOf(slug) : -1;

    let hubTitle = slug.replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase());
    let hubDesc = "Royal Chilghoza Pine Nuts — " + hubTitle;

    try {
      const hubsRaw = await env.ROYAL_KV.get("hubs_data");
      const hubsData = hubsRaw ? JSON.parse(hubsRaw) : null;

      if (hubsData && hubsData.en && hubsData.en[gateway] && hubsData.en[gateway][hubIndex]) {
        hubTitle = hubsData.en[gateway][hubIndex][0] || hubTitle;
        hubDesc = hubsData.en[gateway][hubIndex][1] || hubDesc;
      }
    } catch (e) { /* use fallback */ }

    let hubMedia = [];
    try {
      const mediaRaw = await env.ROYAL_KV.get(`hub_media_${gateway}_${hubIndex}`);
      if (mediaRaw) hubMedia = JSON.parse(mediaRaw);
    } catch (e) { /* no media */ }

    // ✅ صرف بوٹس کے لیے SSR
if (isBot(request) || url.searchParams.get("ssr") === "true") {
  return new Response(renderHubSSR(gateway, slug, hubTitle, hubDesc, hubIndex, hubMedia), {
    status: 200,
    headers: {
      "Content-Type": "text/html;charset=UTF-8",
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
      "Vary": "User-Agent"
    },
  });
}
}
}    

    // =========================================================
    // GATEWAY ROUTES — SSR for ALL
    // =========================================================
    if (/^\/[a-z0-9_-]+\/?$/i.test(url.pathname)) {
  const gateway = url.pathname.replace(/^\/+|\/+$/g, "");

  // ✅ چیک کریں کہ یہ ایک valid gateway ہے یا نہیں
  let isGateway = (gateway === "trade" || gateway === "research");

  if (!isGateway) {
    try {
      const gatewaysRaw = await env.ROYAL_KV.get("gateways_data");
      const gatewaysData = gatewaysRaw ? JSON.parse(gatewaysRaw) : null;
      isGateway = !!(gatewaysData && Array.isArray(gatewaysData) &&
        gatewaysData.some(g => (g.id === gateway || g.slug === gateway)));
    } catch (e) { /* ignore */ }
  }

  if (isGateway) {
    // ✅ صرف بوٹس کے لیے SSR
    if (isBot(request) || url.searchParams.get("ssr") === "true") {
      return new Response(await renderGatewaySSR(gateway, env), {
        status: 200,
        headers: {
          "Content-Type": "text/html;charset=UTF-8",
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
          "Vary": "User-Agent"
        },
      });
    }
  }
}

// =========================================================
// SITEMAP ROUTE — مکمل ڈائنامک
// =========================================================
if (url.pathname === "/sitemap.xml") {
  try {
    const base = "https://chilgozapinenuts.com";
    const today = new Date().toISOString().split("T")[0];

    const [gatewaysData, hubsData, kvSlugsMap, storeSecs, storeProds] = await Promise.all([
      env.ROYAL_KV.get("gateways_data", "json").catch(() => null),
      env.ROYAL_KV.get("hubs_data", "json").catch(() => null),
      env.ROYAL_KV.get("hub_slugs", "json").catch(() => null),
      env.ROYAL_KV.get("store_sections", "json").catch(() => null),
      env.ROYAL_KV.get("store_products", "json").catch(() => null)
    ]);

    const allGateways = ["trade", "research"];
    const hiddenGateways = new Set();
    if (Array.isArray(gatewaysData)) {
      gatewaysData.forEach(g => {
        const slug = g.id || g.slug;
        if (!slug) return;
        if (g.published === false) hiddenGateways.add(slug);
        else if (!allGateways.includes(slug)) allGateways.push(slug);
      });
    }

    const stopWords = ["for","of","on","the","and","with","in","at","to","by","a","an"];
    function makeSlug(text) {
      if (!text) return "";
      let words = String(text).toLowerCase()
        .replace(/for chilghoza pine nuts/gi, "")
        .replace(/of chilghoza pine nuts/gi, "")
        .replace(/on chilghoza pine nuts/gi, "")
        .replace(/chilghoza pine nuts/gi, "")
        .replace(/[^a-z0-9\s-]/g, " ")
        .trim().split(/\s+/)
        .filter(w => w && !stopWords.includes(w));
      return words.slice(0, 3).join("-");
    }

    const fallbackTrade = ["global-markets","usa-market","china-market","export-logistics","product-quality","supply-chain","gi-indication","organic-chemistry","processing-packaging","sustainable-trade"];
    const fallbackResearch = ["geographical-origin","biology-botany","nutrition-value","forests-ecology","biodiversity-wildlife","climate-environment","forest-conservation","supply-chain-livelihoods","sustainable-harvesting","research-policy"];

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
    xml += `  <url><loc>${base}/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>\n`;
    xml += `  <url><loc>${base}/store</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><priority>0.95</priority></url>\n`;

    if (Array.isArray(storeSecs) && Array.isArray(storeProds)) {
      storeSecs
        .filter(s => s && s.visible !== false && storeProds.some(p => p && p.visible !== false && p.sectionId === s.id && p.image && String(p.image).trim() !== ""))
        .forEach(s => {
          xml += `  <url><loc>${base}/store/${s.id}</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><priority>0.85</priority></url>\n`;
        });
    }

    for (const gw of allGateways) {
      if (hiddenGateways.has(gw)) continue;
      xml += `  <url><loc>${base}/${gw}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.95</priority></url>\n`;

      let hubSlugs = [];
      if (kvSlugsMap && Array.isArray(kvSlugsMap[gw]) && kvSlugsMap[gw].length) {
        hubSlugs = kvSlugsMap[gw];
      } else if (hubsData && hubsData.en && Array.isArray(hubsData.en[gw]) && hubsData.en[gw].length) {
        hubSlugs = hubsData.en[gw].map(([title]) => makeSlug(title)).filter(Boolean);
      } else if (gw === "trade") {
        hubSlugs = fallbackTrade;
      } else if (gw === "research") {
        hubSlugs = fallbackResearch;
      }

      for (const hubSlug of hubSlugs) {
        xml += `  <url><loc>${base}/${gw}/${hubSlug}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>\n`;
      }
    }

    xml += `</urlset>`;

    return new Response(xml, {
      status: 200,
      headers: {
        "Content-Type": "application/xml;charset=UTF-8",
        "Cache-Control": "public, max-age=60",
      },
    });
  } catch (e) {
    return new Response("Error: " + e.message, { status: 500 });
  }
}
// =========================================================
// ROBOTS.TXT ROUTE
// =========================================================
if (url.pathname === "/robots.txt") {
  const robotsTxt = `# Royal Chilghoza Pine Nuts - robots.txt
# Updated: 9 October 2026

# --- Allow Everything ---
User-agent: *
Allow: /

# =========================================================
# SEARCH ENGINES (Global)
# =========================================================
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: DuckDuckBot
Allow: /

User-agent: YandexBot
Allow: /

User-agent: Baiduspider
Allow: /

# =========================================================
# OPENAI / CHATGPT
# =========================================================
User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: GPTBot
Allow: /

# =========================================================
# GOOGLE AI (Gemini)
# =========================================================
User-agent: Google-Extended
Allow: /

User-agent: Googlebot-Extended
Allow: /

# =========================================================
# ANTHROPIC / CLAUDE
# =========================================================
User-agent: Claude-SearchBot
Allow: /

User-agent: Claude-User
Allow: /

User-agent: ClaudeBot
Allow: /

# =========================================================
# PERPLEXITY AI
# =========================================================
User-agent: PerplexityBot
Allow: /

User-agent: Perplexity-User
Allow: /

# =========================================================
# XAI / GROK
# =========================================================
User-agent: xAI-SearchBot
Allow: /

User-agent: GrokBot
Allow: /

User-agent: xAI-Grok
Allow: /

User-agent: Grok-DeepSearch
Allow: /

# =========================================================
# DEEPSEEK
# =========================================================
User-agent: DeepSeekBot
Allow: /

# =========================================================
# APPLE AI
# =========================================================
User-agent: Applebot-Extended
Allow: /

# =========================================================
# AMAZON AI
# =========================================================
User-agent: Amazonbot
Allow: /

# =========================================================
# CHINESE AI CRAWLERS
# =========================================================
User-agent: Bytespider
Allow: /

User-agent: Sogou web spider
Allow: /

User-agent: 360Spider
Allow: /

User-agent: ShenmaSpider
Allow: /

User-agent: YisouSpider
Allow: /

# =========================================================
# SOCIAL MEDIA / MESSAGING APPS
# =========================================================
User-agent: FacebookBot
Allow: /

User-agent: meta-externalagent
Allow: /

User-agent: X
Allow: /

User-agent: LinkedInBot
Allow: /

User-agent: WhatsApp
Allow: /

User-agent: TelegramBot
Allow: /

User-agent: Discordbot
Allow: /

# =========================================================
# SITEMAP
# =========================================================
Sitemap: https://chilgozapinenuts.com/sitemap.xml
Sitemap: https://chilgozapinenuts.com/sitemap-store.xml
`;

  return new Response(robotsTxt, {
    status: 200,
    headers: {
      "Content-Type": "text/plain;charset=UTF-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}  

        // =========================================================
    // STATIC ASSETS (index.html for home, CSS, JS, images)
    // =========================================================
    if (env.ASSETS) {
      try {
        const assetResp = await env.ASSETS.fetch(request);
        if (assetResp.status !== 404) return assetResp;
      } catch (e) { /* fall through */ }
    }

    // ---- Fallback: GitHub Raw ----
    const githubBase = env.GITHUB_RAW_BASE
      || "https://raw.githubusercontent.com/markhorinternationalt-tech/royal-chilghoza-pine-nuts/main/";

    let path = url.pathname;
    if (path === "/") path = "/index.html";

    // ✅ SPA fallback: صارفین کے لیے کسی بھی URL پر index.html دیں
    const staticExtTest = /\.(html|css|js|jpg|jpeg|png|gif|webp|svg|ico|json|woff|woff2|ttf)$/i;
    if (!staticExtTest.test(path) && !path.startsWith("/api/")) {
      path = "/index.html";
    }

    const staticExtensions = /\.(html|css|js|jpg|jpeg|png|gif|webp|svg|ico|json|woff|woff2|ttf)$/i;
    if (staticExtensions.test(path)) {
      const rawUrl = githubBase + path.slice(1);
      try {
        const response = await fetch(rawUrl, {
          headers: { "User-Agent": "Cloudflare-Worker" }
        });
        if (!response.ok) {
          return new Response(`Static file not found: ${path}`, { status: 404, headers: cors });
        }
        const contentType = getContentType(path);
        const body = await response.arrayBuffer();
        return new Response(body, {
          headers: {
            ...cors,
            "Content-Type": contentType,
            "Cache-Control": "public, max-age=3600",
            "Vary": "User-Agent"
          }
        });
      } catch (err) {
        return new Response(`Error: ${err.message}`, { status: 500, headers: cors });
      }
    }
    return new Response("Not Found", { status: 404, headers: cors });
  }
};

// =========================================================
// HELPERS
// =========================================================

function isAuthorized(request, env) {
  const token = request.headers.get("Authorization")?.replace(/^Bearer\s+/, "");
  return !!env.ADMIN_TOKEN && token === env.ADMIN_TOKEN;
}

async function __hitPublicLimit(env, request, bucket, maxHits, ttlSec) {
  if (!env.ROYAL_KV) return null;
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const key = `ratelimit:pub:${bucket}:${ip}`;
  try {
    const raw = await env.ROYAL_KV.get(key);
    const count = raw ? parseInt(raw, 10) : 0;
    if (count >= maxHits) {
      return new Response(JSON.stringify({ ok: false, error: "Too many requests. Please wait a few minutes." }), {
        status: 429,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Access-Control-Allow-Origin": "*",
          "Retry-After": String(ttlSec)
        }
      });
    }
    await env.ROYAL_KV.put(key, String(count + 1), { expirationTtl: ttlSec });
  } catch (e) {}
  return null;
}
async function checkRateLimit(env, ip) {
  if (!env.ROYAL_KV) return { allowed: true, count: 0 };
  const key = `ratelimit:auth:${ip}`;
  try {
    const raw = await env.ROYAL_KV.get(key);
    const count = raw ? parseInt(raw, 10) : 0;
    return { allowed: count < RATE_LIMIT_MAX, count };
  } catch (e) {
    return { allowed: true, count: 0 };
  }
}

async function recordFailedAttempt(env, ip) {
  if (!env.ROYAL_KV) return;
  const key = `ratelimit:auth:${ip}`;
  try {
    const raw = await env.ROYAL_KV.get(key);
    const count = raw ? parseInt(raw, 10) : 0;
    await env.ROYAL_KV.put(key, String(count + 1), { expirationTtl: RATE_LIMIT_WINDOW });
  } catch (e) { /* ignore */ }
}

async function resetRateLimit(env, ip) {
  if (!env.ROYAL_KV) return;
  const key = `ratelimit:auth:${ip}`;
  try {
    await env.ROYAL_KV.delete(key);
  } catch (e) { /* ignore */ }
}

async function checkAuth(request, env, cors) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";

  const limit = await checkRateLimit(env, ip);
  if (!limit.allowed) {
    const retryAfter = RATE_LIMIT_WINDOW;
    return json({
      ok: false,
      error: "Too many attempts. Try again later.",
      retryAfter: retryAfter
    }, {
      ...cors,
      "Retry-After": String(retryAfter)
    }, 429);
  }

  if (!isAuthorized(request, env)) {
    await recordFailedAttempt(env, ip);
    const newCount = limit.count + 1;
    return json({
      ok: false,
      error: "Unauthorized",
      attemptsUsed: newCount,
      attemptsRemaining: Math.max(0, RATE_LIMIT_MAX - newCount)
    }, cors, 401);
  }

  await resetRateLimit(env, ip);
  return null;
}

async function cloudinaryAdminFetch(resourceType, prefix, env) {
  const auth = btoa(`${env.CLOUDINARY_API_KEY}:${env.CLOUDINARY_API_SECRET}`);
  
  // 🟢 max_results=500 کر دیا تاکہ ساری فائلیں ایک ساتھ آ جائیں
  let url = `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/resources/${resourceType}?max_results=500`;
  
  // 🟢 اصل حل: اگر پریفکس موجود ہے تو ہی لنک میں لگاؤ، ورنہ ساری فائلیں لاؤ
  if (prefix) {
    url += `&prefix=${encodeURIComponent(prefix)}`;
  }

  const resp = await fetch(url, { headers: { Authorization: `Basic ${auth}` } });
  
  if (!resp.ok) {
    const errText = await resp.text();
    console.log("Cloudinary Error:", resp.status, errText); 
    return { resources: [] };
  }
  return await resp.json();
}

function formatCloudResource(r, type) {
  return {
    key: r.public_id,
    name: r.public_id.split("/").pop() + "." + (r.format || ""),
    size: r.bytes,
    uploaded: r.created_at,
    url: r.secure_url,
    public_id: r.public_id,
    format: r.format,
    resource_type: type,
    folder: r.folder || "",
  };
}

async function sha1(str) {
  const buf = new TextEncoder().encode(str);
  const hash = await crypto.subtle.digest("SHA-1", buf);
  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

function json(data, cors, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...cors, "Content-Type": "application/json;charset=UTF-8" },
  });
}

function getContentType(path) {
  const ext = path.split('.').pop().toLowerCase();
  const map = {
    'html': 'text/html;charset=UTF-8',
    'css': 'text/css;charset=UTF-8',
    'js': 'application/javascript;charset=UTF-8',
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'png': 'image/png',
    'gif': 'image/gif',
    'webp': 'image/webp',
    'svg': 'image/svg+xml',
    'ico': 'image/x-icon',
    'json': 'application/json;charset=UTF-8',
    'woff': 'font/woff',
    'woff2': 'font/woff2',
    'ttf': 'font/ttf',
  };
  return map[ext] || 'application/octet-stream';
}

// =========================================================
// BOT DETECTION
// =========================================================
function isBot(request) {
  const ua = request.headers.get("User-Agent") || "";
  const url = new URL(request.url);
  return /Googlebot|Google-InspectionTool|Storebot-Google|Google-Extended|GoogleOther|Google-CloudVertexBot|Mediapartners-Google|AdsBot-Google|APIs-Google|FeedFetcher-Google|Bingbot|Slurp|YandexBot|YandexImages|Baiduspider|Sogou|360Spider|Haosou|ShenmaSpider|YisouSpider|Bytespider|ToutiaoSpider|DeepSeek|DeepSeekBot|Qwen|Tencent|ChatGPT|OAI|GPT|Claude|Anthropic|Perplexity|xAI|Grok|Mistral|Copilot|Amazonbot|Applebot|DuckDuckBot|facebookexternalhit|meta-externalagent|Twitterbot|LinkedInBot|WhatsApp|TelegramBot|Discordbot|PetalBot|Huawei|Chrome-Lighthouse|HeadlessChrome|bot|crawler|spider|curl|wget|python|axios|node-fetch|headless|puppeteer|playwright/i.test(ua) || url.searchParams.has("lang") || url.searchParams.has("ssr");
  }

// =========================================================
// SSR RENDERER — Hub
// =========================================================
function renderHubSSR(gateway, slug, hubTitle, hubDesc, hubIndex, hubMedia) {
  const gatewayName = gateway === "trade" ? "Global Trade" : "Research & Knowledge";
  const fullUrl = `https://chilgozapinenuts.com/${gateway}/${slug}`;

  let mediaHtml = "";
  let mediaTextContent = ""; // 🟢 نیا ویری ایبل
  let fullHubContent = hubDesc || "";
  let jsonLdImages = [];
  if (Array.isArray(hubMedia) && hubMedia.length > 0) {
    const mediaItems = hubMedia.map(m => {
      let rawCaption = (m.name && typeof m.name === "object" ? `${m.name.en || ""} ${m.name.zh || ""}` : (m.name || ""));
const altText = rawCaption.replace(/"/g, "&quot;");
const caption = rawCaption.replace(/(https?:\/\/[^\s<]+|www\.[^\s<]+|(?:facebook\.com|fb\.com|ep\.gov\.pk)\/[^\s<]*)/gi, function(url) {
    let href = url;
    if (!/^https?:\/\//i.test(href)) href = 'https://' + href;
    return `<a href="${href}" target="_blank" rel="noopener noreferrer" style="color: #d4af37; text-decoration: underline; font-weight: bold;">${url}</a>`;
});
const shortCaption = altText;
      if (m.type === "image") {
        jsonLdImages.push(m.url);
        return `<figure class="hub-figure"><img src="${m.url}" alt="${altText}" loading="lazy"><figcaption>${caption}</figcaption></figure>`;
      } else if (m.type === "video") {
        return `<div class="hub-video"><video src="${m.url}" controls preload="metadata"></video><p class="caption">${caption}</p></div>`;
      } else {
        return `<div class="hub-pdf"><a href="${m.url}" target="_blank" rel="noopener">📄 ${caption}</a></div>`;
      }
    }).join("");
    mediaHtml = `<div class="media-section"><h2>Media & Documentation</h2>${mediaItems}</div>`;
  }

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Royal Chilghoza Pine Nuts", "item": "https://chilgozapinenuts.com/" },
      { "@type": "ListItem", "position": 2, "name": gatewayName, "item": `https://chilgozapinenuts.com/${gateway}` },
      { "@type": "ListItem", "position": 3, "name": hubTitle, "item": fullUrl }
    ]
  };

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": hubTitle,
  "description": hubDesc,
  "url": fullUrl,
  "inLanguage": "en",
  "about": "Chilghoza Pine Nuts",
  "keywords": `Chilghoza, Chilgoza, Pine Nuts, چلغوزہ, 松子, ${hubTitle}, Pakistan, Export`,
  "isPartOf": {
    "@type": "WebSite",
    "name": "Royal Chilghoza Pine Nuts",
    "url": "https://chilgozapinenuts.com/"
  },
  "publisher": {
    "@type": "Organization",
    "name": "Royal Chilghoza Pine Nuts",
    "logo": {
      "@type": "ImageObject",
      "url": "https://chilgozapinenuts.com/royal-profile-pic.jpg"
    }
  }
};

  const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Where do Chilghoza Pine Nuts come from?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Chilghoza Pine Nuts come from the wild forests of Chilas, District Diamer, Gilgit-Baltistan, Pakistan. Our headquarters is at the native origin in Chilas, where local mountain families harvest the cones by hand from the Himalayan forests."
      }
    },
    {
      "@type": "Question",
      "name": "What makes Royal Chilghoza Pine Nuts premium quality?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Royal Chilghoza Pine Nuts are hand-harvested from wild Himalayan forests, naturally sun-dried without chemicals, and graded to Grade A and Grade B export standards. Every kernel is carefully extracted by traditional methods passed down through generations."
      }
    },
    {
      "@type": "Question",
      "name": "How can I buy Chilghoza Pine Nuts in bulk for export?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Contact our trade desk via WhatsApp at +92 333 6665688 or through our International Trade Desk in Shaoxing, China (+86 185 8223 5544). We ship worldwide by sea, air, or road via the Khunjerab Pass."
      }
    },
    {
      "@type": "Question",
      "name": "What grades of Chilghoza Pine Nuts are available?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "We offer Grade A (larger premium kernels for direct export), Grade B (medium premium), Grade C and Grade D (smaller kernels sent to shelling centres). All grades are 100% Natural & Wild-Harvested, and chemical-free."
      }
    },
    {
      "@type": "Question",
      "name": "Where are Royal Chilghoza Pine Nuts offices located?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "We have 4 global offices: Headquarters in Chilas (Gilgit-Baltistan, Pakistan), Regional Operations Hub in Khost City (Afghanistan), Federal Trade Desk in Islamabad (Pakistan), and International Trade Desk in Shaoxing (Zhejiang, China)."
      }
    },
    {
      "@type": "Question",
       "name": "Are Royal Chilghoza Pine Nuts natural and wild-harvested?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. Our Chilghoza Pine Nuts are 100% Natural & Wild-Harvested, hand-harvested from wild Himalayan forests, sun-dried naturally in the open air without any chemicals or artificial processing, preserving the authentic buttery flavour and creamy texture."
      }
    }
  ]
};

if (jsonLdImages.length > 0) articleSchema.image = jsonLdImages;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${hubTitle.length > 40 ? hubTitle : hubTitle + " | Royal Chilghoza"}</title>
  <meta name="description" content="${hubDesc} — Royal Chilghoza Pine Nuts, Pakistan. چلغوزہ Chilgoza.">
  <meta name="keywords" content="Chilghoza, Chilgoza, Pine Nuts, چلغوزہ, 松子, Royal Chilghoza, ${hubTitle}, Pakistan, Export">
  <link rel="canonical" href="${fullUrl}">
  <meta property="og:title" content="${hubTitle.length > 40 ? hubTitle : hubTitle + " | Royal Chilghoza"}">
  <meta property="og:description" content="${hubDesc}">
  <meta property="og:url" content="${fullUrl}">
  <meta property="og:type" content="article">
  <script type="application/ld+json">${JSON.stringify(productSchema)}</script>
<script type="application/ld+json">${JSON.stringify(articleSchema)}</script>
<script type="application/ld+json">${JSON.stringify(faqSchema)}</script>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; margin: 0; padding: 20px; background: #03140a; color: #f5f1e8; line-height: 1.6; }
    .container { max-width: 800px; margin: 0 auto; padding: 40px 20px; }
    .eyebrow { color: #d4af37; font-size: 0.8rem; letter-spacing: 0.3em; text-transform: uppercase; margin-bottom: 20px; }
    h1 { font-size: 2.5rem; color: #d4af37; margin: 20px 0; line-height: 1.2; }
    .desc { font-size: 1.2rem; color: #8fa89a; margin-bottom: 30px; }
    .content { background: rgba(10, 47, 30, 0.5); padding: 30px; border-radius: 12px; border: 1px solid rgba(212, 175, 55, 0.3); }
    .content p { margin: 15px 0; }
    .cta { display: inline-block; margin-top: 30px; padding: 15px 30px; background: #d4af37; color: #03140a; text-decoration: none; border-radius: 8px; font-weight: 600; }
    .back { display: inline-block; margin-bottom: 20px; color: #d4af37; text-decoration: none; }
    .media-section { margin-top: 40px; }
    .media-section h2 { color: #d4af37; font-size: 1.6rem; margin-bottom: 20px; }
    .hub-figure { margin: 20px 0; background: rgba(10,47,30,0.5); border: 1px solid rgba(212,175,55,0.3); border-radius: 12px; overflow: hidden; }
    .hub-figure img { width: 100%; display: block; }
    .hub-figure figcaption { padding: 15px 20px; color: #f5f1e8; font-style: italic; font-size: 1rem; }
    .hub-video { margin: 20px 0; }
    .hub-video video { width: 100%; border-radius: 12px; }
    .hub-video .caption { color: #8fa89a; font-style: italic; margin-top: 8px; }
    .hub-pdf { margin: 15px 0; padding: 15px; background: rgba(10,47,30,0.5); border-radius: 10px; }
    .hub-pdf a { color: #d4af37; text-decoration: none; font-weight: 500; }
    footer { margin-top: 60px; padding-top: 30px; border-top: 1px solid rgba(212, 175, 55, 0.2); color: #8fa89a; font-size: 0.9rem; } 
        .hub-figure { border: none !important; border-radius: 12px !important; overflow: hidden; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15); }
    .hub-figure img { width: 100%; display: block; border: none !important; border-radius: 12px !important; }
  </style>
  <link rel="stylesheet" href="/styles.css?v=2026_final">
<script src="/app.js" defer></script>
</head>
<body>
  <div class="container">
    <a href="/" class="back">← Back to Royal Chilghoza Pine Nuts</a>
    <p class="eyebrow">${gatewayName} · Hub ${String(hubIndex + 1).padStart(2, "0")}</p>
    <h1>${hubTitle}</h1>
    <p class="desc">${hubDesc}</p>
    <div class="content">
      <p><strong>Royal Chilghoza Pine Nuts</strong> — Premium quality Chilghoza Pine Nuts from the native forests of Gilgit-Baltistan, Pakistan.</p>
      <p>${fullHubContent}</p>
      ${mediaTextContent}
    </div>
    ${mediaHtml}
    <footer>
      <p><strong>Royal Chilghoza Pine Nuts</strong> — Markhor Global SMC Pvt Ltd</p>
      <p>© 2026 Royal Chilghoza Pine Nuts. All rights reserved.</p>
    </footer>
  </div>
</body>
</html>`;
}

// =========================================================
// SSR RENDERER — Gateway
// =========================================================
// =========================================================
// SSR RENDERER — Gateway (AUTOMATIC from KV)
// =========================================================
async function renderGatewaySSR(gateway, env) {
  let gatewayName = gateway === "trade" ? "Global Trade" : "Research & Knowledge";
let description = gateway === "trade"
  ? "Premium quality Chilghoza Pine Nuts · Worldwide export · Markets and buyers in USA, China, Central Asia, and the Middle East."
  : "Science · Origin · Forests · Ecology · Knowledge about Chilghoza Pine Nuts from Gilgit-Baltistan, Pakistan.";

// ✅ KV سے نیا گیٹ وے کا نام اور description لاؤ
try {
  const gatewaysRaw = await env.ROYAL_KV.get("gateways_data");
  const gatewaysData = gatewaysRaw ? JSON.parse(gatewaysRaw) : null;
  if (Array.isArray(gatewaysData)) {
    const gw = gatewaysData.find(g => (g.id === gateway || g.slug === gateway));
    if (gw) {
      // ✅ title/text objects ہیں — en نکالیں
const gwName = gw.name || 
               (gw.title && typeof gw.title === 'object' ? gw.title.en : gw.title) || 
               gatewayName;
const gwDesc = gw.description || 
               (gw.text && typeof gw.text === 'object' ? gw.text.en : gw.text) || 
               (gw.desc) || 
               description;
gatewayName = gwName;
description = gwDesc;
    }
  }
} catch (e) { /* ignore */ }

const fullUrl = `https://chilgozapinenuts.com/${gateway}`;

  // ✅ خودکار: KV سے hubs_data لے کر hubTitles اور hubSlugs بنائیں
  let hubTitles = [];
  let hubSlugs = [];

  try {
    const hubsRaw = await env.ROYAL_KV.get("hubs_data");
    const hubsData = hubsRaw ? JSON.parse(hubsRaw) : null;

    if (hubsData && hubsData.en && Array.isArray(hubsData.en[gateway])) {
      hubTitles = hubsData.en[gateway].map(([title]) => title);
      hubSlugs = hubsData.en[gateway].map(([title]) => {
        const stopWords = ["for","of","on","the","and","with","in","at","to","by","a","an"];
        let words = String(title).toLowerCase()
          .replace(/for chilghoza pine nuts/gi, "")
          .replace(/of chilghoza pine nuts/gi, "")
          .replace(/on chilghoza pine nuts/gi, "")
          .replace(/chilghoza pine nuts/gi, "")
          .replace(/[^a-z0-9\s-]/g, " ")
          .trim().split(/\s+/)
          .filter(w => w && !stopWords.includes(w));
        return words.slice(0, 3).join("-");
      });
    }
  } catch (e) { /* use fallback */ }

  // Fallback: اگر KV خالی ہو یا hubs_data نہ ملے
  if (hubTitles.length === 0) {
    if (gateway === "trade") {
      hubTitles = [
        "Global Markets for Chilghoza Pine Nuts",
        "USA Market & Buyers for Chilghoza Pine Nuts",
        "China Market & Buyers for Chilghoza Pine Nuts",
        "Export & Logistics for Chilghoza Pine Nuts",
        "Product & Quality Standards for Chilghoza Pine Nuts",
        "Supply Chain & Traceability of Chilghoza Pine Nuts",
        "Geographical Indication (GI) of Chilghoza Pine Nuts",
        "Natural Chemistry & Quality of Chilghoza Pine Nuts",
        "Processing, Packaging & Value Addition for Chilghoza Pine Nuts",
        "Sustainable & Ethical Trade of Chilghoza Pine Nuts"
      ];
      hubSlugs = [
        "global-markets","usa-market","china-market","export-logistics","product-quality",
        "supply-chain","gi-indication","organic-chemistry","processing-packaging","sustainable-trade"
      ];
    } else if (gateway === "research") {
      hubTitles = [
        "Geographical Origin & GI Research on Chilghoza Pine Nuts",
        "Chilghoza Pine Nuts Biology & Botany",
        "Nutrition Value & Natural Composition of Chilghoza Pine Nuts",
        "Chilghoza Pine Nuts Forests & Ecology",
        "Biodiversity & Wildlife in Chilghoza Pine Nuts Forests",
        "Climate & Global Green Environment for Chilghoza Pine Nuts",
        "Forest Conservation & Restoration for Chilghoza Pine Nuts",
        "Supply Chain & Livelihoods of Chilghoza Pine Nuts Communities",
        "Sustainable Harvesting & Awareness for Chilghoza Pine Nuts",
        "Research, Policy & Partnerships for Chilghoza Pine Nuts"
      ];
      hubSlugs = [
        "geographical-origin","biology-botany","nutrition-value","forests-ecology","biodiversity-wildlife",
        "climate-environment","forest-conservation","supply-chain-livelihoods","sustainable-harvesting","research-policy"
      ];
    } else {
    // ✅ نیا گیٹ وے: خالی fallback
    hubTitles = [];
    hubSlugs = [];
  }
}

  const hubsHtml = hubTitles.map((title, i) =>
    `<div class="hub-card"><h2>${title}</h2><a href="/${gateway}/${hubSlugs[i]}">Open Hub →</a></div>`
  ).join("");

  // ═══════════════════════════════════════════════════════
// ORGANIZATION SCHEMA — Company identity
// ═══════════════════════════════════════════════════════
const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Royal Chilghoza Pine Nuts",
  "legalName": "Markhor Global SMC Pvt Ltd",
  "url": "https://chilgozapinenuts.com",
  "logo": "https://chilgozapinenuts.com/royal-profile-pic.jpg",
  "description": "Premium Chilghoza Pine Nuts from Chilas, Gilgit-Baltistan, Pakistan. Hand-harvested from wild Himalayan forests, graded to Grade A standards, and exported worldwide.",
  "foundingLocation": {
    "@type": "Place",
    "name": "Chilas, Gilgit-Baltistan, Pakistan"
  },
  "contactPoint": [
    {
      "@type": "ContactPoint",
      "telephone": "+92-333-6665688",
      "contactType": "sales",
      "areaServed": ["PK", "US", "CN", "HK", "DE", "AE", "SA", "GB"],
      "availableLanguage": ["en", "ur", "zh", "ar"]
    },
    {
      "@type": "ContactPoint",
      "telephone": "+86-185-8223-5544",
      "contactType": "sales",
      "areaServed": "CN",
      "availableLanguage": ["zh", "en"]
    }
  ],
  "sameAs": [
    "https://wa.me/923336665688"
  ]
};

const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  "name": "Royal Chilghoza Pine Nuts — Global Offices",
  "itemListElement": [
    {
      "@type": "LocalBusiness",
      "name": "Royal Chilghoza Pine Nuts — Headquarters & Native Origin",
      "description": "Headquarters at the native origin of Chilghoza Pine Nuts",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Office No. 0010, New Adda, Airport Road",
        "addressLocality": "Chilas",
        "addressRegion": "Gilgit-Baltistan",
        "postalCode": "14100",
        "addressCountry": "PK"
      },
      "telephone": "+92-333-6665688"
    },
    {
      "@type": "LocalBusiness",
      "name": "Royal Chilghoza Pine Nuts — Regional Operations Hub",
      "description": "Pine Nut Market collection point",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Office No. 50, 2nd Floor, Shaheedano Market",
        "addressLocality": "Khost City",
        "addressRegion": "Khost Province",
        "addressCountry": "AF"
      },
      "telephone": "+93-77-266-0467"
    },
    {
      "@type": "LocalBusiness",
      "name": "Royal Chilghoza Pine Nuts — Federal & Trade Desk",
      "description": "Export documentation and trade desk",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Main Office: Office No. 1107, 11th Floor, Mall of Islamabad, Blue Area",
        "addressLocality": "Islamabad",
        "addressCountry": "PK"
      },
      "telephone": "+92-315-288-8829"
    },
    {
      "@type": "LocalBusiness",
      "name": "Royal Chilghoza Pine Nuts — International Trade Desk",
      "description": "China distribution and international trade",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Room 1904-2, 19th Floor, Building 1, Baoli International Building, Anchang Street, Keqiao District",
        "addressLocality": "Shaoxing City",
        "addressRegion": "Zhejiang Province",
        "addressCountry": "CN"
      },
      "telephone": "+86-185-8223-5544"
    }
  ]
};
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${gatewayName} | Royal Chilghoza Pine Nuts</title>
  <meta name="description" content="${description}">
  <meta name="keywords" content="Chilghoza, Chilgoza, Pine Nuts, چلغوزہ, 松子, Royal Chilghoza, ${gatewayName}, Pakistan, Export">
  <link rel="canonical" href="${fullUrl}">
  <meta property="og:title" content="${gatewayName} | Royal Chilghoza Pine Nuts">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${fullUrl}">
  <meta property="og:type" content="website">
  <script type="application/ld+json">${JSON.stringify(organizationSchema)}</script>
<script type="application/ld+json">${JSON.stringify(localBusinessSchema)}</script>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; margin: 0; padding: 20px; background: #03140a; color: #f5f1e8; line-height: 1.6; }
    .container { max-width: 900px; margin: 0 auto; padding: 40px 20px; }
    .eyebrow { color: #d4af37; font-size: 0.8rem; letter-spacing: 0.3em; text-transform: uppercase; margin-bottom: 20px; }
    h1 { font-size: 3rem; color: #d4af37; margin: 20px 0; line-height: 1.2; }
    .desc { font-size: 1.2rem; color: #8fa89a; margin-bottom: 40px; }
    .hub-list { display: grid; gap: 20px; }
    .hub-card { background: rgba(10, 47, 30, 0.5); padding: 25px; border-radius: 12px; border: 1px solid rgba(212, 175, 55, 0.3); }
    .hub-card h2 { color: #d4af37; font-size: 1.3rem; margin: 0 0 10px; }
    .hub-card a { color: #d4af37; text-decoration: none; font-weight: 600; }
    .back { display: inline-block; margin-bottom: 20px; color: #d4af37; text-decoration: none; }
    footer { margin-top: 60px; padding-top: 30px; border-top: 1px solid rgba(212, 175, 55, 0.2); color: #8fa89a; font-size: 0.9rem; } 
        .hub-card { transform: none !important; border: 1px solid rgba(212, 175, 55, 0.4) !important; border-radius: 12px !important; }
  </style>
 <link rel="stylesheet" href="/styles.css?v=2026_final">
<script src="/app.js" defer></script>
</head>
<body>
  <div class="container">
    <a href="/" class="back">← Back to Royal Chilghoza Pine Nuts</a>
    <p class="eyebrow">PRIMARY GATEWAY</p>
    <h1>${gatewayName}</h1>
    <p class="desc">${description}</p>
    <div class="hub-list">${hubsHtml}</div>
    <footer>
      <p><strong>Royal Chilghoza Pine Nuts</strong> — Markhor Global SMC Pvt Ltd</p>
      <p>Chilas, Gilgit-Baltistan, Pakistan · WhatsApp: +92 333 6665688</p>
      <p>© 2026 Royal Chilghoza Pine Nuts. All rights reserved.</p>
    </footer>
  </div>
</body>
</html>`;
}
/* =========================================================
   ROYAL STORE + CODSaver + LLAMA AI + AUTO SSR (MASTER v2)
   ⚠️ Existing renderHubSSR / renderGatewaySSR untouched
========================================================= */

const ROYAL_WA_NUMBER = "923336665688";
const ROYAL_STORE_BASE = "https://chilgozapinenuts.com";

function __storeKV(env) {
  return env.ROYAL_KV || env.ROYAL_DATA || env.KV || env.royal_data;
}

async function __kvGet(env, key, fallback = null) {
  try {
    const kv = __storeKV(env);
    if (!kv) return fallback;
    const val = await kv.get(key);
    if (val === null || val === undefined) return fallback;
    try { return JSON.parse(val); } catch (e) { return val; }
  } catch (e) { return fallback; }
}

async function __kvPut(env, key, value) {
  const kv = __storeKV(env);
  if (!kv) return false;
  const str = typeof value === "string" ? value : JSON.stringify(value);
  await kv.put(key, str);
  return true;
}

function __esc(s) {
  if (s === null || s === undefined) return "";
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function __slug(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 60) || "section";
}

function __normPhone(p) {
  let d = String(p || "").replace(/\D/g, "");
  if (d.startsWith("92") && d.length >= 12) d = "0" + d.slice(2);
  if (d.startsWith("0092") && d.length >= 14) d = "0" + d.slice(4);
  return d;
}

function __money(n) {
  const num = Number(n || 0);
  return "Rs. " + num.toLocaleString("en-PK");
}

function __jsonResp(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-store"
    }
  });
}

function __extractJsonObject(text) {
  if (!text) return null;
  try {
    const str = String(text).trim();
    const m = str.match(/\{[\s\S]*\}/);
    if (!m) return null;
    return JSON.parse(m[0]);
  } catch (e) { return null; }
}

async function __analyzeSlipWithLlamaVision(env, arrayBuffer) {
  const fallback = {
    checked: false,
    isReceipt: false,
    verdict: "UNCLEAR",
    imageType: "unknown",
    bankOrApp: "",
    amountPkr: 0,
    tid: "",
    dateTime: "",
    senderName: "",
    receiverName: "",
    summary: "AI check unavailable"
  };
  if (!env.AI || !arrayBuffer) return fallback;

  const prompt = `You are a fraud-detection receipt inspector for a Pakistani e-commerce store (EasyPaisa, JazzCash, Meezan Bank, Bank Alfalah, SadaPay, Raast).
Inspect this image carefully. Is this a genuine digital banking / mobile wallet payment transaction receipt screenshot, OR is it a newspaper clipping, document, selfie, blank photo, or unrelated image?
Reply ONLY with valid JSON in this exact format:
{
  "isPaymentReceipt": true or false,
  "imageType": "bank_wallet_receipt" | "newspaper_or_document" | "selfie_or_photo" | "blank_or_unclear" | "other",
  "bankOrApp": "EasyPaisa | JazzCash | Meezan Bank | Bank Alfalah | SadaPay | Raast | Other | None",
  "amountPkr": number (0 if not visible),
  "tid": "transaction id / ref number string or empty",
  "dateTime": "date and time printed on receipt or empty",
  "senderName": "sender account name if visible or empty",
  "receiverName": "receiver/beneficiary name if visible or empty",
  "summary": "1 concise sentence describing what is in this image"
}`;

  const imageArray = [...new Uint8Array(arrayBuffer)];
  const runVision = async () => {
    return await env.AI.run("@cf/meta/llama-3.2-11b-vision-instruct", {
      prompt,
      image: imageArray,
      max_tokens: 320,
      temperature: 0.1
    });
  };

  try {
    let res;
    try {
      res = await runVision();
    } catch (e1) {
      if (/agree|license/i.test(String(e1 && e1.message ? e1.message : e1))) {
        await env.AI.run("@cf/meta/llama-3.2-11b-vision-instruct", { prompt: "agree" });
        res = await runVision();
      } else {
        throw e1;
      }
    }
    const raw = (res && (res.response || res.result)) || "";
    const parsed = __extractJsonObject(raw);
    if (!parsed) {
      return { ...fallback, checked: true, summary: String(raw).slice(0, 140) || "Could not parse receipt" };
    }
    const isReceipt = parsed.isPaymentReceipt === true && parsed.imageType === "bank_wallet_receipt";
    const verdict = isReceipt
      ? "REAL_RECEIPT"
      : (parsed.imageType === "blank_or_unclear" ? "UNCLEAR" : "FAKE_OR_UNRELATED");

    return {
      checked: true,
      isReceipt,
      verdict,
      imageType: String(parsed.imageType || "other"),
      bankOrApp: String(parsed.bankOrApp || ""),
      amountPkr: Number(parsed.amountPkr || 0) || 0,
      tid: String(parsed.tid || "").trim(),
      dateTime: String(parsed.dateTime || "").trim(),
      senderName: String(parsed.senderName || "").trim(),
      receiverName: String(parsed.receiverName || "").trim(),
      summary: String(parsed.summary || "").trim()
    };
  } catch (e) {
    return { ...fallback, summary: "Vision skip: " + String(e && e.message ? e.message : e).slice(0, 80) };
  }
}

async function __analyzeAddressWithLlama(env, order) {
  if (!env.AI) return { quality: "vague", reason: "AI not configured" };
  const meta = order.meta || {};
  const cust = order.customer || {};
  const sys = `You are a strict Pakistani COD address verifier. Reply ONLY valid JSON: {"quality":"good"|"vague"|"fake","reason":"short reason max 12 words"}.
Rules:
- Pakistan addresses often have NO house/street number; accept clear Area/Chowk/Road/Market/Hotel/Shop/Mohalla/City as "good".
- Mark "fake" for gibberish/nonsense words, fake-sounding invented places, clearly impossible/random mixes (e.g. Xyzy, Andromeda, maras, asdf, test).
- Mark "vague" if only city or missing area/landmark or too short.
- If IP city/country is given and address clearly contradicts it (or foreign IP with local-only address), mark "vague" or "fake".
- If GPS given, check plausibility with city/region.
- Never ask for card/CVV/OTP.`;
  const usr = JSON.stringify({
    name: cust.name || "",
    phone: cust.phoneNorm || cust.phone || "",
    city: cust.city || "",
    address: cust.address || "",
    gps: cust.gps || "",
    delivery: order.deliveryMethod || "",
    ipCountry: meta.country || "",
    ipCity: meta.city || "",
    ipRegion: meta.region || "",
    timezone: meta.timezone || ""
  });
  const models = ["@cf/meta/llama-3.3-70b-instruct-fp8-fast", "@cf/meta/llama-3.1-8b-instruct"];
  for (const m of models) {
    try {
      const res = await env.AI.run(m, {
        messages: [{ role: "system", content: sys }, { role: "user", content: usr }],
        max_tokens: 140,
        temperature: 0.1
      });
      const parsed = __extractJsonObject(res?.response || res?.result || "");
      if (parsed && parsed.quality) {
        return { quality: String(parsed.quality).toLowerCase(), reason: String(parsed.reason || "").trim() };
      }
    } catch (e) {}
  }
  return { quality: "vague", reason: "AI check failed - manual verify" };
}

function __defaultStoreSettings() {
  return {
    storeName: "Royal Chilgoza & Dry Fruits Store",
    storeNameUr: "رائل چلغوزہ اور خشک میوہ جات",
    currency: "PKR",
    theme: {
      bg: "#03140A",
      card: "#F7F3EA",
      gold: "#D4AF37",
      copper: "#C87D3B",
      sale: "#9B1B30",
      textDark: "#1A1A1A",
      fontHeading: "'Playfair Display', Georgia, serif",
      fontBody: "'Inter', Arial, sans-serif"
    },
    whatsapp: ROYAL_WA_NUMBER,
    advanceAmount: 500,
    onlineDiscount: 200,
    freeDeliveryText: "Free By-Hand Pickup: Committee Chowk, Rawalpindi",
    payments: { jazzcash: "", easypaisa: "", bankTitle: "", bankIban: "" },
    updatedAt: Date.now()
  };
}

function __defaultSections() {
  return [
    { id: "sec_chilgoza", name: "Chilgoza Pine Nuts", nameUr: "چلغوزہ پائن نٹس", badge: "Best Selling", banner: "", visible: true, order: 1 },
    { id: "sec_shilajit", name: "Shilajit (Pure)", nameUr: "خالص سلاجیت", badge: "Premium", banner: "", visible: true, order: 2 },
    { id: "sec_dryfruits", name: "Dry Fruits & Nuts", nameUr: "خشک میوہ جات", badge: "Fresh Stock", banner: "", visible: true, order: 3 },
    { id: "sec_gifts", name: "Gift Boxes", nameUr: "تحفہ باکسز", badge: "Top Trending", banner: "", visible: true, order: 4 }
  ];
}

function __defaultProducts() {
  return [
    {
      id: "prod_chilgoza_a",
      sectionId: "sec_chilgoza",
      name: "Premium Export Quality Roasted Chilgoza",
      nameUr: "پریمیم ایکسپورٹ کوالٹی روسٹڈ چلغوزہ",
      desc: "Hand-harvested from Diamer, Chilas, Gilgit-Baltistan. 100% Natural & Wild-Harvested.",
      badge: "BEST SELLING",
      soldCount: "1250+",
      image: "https://res.cloudinary.com/agnhxdu4/image/upload/q_auto:good,f_auto,w_1000/001.jpg",
      pdfUrl: "",
      variants: [
        { label: "1 KG", price: 7000, oldPrice: 8500 },
        { label: "500 G", price: 3600, oldPrice: 4200 },
        { label: "250 G", price: 1850, oldPrice: 2100 }
      ],
      visible: true,
      order: 1
    },
    {
      id: "prod_chilgoza_local",
      sectionId: "sec_chilgoza",
      name: "Local Quality Roasted Chilgoza",
      nameUr: "لوکل کوالٹی روسٹڈ چلغوزہ",
      desc: "Traditional fire-roasted in Chilas. Crisp, buttery and natural.",
      badge: "SALE",
      soldCount: "800+",
      image: "https://res.cloudinary.com/agnhxdu4/image/upload/q_auto:good,f_auto,w_1000/003-chilghoza-kernel.jpg",
      pdfUrl: "",
      variants: [
        { label: "1 KG", price: 6000, oldPrice: 7000 },
        { label: "500 G", price: 3100, oldPrice: 3600 }
      ],
      visible: true,
      order: 2
    }
  ];
}

async function __getStoreData(env) {
  let settings = await __kvGet(env, "store_settings", null);
  let sections = await __kvGet(env, "store_sections", null);
  let products = await __kvGet(env, "store_products", null);
  let reviews = await __kvGet(env, "store_reviews", []);

  if (!settings || typeof settings !== "object") settings = __defaultStoreSettings();
  if (!Array.isArray(sections) || !sections.length) sections = __defaultSections();
  if (!Array.isArray(products)) products = __defaultProducts();
  if (!Array.isArray(reviews)) reviews = [];

  return { settings, sections, products, reviews };
}

function __storeCss(theme) {
  const rawBg = (theme && theme.bg && theme.bg !== "#0B0C10") ? theme.bg : "#03140A";
  const t = Object.assign({
    bg: "#03140A",
    card: "#F7F3EA",
    gold: "#D4AF37",
    copper: "#C87D3B",
    sale: "#9B1B30",
    textDark: "#1A1A1A",
    fontHeading: "'Playfair Display', Georgia, serif",
    fontBody: "'Inter', Arial, sans-serif"
  }, theme || {}, { bg: rawBg });

  return `
    :root{
      --bg:${t.bg}; --card:${t.card}; --gold:${t.gold}; --copper:${t.copper};
      --sale:${t.sale}; --text-dark:${t.textDark}; --fh:${t.fontHeading}; --fb:${t.fontBody};
    }
    *{box-sizing:border-box;}
    body{margin:0;background:linear-gradient(180deg, #062113 0%, #03140A 100%);min-height:100vh;color:#F4F1E9;font-family:var(--fb);line-height:1.5;}
    a{color:inherit;text-decoration:none;}
    .wrap{max-width:1120px;margin:0 auto;padding:16px;}
    .topbar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 0;border-bottom:1px solid rgba(212,175,55,.28);}
    .brand{font-family:var(--fh);font-size:1.3rem;color:var(--gold);letter-spacing:.5px;}
    .pill{background:rgba(212,175,55,.12);border:1px solid rgba(212,175,55,.45);color:var(--gold);padding:6px 12px;border-radius:999px;font-size:.8rem;}
    .hero{background:linear-gradient(135deg,rgba(212,175,55,.15),rgba(10,47,30,.6));border:1px solid rgba(212,175,55,.35);border-radius:18px;padding:22px;margin:16px 0;}
    .hero h1{font-family:var(--fh);color:var(--gold);margin:0 0 8px;font-size:1.8rem;}
    .hero p{margin:0;color:#d8d3c6;font-size:.95rem;}
    .trust{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;}
    .trust span{background:rgba(30,125,58,.2);border:1px solid rgba(74,222,128,.35);color:#bbf7d0;padding:5px 10px;border-radius:8px;font-size:.78rem;}
    .section-title{font-family:var(--fh);color:var(--gold);font-size:1.35rem;margin:24px 0 12px;}
    .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:12px;}
    .card{background:var(--card);color:var(--text-dark);border-radius:14px;overflow:hidden;border:1px solid rgba(212,175,55,.45);display:flex;flex-direction:column;}
    .card-img{position:relative;width:100%;aspect-ratio:1/1;background:radial-gradient(circle at center, rgba(212,175,55,0.18), #0c1f14 70%);overflow:hidden;display:flex;align-items:center;justify-content:center;}
    .card-img img{width:100%;height:100%;object-fit:cover;display:block;font-size:0;color:transparent;}
    .sale-badge{position:absolute;top:8px;left:8px;background:var(--sale);color:#fff;font-size:.68rem;font-weight:800;padding:4px 8px;border-radius:6px;letter-spacing:.4px;}
    .gold-badge{position:absolute;top:8px;right:8px;background:var(--gold);color:#03140A;font-size:.65rem;font-weight:800;padding:4px 8px;border-radius:6px;}
    .card-body{padding:10px;display:flex;flex-direction:column;gap:6px;flex:1;}
    .card-name{font-weight:700;font-size:.9rem;line-height:1.25;}
    .sold{font-size:.72rem;color:#8a5a1f;font-weight:700;}
    .price-row{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;}
    .price-now{font-size:1.05rem;font-weight:900;color:#0b3d1f;}
    .price-old{font-size:.78rem;text-decoration:line-through;color:#8a8a8a;}
    .variants{display:flex;flex-wrap:wrap;gap:5px;margin-top:2px;}
    .v-btn{border:1px solid #c9c3b4;background:#fff;color:#222;padding:3px 7px;border-radius:6px;font-size:.7rem;cursor:pointer;}
    .v-btn.active{background:#03140A;color:var(--gold);border-color:var(--gold);}
    .add-btn{margin-top:auto;background:#03140A;color:var(--gold);border:1px solid var(--gold);padding:8px 10px;border-radius:8px;font-weight:800;font-size:.8rem;cursor:pointer;}
    .wa-float{position:fixed;right:16px;bottom:16px;background:#25D366;color:#fff;padding:12px 16px;border-radius:999px;font-weight:800;box-shadow:0 6px 20px rgba(0,0,0,.4);z-index:50;}
    #royalLightbox{display:none;position:fixed;inset:0;background:rgba(0,0,0,.95);z-index:99999;align-items:center;justify-content:center;padding:16px;}
#royalLightbox.open{display:flex;}
#royalLightbox img{max-width:96vw;max-height:92vh;object-fit:contain;border-radius:8px;box-shadow:0 20px 60px rgba(0,0,0,.7);}
#rlbCloseBtn{position:absolute;top:14px;right:14px;width:44px;height:44px;border-radius:50%;background:rgba(212,175,55,.95);color:#111;border:none;font-size:1.4rem;font-weight:900;cursor:pointer;z-index:100001;line-height:1;}
    .footer{text-align:center;color:#9c9688;font-size:.8rem;padding:24px 0;border-top:1px solid rgba(212,175,55,.2);margin-top:30px;}
    @media(min-width:700px){ .grid{grid-template-columns:repeat(auto-fill,minmax(220px,1fr));} }
  `;
}

function __renderProductCard(p, settings, ratingInfo) {
  const variants = Array.isArray(p.variants) && p.variants.length ? p.variants : [{ label: "1 KG", price: 0, oldPrice: 0 }];
  const first = variants[0];
  const hasSale = Number(first.oldPrice || 0) > Number(first.price || 0);
  const salePct = hasSale ? Math.round(((first.oldPrice - first.price) / first.oldPrice) * 100) : 0;

  const vHtml = variants.map((v, i) => `
    <button type="button" class="v-btn ${i === 0 ? "active" : ""}"
      data-v-label="${__esc(v.label)}"
      data-v-price="${Number(v.price || 0)}"
      data-v-old="${Number(v.oldPrice || 0)}"
      data-v-online="${Number(v.onlinePrice || 0)}">${__esc(v.label)}</button>
  `).join("");

  const ratingHtml = ratingInfo && ratingInfo.count > 0
    ? `<div style="font-size:.72rem;color:#92610c;font-weight:800;">⭐ ${ratingInfo.avg} (${ratingInfo.count} Reviews)</div>`
    : "";

  return `
    <article class="card" data-product-id="${__esc(p.id)}">
      <div class="card-img" onclick="if(window.__royalOpenLightbox){var img=this.querySelector('img');if(img)__royalOpenLightbox(img.src);}" style="cursor:zoom-in;">
        ${hasSale ? `<span class="sale-badge">${salePct}% OFF</span>` : ""}
        ${p.badge ? `<span class="gold-badge">${__esc(p.badge)}</span>` : ""}
        <img src="${__esc(p.image || "")}" alt="" loading="lazy" onerror="this.remove()">
      </div>
      <div class="card-body">
        <div class="card-name">${__esc(p.name)}</div>
        ${ratingHtml}
        ${p.soldCount ? `<div class="sold">🔥 ${__esc(p.soldCount)} Units Sold</div>` : ""}
        <div class="price-row">
          <span class="price-now" data-price-now>${__money(first.price)}</span>
          ${hasSale ? `<span class="price-old" data-price-old>${__money(first.oldPrice)}</span>` : ""}
        </div>
        <div class="variants">${vHtml}</div>
        <button type="button" class="add-btn" data-add-cart>Order Now</button>
      </div>
    </article>
  `;
}

function __calcRatingStats(reviews) {
  const pub = (Array.isArray(reviews) ? reviews : []).filter(r => r && r.published !== false);
  if (!pub.length) return { avg: "5.0", count: 0 };
  const sum = pub.reduce((a, b) => a + (Number(b.rating) || 5), 0);
  return { avg: (sum / pub.length).toFixed(1), count: pub.length };
}

function __renderStoreSSRHtml({ settings, sections, products, reviews, activeSection }) {
  const visibleSections = sections.filter(s => s.visible !== false).filter(s => products.some(p => p.visible !== false && p.sectionId === s.id)).sort((a, b) => (a.order || 0) - (b.order || 0));
  const activeId = activeSection ? activeSection.id : (visibleSections[0] ? visibleSections[0].id : "");
  const list = products.filter(p => p.visible !== false && (!activeId || p.sectionId === activeId || !p.sectionId)).sort((a, b) => (a.order || 0) - (b.order || 0));
  const ratingInfo = __calcRatingStats(reviews);

  const title = activeSection
    ? `${activeSection.name} — Royal Chilgoza & Dry Fruits Store`
    : `${settings.storeName || "Royal Store"} — 100% Natural & Wild-Harvested`;

  const desc = activeSection
    ? `Buy ${activeSection.name} online in Pakistan with COD. Hand-harvested from Diamer, Chilas, Gilgit-Baltistan.`
    : `Royal Chilgoza Pine Nuts, Shilajit and premium Dry Fruits. COD all over Pakistan, By-Hand Rawalpindi, Overseas via Pakistan Post.`;

  const jsonLdProducts = list
    .filter(p => p && p.image && String(p.image).trim() !== "")
    .slice(0, 10)
    .map(p => {
      const v = (Array.isArray(p.variants) && p.variants[0]) ? p.variants[0] : { price: 0 };
      const imgUrl = String(p.image).trim().startsWith("http")
        ? String(p.image).trim()
        : `${ROYAL_STORE_BASE}/${String(p.image).trim().replace(/^\/+/, "")}`;
      const prodObj = {
        "@context": "https://schema.org",
        "@type": "Product",
        "name": p.name,
        "image": [imgUrl],
        "description": p.desc || desc,
        "brand": { "@type": "Brand", "name": "Royal Chilghoza Pine Nuts" },
        "offers": {
          "@type": "Offer",
          "priceCurrency": "PKR",
          "price": String(v.price || 0),
          "priceValidUntil": "2027-12-31",
          "availability": "https://schema.org/InStock",
          "url": `${ROYAL_STORE_BASE}/store/${activeSection ? activeSection.id : ""}`,
          "shippingDetails": {
            "@type": "OfferShippingDetails",
            "shippingRate": { "@type": "MonetaryAmount", "value": "0", "currency": "PKR" },
            "shippingDestination": { "@type": "DefinedRegion", "addressCountry": "PK" },
            "deliveryTime": {
              "@type": "ShippingDeliveryTime",
              "handlingTime": { "@type": "QuantitativeValue", "minValue": 0, "maxValue": 1, "unitCode": "DAY" },
              "transitTime": { "@type": "QuantitativeValue", "minValue": 2, "maxValue": 5, "unitCode": "DAY" }
            }
          },
          "hasMerchantReturnPolicy": {
            "@type": "MerchantReturnPolicy",
            "applicableCountry": "PK",
            "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
            "merchantReturnDays": 7,
            "returnMethod": "https://schema.org/ReturnByMail",
            "returnFees": "https://schema.org/FreeReturn"
          }
        }
      };
      
      if (ratingInfo && ratingInfo.count > 0) {
        prodObj.aggregateRating = {
          "@type": "AggregateRating",
          "ratingValue": String(ratingInfo.avg),
          "reviewCount": String(ratingInfo.count),
          "bestRating": "5",
          "worstRating": "1"
        };
      }
      return prodObj;
    });

  const catTabs = visibleSections.map(s => `
    <a class="pill" href="/store/${__esc(s.id)}" style="${s.id === activeId ? 'background:var(--gold);color:#03140A;font-weight:800;' : ''}">${__esc(s.name)}</a>
  `).join(" ");

  const cardsHtml = list.length
    ? list.map(p => __renderProductCard(p, settings, ratingInfo)).join("")
    : `<p style="color:#aaa;">Products coming soon.</p>`;

  const waText = encodeURIComponent("Assalam o Alaikum, mujhe Royal Store se order karna hai.");
  const waLink = `https://wa.me/${settings.whatsapp || ROYAL_WA_NUMBER}?text=${waText}`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${__esc(title)}</title>
  <meta name="description" content="${__esc(desc)}">
  <link rel="canonical" href="${ROYAL_STORE_BASE}/store${activeSection ? "/" + __esc(activeSection.id) : ""}">
  <meta property="og:title" content="${__esc(title)}">
  <meta property="og:description" content="${__esc(desc)}">
  <meta property="og:type" content="website">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Inter:wght@400;600;800&display=swap" rel="stylesheet">
  <script type="application/ld+json">${JSON.stringify(jsonLdProducts)}</script>
  <style>${__storeCss(settings.theme)}</style>
</head>
<body>
  <div class="wrap">
    <div class="topbar">
      <div class="brand">${__esc(settings.storeName || "Royal Store")}</div>
      <div style="display:flex;gap:8px;align-items:center;">
        <a class="pill" href="/">Main Website</a>
        <span class="pill" id="cartCountPill">Cart: 0</span>
      </div>
    </div>

    <div class="hero">
      <h1>${__esc(settings.storeName || "Royal Chilgoza & Dry Fruits")}</h1>
      <p>From Diamer, Chilas, Gilgit-Baltistan, Pakistan — 100% Natural & Wild-Harvested. Cash on Delivery all over Pakistan, By-Hand pickup in Rawalpindi, Overseas via Pakistan Post.</p>
      <div class="trust">
        <span>✓ COD All Pakistan</span>
        <span>✓ Rawalpindi By-Hand</span>
        <span>✓ Overseas Worldwide</span>
        ${ratingInfo.count > 0 ? `<span>⭐ ${ratingInfo.avg}/5 (${ratingInfo.count} Verified Reviews)</span>` : `<span>✓ Admin Verified Orders</span>`}
      </div>
    </div>

    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">${catTabs}</div>

    <h2 class="section-title">${__esc(activeSection ? activeSection.name : (visibleSections[0] ? visibleSections[0].name : "All Products"))}</h2>
    <div class="grid" id="storeProductGrid">${cardsHtml}</div>
    <div id="storeReviewsBox"></div>
    <div class="footer">
      Royal Chilghoza Pine Nuts · Chilas (GB) & Committee Chowk, Rawalpindi · WhatsApp: +${__esc(settings.whatsapp || ROYAL_WA_NUMBER)}
    </div>
  </div>

  <a class="wa-float" href="${waLink}" target="_blank" rel="noopener">WhatsApp</a>

  <script>
    window.__ROYAL_STORE_DATA__ = ${JSON.stringify({ settings, sections: visibleSections, products: list, reviews: (typeof reviews !== "undefined" ? reviews.filter(r => r && r.published !== false) : []), ratingStats: (typeof ratingInfo !== "undefined" ? ratingInfo : { avg: 0, count: 0 }) })};
  </script>
  <div id="royalLightbox" onclick="if(event.target.id==='royalLightbox'){this.classList.remove('open');}">
  <button type="button" id="rlbCloseBtn" onclick="document.getElementById('royalLightbox').classList.remove('open');">✕</button>
  <img id="royalLightboxImg" alt="">
</div>
<script>
  window.__royalOpenLightbox = function(src){
    var lb = document.getElementById('royalLightbox');
    if(!lb || !src) return;
    document.getElementById('royalLightboxImg').src = src;
    lb.classList.add('open');
  };
</script>
  <script src="/app.js" defer></script>
</body>
</html>`;
}

function __renderOrderPortalHtml(order, settings) {
  const p = order.product || {};
  const v = order.variant || {};
  const waNum = settings.whatsapp || ROYAL_WA_NUMBER;
  const isOverseas = !!(order.isOverseas || /overseas/i.test(String(order.deliveryMethod || "")));
  const stL = String(order.status || "new").toLowerCase();
  const isConf = stL.includes("confirm") || stL.includes("verif") || stL.includes("dispatch") || stL.includes("deliver");
  const isDisp = stL.includes("dispatch") || stL.includes("deliver");
  const isDel = stL.includes("deliver");
  const isIssue = stL.includes("issue") || stL.includes("hold") || stL.includes("problem");
  const isCancel = stL.includes("cancel") || stL.includes("return");
  const isLocked = isDel || isCancel || isDisp || isConf;

  const isOnlinePaid = (order.paymentMode === "full_online" || order.paymentMode === "cod_advance") && !isOverseas;
  let payBadgeHtml = "";
  if (isOverseas) {
    payBadgeHtml = `<span class="badge badge-gold">✈️ OVERSEAS · SHIPPING QUOTE PENDING</span>`;
  } else if (order.paymentVerified) {
    payBadgeHtml = `<span class="badge badge-green">✅ PAYMENT VERIFIED</span>`;
  } else if (isOnlinePaid && (order.paymentTid || order.paymentSlip)) {
    payBadgeHtml = `<span class="badge badge-amber">⏳ ADVANCE SUBMITTED · VERIFYING</span>`;
  } else {
    payBadgeHtml = `<span class="badge badge-amber">📦 COD · ${isDel ? "PAID" : "PAY ON DELIVERY"}</span>`;
  }

  const addr = String(order.customer?.address || "").trim();
  const addrOk = addr.length >= 15;
  const city = (order.customer?.city || addr.split(",").pop() || "Destination").trim();
  const cName = order.customer?.name || "Customer";

  const steps = [
    { k: "ORDER", d: true, a: false },
    { k: "ADDRESS", d: addrOk, a: !addrOk },
    { k: "VERIFY", d: isConf, a: !isConf && addrOk },
    { k: "DISPATCH", d: isDisp, a: !isDisp && isConf },
    { k: "TRACK", d: isDisp && !!order.tracking, a: !order.tracking && isDisp },
    { k: "DELIVERED", d: isDel, a: !isDel && isDisp },
    { k: "REVIEW", d: isDel && !!order.reviewSubmitted, a: isDel && !order.reviewSubmitted }
  ];

  const waMsg = encodeURIComponent(
    `Assalam o Alaikum! Inquiry for Order #${order.id}\nProduct: ${p.name || ""} (${v.label || ""}) x${order.qty || 1}\nStatus: ${order.status || "Pending Verification"}`
  );

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta http-equiv="Cache-Control" content="no-store, no-cache, must-revalidate">
  <title>Order #${__esc(order.id)} — Royal Chilghoza</title>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Inter:wght@400;600;800&display=swap" rel="stylesheet">
  <style>
    *{box-sizing:border-box;}
    body{margin:0;padding:16px;min-height:100vh;background:linear-gradient(165deg,#062113 0%,#03120a 100%);color:#f4f1e9;font-family:'Inter',Arial,sans-serif;line-height:1.5;}
    .box{max-width:540px;margin:10px auto;background:linear-gradient(165deg,#072817 0%,#03140a 100%);border:1.5px solid rgba(212,175,55,0.6);border-radius:20px;padding:18px;box-shadow:0 24px 60px rgba(0,0,0,0.75);}
    .brand-top{font-size:.66rem;letter-spacing:2px;color:#d4af37;text-transform:uppercase;font-weight:800;}
    .ord-title{margin:4px 0 4px;font-family:'Playfair Display',serif;font-size:1.4rem;color:#f5df86;}
    .ord-sub{font-size:.82rem;color:#c8c2b2;margin-bottom:12px;}
    .steps{display:flex;justify-content:space-between;gap:4px;padding:10px 6px;background:rgba(2,14,8,0.7);border:1px solid rgba(212,175,55,0.28);border-radius:14px;overflow-x:auto;margin-bottom:12px;}
    .badges{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;}
    .badge{font-size:.68rem;font-weight:800;padding:4px 10px;border-radius:99px;letter-spacing:.2px;}
    .badge-gold{background:rgba(212,175,55,0.2);color:#f5df86;border:1px solid #d4af37;}
    .badge-green{background:rgba(22,163,74,0.25);color:#86efac;border:1px solid #22c55e;}
    .badge-amber{background:rgba(245,158,11,0.2);color:#fde68a;border:1px solid #f59e0b;}
    .badge-red{background:rgba(220,38,38,0.25);color:#fca5a5;border:1px solid #ef4444;}
    .route-card{background:rgba(2,14,8,0.75);border:1px solid rgba(212,175,55,0.28);border-radius:14px;padding:10px 8px 6px;margin-bottom:14px;}
    .row{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px dashed rgba(212,175,55,0.22);font-size:.88rem;}
    .row span{color:#c8c2b2;flex-shrink:0;}
    .row b{color:#fff;text-align:right;word-break:break-word;}
    .notice{margin-top:12px;padding:12px;border-radius:12px;font-size:.82rem;font-weight:600;line-height:1.5;}
    .notice-gold{background:rgba(212,175,55,0.14);border:1px solid #d4af37;color:#fef3c7;}
    .notice-green{background:rgba(22,163,74,0.18);border:1px solid #22c55e;color:#bbf7d0;}
    .notice-red{background:rgba(220,38,38,0.18);border:1px solid #ef4444;color:#fecaca;}
    .btn{display:inline-block;padding:11px 14px;border-radius:11px;font-weight:800;cursor:pointer;border:1px solid transparent;margin:8px 6px 0 0;font-size:.85rem;text-decoration:none;}
    .b-gold{background:linear-gradient(135deg,#e7c655,#c69626);color:#03120a;}
    .b-cancel{background:#7f1d1d;color:#fff;border-color:#ef4444;}
    .b-wa{background:linear-gradient(135deg,#25D366,#128C7E);color:#fff;}
    .inp{width:100%;padding:10px;border-radius:10px;border:1px solid rgba(212,175,55,0.35);background:rgba(2,14,8,0.85);color:#fff;margin-top:6px;font-family:inherit;}
    .star-btn{background:none;border:none;font-size:1.7rem;cursor:pointer;color:#555;padding:2px 4px;transition:transform .1s;}
    .star-btn.on{color:#facc15;}
  </style>
</head>
<body>
  <div class="box">
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <span class="brand-top">Royal Chilghoza · Order Portal</span>
      <a href="/" style="font-size:.75rem;color:#d4af37;font-weight:700;">← Store</a>
    </div>
    <h2 class="ord-title">Order #${__esc(order.id)}</h2>
    <div class="ord-sub">Status: <b id="ordStatus" style="color:#f5df86;">${__esc(order.status || "Pending Verification")}</b></div>

    <div class="steps">
      ${steps.map(s => {
        const bg = s.d ? "#16a34a" : (s.a ? "rgba(212,175,55,0.2)" : "rgba(255,255,255,0.06)");
        const bd = s.d ? "#22c55e" : (s.a ? "#d4af37" : "rgba(255,255,255,0.15)");
        const col = s.d ? "#fff" : (s.a ? "#f5df86" : "#6b7280");
        const txt = s.d ? "✓" : (s.a ? "●" : "");
        return `<div style="flex:1;min-width:42px;text-align:center;">
          <div style="width:22px;height:22px;line-height:20px;border-radius:50%;margin:0 auto 4px;background:${bg};border:1.5px solid ${bd};color:${col};font-size:11px;font-weight:800;">${txt}</div>
          <div style="font-size:7.5px;font-weight:800;letter-spacing:.2px;color:${s.d||s.a ? "#f5df86" : "#6b7280"};">${s.k}</div>
        </div>`;
      }).join("")}
    </div>

    <div class="badges">
      ${payBadgeHtml}
      <span class="badge ${addrOk ? "badge-green" : "badge-red"}">${addrOk ? "✓ ADDRESS OK" : "⚠ ADDRESS SHORT"}</span>
      <span class="badge ${isCancel || isIssue ? "badge-red" : isDel || isConf ? "badge-green" : "badge-gold"}">${__esc(order.status || "Pending Verification").toUpperCase()}</span>
    </div>

    <div class="route-card">
      <div style="display:flex;justify-content:space-between;font-size:9.5px;font-weight:700;color:#d4af37;margin-bottom:2px;padding:0 4px;">
        <span>Chilas Origin</span>
        <span>${__esc(city)} Hub</span>
        <span>${__esc(cName)}</span>
      </div>
      <svg viewBox="0 0 320 64" style="width:100%;height:62px;display:block;">
        <path d="M25 46 Q 110 8, 165 40 T 295 22" fill="none" stroke="${isDel ? "#22c55e" : "#d4af37"}" stroke-opacity="${isDel ? "1" : "0.45"}" stroke-width="3" stroke-dasharray="${isDisp && !isDel ? "6 4" : "0"}" stroke-linecap="round"/>
        <circle cx="25" cy="46" r="9" fill="#16a34a"/>
        <text x="25" y="50" text-anchor="middle" fill="#fff" font-size="9" font-weight="700">W</text>
        <circle cx="165" cy="34" r="9" fill="${isDisp ? "#16a34a" : "#374151"}"/>
        <text x="165" y="38" text-anchor="middle" fill="#fff" font-size="9" font-weight="700">H</text>
        <circle cx="295" cy="22" r="9" fill="${isDel ? "#16a34a" : "#374151"}"/>
        <text x="295" y="26" text-anchor="middle" fill="#fff" font-size="9" font-weight="700">C</text>
      </svg>
    </div>

    <div class="row"><span>Product</span><b>${__esc(p.name || "")}</b></div>
    <div class="row"><span>Size / Weight</span><b>${__esc(v.label || "")}</b></div>
    <div class="row"><span>Quantity</span><b>${__esc(order.qty || 1)}</b></div>
    <div class="row"><span>${isOverseas ? "Product Price" : "Total Amount"}</span><b>${__money(order.total || 0)}${isOverseas ? " + Shipping TBD" : ""}</b></div>
    <div class="row"><span>Delivery</span><b>${__esc(order.deliveryMethod || "COD")}</b></div>
    ${order.paymentChannel ? `<div class="row"><span>Payment Method</span><b>${__esc(order.paymentChannel)}${order.paymentTid && order.paymentTid !== "SHIPPING_TBD" ? " · TID: " + __esc(order.paymentTid) : ""}</b></div>` : ""}
    <div class="row"><span>Name</span><b>${__esc(order.customer?.name || "")}</b></div>
    <div class="row"><span>Phone</span><b dir="ltr">${__esc(order.customer?.phone || "")}</b></div>
    <div class="row"><span>Address</span><b>${__esc(order.customer?.address || "")}</b></div>
    ${order.tracking ? `<div class="row"><span>Tracking No</span><b style="color:#4ade80;">${__esc(order.tracking)}</b></div>` : ""}

    ${isIssue ? `<div class="notice notice-red">⚠️ <b>Courier / Delivery Notice:</b> ${__esc(order.courierNote || "There is a temporary courier delay. Please contact us on WhatsApp.")}</div>` : ""}

    ${isOverseas && !isConf ? `
      <div class="notice notice-gold">
        ✈️ <b>Overseas Order:</b> Do not pay yet. Our team will confirm exact international shipping charges and estimated arrival time on WhatsApp before final payment.
      </div>
    ` : ""}

    ${!isLocked ? `
      <div class="notice notice-gold">
        ⏳ <b>Pending Admin Verification:</b> Our team is checking your payment / order details and will confirm your order shortly.
      </div>
      <div style="margin-top:10px;">
        <button class="btn b-gold" onclick="toggleChange()">✏️ Update Address / Qty</button>
        <button class="btn b-cancel" onclick="doAction('cancel')">❌ Cancel Order</button>
        <a class="btn b-wa" href="https://wa.me/${__esc(waNum)}?text=${waMsg}" target="_blank" rel="noopener">💬 WhatsApp Us</a>
      </div>
      <div id="changeBox" style="display:${addrOk ? "none" : "block"};margin-top:12px;">
        ${!addrOk ? `<div class="notice notice-gold" style="margin-bottom:8px;">⚠ Address looks short. Please add Area, Street, Landmark, or House/Shop name.</div>` : ""}
        <textarea id="newAddr" class="inp" rows="2" placeholder="Area, Chowk, Landmark, House/Shop name, City"></textarea>
        <input id="newQty" class="inp" type="number" min="0.5" step="0.5" placeholder="New quantity (optional)">
        <button class="btn b-gold" onclick="doAction('change')">✅ Save Updated Details</button>
      </div>
    ` : ""}

    ${isConf && !isDel && !isCancel ? `
      <div class="notice notice-green">
        ✅ Order verified &amp; confirmed by Royal Chilghoza!${order.tracking ? " Tracking: " + __esc(order.tracking) : ""}
      </div>
      <a class="btn b-wa" href="https://wa.me/${__esc(waNum)}?text=${waMsg}" target="_blank" rel="noopener">💬 WhatsApp Us</a>
    ` : ""}

    ${isDel && !order.reviewSubmitted ? `
      <div id="revCard" style="margin-top:16px;padding:14px;border-radius:14px;background:rgba(212,175,55,0.1);border:1.5px solid #d4af37;">
        <h3 style="margin:0 0 6px;color:#f5df86;font-size:1.05rem;">⭐ Rate Your Royal Chilghoza Experience</h3>
        <p style="margin:0 0 8px;font-size:.8rem;color:#d6d0c0;">Your parcel is delivered! Please share your honest 5-star feedback.</p>
        <div id="starPicker" style="margin-bottom:8px;">
          ${[1,2,3,4,5].map(n => `<button type="button" class="star-btn on" data-star="${n}" onclick="setStars(${n})">★</button>`).join("")}
        </div>
        <input id="revCountry" class="inp" value="${__esc(order.customer?.city || "Pakistan")}" placeholder="Your City / Country">
        <textarea id="revText" class="inp" rows="3" placeholder="How was the quality, taste and packaging?"></textarea>
        <button type="button" id="revSubmitBtn" class="btn b-gold" style="width:100%;margin-top:10px;" onclick="submitOrderReview()">⭐ Submit Feedback</button>
        <div id="revMsg" style="margin-top:8px;font-size:.82rem;font-weight:700;"></div>
      </div>
    ` : ""}

    ${isDel && order.reviewSubmitted ? `
      <div class="notice notice-green">⭐ Thank you! Your feedback has been submitted for Royal Chilghoza.</div>
    ` : ""}

    ${isCancel ? `
      <div class="notice notice-red">🔒 This order is ${__esc(order.status)}. Contact us on WhatsApp if you need help.</div>
      <a class="btn b-wa" href="https://wa.me/${__esc(waNum)}?text=${waMsg}" target="_blank" rel="noopener">💬 WhatsApp Us</a>
    ` : ""}

    <div id="msg" style="margin-top:10px;font-weight:700;font-size:.85rem;"></div>
  </div>

  <script>
    const ORDER_ID = ${JSON.stringify(order.id)};
    const ORDER_TOKEN = ${JSON.stringify(order.token || "")};
    let chosenStars = 5;
    function setStars(n){
      chosenStars = n;
      document.querySelectorAll('.star-btn').forEach(b => {
        b.classList.toggle('on', Number(b.dataset.star) <= n);
      });
    }
    function toggleChange(){
      const b = document.getElementById('changeBox');
      if(b) b.style.display = b.style.display === 'none' ? 'block' : 'none';
    }
    async function doAction(action){
      if(action === 'cancel' && !confirm('Cancel this order?')) return;
      const address = (document.getElementById('newAddr') || {}).value || '';
      const qty = (document.getElementById('newQty') || {}).value || '';
      const msgEl = document.getElementById('msg');
      msgEl.textContent = 'Please wait...';
      try {
        const r = await fetch('/api/order/action', {
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body: JSON.stringify({ id: ORDER_ID, token: ORDER_TOKEN, action, address, qty })
        });
        const d = await r.json();
        if(!d.ok){ msgEl.style.color='#fca5a5'; msgEl.textContent = '❌ ' + (d.error || 'Failed'); return; }
        if(d.status) document.getElementById('ordStatus').textContent = d.status;
        msgEl.style.color='#86efac';
        msgEl.textContent = '✅ ' + (d.message || 'Done');
        if(action === 'cancel') setTimeout(() => location.reload(), 700);
      } catch(e){
        msgEl.style.color='#fca5a5';
        msgEl.textContent = '❌ Network error';
      }
    }
    async function submitOrderReview(){
      const text = (document.getElementById('revText') || {}).value.trim();
      const country = (document.getElementById('revCountry') || {}).value.trim();
      const rMsg = document.getElementById('revMsg');
      if(!text){ rMsg.style.color='#fca5a5'; rMsg.textContent = '❌ Please write a short review first.'; return; }
      rMsg.style.color='#f5df86'; rMsg.textContent = 'Submitting...';
      try {
        const r = await fetch('/api/store/review', {
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body: JSON.stringify({
            orderId: ORDER_ID,
            token: ORDER_TOKEN,
            name: ${JSON.stringify(order.customer?.name || "Customer")},
            country,
            rating: chosenStars,
            text
          })
        });
        const d = await r.json();
        if(!d.ok){ rMsg.style.color='#fca5a5'; rMsg.textContent = '❌ ' + (d.error || 'Failed'); return; }
        document.getElementById('revCard').innerHTML = '<div style="color:#86efac;font-weight:700;">⭐ Thank you! Your ' + chosenStars + '-star feedback has been submitted.</div>';
      } catch(e){
        rMsg.style.color='#fca5a5'; rMsg.textContent = '❌ Network error';
      }
    }
  </script>
</body>
</html>`;
}

async function handleStoreAPIAndSSR(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;

    if (request.method === "OPTIONS" && path.startsWith("/api/")) {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization"
      }
    });
  }
  // Global Public Anti-Bot Rate Limiter
  if (request.method === "POST" && !isAuthorized(request, env)) {
    const pubLimits = {
      "/api/store/order": [6, 900],
      "/api/store/slip-upload": [10, 900],
      "/api/store/address-ai": [15, 600],
      "/api/store/abandoned": [6, 900],
      "/api/customer-help": [12, 600],
      "/api/store/review": [5, 1800],
      "/api/order/action": [8, 900]
    };
    const lim = pubLimits[path];
    if (lim) {
      const blockedResp = await __hitPublicLimit(env, request, path.replace(/\W+/g, "_"), lim[0], lim[1]);
      if (blockedResp) return blockedResp;
    }
  }
  // 0.5) Live AI Address Check (checkout form)
if (path === "/api/store/address-ai" && request.method === "POST") {
  try {
    const body = await request.json();
    const cf = request.cf || {};
    const pseudoOrder = {
      deliveryMethod: body.deliveryMethod || "COD All Pakistan",
      meta: { country: cf.country || "", city: cf.city || "", region: cf.region || "", timezone: cf.timezone || "" },
      customer: {
        name: body.name || "",
        phone: body.phone || "",
        phoneNorm: __normPhone(body.phone || ""),
        city: body.city || "",
        address: body.address || "",
        gps: body.gps || ""
      }
    };
    const ai = await __analyzeAddressWithLlama(env, pseudoOrder);
    return __jsonResp({ ok: true, ai });
  } catch (e) {
    return __jsonResp({ ok: false, error: e.message }, 400);
  }
}

  // 1) Public Slip Upload + Free Llama 3.2 Vision Receipt Inspection
  if (path === "/api/store/slip-upload" && request.method === "POST") {
    try {
      const fd = await request.formData();
      const file = fd.get("file");
      if (!file || typeof file === "string") return __jsonResp({ ok: false, error: "No file" }, 400);
      const ct = String(file.type || "");
      if (!ct.startsWith("image/")) return __jsonResp({ ok: false, error: "Only images allowed" }, 400);
      if (file.size > 6 * 1024 * 1024) return __jsonResp({ ok: false, error: "Image too large (max 6 MB)" }, 400);

      const cloudName = env.CLOUDINARY_CLOUD_NAME || env.CLOUDINARY_CLOUD || "agnhxdu4";
      const apiKey = env.CLOUDINARY_API_KEY || env.CLOUDINARY_KEY || env.CLOUDINARY_KEY_ID;
      const apiSecret = env.CLOUDINARY_API_SECRET || env.CLOUDINARY_SECRET;
      if (!apiKey || !apiSecret) return __jsonResp({ ok: false, error: "Cloudinary credentials missing in Worker Secrets" }, 500);

      const fileBytes = await file.arrayBuffer();
      const blobFile = new File([fileBytes], file.name || "slip.jpg", { type: ct });

      const timestamp = Math.floor(Date.now() / 1000);
      const folder = "store_slips";
      const transformation = "w_420,c_limit,q_22,f_auto,e_sharpen:60";
      const toSign = `folder=${folder}&timestamp=${timestamp}&transformation=${transformation}`;
      const enc = new TextEncoder();
      const hashBuf = await crypto.subtle.digest("SHA-1", enc.encode(toSign + apiSecret));
      const signature = Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2, "0")).join("");

      const cf = new FormData();
      cf.append("file", blobFile);
      cf.append("api_key", apiKey);
      cf.append("timestamp", String(timestamp));
      cf.append("folder", folder);
      cf.append("transformation", transformation);
      cf.append("signature", signature);

      const [upRes, slipAi] = await Promise.all([
        fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: "POST", body: cf }),
        __analyzeSlipWithLlamaVision(env, fileBytes)
      ]);
      const upData = await upRes.json();
      if (!upData || !upData.secure_url) {
        return __jsonResp({ ok: false, error: (upData && upData.error && upData.error.message) || "Cloudinary upload failed" }, 500);
      }
      return __jsonResp({ ok: true, url: upData.secure_url, slipAi });
    } catch (e) {
      return __jsonResp({ ok: false, error: e.message }, 400);
    }
  }
  
  // 2) Public Store Data (Edge Cached + Secrets Stripped for Speed & Security)
  if (path === "/api/store/public" && request.method === "GET") {
    const [settingsRaw, sectionsRaw, productsRaw, reviewsRaw] = await Promise.all([
      __kvGet(env, "store_settings", null),
      __kvGet(env, "store_sections", null),
      __kvGet(env, "store_products", null),
      __kvGet(env, "store_reviews", [])
    ]);
    const settings = (settingsRaw && typeof settingsRaw === "object") ? settingsRaw : __defaultStoreSettings();
    const sections = (Array.isArray(sectionsRaw) && sectionsRaw.length) ? sectionsRaw : __defaultSections();
    const products = Array.isArray(productsRaw) ? productsRaw : __defaultProducts();
    const reviews = Array.isArray(reviewsRaw) ? reviewsRaw : [];

    const safeSettings = Object.assign({}, settings);
    delete safeSettings.leopardsApiKey;
    delete safeSettings.leopardsApiPass;
    delete safeSettings.googleSheetWebhook;

    const publishedReviews = reviews.filter(r => r && r.published !== false);
    const visibleSections = sections.filter(s => s.visible !== false);
    const visibleProducts = products.filter(p => p.visible !== false);
    const cacheHdr = url.searchParams.has("fresh")
      ? "no-store"
      : "public, max-age=45, s-maxage=60, stale-while-revalidate=120";

    return new Response(JSON.stringify({
      ok: true,
      settings: safeSettings,
      sections: visibleSections,
      products: visibleProducts,
      reviews: publishedReviews,
      ratingStats: __calcRatingStats(publishedReviews)
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": cacheHdr
      }
    });
  }

  // 2.1) Fast Admin CODSaver Bundle (Loads all 6 lists in 1 single parallel call)
  if (path === "/api/admin/codsaver-bundle" && request.method === "GET") {
    if (!isAuthorized(request, env)) return __jsonResp({ ok: false, error: "Unauthorized" }, 401);
    const [orders, blocked, storeReviews, mainReviews, abandoned, settings] = await Promise.all([
      __kvGet(env, "store_orders", []),
      __kvGet(env, "blocked_numbers", []),
      __kvGet(env, "store_reviews", []),
      __kvGet(env, "reviews_data", []),
      __kvGet(env, "store_abandoned", []),
      __kvGet(env, "store_settings", {})
    ]);
    return __jsonResp({
      ok: true,
      orders: Array.isArray(orders) ? orders : [],
      blocked: Array.isArray(blocked) ? blocked : [],
      storeReviews: Array.isArray(storeReviews) ? storeReviews : [],
      mainReviews: Array.isArray(mainReviews) ? mainReviews : [],
      abandoned: Array.isArray(abandoned) ? abandoned : [],
      settings: (settings && typeof settings === "object") ? settings : {}
    });
  }

  // 2.2) Fast Public Website Bundle (1 Edge-Cached Call instead of 12 KV Calls)
  if (path === "/api/website-bundle" && request.method === "GET") {
    const [
      siteTheme, heroImage, profileImage, galleryData, offices,
      hubsData, gatewaysData, gt, gx, rt, rx, reviewsData
    ] = await Promise.all([
      __kvGet(env, "site_theme", null),
      __kvGet(env, "hero_image", null),
      __kvGet(env, "profile_image", null),
      __kvGet(env, "gallery_data", null),
      __kvGet(env, "offices", null),
      __kvGet(env, "hubs_data", null),
      __kvGet(env, "gateways_data", null),
      __kvGet(env, "gateway_trade_title", null),
      __kvGet(env, "gateway_trade_text", null),
      __kvGet(env, "gateway_research_title", null),
      __kvGet(env, "gateway_research_text", null),
      __kvGet(env, "reviews_data", [])
    ]);
    const cacheHdr = url.searchParams.has("fresh")
      ? "no-store"
      : "public, max-age=45, s-maxage=60, stale-while-revalidate=120";
    return new Response(JSON.stringify({
      ok: true,
      siteTheme, heroImage, profileImage, galleryData, offices,
      hubsData, gatewaysData, gt, gx, rt, rx,
      reviewsData: Array.isArray(reviewsData) ? reviewsData : []
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": cacheHdr
      }
    });
  }
  
  // 3) Place Order (Llama AI Address + Receipt Fraud Check + Admin-Only Confirmation)
  if (path === "/api/store/order" && request.method === "POST") {
    try {
      const body = await request.json();
      const data = await __getStoreData(env);
      const settings = data.settings;
      const phoneRaw = String(body.phone || "").trim();
      const phoneNorm = __normPhone(phoneRaw);

      if (!body.name || !phoneRaw || !body.address) {
        return __jsonResp({ ok: false, error: "Name, phone and address are required." }, 400);
      }

      const cleanName = String(body.name || "").trim();
      const cleanAddr = String(body.address || "").trim();
      const pDigits = phoneRaw.replace(/\D/g, "");
      if (cleanName.length < 3 || pDigits.length < 8 || pDigits.length > 15 || cleanAddr.length < 10) {
        return __jsonResp({ ok: false, error: "Valid name, mobile number and complete address are required." }, 400);
      }
      if (/\b(xyz|abc|abcd|test|fake|dummy|asdf|qwerty|andromeda|maras)\b/i.test(cleanName + " " + cleanAddr)) {
        return __jsonResp({ ok: false, error: "Please enter genuine customer details." }, 400);
      }
      if (Number(body.qty || 1) > 50) {
        return __jsonResp({ ok: false, error: "For bulk orders above 50 KG, please contact WhatsApp trade desk." }, 400);
      }
      
      const blocked = await __kvGet(env, "blocked_numbers", []);
      if (Array.isArray(blocked) && blocked.some(b => __normPhone(b.phone || b) === phoneNorm)) {
        return __jsonResp({ ok: false, error: "This phone number is blocked. Please contact us on WhatsApp." }, 403);
      }

      const prod = data.products.find(p => p.id === body.productId);
      if (!prod) return __jsonResp({ ok: false, error: "Product not found." }, 404);

      const variants = Array.isArray(prod.variants) && prod.variants.length ? prod.variants : [{ label: "1 KG", price: 0 }];
      const chosenVariant = variants.find(v => v.label === body.variantLabel) || variants[0];
      const qty = Math.max(0.5, parseFloat(body.qty || 1) || 1);
      const unitCod = Number(chosenVariant.price || 0);
      const unitOnline = Number(chosenVariant.onlinePrice || 0) > 0
        ? Number(chosenVariant.onlinePrice)
        : Math.max(0, unitCod - Number(settings.onlineDiscount || 0));

      const isOverseas = /overseas/i.test(String(body.deliveryMethod || ""));
      let paymentMode = isOverseas ? "overseas_quote" : String(body.paymentMode || "cod_only");
      let unitApplied = unitCod;
      let discount = 0;
      let advanceDue = 0;

      if (!isOverseas && paymentMode === "full_online") {
        unitApplied = unitOnline;
        discount = Math.max(0, (unitCod - unitOnline) * qty);
      } else if (!isOverseas && paymentMode === "cod_advance") {
        advanceDue = Number(settings.advanceAmount || 0);
      }

      const subtotal = unitCod * qty;
      const total = Math.max(0, unitApplied * qty);
      const orderId = "RC-" + Date.now().toString(36).toUpperCase().slice(-5) + Math.floor(100 + Math.random() * 900);
      const token = crypto.randomUUID();
      const cf = request.cf || {};
      const orders = await __kvGet(env, "store_orders", []);

      const paymentTid = String(body.paymentTid || "").trim();
      const paymentSlip = isOverseas ? "" : String(body.paymentSlip || "").trim();
      let slipAi = (body.slipAi && typeof body.slipAi === "object") ? body.slipAi : null;

      // If slip URL exists without slipAi (e.g. older client), inspect via Vision
      if (!isOverseas && paymentSlip && (!slipAi || !slipAi.checked)) {
        try {
          const imgRes = await fetch(paymentSlip);
          if (imgRes.ok) {
            const buf = await imgRes.arrayBuffer();
            slipAi = await __analyzeSlipWithLlamaVision(env, buf);
          }
        } catch (e) {}
      }

      const order = {
        id: orderId,
        token,
        createdAt: Date.now(),
        status: isOverseas ? "Overseas Quote Pending" : "Pending Verification",
        isOverseas,
        shippingTBD: isOverseas,
        source: "Website Store",
        product: { id: prod.id, name: prod.name, image: prod.image || "" },
        variant: { label: chosenVariant.label, price: unitCod },
        qty,
        subtotal,
        discount,
        advanceDue,
        total,
        paymentMode,
        paymentChannel: String(body.paymentChannel || "").trim(),
        paymentTid,
        paymentSlip,
        slipAi,
        paymentVerified: false,
        deliveryMethod: body.deliveryMethod || "COD All Pakistan",
        customer: {
          name: String(body.name || "").trim(),
          phone: phoneRaw,
          phoneNorm,
          city: String(body.city || "").trim(),
          address: String(body.address || "").trim(),
          note: String(body.note || "").trim(),
          gps: String(body.gps || "").trim()
        },
        meta: {
          country: cf.country || "",
          city: cf.city || "",
          region: cf.region || "",
          timezone: cf.timezone || "",
          ip: request.headers.get("CF-Connecting-IP") || ""
        },
        history: [{ action: "created", at: Date.now(), note: "Order placed (Admin verification pending)" }]
      };

      // Free Llama AI Address Check + Smart Risk Engine
      const addressAi = await __analyzeAddressWithLlama(env, order);
      if (addressAi) order.addressAi = addressAi;

      try {
        let riskScore = 0;
        const riskReasons = [];
        const addrStr = String(order.customer.address || "");

        if (addrStr.length < 15) { riskScore += 30; riskReasons.push("Short address"); }
        if (addressAi) {
          if (addressAi.quality === "fake") { riskScore += 55; riskReasons.push("🚨 AI Fake Address: " + addressAi.reason); }
          else if (addressAi.quality === "vague") { riskScore += 20; riskReasons.push("⚠ AI Vague Address: " + addressAi.reason); }
          else { riskReasons.push("✓ AI Address OK"); }
        }
        if (/(test|fake|dummy|xxx|asdf|qwerty|123123)/i.test(addrStr + " " + order.customer.name)) {
          riskScore += 45; riskReasons.push("🚨 Test/Fake keywords");
        }
        if (!isOverseas && cf && cf.country && cf.country !== "PK") {
          riskScore += 20; riskReasons.push("Foreign IP: " + cf.country);
        }

        const prevBad = (orders || []).filter(o => !o.deleted && __normPhone(o.customer?.phone) === phoneNorm && /cancel|return/i.test(String(o.status || "")));
        if (prevBad.length > 0) { riskScore += 40; riskReasons.push("Prev Cancel/Return (" + prevBad.length + ")"); }

        const prev24h = (orders || []).filter(o => !o.deleted && __normPhone(o.customer?.phone) === phoneNorm && (Date.now() - (o.createdAt || o.at || 0)) < 86400000);
        if (prev24h.length >= 2) { riskScore += 15; riskReasons.push("Multiple orders in 24h"); }

        // Duplicate TID Check
        const tidClean = paymentTid.trim();
        if (!isOverseas && tidClean.length >= 6 && tidClean !== "SHIPPING_TBD") {
          const dup = (orders || []).find(o => !o.deleted && String(o.paymentTid || "").trim() === tidClean);
          if (dup) { riskScore += 60; riskReasons.push("🚨 Duplicate TID (already in #" + dup.id + ")"); }
        }

        // Llama Vision Receipt Check
        if (!isOverseas && paymentMode !== "cod_only") {
          if (slipAi && slipAi.checked) {
            if (slipAi.verdict === "FAKE_OR_UNRELATED") {
              riskScore += 65;
              riskReasons.push("🚨 AI FAKE SLIP (" + slipAi.imageType + "): " + slipAi.summary);
            } else if (slipAi.isReceipt) {
              riskReasons.push("✓ AI Real Slip (" + (slipAi.bankOrApp || "Bank") + (slipAi.amountPkr ? " · Rs." + slipAi.amountPkr : "") + ")");
              const expectedAmt = paymentMode === "full_online" ? total : advanceDue;
              if (slipAi.amountPkr > 0 && expectedAmt > 0 && slipAi.amountPkr < expectedAmt * 0.85) {
                riskScore += 25;
                riskReasons.push("⚠ Slip Rs." + slipAi.amountPkr + " < Order Rs." + expectedAmt);
              }
              if (slipAi.senderName && order.customer.name) {
                const cWords = order.customer.name.toLowerCase().split(/\s+/).filter(w => w.length > 2);
                const sLower = slipAi.senderName.toLowerCase();
                if (cWords.length && !cWords.some(w => sLower.includes(w))) {
                  riskReasons.push("ℹ Slip sender: " + slipAi.senderName);
                }
              }
            } else {
              riskScore += 15;
              riskReasons.push("⚠ AI Slip unclear — manual check needed");
            }
          } else if (!paymentSlip && tidClean.length < 5) {
            riskScore += 25;
            riskReasons.push("⚠ No receipt or TID");
          }
        } else if (!isOverseas && paymentMode === "cod_only") {
          riskScore += 10;
          riskReasons.push("COD (verify balance/call before dispatch)");
        }

        riskScore = Math.min(100, riskScore);
        const riskLevel = riskScore >= 50 ? "RED" : (riskScore >= 25 ? "YELLOW" : "GREEN");
        const riskLabel = riskLevel === "RED" ? "🔴 High Risk" : (riskLevel === "YELLOW" ? "🟡 Medium" : "🟢 Safe");
        order.risk = { score: riskScore, level: riskLevel, label: riskLabel, reasons: riskReasons };
      } catch (e) {
        order.risk = { score: 20, level: "YELLOW", label: "🟡 Manual Check", reasons: [] };
      }

      orders.unshift(order);
      await __kvPut(env, "store_orders", orders);

      const portalUrl = `${ROYAL_STORE_BASE}/order/${orderId}?token=${token}`;
      const slipLine = order.paymentSlip ? `\nReceipt: ${order.paymentSlip}` : "";
      const tidLine = (paymentTid && paymentTid !== "SHIPPING_TBD") ? `\nTID: ${paymentTid}` : "";
      const waText = encodeURIComponent(
        isOverseas
          ? `Assalam o Alaikum! 🌍 OVERSEAS ORDER QUOTE REQUEST (#${orderId})\nProduct: ${prod.name} (${chosenVariant.label}) x${qty}\nProduct Value: PKR ${total} (Shipping TBD)\nName: ${order.customer.name}\nCity/Country: ${order.customer.city}\nAddress: ${order.customer.address}\nPlease confirm shipping charges & arrival time first.\nOrder Status Link: ${portalUrl}`
          : `Assalam o Alaikum, Order Request #${orderId} (Verification Pending):\nProduct: ${prod.name} (${chosenVariant.label}) x${qty}\nTotal: PKR ${total}\nPayment: ${order.paymentChannel || order.paymentMode}${tidLine}\nName: ${order.customer.name}\nAddress: ${order.customer.address}\nTrack Status: ${portalUrl}${slipLine}`
      );
      const waLink = `https://wa.me/${settings.whatsapp || ROYAL_WA_NUMBER}?text=${waText}`;

      return __jsonResp({
        ok: true,
        orderId,
        token,
        total,
        advanceDue,
        discount,
        status: order.status,
        portalUrl,
        whatsappLink: waLink,
        risk: order.risk,
        slipAi: order.slipAi,
        message: "Order submitted for Admin verification."
      });
    } catch (e) {
      return __jsonResp({ ok: false, error: "Invalid request: " + e.message }, 400);
    }
  }

  // 4) Customer Safe My Orders Sync (Phone + Order ID Required for Privacy)
  if (path === "/api/my-orders" && request.method === "GET") {
    try {
      const limResp = await __hitPublicLimit(env, request, "my_orders", 15, 600);
      if (limResp) return limResp;

      const rawPhone = url.searchParams.get("phone") || "";
      const qOrderId = String(url.searchParams.get("orderId") || "").trim().toUpperCase();
      const qPhone = __normPhone(rawPhone);
      if (!qPhone || qPhone.length < 10) {
        return __jsonResp({ ok: false, error: "Valid mobile number required (e.g. 03xxxxxxxxx)." }, 400);
      }
      if (!qOrderId || qOrderId.length < 4) {
        return __jsonResp({ ok: false, error: "Please also enter your Order ID (or last 4 characters) for privacy." }, 400);
      }

      const allOrders = await __kvGet(env, "store_orders", []);
      const arr = Array.isArray(allOrders) ? allOrders : [];
      const matched = arr
        .filter(o => !o.deleted && __normPhone(o.customer?.phoneNorm || o.customer?.phone || "") === qPhone)
        .filter(o => String(o.id || "").toUpperCase() === qOrderId || String(o.id || "").toUpperCase().endsWith(qOrderId))
        .sort((a, b) => (b.createdAt || b.at || 0) - (a.createdAt || a.at || 0));

      const myOrders = matched.slice(0, 10).map(o => ({
        id: o.id,
        createdAt: o.createdAt || o.at || 0,
        status: o.status || "Pending Verification",
        product: o.product?.name || "",
        variant: o.variant?.label || "",
        qty: o.qty || 1,
        total: o.total || 0,
        tracking: o.tracking || "",
        portalUrl: `${ROYAL_STORE_BASE}/order/${o.id}?token=${o.token || ""}`
      }));

      return __jsonResp({
        ok: true,
        count: myOrders.length,
        orders: myOrders
      });
    } catch (e) {
      return __jsonResp({ ok: false, error: "My Orders error: " + e.message }, 400);
    }
  }

  // 5) Customer Helper AI ("Royal Saver Help" — Free Llama)
  if (path === "/api/customer-help" && request.method === "POST") {
    try {
      const body = await request.json();
      const msg = String(body.message || "").trim().slice(0, 400);
      const lang = String(body.lang || "ur");
      if (!msg) return __jsonResp({ ok: false, error: "Message required" }, 400);

      if (!env.AI) {
        return __jsonResp({ ok: true, reply: "مدد کے لیے واٹس ایپ +92 333 6665688 پر رابطہ کریں۔" });
      }
      const sys = `You are Royal Saver Help for Royal Chilghoza Store (Pakistan & Worldwide). Help customers fill the checkout form (Full Name, 03XXXXXXXXX WhatsApp, Complete Address with area/landmark, selecting Pakistan Courier / By-Hand Rawalpindi / Overseas WhatsApp quote, uploading payment slip). Keep answers under 4 short lines, polite, and reply in language: ${lang}. WhatsApp: +92 333 6665688.`;
      const models = ["@cf/meta/llama-3.1-8b-instruct", "@cf/meta/llama-3.3-70b-instruct-fp8-fast"];
      for (const m of models) {
        try {
          const r = await env.AI.run(m, {
            messages: [{ role: "system", content: sys }, { role: "user", content: msg }],
            max_tokens: 220,
            temperature: 0.4
          });
          const reply = r?.response || r?.result;
          if (reply) return __jsonResp({ ok: true, reply });
        } catch (e) {}
      }
      return __jsonResp({ ok: true, reply: "براہِ کرم مکمل نام، 03XXXXXXXXX نمبر اور قریبی مشہور جگہ سمیت پتہ لکھیں۔ مدد کے لیے واٹس ایپ: +92 333 6665688" });
    } catch (e) {
      return __jsonResp({ ok: false, error: e.message }, 400);
    }
  }

  // 6) Upgraded Admin CODSaver AI (Vision Re-Audit + Drafts + Courier Help)
  if (path === "/api/codsaver-ai" && request.method === "POST") {
    if (!isAuthorized(request, env)) return __jsonResp({ ok: false, error: "Unauthorized" }, 401);
    try {
      const body = await request.json();
      const task = String(body.task || "draft");
      const lang = String(body.lang || "ur");
      const order = body.order || {};
      const extra = String(body.extra || "");

      if (task === "audit_slip" && order.paymentSlip && env.AI) {
        try {
          const imgRes = await fetch(order.paymentSlip);
          if (imgRes.ok) {
            const buf = await imgRes.arrayBuffer();
            const slipAi = await __analyzeSlipWithLlamaVision(env, buf);
            return __jsonResp({ ok: true, slipAi, reply: slipAi.summary, engine: "llama-vision" });
          }
        } catch (e) {
          return __jsonResp({ ok: false, error: "Could not inspect slip: " + e.message }, 500);
        }
      }

      const safeOrder = {
        id: order.id || "",
        status: order.status || "",
        product: order.product?.name || "",
        variant: order.variant?.label || "",
        qty: order.qty || 1,
        total: order.total || 0,
        delivery: order.deliveryMethod || "COD",
        customerName: order.customer?.name || "Customer",
        city: order.customer?.city || "",
        address: order.customer?.address || "",
        tracking: order.tracking || "",
        paymentTid: order.paymentTid || "",
        paymentVerified: !!order.paymentVerified,
        slipAi: order.slipAi || null,
        addressAi: order.addressAi || null,
        riskLabel: order.risk?.label || "",
        riskScore: order.risk?.score || 0,
        riskReasons: Array.isArray(order.risk?.reasons) ? order.risk.reasons.join(", ") : ""
      };

      const systemPrompt = `You are Royal CODSaver AI for Royal Chilghoza Pine Nuts (Chilas, Pakistan).
Never ask for or output card numbers/CVV/PIN/OTP.
Be concise, practical, and write in language: ${lang}. WhatsApp: +92 333 6665688.`;

      const userPrompt = `Task: ${task}\nOrder: ${JSON.stringify(safeOrder)}\nNote: ${extra}`;
      if (env.AI) {
        const llamaModels = ["@cf/meta/llama-3.3-70b-instruct-fp8-fast", "@cf/meta/llama-3.1-8b-instruct"];
        for (const model of llamaModels) {
          try {
            const res = await env.AI.run(model, {
              messages: [{ role: "system", content: systemPrompt }, { role: "user", content: userPrompt }],
              max_tokens: 450,
              temperature: 0.4
            });
            const reply = res?.response || res?.result;
            if (reply) return __jsonResp({ ok: true, reply, engine: "llama:" + model });
          } catch (e) {}
        }
      }
      return __jsonResp({ ok: false, error: "AI engine busy" }, 503);
    } catch (e) {
      return __jsonResp({ ok: false, error: e.message }, 500);
    }
  }

  // 7) Admin Orders Manage (Delete, Restore, Test Flag, Clear Test Orders)
  if (path === "/api/admin/orders-manage" && request.method === "POST") {
    try {
      if (!isAuthorized(request, env)) {
        return __jsonResp({ ok: false, error: "Unauthorized" }, 401);
      }
      const body = await request.json();
      const action = String(body.action || "");
      const id = String(body.id || "");
      const ids = Array.isArray(body.ids) ? body.ids.map(String) : [];
      const now = Date.now();

      let orders = await __kvGet(env, "store_orders", []);
      orders = Array.isArray(orders) ? orders : [];

      if (action === "soft_delete") {
        const idx = orders.findIndex(o => o.id === id);
        if (idx === -1) return __jsonResp({ ok: false, error: "Order not found" }, 404);
        orders[idx].deleted = true;
        orders[idx].deletedAt = now;
      } else if (action === "restore") {
        const idx = orders.findIndex(o => o.id === id);
        if (idx === -1) return __jsonResp({ ok: false, error: "Order not found" }, 404);
        orders[idx].deleted = false;
        delete orders[idx].deletedAt;
      } else if (action === "toggle_test") {
        const idx = orders.findIndex(o => o.id === id);
        if (idx === -1) return __jsonResp({ ok: false, error: "Order not found" }, 404);
        orders[idx].isTest = !orders[idx].isTest;
      } else if (action === "hard_delete") {
        const before = orders.length;
        orders = orders.filter(o => o.id !== id);
        if (orders.length === before) return __jsonResp({ ok: false, error: "Order not found" }, 404);
      } else if (action === "hard_delete_many") {
        const idSet = new Set(ids);
        orders = orders.filter(o => !idSet.has(o.id));
      } else if (action === "delete_all_test") {
        orders = orders.filter(o => !o.isTest);
      } else if (action === "clear_deleted" || action === "empty_trash") {
        orders = orders.filter(o => !o.deleted);
      } else {
        return __jsonResp({ ok: false, error: "Unknown action: " + action }, 400);
      }

      await __kvPut(env, "store_orders", orders);
      return __jsonResp({
        ok: true,
        action,
        total: orders.length,
        active: orders.filter(o => !o.deleted).length,
        trashed: orders.filter(o => o.deleted).length
      });
    } catch (e) {
      return __jsonResp({ ok: false, error: "Orders manage error: " + e.message }, 400);
    }
  }

  // 8) Customer Order Portal API
  if (path.startsWith("/api/order/portal/") && request.method === "GET") {
    const id = decodeURIComponent(path.split("/").pop() || "");
    const token = url.searchParams.get("token") || "";
    const orders = await __kvGet(env, "store_orders", []);
    const order = orders.find(o => o.id === id && (!o.token || o.token === token));
    if (!order) return __jsonResp({ ok: false, error: "Order not found or invalid token." }, 404);
    return __jsonResp({ ok: true, order });
  }

  // 9) Customer Portal Actions (Cancel / Address Update ONLY — Confirmation is Admin-Only!)
  if (path === "/api/order/action" && request.method === "POST") {
    try {
      const body = await request.json();
      const orders = await __kvGet(env, "store_orders", []);
      const idx = orders.findIndex(o => o.id === body.id && (!o.token || o.token === body.token));
      if (idx === -1) return __jsonResp({ ok: false, error: "Order not found." }, 404);

      const order = orders[idx];
      const action = String(body.action || "");
      const now = Date.now();
      const stCur = String(order.status || "").toLowerCase();

      if (action === "confirm") {
        return __jsonResp({ ok: false, error: "Only Admin confirms orders after verifying payment & balance." }, 403);
      }

      if (
        stCur.includes("deliver") ||
        stCur.includes("cancel") ||
        stCur.includes("return") ||
        stCur.includes("dispatch") ||
        stCur.includes("confirm") ||
        stCur.includes("verif")
      ) {
        return __jsonResp({ ok: false, error: "This order is already verified/locked. Contact us on WhatsApp." }, 400);
      }

      if (action === "cancel") {
        order.status = "Cancelled";
        order.history = order.history || [];
        order.history.push({ action: "customer_cancel", at: now, note: "Cancelled via Order Portal" });
        orders[idx] = order;
        await __kvPut(env, "store_orders", orders);
        return __jsonResp({ ok: true, status: order.status, message: "Order cancelled." });
      }

      if (action === "change") {
        const noteParts = [];
        if (body.address) { order.customer.address = String(body.address).trim(); noteParts.push("Address updated"); }
        if (body.qty) { order.qty = Math.max(0.5, parseFloat(body.qty) || order.qty); noteParts.push("Qty -> " + order.qty); }
        order.status = "Change Requested";
        order.history = order.history || [];
        order.history.push({ action: "customer_change", at: now, note: noteParts.join("; ") || "Change requested" });
        orders[idx] = order;
        await __kvPut(env, "store_orders", orders);
        return __jsonResp({ ok: true, status: order.status, message: "Details updated! Pending Admin verification." });
      }

      return __jsonResp({ ok: false, error: "Unknown action." }, 400);
    } catch (e) {
      return __jsonResp({ ok: false, error: e.message }, 400);
    }
  }

  // 10) Public Review Submit (Pending Admin Approval)
  // 10) Public Review Submit (Delivered Orders Only + Pending Admin Approval)
if (path === "/api/store/review" && request.method === "POST") {
  try {
    const body = await request.json();
    const orderId = String(body.orderId || "").trim();
    const token = String(body.token || "").trim();
    const text = String(body.text || "").trim();
    const rating = Math.min(5, Math.max(1, parseInt(body.rating || 5, 10) || 5));

    if (!orderId || !token) {
      return __jsonResp({ ok: false, error: "Only delivered customers can review. Open your Order Portal link." }, 403);
    }

    // Max 9 words check
    const words = text.split(/\s+/).filter(Boolean);
    if (words.length > 9) {
      return __jsonResp({ ok: false, error: "Review must be 9 words or less." }, 400);
    }

    const orders = await __kvGet(env, "store_orders", []);
    const oIdx = Array.isArray(orders) ? orders.findIndex(o => o.id === orderId && o.token === token) : -1;
    if (oIdx === -1) {
      return __jsonResp({ ok: false, error: "Order not found or invalid token." }, 404);
    }

    const ord = orders[oIdx];
    const st = String(ord.status || "").toLowerCase();
    if (!st.includes("deliver")) {
      return __jsonResp({ ok: false, error: "Review allowed only after delivery." }, 400);
    }
    if (ord.reviewSubmitted) {
      return __jsonResp({ ok: false, error: "Review already submitted for this order." }, 400);
    }

    const reviews = await __kvGet(env, "store_reviews", []);
    const arr = Array.isArray(reviews) ? reviews : [];

    arr.unshift({
      name: String(ord.customer?.name || body.name || "Customer").trim(),
      country: String(body.country || ord.meta?.country || "PK").trim(),
      role: "Verified Buyer",
      orderId,
      rating,
      text,
      published: false,
      createdAt: Date.now()
    });
    await __kvPut(env, "store_reviews", arr);

    orders[oIdx].reviewSubmitted = true;
    await __kvPut(env, "store_orders", orders);

    return __jsonResp({ ok: true, message: "Thank you! Your review is submitted for moderation." });
  } catch (e) {
    return __jsonResp({ ok: false, error: e.message }, 400);
  }
}

  // 10.5) Public Main Website Review Submit (1 per 24h IP Limit + Honeypot + No Phones/Links)
  if (path === "/api/reviews/public-submit" && request.method === "POST") {
    try {
      if (!isAuthorized(request, env)) {
        const limResp = await __hitPublicLimit(env, request, "main_review_24h", 1, 86400);
        if (limResp) return limResp;
      }

      const body = await request.json();
      if (String(body.trapWebsite || "").trim() !== "") {
        return __jsonResp({ ok: false, error: "Spam blocked." }, 403);
      }

      const name = String(body.name || "").trim();
      const country = String(body.country || "").trim();
      const role = String(body.role || "Client / Trade Partner").trim();
      const text = String(body.text || "").trim();
      const rating = Math.min(5, Math.max(1, parseInt(body.rating || 5, 10) || 5));

      if (name.length < 3 || text.length < 3) {
        return __jsonResp({ ok: false, error: "Name and short feedback are required." }, 400);
      }
      if (/\d{5,}|https?:\/\/|www\.|wa\.me|\.com|\.pk|\.cn|<|>/i.test(text + " " + name)) {
        return __jsonResp({ ok: false, error: "Phone numbers, HTML tags and links are not allowed." }, 400);
      }
      const words = text.split(/\s+/).filter(Boolean);
      if (words.length > 9 || text.length > 90) {
        return __jsonResp({ ok: false, error: "Maximum 9 words allowed in feedback." }, 400);
      }

      let arr = await __kvGet(env, "reviews_data", []);
      arr = Array.isArray(arr) ? arr : [];
      if (arr.some(x => String(x.text || "").trim().toLowerCase() === text.toLowerCase())) {
        return __jsonResp({ ok: false, error: "Duplicate review already submitted." }, 400);
      }
      arr.unshift({ name, country, role, rating, text, published: false, createdAt: Date.now() });
      await __kvPut(env, "reviews_data", arr.slice(0, 100));

      return __jsonResp({ ok: true, message: "Thank you! Your review has been sent to Admin for approval." });
    } catch (e) {
      return __jsonResp({ ok: false, error: e.message }, 400);
    }
  }
  
  // 11) Order Portal HTML Page (/order/:id?token=...)
  if (path.startsWith("/order/") && request.method === "GET") {
    const id = decodeURIComponent(path.split("/")[2] || "");
    const token = url.searchParams.get("token") || "";
    const orders = await __kvGet(env, "store_orders", []);
    const order = orders.find(o => o.id === id && (!o.token || o.token === token));
    const data = await __getStoreData(env);
    if (!order) {
      return new Response("<h2 style='font-family:sans-serif;padding:20px;background:#03140A;color:#D4AF37;'>Order not found or invalid link.</h2>", {
        status: 404,
        headers: { "Content-Type": "text/html; charset=utf-8" }
      });
    }
    return new Response(__renderOrderPortalHtml(order, data.settings), {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
    });
  }

  // 12) Sitemap for Store Sections (Excludes hidden/empty draft sections)
  if (path === "/sitemap-store.xml" && request.method === "GET") {
    const data = await __getStoreData(env);
    const secs = data.sections.filter(s =>
      s.visible !== false &&
      data.products.some(p => p.visible !== false && p.sectionId === s.id && p.image && String(p.image).trim() !== "")
    );
    const urls = [`${ROYAL_STORE_BASE}/store`]
      .concat(secs.map(s => `${ROYAL_STORE_BASE}/store/${s.id}`))
      .map(u => `<url><loc>${u}</loc><changefreq>daily</changefreq><priority>0.8</priority></url>`)
      .join("");
    const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;
    return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
  }
  
  // 12.1) Save Incomplete / Abandoned Checkout Lead
  if (path === "/api/store/abandoned" && request.method === "POST") {
    try {
      const body = await request.json();
      const name = String(body.name || "").trim();
      const phone = String(body.phone || "").trim();
      const pNorm = __normPhone(phone);
      if (!name || pNorm.length < 9) return __jsonResp({ ok: false }, 400);

      let list = await __kvGet(env, "store_abandoned", []);
      list = Array.isArray(list) ? list : [];
      const recentDup = list.find(x => __normPhone(x.phone) === pNorm && (Date.now() - (x.at || 0)) < 6 * 3600 * 1000);
      if (!recentDup) {
        list.unshift({
          name,
          phone,
          city: String(body.city || "").trim(),
          address: String(body.address || "").trim(),
          product: String(body.product || "").trim(),
          variant: String(body.variant || "").trim(),
          qty: body.qty || 1,
          total: Number(body.total || 0),
          at: Date.now()
        });
        await __kvPut(env, "store_abandoned", list.slice(0, 100));
      }
      return __jsonResp({ ok: true });
    } catch (e) {
      return __jsonResp({ ok: false, error: e.message }, 400);
    }
  }

  // 12.2) Delete Delivered Payment Slip(s) from Cloudinary (Save 25GB Free Storage)
  if (path === "/api/admin/delete-slip" && request.method === "POST") {
    try {
      if (!isAuthorized(request, env)) return __jsonResp({ ok: false, error: "Unauthorized" }, 401);
      const body = await request.json();
      const orderId = String(body.orderId || "").trim();
      const bulkDays = body.bulkDays !== undefined ? Number(body.bulkDays) : -1;

      const cloudName = env.CLOUDINARY_CLOUD_NAME || env.CLOUDINARY_CLOUD || "agnhxdu4";
      const apiKey = env.CLOUDINARY_API_KEY || env.CLOUDINARY_KEY || env.CLOUDINARY_KEY_ID;
      const apiSecret = env.CLOUDINARY_API_SECRET || env.CLOUDINARY_SECRET;
      if (!apiKey || !apiSecret) return __jsonResp({ ok: false, error: "Cloudinary secrets missing" }, 500);

      let orders = await __kvGet(env, "store_orders", []);
      orders = Array.isArray(orders) ? orders : [];

      async function destroySlipUrl(slipUrl) {
        const m = String(slipUrl || "").match(/\/upload\/(?:v\d+\/)?(.+?)\.[a-z0-9]+$/i);
        if (!m) return false;
        const publicId = decodeURIComponent(m[1]);
        const ts = Math.floor(Date.now() / 1000);
        const sig = await sha1(`public_id=${publicId}&timestamp=${ts}` + apiSecret);
        const fd = new FormData();
        fd.append("public_id", publicId);
        fd.append("api_key", apiKey);
        fd.append("timestamp", String(ts));
        fd.append("signature", sig);
        const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, { method: "POST", body: fd });
        const d = await res.json();
        return !!(d && (d.result === "ok" || d.result === "not found"));
      }

      let cleaned = 0;
      const cutoff = bulkDays > 0 ? (Date.now() - bulkDays * 86400000) : Date.now() + 1000;

      for (let i = 0; i < orders.length; i++) {
        const o = orders[i];
        if (!o || !o.paymentSlip) continue;
        const matchSingle = orderId && o.id === orderId;
        const matchBulk = !orderId && bulkDays >= 0 && /deliver/i.test(String(o.status || "")) && (o.createdAt || o.at || 0) <= cutoff;
        if (matchSingle || matchBulk) {
          await destroySlipUrl(o.paymentSlip);
          o.paymentSlip = "";
          o.slipDeleted = true;
          o.slipDeletedAt = Date.now();
          cleaned++;
        }
      }

      if (cleaned > 0) await __kvPut(env, "store_orders", orders);
      return __jsonResp({ ok: true, cleaned });
    } catch (e) {
      return __jsonResp({ ok: false, error: e.message }, 500);
    }
  }

  // 12.3) Leopards Courier COD API Proxy (Track & Book)
  if (path === "/api/courier/leopards" && request.method === "POST") {
    try {
      if (!isAuthorized(request, env)) return __jsonResp({ ok: false, error: "Unauthorized" }, 401);
      const body = await request.json();
      const action = String(body.action || "track");
      const data = await __getStoreData(env);
      const s = data.settings || {};
      const apiKey = String(s.leopardsApiKey || env.LEOPARDS_API_KEY || "").trim();
      const apiPass = String(s.leopardsApiPass || env.LEOPARDS_API_PASS || "").trim();

      if (!apiKey || !apiPass) {
        return __jsonResp({ ok: false, error: "Leopards API Key & Password missing. Add them in CODSaver -> Leopards / Sheets tab." }, 400);
      }

      if (action === "track") {
        const cn = String(body.tracking || "").trim();
        if (!cn) return __jsonResp({ ok: false, error: "Enter Leopards Tracking / CN number first." }, 400);
        const r = await fetch("https://merchantapi.leopardscourier.com/api/trackBookedPacket/format/json/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ api_key: apiKey, api_password: apiPass, track_numbers: cn })
        });
        const res = await r.json();
        const pkt = res?.packet_list?.[0];
        if (!pkt) {
          return __jsonResp({ ok: false, error: res?.error || "Packet not found on Leopards." }, 400);
        }
        const rawSt = String(pkt.booked_packet_status || "");
        let mappedStatus = "Dispatched";
        if (/deliver/i.test(rawSt)) mappedStatus = "Delivered";
        else if (/return|cancel/i.test(rawSt)) mappedStatus = "Returned";
        else if (/pending|hold|issue|re-attempt/i.test(rawSt)) mappedStatus = "Courier Issue";

        return __jsonResp({ ok: true, tracking: cn, status: mappedStatus, message: rawSt || "Synced", raw: pkt });
      }

      if (action === "book") {
        let orders = await __kvGet(env, "store_orders", []);
        const o = Array.isArray(orders) ? orders.find(x => x.id === body.orderId) : null;
        if (!o) return __jsonResp({ ok: false, error: "Order not found" }, 404);

        const cityResp = await fetch("https://merchantapi.leopardscourier.com/api/getAllCities/format/json/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ api_key: apiKey, api_password: apiPass })
        });
        const cityData = await cityResp.json();
        const cities = Array.isArray(cityData?.city_list) ? cityData.city_list : [];
        const targetCity = String(o.customer?.city || o.customer?.address || "").toLowerCase();
        const destObj = cities.find(c => targetCity.includes(String(c.name || "").toLowerCase()));
        if (!destObj) {
          return __jsonResp({ ok: false, error: "Could not match destination city in Leopards list. Please verify customer City name." }, 400);
        }

        const kgM = String(o.variant?.label || "").match(/(\d+(?:\.\d+)?)\s*(kg|g)/i);
        const unitGrams = kgM ? (kgM[2].toLowerCase() === "g" ? parseFloat(kgM[1]) : parseFloat(kgM[1]) * 1000) : 1000;
        const grams = Math.max(100, Math.round(unitGrams * Number(o.qty || 1)));
        const collectAmt = o.paymentVerified ? 0 : Math.round(Number(o.total || 0));

        const bookRes = await fetch("https://merchantapi.leopardscourier.com/api/bookPacket/format/json/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            api_key: apiKey,
            api_password: apiPass,
            booked_packet_weight: grams,
            booked_packet_no_piece: 1,
            booked_packet_collect_amount: collectAmt,
            booked_packet_order_id: o.id,
            origin_city: "self",
            destination_city: destObj.id,
            shipment_name_eng: "self",
            shipment_email: "self",
            shipment_phone: "self",
            shipment_address: "self",
            consignment_name_eng: o.customer?.name || "Customer",
            consignment_phone: o.customer?.phone || "",
            consignment_address: o.customer?.address || "",
            special_instructions: `${o.product?.name || ""} (${o.variant?.label || ""}) x${o.qty || 1}`
          })
        });
        const bd = await bookRes.json();
        if (!bd || bd.status != 1 || !bd.track_number) {
          return __jsonResp({ ok: false, error: bd?.error || "Leopards booking failed (check shipper profile in Leopards portal)." }, 400);
        }
        return __jsonResp({ ok: true, tracking: bd.track_number, status: "Dispatched", message: "Booked CN: " + bd.track_number });
      }

      return __jsonResp({ ok: false, error: "Unknown Leopards action" }, 400);
    } catch (e) {
      return __jsonResp({ ok: false, error: e.message }, 500);
    }
  }
  
  // 13) Auto SSR for /store and /store/:slug
  if ((path === "/store" || path === "/store/" || path.startsWith("/store/")) && request.method === "GET") {
    const slug = path.startsWith("/store/") ? decodeURIComponent(path.split("/")[2] || "") : "";
    const data = await __getStoreData(env);
    const activeSection = slug ? data.sections.find(s => s.id === slug || __slug(s.name) === slug) : null;

    if (slug && !activeSection) {
      return new Response("<h2 style='font-family:sans-serif;padding:20px;'>Store section not found. <a href='/store'>Go to Store</a></h2>", {
        status: 404,
        headers: { "Content-Type": "text/html; charset=utf-8" }
      });
    }

    const html = __renderStoreSSRHtml({
      settings: data.settings,
      sections: data.sections,
      products: data.products,
      reviews: data.reviews,
      activeSection
    });

    return new Response(html, {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=60" }
    });
  }
    return null;
}
