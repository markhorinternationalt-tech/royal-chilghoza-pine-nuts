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
    if (url.hostname === "royal-chilghoza-pine-nuts.markhor-international-t.workers.dev") {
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
        const value = await env.ROYAL_KV.get(key);
        if (value === null) {
          return json({ ok: false, error: "Not found", key }, cors, 404);
        }
        try {
          return json({ ok: true, key, value: JSON.parse(value) }, cors);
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

    // ✅ تمام گیٹ ویز لاؤ (trade + research + KV سے)
    const allGateways = ["trade", "research"];
    try {
      const gatewaysRaw = await env.ROYAL_KV.get("gateways_data");
      const gatewaysData = gatewaysRaw ? JSON.parse(gatewaysRaw) : null;
      if (Array.isArray(gatewaysData)) {
        gatewaysData.forEach(g => {
          const slug = g.id || g.slug;
          if (slug && !allGateways.includes(slug)) {
            allGateways.push(slug);
          }
        });
      }
    } catch (e) { /* ignore */ }

    // ✅ hubs_data لاؤ
    let hubsData = null;
    try {
      const hubsRaw = await env.ROYAL_KV.get("hubs_data");
      hubsData = hubsRaw ? JSON.parse(hubsRaw) : null;
    } catch (e) { /* ignore */ }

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

    // ✅ ہر گیٹ وے اور اس کے ہبز
    for (const gw of allGateways) {
      xml += `  <url><loc>${base}/${gw}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.95</priority></url>\n`;

      let hubSlugs = [];

      // ✅ پہلے hub_slugs KV سے لاؤ (routing کی طرح — SHORT slugs)
let SITEMAP_HUB_SLUGS_MAP = null;
try {
  const kvSlugsRaw = await env.ROYAL_KV.get("hub_slugs");
  if (kvSlugsRaw) SITEMAP_HUB_SLUGS_MAP = JSON.parse(kvSlugsRaw);
} catch (e) { /* ignore */ }

if (SITEMAP_HUB_SLUGS_MAP && SITEMAP_HUB_SLUGS_MAP[gw]) {
  hubSlugs = SITEMAP_HUB_SLUGS_MAP[gw];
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
  },
});
      } catch (err) {
        return new Response(`Error: ${err.message}`, { status: 500, headers: cors });
      }
    }

    return new Response("Not Found", { status: 404, headers: cors });
  },
};

// =========================================================
// HELPERS
// =========================================================

function isAuthorized(request, env) {
  const token = request.headers.get("Authorization")?.replace(/^Bearer\s+/, "");
  return !!env.ADMIN_TOKEN && token === env.ADMIN_TOKEN;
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
  "@type": "Product",
  "name": "Royal Chilghoza Pine Nuts",
  "description": hubDesc,
  "image": jsonLdImages.length > 0 ? jsonLdImages : ["https://chilgozapinenuts.com/royal-profile-pic.jpg"],
  "brand": {
    "@type": "Brand",
    "name": "Royal Chilghoza Pine Nuts"
  },
  "category": "Chilghoza Pine Nuts",
  "countryOfOrigin": {
    "@type": "Country",
    "name": "Pakistan"
  },
  "manufacturer": {
    "@type": "Organization",
    "name": "Markhor Global SMC Pvt Ltd",
    "url": "https://chilgozapinenuts.com",
    "logo": "https://chilgozapinenuts.com/royal-profile-pic.jpg"
  },
  "offers": {
  "@type": "AggregateOffer",
  "url": fullUrl,
  "priceCurrency": "USD",
  "lowPrice": "20",
  "highPrice": "45",
  "offerCount": "4",
  "availability": "https://schema.org/InStock",
  "itemCondition": "https://schema.org/NewCondition",
  "areaServed": ["US", "CN", "HK", "DE", "AE", "SA", "GB", "PK"],
  "seller": {
    "@type": "Organization",
    "name": "Royal Chilghoza Pine Nuts"
  }
},
"review": {
  "@type": "Review",
  "reviewRating": {
    "@type": "Rating",
    "ratingValue": "5",
    "bestRating": "5"
  },
  "author": {
    "@type": "Person",
    "name": "International Buyer"
  },
  "reviewBody": "Premium quality Chilghoza Pine Nuts from Chilas — excellent for export."
},
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.9",
    "reviewCount": "5",
    "bestRating": "5",
    "worstRating": "1"
  }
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
  <link rel="stylesheet" href="/style.css?v=2026_final">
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
    <link rel="stylesheet" href="/style.css?v=2026_final">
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
   ROYAL STORE + CODSaver + AUTO SSR (MASTER MODULE)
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

function __defaultStoreSettings() {
  return {
    storeName: "Royal Chilgoza & Dry Fruits Store",
    storeNameUr: "رائل چلغوزہ اور خشک میوہ جات",
    currency: "PKR",
    theme: {
      bg: "#0B0C10",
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
    payments: {
      jazzcash: "",
      easypaisa: "",
      bankTitle: "",
      bankIban: ""
    },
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
  let reviews = await __kvGet(env, "reviews_data", []);

  if (!settings || typeof settings !== "object") settings = __defaultStoreSettings();
  if (!Array.isArray(sections) || !sections.length) sections = __defaultSections();
  if (!Array.isArray(products)) products = __defaultProducts();
  if (!Array.isArray(reviews)) reviews = [];

  return { settings, sections, products, reviews };
}

function __storeCss(theme) {
  const t = Object.assign({
    bg: "#0B0C10",
    card: "#F7F3EA",
    gold: "#D4AF37",
    copper: "#C87D3B",
    sale: "#9B1B30",
    textDark: "#1A1A1A",
    fontHeading: "'Playfair Display', Georgia, serif",
    fontBody: "'Inter', Arial, sans-serif"
  }, theme || {});

  return `
    :root{
      --bg:${t.bg}; --card:${t.card}; --gold:${t.gold}; --copper:${t.copper};
      --sale:${t.sale}; --text-dark:${t.textDark}; --fh:${t.fontHeading}; --fb:${t.fontBody};
    }
    *{box-sizing:border-box;}
    body{margin:0;background:var(--bg);color:#E8E4D9;font-family:var(--fb);line-height:1.5;}
    a{color:inherit;text-decoration:none;}
    .wrap{max-width:1120px;margin:0 auto;padding:16px;}
    .topbar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 0;border-bottom:1px solid rgba(212,175,55,.25);}
    .brand{font-family:var(--fh);font-size:1.3rem;color:var(--gold);letter-spacing:.5px;}
    .pill{background:rgba(212,175,55,.12);border:1px solid rgba(212,175,55,.4);color:var(--gold);padding:6px 12px;border-radius:999px;font-size:.8rem;}
    .hero{background:linear-gradient(135deg,rgba(212,175,55,.14),rgba(200,125,59,.08));border:1px solid rgba(212,175,55,.3);border-radius:18px;padding:22px;margin:16px 0;}
    .hero h1{font-family:var(--fh);color:var(--gold);margin:0 0 8px;font-size:1.8rem;}
    .hero p{margin:0;color:#d8d3c6;font-size:.95rem;}
    .trust{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;}
    .trust span{background:rgba(30,125,58,.15);border:1px solid rgba(30,125,58,.5);color:#9be3b2;padding:5px 10px;border-radius:8px;font-size:.78rem;}
    .section-title{font-family:var(--fh);color:var(--gold);font-size:1.35rem;margin:24px 0 12px;}
    .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:12px;}
    .card{background:var(--card);color:var(--text-dark);border-radius:14px;overflow:hidden;border:1px solid rgba(212,175,55,.35);display:flex;flex-direction:column;}
    .card-img{position:relative;width:100%;aspect-ratio:1/1;background:radial-gradient(circle at center, rgba(212,175,55,0.18), #121418 70%);overflow:hidden;display:flex;align-items:center;justify-content:center;}
    .card-img img{width:100%;height:100%;object-fit:cover;display:block;font-size:0;color:transparent;}
    .sale-badge{position:absolute;top:8px;left:8px;background:var(--sale);color:#fff;font-size:.68rem;font-weight:800;padding:4px 8px;border-radius:6px;letter-spacing:.4px;}
    .gold-badge{position:absolute;top:8px;right:8px;background:var(--gold);color:#111;font-size:.65rem;font-weight:800;padding:4px 8px;border-radius:6px;}
    .card-body{padding:10px;display:flex;flex-direction:column;gap:6px;flex:1;}
    .card-name{font-weight:700;font-size:.9rem;line-height:1.25;}
    .sold{font-size:.72rem;color:#8a5a1f;font-weight:700;}
    .price-row{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;}
    .price-now{font-size:1.05rem;font-weight:900;color:#0b3d1f;}
    .price-old{font-size:.78rem;text-decoration:line-through;color:#8a8a8a;}
    .variants{display:flex;flex-wrap:wrap;gap:5px;margin-top:2px;}
    .v-btn{border:1px solid #c9c3b4;background:#fff;color:#222;padding:3px 7px;border-radius:6px;font-size:.7rem;cursor:pointer;}
    .v-btn.active{background:#111;color:var(--gold);border-color:var(--gold);}
    .add-btn{margin-top:auto;background:#111;color:var(--gold);border:1px solid var(--gold);padding:8px 10px;border-radius:8px;font-weight:800;font-size:.8rem;cursor:pointer;}
    .wa-float{position:fixed;right:16px;bottom:16px;background:#25D366;color:#fff;padding:12px 16px;border-radius:999px;font-weight:800;box-shadow:0 6px 20px rgba(0,0,0,.4);z-index:50;}
    .footer{text-align:center;color:#9c9688;font-size:.8rem;padding:24px 0;border-top:1px solid rgba(212,175,55,.2);margin-top:30px;}
    @media(min-width:700px){ .grid{grid-template-columns:repeat(auto-fill,minmax(220px,1fr));} }
  `;
}

function __renderProductCard(p, settings) {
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

  return `
    <article class="card" data-product-id="${__esc(p.id)}">
      <div class="card-img">
        ${hasSale ? `<span class="sale-badge">${salePct}% OFF</span>` : ""}
        ${p.badge ? `<span class="gold-badge">${__esc(p.badge)}</span>` : ""}
        <img src="${__esc(p.image || "")}" alt="" loading="lazy" onerror="this.remove()">
      </div>
      <div class="card-body">
        <div class="card-name">${__esc(p.name)}</div>
        ${p.soldCount ? `<div class="sold">🔥 ${__esc(p.soldCount)} Units Sold</div>` : ""}
        <div class="price-row">
          <span class="price-now" data-price-now>${__money(first.price)}</span>
          ${hasSale ? `<span class="price-old" data-price-old>${__money(first.oldPrice)}</span>` : ""}
        </div>
        <div class="variants">${vHtml}</div>
        <button type="button" class="add-btn" data-add-cart>Add to Cart / Order COD</button>
      </div>
    </article>
  `;
}

function __renderStoreSSRHtml({ settings, sections, products, reviews, activeSection }) {
  const visibleSections = sections.filter(s => s.visible !== false).filter(s => products.some(p => p.visible !== false && p.sectionId === s.id)).sort((a, b) => (a.order || 0) - (b.order || 0));
  const activeId = activeSection ? activeSection.id : (visibleSections[0] ? visibleSections[0].id : "");
  const list = products.filter(p => p.visible !== false && (!activeId || p.sectionId === activeId || !p.sectionId)).sort((a, b) => (a.order || 0) - (b.order || 0));

  const title = activeSection
    ? `${activeSection.name} — Royal Chilgoza & Dry Fruits Store`
    : `${settings.storeName || "Royal Store"} — 100% Natural & Wild-Harvested`;

  const desc = activeSection
    ? `Buy ${activeSection.name} online in Pakistan with COD. Hand-harvested from Diamer, Chilas, Gilgit-Baltistan.`
    : `Royal Chilgoza Pine Nuts, Shilajit and premium Dry Fruits. COD all over Pakistan, By-Hand Rawalpindi, Overseas via Pakistan Post.`;

  const jsonLdProducts = list.slice(0, 10).map(p => {
    const v = (Array.isArray(p.variants) && p.variants[0]) ? p.variants[0] : { price: 0 };
    return {
      "@context": "https://schema.org",
      "@type": "Product",
      "name": p.name,
      "image": p.image || undefined,
      "description": p.desc || desc,
      "brand": { "@type": "Brand", "name": "Royal Chilgoza Pine Nuts" },
      "offers": {
        "@type": "Offer",
        "priceCurrency": "PKR",
        "price": String(v.price || 0),
        "availability": "https://schema.org/InStock",
        "url": `${ROYAL_STORE_BASE}/store/${activeSection ? activeSection.id : ""}`
      }
    };
  });

  const catTabs = visibleSections.map(s => `
    <a class="pill" href="/store/${__esc(s.id)}" style="${s.id === activeId ? 'background:var(--gold);color:#111;font-weight:800;' : ''}">${__esc(s.name)}</a>
  `).join(" ");

  const cardsHtml = list.length
    ? list.map(p => __renderProductCard(p, settings)).join("")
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
        <span>✓ Overseas 104 Countries</span>
        <span>✓ WhatsApp Confirmed Orders</span>
      </div>
    </div>

    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">${catTabs}</div>

    <h2 class="section-title">${__esc(activeSection ? activeSection.name : (visibleSections[0] ? visibleSections[0].name : "All Products"))}</h2>
    <div class="grid" id="storeProductGrid">${cardsHtml}</div>

    <div class="footer">
      Royal Chilgoza Pine Nuts · Chilas (GB) & Committee Chowk, Rawalpindi · WhatsApp: +${__esc(settings.whatsapp || ROYAL_WA_NUMBER)}
    </div>
  </div>

  <a class="wa-float" href="${waLink}" target="_blank" rel="noopener">WhatsApp</a>

  <script>
    window.__ROYAL_STORE_DATA__ = ${JSON.stringify({ settings, sections: visibleSections, products: list })};
  </script>
  <script src="/app.js" defer></script>
</body>
</html>`;
}

function __renderOrderPortalHtml(order, settings) {
  const p = order.product || {};
  const v = order.variant || {};
  const waNum = settings.whatsapp || ROYAL_WA_NUMBER;
  const waMsg = encodeURIComponent(
    `Assalam o Alaikum. Order ${order.id} | ${p.name || ""} (${v.label || ""}) | Qty: ${order.qty || 1} | Total: PKR ${order.total || 0}`
  );

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Cache-Control" content="no-store, no-cache, must-revalidate">
  <title>Order ${__esc(order.id)} — Royal Chilgoza</title>
  <style>${__storeCss(settings.theme)}
    .box{max-width:560px;margin:24px auto;background:var(--card);color:var(--text-dark);border-radius:16px;padding:18px;border:1px solid var(--gold);}
    .row{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed #ddd;font-size:.9rem;}
    .btn{display:inline-block;padding:10px 14px;border-radius:10px;font-weight:800;cursor:pointer;border:none;margin:6px 4px 0 0;font-size:.88rem;}
    .b-confirm{background:#1E7D3A;color:#fff;}
    .b-cancel{background:var(--sale);color:#fff;}
    .b-change{background:var(--copper);color:#fff;}
    .b-wa{background:#25D366;color:#fff;}
    input,textarea{width:100%;padding:10px;border-radius:8px;border:1px solid #ccc;margin-top:6px;font-family:inherit;}
    .row{gap:12px;align-items:flex-start;}
.row span{flex-shrink:0;}
.row b{text-align:right;}
body{background:#04293F !important;color:#F0F9FF !important;}
.box{background:linear-gradient(180deg,#07466B 0%,#052F49 100%) !important;color:#F0F9FF !important;border:2px solid #38BDF8 !important;border-radius:16px !important;box-shadow:0 8px 24px rgba(0,0,0,.45) !important;}
.box h2{color:#38BDF8 !important;}
.row{border-bottom:1px dashed rgba(186,230,253,.25) !important;color:#E0F2FE !important;}
.row b{color:#FFFFFF !important;}
.btn{padding:12px 16px !important;border-radius:10px !important;font-weight:800 !important;margin:8px 6px 0 0 !important;border:1px solid rgba(255,255,255,.25) !important;box-shadow:0 4px 0 #032134 !important;}
.b-confirm{background:linear-gradient(180deg,#22C55E,#15803D) !important;color:#fff !important;}
.b-cancel{background:linear-gradient(180deg,#EF4444,#991B1B) !important;color:#fff !important;}
.b-change{background:linear-gradient(180deg,#38BDF8,#0284C7) !important;color:#032134 !important;}
.b-wa{background:linear-gradient(180deg,#25D366,#15803D) !important;color:#fff !important;}
/* Inside Portal White/Light boxes to FBR Blue */
div[style*="background:#f8faf8"]{background:#052F49 !important;border-color:#38BDF8 !important;}
div[style*="background:#fff"]{background:#063B5C !important;border-color:#38BDF8 !important;}
div[style*="background:#e7f7ec"]{background:#0A5C8A !important;color:#BAE6FD !important;border:1px solid #38BDF8 !important;}
div[style*="background:#fdecec"]{background:#7F1D1D !important;color:#FEE2E2 !important;border:1px solid #EF4444 !important;}
span[style*="border-radius:99px"]{border:1px solid #38BDF8 !important;}
  </style>
</head>
<body>
  <div class="box">
    <h2 style="margin:0 0 4px;color:var(--sale);">Order #${__esc(order.id)}</h2>
    <div style="font-size:.8rem;color:#666;margin-bottom:10px;">Status: <b id="ordStatus">${__esc(order.status || "New")}</b></div>

${(() => {
  const stL = String(order.status || "new").toLowerCase();
  const isConf = stL.includes("confirm") || stL.includes("verif") || stL.includes("dispatch") || stL.includes("deliver");
  const isDisp = stL.includes("dispatch") || stL.includes("deliver");
  const isDel = stL.includes("deliver");
  const isCancel = stL.includes("cancel") || stL.includes("return");
  const addr = String(order.customer?.address || "");
  const addrOk = addr.trim().length >= 15;
  const steps = [
    { k: "ORDER", d: true, a: false },
    { k: "ADDRESS", d: addrOk, a: !addrOk },
    { k: "CONFIRM", d: isConf, a: !isConf && addrOk },
    { k: "DISPATCH", d: isDisp, a: !isDisp && isConf },
    { k: "TRACK", d: isDisp && !!order.tracking, a: !order.tracking && isDisp },
    { k: "DELIVERED", d: isDel, a: !isDel && isDisp },
    { k: "REVIEW", d: isDel, a: isDel }
  ];
  const city = addr.split(",").pop()?.trim() || "Destination";
  const cName = order.customer?.name || "Customer";
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;margin:8px 0 12px;padding:10px 6px;background:#f8faf8;border:1px solid #e2ece4;border-radius:12px;overflow-x:auto;">
      ${steps.map(s => {
        const bg = s.d ? "#1E7D3A" : (s.a ? "#fff" : "#e5e7eb");
        const bd = s.d ? "#1E7D3A" : (s.a ? "#1E7D3A" : "#cbd5e1");
        const col = s.d ? "#fff" : (s.a ? "#1E7D3A" : "#94a3b8");
        const txt = s.d ? "✓" : (s.a ? "●" : "");
        return `<div style="flex:1;min-width:42px;text-align:center;">
          <div style="width:22px;height:22px;line-height:22px;border-radius:50%;margin:0 auto 4px;background:${bg};border:2px solid ${bd};color:${col};font-size:11px;font-weight:700;">${txt}</div>
          <div style="font-size:7.5px;font-weight:700;letter-spacing:.2px;color:${s.d||s.a ? "#1E7D3A" : "#94a3b8"};">${s.k}</div>
        </div>`;
      }).join("")}
    </div>

    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">
      <span style="font-size:10px;font-weight:700;padding:3px 8px;border-radius:99px;background:#fef3c7;color:#92400e;">COD • ${isDel ? "PAID" : "PAYMENT PENDING"}</span>
      <span style="font-size:10px;font-weight:700;padding:3px 8px;border-radius:99px;background:${addrOk ? "#dcfce7" : "#fee2e2"};color:${addrOk ? "#166534" : "#991b1b"};">${addrOk ? "✓ ADDRESS VERIFIED" : "⚠ DETAILS MISSING"}</span>
      <span style="font-size:10px;font-weight:700;padding:3px 8px;border-radius:99px;background:${isCancel ? "#fee2e2" : isDel ? "#dcfce7" : isDisp ? "#dbeafe" : isConf ? "#dcfce7" : "#f3f4f6"};color:${isCancel ? "#991b1b" : isDel ? "#166534" : isDisp ? "#1e40af" : isConf ? "#166534" : "#374151"};">${__esc(order.status || "New").toUpperCase()}</span>
    </div>

    <div style="background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:10px 8px 6px;margin-bottom:14px;text-align:center;">
      <div style="display:flex;justify-content:space-between;font-size:9px;font-weight:700;color:#475569;margin-bottom:2px;padding:0 4px;">
        <span>Chilas Warehouse</span>
        <span>${__esc(city)} Hub</span>
        <span>${__esc(cName)}</span>
      </div>
      <svg viewBox="0 0 320 64" style="width:100%;height:64px;display:block;">
        <path d="M25 46 Q 110 8, 165 40 T 295 22" fill="none" stroke="${isDel ? "#1E7D3A" : "#cbd5e1"}" stroke-width="3" stroke-dasharray="${isDisp && !isDel ? "6 4" : "0"}" stroke-linecap="round"/>
        <circle cx="25" cy="46" r="9" fill="#1E7D3A"/>
        <text x="25" y="50" text-anchor="middle" fill="#fff" font-size="9" font-weight="700">W</text>
        <circle cx="165" cy="34" r="9" fill="${isDisp ? "#1E7D3A" : "#94a3b8"}"/>
        <text x="165" y="38" text-anchor="middle" fill="#fff" font-size="9" font-weight="700">H</text>
        <circle cx="295" cy="22" r="9" fill="${isDel ? "#1E7D3A" : "#94a3b8"}"/>
        <text x="295" y="26" text-anchor="middle" fill="#fff" font-size="9" font-weight="700">C</text>
      </svg>
    </div>
  `;
})()}
    <div class="row"><span>Product</span><b>${__esc(p.name || "")}</b></div>
    <div class="row"><span>Size / Weight</span><b>${__esc(v.label || "")}</b></div>
    <div class="row"><span>Quantity</span><b>${__esc(order.qty || 1)}</b></div>
    <div class="row"><span>Total</span><b>${__money(order.total || 0)}</b></div>
    <div class="row"><span>Delivery</span><b>${__esc(order.deliveryMethod || "COD")}</b></div>
    <div class="row"><span>Name</span><b>${__esc(order.customer?.name || "")}</b></div>
    <div class="row"><span>Phone</span><b>${__esc(order.customer?.phone || "")}</b></div>
    <div class="row"><span>Address</span><b>${__esc(order.customer?.address || "")}</b></div>
    ${order.tracking ? `<div class="row"><span>Tracking</span><b>${__esc(order.tracking)}</b></div>` : ""}

    ${(() => {
  const stL = String(order.status || "new").toLowerCase();
  const isLocked = stL.includes("deliver") || stL.includes("cancel") || stL.includes("return") || stL.includes("dispatch");
  const isConfirmed = !isLocked && (stL.includes("confirm") || stL.includes("verif"));
  const isNew = !isLocked && !isConfirmed;
  return `
    ${isNew ? `
      <div style="margin-top:12px;">
        <button class="btn b-confirm" onclick="doAction('confirm')">✅ Confirm Order</button>
        <button class="btn b-cancel" onclick="doAction('cancel')">❌ Cancel Order</button>
        <button class="btn b-change" onclick="toggleChange()">✏️ Change Address / Qty</button>
        <a class="btn b-wa" href="https://wa.me/${__esc(waNum)}?text=${waMsg}" target="_blank" rel="noopener">💬 WhatsApp Us</a>
      </div>
      ${(() => {
  const cAddr = String(order.customer?.address || "").trim();
  const cOk = cAddr.length >= 15;
  return `
    <div id="changeBox" style="display:${cOk ? "none" : "block"};margin-top:12px;">
      ${!cOk ? `<div style="margin-bottom:6px;padding:8px 10px;border-radius:8px;background:#fef3c7;color:#92400e;font-size:.82rem;font-weight:700;">⚠ Address Incomplete: Please enter Area, Chowk, Landmark, or House/Shop/Hotel name (e.g. Near Al Siraj Hotel, Cometti Chowk, Rawalpindi).</div>` : ""}
      <textarea id="newAddr" rows="2" placeholder="Area, Chowk, Landmark, House/Shop name, City"></textarea>
      <input id="newQty" type="number" min="1" placeholder="New quantity (optional)">
      <button class="btn b-change" onclick="doAction('change')">✅ Update Address & Verify</button>
    </div>
  `;
})()}
    ` : ""}
    ${isConfirmed ? `
      <div style="margin-top:12px;padding:10px;border-radius:8px;background:#e7f7ec;color:#146c2e;font-weight:700;font-size:.85rem;">
        ✅ Order confirmed. For any change, please contact us on WhatsApp.
      </div>
      <a class="btn b-wa" style="margin-top:8px;" href="https://wa.me/${__esc(waNum)}?text=${waMsg}" target="_blank" rel="noopener">💬 WhatsApp Us</a>
    ` : ""}
    ${isLocked ? `
      <div style="margin-top:12px;padding:10px;border-radius:8px;background:#fdecec;color:#9B1B30;font-weight:700;font-size:.85rem;">
        🔒 This order is ${__esc(order.status)} and cannot be changed here. Contact us on WhatsApp for help.
      </div>
      <a class="btn b-wa" style="margin-top:8px;" href="https://wa.me/${__esc(waNum)}?text=${waMsg}" target="_blank" rel="noopener">💬 WhatsApp Us</a>
    ` : ""}
  `;
})()}
    <div id="msg" style="margin-top:10px;font-weight:700;font-size:.85rem;"></div>
  </div>

  <script>
    const ORDER_ID = ${JSON.stringify(order.id)};
    const ORDER_TOKEN = ${JSON.stringify(order.token || "")};
    function toggleChange(){
      const b = document.getElementById('changeBox');
      b.style.display = b.style.display === 'none' ? 'block' : 'none';
    }
    async function doAction(action){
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
        if(!d.ok){ msgEl.textContent = '❌ ' + (d.error || 'Failed'); return; }
        if(d.status) document.getElementById('ordStatus').textContent = d.status;
        msgEl.textContent = '✅ ' + (d.message || 'Done');
        if(action === 'confirm'){
  const waBtn = document.querySelector('a.b-wa');
  if(waBtn && waBtn.href){
    setTimeout(() => { window.location.href = waBtn.href; }, 500);
  }
}
        if(action === 'cancel' || action === 'confirm'){
          document.querySelectorAll('.btn').forEach(b => b.disabled = true);
        }
      } catch(e){
        msgEl.textContent = '❌ Network error';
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

  // 8.4) Public slip upload (customer receipt, compressed)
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

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = "store_slips";
    const transformation = "w_420,c_limit,q_22,f_auto,e_sharpen:60";
    const toSign = `folder=${folder}&timestamp=${timestamp}&transformation=${transformation}`;
    const enc = new TextEncoder();
    const hashBuf = await crypto.subtle.digest("SHA-1", enc.encode(toSign + apiSecret));
    const signature = Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2, "0")).join("");

    const cf = new FormData();
    cf.append("file", file);
    cf.append("api_key", apiKey);
    cf.append("timestamp", String(timestamp));
    cf.append("folder", folder);
    cf.append("transformation", transformation);
    cf.append("signature", signature);

    const upRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: "POST", body: cf });
    const upData = await upRes.json();
    if (!upData || !upData.secure_url) {
      return __jsonResp({ ok: false, error: (upData && upData.error && upData.error.message) || "Cloudinary upload failed" }, 500);
    }
    return __jsonResp({ ok: true, url: upData.secure_url });
  } catch (e) {
    return __jsonResp({ ok: false, error: e.message }, 400);
  }
}

  // 1) Public Store Data
  if (path === "/api/store/public" && request.method === "GET") {
    const data = await __getStoreData(env);
    const publishedReviews = data.reviews.filter(r => r && r.published === true);
    const visibleSections = data.sections.filter(s => s.visible !== false);
    const visibleProducts = data.products.filter(p => p.visible !== false);
    return __jsonResp({
      ok: true,
      settings: data.settings,
      sections: visibleSections,
      products: visibleProducts,
      reviews: publishedReviews
    });
  }

  // 2) Place COD / Online Order (Public Safe)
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

      // Blacklist check
      const blocked = await __kvGet(env, "blocked_numbers", []);
      if (Array.isArray(blocked) && blocked.some(b => __normPhone(b.phone || b) === phoneNorm)) {
        return __jsonResp({ ok: false, error: "This phone number is blocked due to previous fake/returned orders. Please contact on WhatsApp." }, 403);
      }

      // Validate product & variant server-side
      const prod = data.products.find(p => p.id === body.productId);
      if (!prod) return __jsonResp({ ok: false, error: "Product not found." }, 404);

      const variants = Array.isArray(prod.variants) && prod.variants.length ? prod.variants : [{ label: "1 KG", price: 0 }];
      const chosenVariant = variants.find(v => v.label === body.variantLabel) || variants[0];
      const qty = Math.max(1, parseInt(body.qty || 1, 10) || 1);
      const subtotal = Number(chosenVariant.price || 0) * qty;

      const paymentMode = String(body.paymentMode || "cod_advance");
      let discount = 0;
      let advanceDue = 0;
      if (paymentMode === "full_online") {
        discount = Number(settings.onlineDiscount || 0);
      } else if (paymentMode === "cod_advance") {
        advanceDue = Number(settings.advanceAmount || 0);
      }
      const total = Math.max(0, subtotal - discount);

      const orderId = "RC-" + Date.now().toString(36).toUpperCase().slice(-5) + Math.floor(100 + Math.random() * 900);
      const token = crypto.randomUUID();

      const cf = request.cf || {};
      const orders = await __kvGet(env, "store_orders", []);
      const order = {
        id: orderId,
        token,
        createdAt: Date.now(),
        status: "New",
        source: "Website Store",
        product: { id: prod.id, name: prod.name, image: prod.image || "" },
        variant: { label: chosenVariant.label, price: Number(chosenVariant.price || 0) },
        qty,
        subtotal,
        discount,
        advanceDue,
        total,
        paymentMode,
        paymentChannel: String(body.paymentChannel || "").trim(),
paymentTid: String(body.paymentTid || "").trim(),
paymentSlip: String(body.paymentSlip || "").trim(),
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
        history: [{ action: "created", at: Date.now(), note: "Order placed via store" }]
      };

      // --- ROYAL CODSaver RISK SCORE (Free Local Engine) ---
try {
  let riskScore = 0;
  const riskReasons = [];
  const addrStr = String(order.customer.address || "");
  if (addrStr.length < 15) { riskScore += 30; riskReasons.push("Short address"); }
  if (/chowk|road|hotel|street|house|shop|market|near|gali|mohalla|colony|phase|sector|plaza|school|masjid|bazar|stop/i.test(addrStr)) { riskScore = Math.max(0, riskScore - 5); riskReasons.push("Landmark/Area address"); }
  if (order.customer.gps) { riskScore = Math.max(0, riskScore - 10); riskReasons.push("Live GPS provided"); }
  if (cf && cf.country && cf.country !== "PK") { riskScore += 25; riskReasons.push("Foreign IP: " + cf.country); }
  const prevBad = (orders || []).filter(o => __normPhone(o.customer?.phone) === phoneNorm && /cancel|return/i.test(String(o.status || "")));
  if (prevBad.length > 0) { riskScore += 40; riskReasons.push("Prev Cancel/Return (" + prevBad.length + ")"); }
  const prev24h = (orders || []).filter(o => __normPhone(o.customer?.phone) === phoneNorm && (Date.now() - (o.createdAt || o.at || 0)) < 86400000);
  if (prev24h.length >= 2) { riskScore += 15; riskReasons.push("Multiple orders in 24h"); }
  const tidClean = String(order.paymentTid || "").trim();
const hasRealAdvance = !!(order.paymentVerified || (tidClean.length >= 4 && tidClean !== "-") || String(order.paymentSlip || "").trim());
const isPureCod = /cod_only|pure cod/i.test(String(order.paymentMode || ""));
if (hasRealAdvance) {
  riskScore = Math.max(0, riskScore - 20);
  riskReasons.push("Advance payment provided");
} else if (isPureCod) {
  riskScore += 10;
  riskReasons.push("Pure COD (no advance)");
} else {
  riskScore += 15;
  riskReasons.push("No valid TID/slip");
}

if (/(test|fake|dummy|xxx|abc|123123|asdf)/i.test(addrStr + " " + String(order.customer?.name || ""))) {
  riskScore += 40;
  riskReasons.push("Suspicious test/fake text");
}
  riskScore = Math.min(100, riskScore);
  const riskLevel = riskScore >= 50 ? "RED" : (riskScore >= 25 ? "YELLOW" : "GREEN");
  const riskLabel = riskLevel === "RED" ? "🔴 High Risk" : (riskLevel === "YELLOW" ? "🟡 Medium" : "🟢 Safe");
  order.risk = { score: riskScore, level: riskLevel, label: riskLabel, reasons: riskReasons };
} catch (e) {
  order.risk = { score: 0, level: "GREEN", label: "🟢 Safe", reasons: [] };
}
      
      orders.unshift(order);
      await __kvPut(env, "store_orders", orders);

      const portalUrl = `${ROYAL_STORE_BASE}/order/${orderId}?token=${token}`;
const slipLine = order.paymentSlip ? `\nReceipt: ${order.paymentSlip}` : "";
const waText = encodeURIComponent(
  `Assalam o Alaikum, I placed an order ${orderId}:\n` +
  `Product: ${prod.name} (${chosenVariant.label}) x${qty}\n` +
  `Total: PKR ${total}\n` +
  `Name: ${order.customer.name}\n` +
  `Address: ${order.customer.address}\n` +
  `Confirm Portal: ${portalUrl}` + slipLine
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
        message: "Order received. Please confirm on WhatsApp or via Order Portal."
      });
    } catch (e) {
      return __jsonResp({ ok: false, error: "Invalid request: " + e.message }, 400);
    }
  }
  // 2.5) Customer My Orders Sync by Phone (Text-only, No Cloudinary waste)
if (path === "/api/my-orders" && request.method === "GET") {
  return __jsonResp({ ok: false, error: "Phone lookup disabled for privacy." }, 403);
  try {
    const rawPhone = url.searchParams.get("phone") || "";
    const qPhone = __normPhone(rawPhone);
    if (!qPhone || qPhone.length < 10) {
      return __jsonResp({ ok: false, error: "Valid mobile number required (e.g. 03xxxxxxxxx)." }, 400);
    }

    const allOrders = await __kvGet(env, "store_orders", []);
    const arr = Array.isArray(allOrders) ? allOrders : [];

    const matched = arr
      .filter(o => !o.deleted && __normPhone(o.customer?.phoneNorm || o.customer?.phone || "") === qPhone)
      .sort((a, b) => (b.createdAt || b.at || 0) - (a.createdAt || a.at || 0));

    const myOrders = matched.slice(0, 25).map(o => ({
      id: o.id,
      token: o.token || "",
      createdAt: o.createdAt || o.at || 0,
      status: o.status || "New",
      product: o.product?.name || "",
      variant: o.variant?.label || "",
      qty: o.qty || 1,
      total: o.total || 0,
      paymentMode: o.paymentMode || "cod_advance",
      paymentVerified: !!o.paymentVerified,
      tracking: o.tracking || "",
      portalUrl: `${ROYAL_STORE_BASE}/order/${o.id}?token=${o.token || ""}`
    }));

    const profileName = matched[0]?.customer?.name || "";

    return __jsonResp({
      ok: true,
      phone: qPhone,
      name: profileName,
      count: myOrders.length,
      orders: myOrders
    });
  } catch (e) {
    return __jsonResp({ ok: false, error: "My Orders error: " + e.message }, 400);
  }
}

// 2.6) Admin Orders Trash / Delete / Restore / Clear (Protected)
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
      orders[idx].history = orders[idx].history || [];
      orders[idx].history.push({ action: "admin_trash", at: now, note: "Moved to Trash by Admin" });
    } else if (action === "restore") {
      const idx = orders.findIndex(o => o.id === id);
      if (idx === -1) return __jsonResp({ ok: false, error: "Order not found" }, 404);
      orders[idx].deleted = false;
      delete orders[idx].deletedAt;
      orders[idx].history = orders[idx].history || [];
      orders[idx].history.push({ action: "admin_restore", at: now, note: "Restored from Trash by Admin" });
    } else if (action === "hard_delete") {
      const before = orders.length;
      orders = orders.filter(o => o.id !== id);
      if (orders.length === before) return __jsonResp({ ok: false, error: "Order not found" }, 404);
    } else if (action === "hard_delete_many") {
      if (!ids.length) return __jsonResp({ ok: false, error: "ids array required" }, 400);
      const idSet = new Set(ids);
      orders = orders.filter(o => !idSet.has(o.id));
    } else if (action === "clear_deleted") {
      orders = orders.filter(o => !o.deleted);
    } else if (action === "empty_trash") {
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

  // 3) Customer Order Portal Data
  if (path.startsWith("/api/order/portal/") && request.method === "GET") {
    const id = decodeURIComponent(path.split("/").pop() || "");
    const token = url.searchParams.get("token") || "";
    const orders = await __kvGet(env, "store_orders", []);
    const order = orders.find(o => o.id === id && (!o.token || o.token === token));
    if (!order) return __jsonResp({ ok: false, error: "Order not found or invalid token." }, 404);
    return __jsonResp({ ok: true, order });
  }

  // 4) Customer Action (Confirm / Cancel / Change Request)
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
if (
  stCur.includes("deliver") ||
  stCur.includes("cancel") ||
  stCur.includes("return") ||
  stCur.includes("dispatch") ||
  stCur.includes("confirm") ||
  stCur.includes("verif")
) {
  return __jsonResp({ ok: false, error: "This order is locked and cannot be changed." }, 400);
}

      if (action === "confirm") {
        order.status = "WhatsApp Confirmed";
        order.history = order.history || [];
        order.history.push({ action: "customer_confirm", at: now, note: "Confirmed via Order Portal" });
        orders[idx] = order;
        await __kvPut(env, "store_orders", orders);
        return __jsonResp({ ok: true, status: order.status, message: "Order confirmed. Thank you!" });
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
        if (body.address) { order.customer.address = String(body.address).trim(); noteParts.push("Address changed"); }
        if (body.qty) { order.qty = Math.max(1, parseInt(body.qty, 10) || order.qty); noteParts.push("Qty -> " + order.qty); }
        order.status = "Change Requested";
        order.history = order.history || [];
        order.history.push({ action: "customer_change", at: now, note: noteParts.join("; ") || "Change requested" });
        orders[idx] = order;
        await __kvPut(env, "store_orders", orders);
        return __jsonResp({ ok: true, status: order.status, message: "Change request submitted. We will update you." });
      }

      return __jsonResp({ ok: false, error: "Unknown action." }, 400);
    } catch (e) {
      return __jsonResp({ ok: false, error: e.message }, 400);
    }
  }

  // 5) Public Review Submit (Always goes Hidden / Pending)
  if (path === "/api/store/review" && request.method === "POST") {
    try {
      const body = await request.json();
      const name = String(body.name || "").trim();
      const text = String(body.text || "").trim();
      const rating = Math.min(5, Math.max(1, parseInt(body.rating || 5, 10) || 5));
      if (!name || !text) return __jsonResp({ ok: false, error: "Name and review text required." }, 400);

      const reviews = await __kvGet(env, "reviews_data", []);
      const arr = Array.isArray(reviews) ? reviews : [];
      arr.unshift({
        name,
        country: String(body.country || "").trim(),
        role: "Verified / Store Visitor",
        rating,
        text,
        published: false, // Admin approval required
        createdAt: Date.now()
      });
      await __kvPut(env, "reviews_data", arr);
      return __jsonResp({ ok: true, message: "Thank you! Your review is submitted for moderation." });
    } catch (e) {
      return __jsonResp({ ok: false, error: e.message }, 400);
    }
  }

  // 6) Order Portal HTML Page (/order/:id?token=...)
  if (path.startsWith("/order/") && request.method === "GET") {
    const id = decodeURIComponent(path.split("/")[2] || "");
    const token = url.searchParams.get("token") || "";
    const orders = await __kvGet(env, "store_orders", []);
    const order = orders.find(o => o.id === id && (!o.token || o.token === token));
    const data = await __getStoreData(env);
    if (!order) {
      return new Response("<h2 style='font-family:sans-serif;padding:20px;'>Order not found or invalid link.</h2>", {
        status: 404,
        headers: { "Content-Type": "text/html; charset=utf-8" }
      });
    }
    return new Response(__renderOrderPortalHtml(order, data.settings), {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
    });
  }

  // 7) Sitemap for Store Sections
  if (path === "/sitemap-store.xml" && request.method === "GET") {
    const data = await __getStoreData(env);
    const secs = data.sections.filter(s => s.visible !== false);
    const urls = [`${ROYAL_STORE_BASE}/store`]
      .concat(secs.map(s => `${ROYAL_STORE_BASE}/store/${s.id}`))
      .map(u => `<url><loc>${u}</loc><changefreq>daily</changefreq><priority>0.8</priority></url>`)
      .join("");
    const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;
    return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
  }
   // 8.4) Public slip upload (customer receipt, compressed)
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

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = "store_slips";
    const transformation = "w_420,c_limit,q_22,f_auto,e_sharpen:60";
    const toSign = `folder=${folder}&timestamp=${timestamp}&transformation=${transformation}`;
    const enc = new TextEncoder();
    const hashBuf = await crypto.subtle.digest("SHA-1", enc.encode(toSign + apiSecret));
    const signature = Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2, "0")).join("");

    const cf = new FormData();
    cf.append("file", file);
    cf.append("api_key", apiKey);
    cf.append("timestamp", String(timestamp));
    cf.append("folder", folder);
    cf.append("transformation", transformation);
    cf.append("signature", signature);

    const upRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: "POST", body: cf });
    const upData = await upRes.json();
    if (!upData || !upData.secure_url) {
      return __jsonResp({ ok: false, error: (upData && upData.error && upData.error.message) || "Cloudinary upload failed" }, 500);
    }
    return __jsonResp({ ok: true, url: upData.secure_url });
  } catch (e) {
    return __jsonResp({ ok: false, error: e.message }, 400);
  }
}

  // 8) Auto SSR for /store and /store/:slug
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
