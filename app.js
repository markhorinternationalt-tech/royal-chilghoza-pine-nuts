window.royalToast = function(msg, type = "success") {
  let wrap = document.getElementById("royalToastWrap");
  if (!wrap) {
    wrap = document.createElement("div");
    wrap.id = "royalToastWrap";
    wrap.style.cssText = "position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:9999999;display:flex;flex-direction:column;gap:8px;width:min(92vw,420px);pointer-events:none;";
    document.body.appendChild(wrap);
  }
  const el = document.createElement("div");
  const isErr = type === "error";
  const isWarn = type === "warn";
  const bd = isErr ? "#ef4444" : (isWarn ? "#f59e0b" : "#d4af37");
  const bg = isErr ? "linear-gradient(135deg,#450a0a,#7f1d1d)" : "linear-gradient(135deg,#072817,#03140a)";
  el.style.cssText = `pointer-events:auto;padding:12px 16px;border-radius:14px;background:${bg};color:#f5df86;border:1.5px solid ${bd};box-shadow:0 14px 36px rgba(0,0,0,.75);font-weight:800;font-size:.86rem;text-align:center;line-height:1.45;cursor:pointer;transition:opacity .3s ease;`;
  el.textContent = msg;
  el.onclick = () => el.remove();
  wrap.appendChild(el);
  setTimeout(() => { el.style.opacity = "0"; setTimeout(() => el.remove(), 300); }, 3200);
};

window.destroyCloudinaryUrl = async function(mediaUrl) {
  try {
    if (!mediaUrl || !String(mediaUrl).includes("res.cloudinary.com/")) return;
    const tk = (typeof state !== "undefined" && state && state.token) || sessionStorage.getItem("royalAdminToken") || "";
    if (!tk) return;
    await fetch("/api/media/destroy-url", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + tk },
      body: JSON.stringify({ url: mediaUrl })
    });
  } catch (e) {}
};
const WHATSAPP_NUMBER = "923336665688";

// ===== See More والا HTML بنانے کا فنکشن (FIXED v3) =====
function renderCaptionWithSeeMore(text) {
    if (!text) return "";
    const isRTL = (state.lang === 'ar' || state.lang === 'ur');
    const dir = isRTL ? 'rtl' : 'ltr';

    const raw = String(text);
    const urlRegex = /(https?:\/\/[^\s<]+|www\.[^\s<]+|(?:facebook\.com|fb\.com|ep\.gov\.pk)\/[^\s<]*)/gi;

    let result = "";
    let lastIndex = 0;
    let match;
    urlRegex.lastIndex = 0;

    while ((match = urlRegex.exec(raw)) !== null) {
        const url = match[0];
        const matchIndex = match.index;

        result += escapeHtml(raw.slice(lastIndex, matchIndex)).replace(/\n/g, '<br>');

        let cleanUrl = url;
        let trailing = "";
        
        // ✅ یہاں تبدیلی کی گئی ہے (انڈر سکور اور اسٹار شامل کیا ہے)
        while (cleanUrl.length > 0 && /[.,;:!?)\]_\*]$/.test(cleanUrl)) {
            trailing = cleanUrl.slice(-1) + trailing;
            cleanUrl = cleanUrl.slice(0, -1);
        }

        if (cleanUrl) {
            let href = cleanUrl;
            if (!/^https?:\/\//i.test(href)) href = 'https://' + href;

            result += '<span onclick="window.open(\'' + escapeHtml(href) + '\', \'_blank\')" style="color:  #d4af37 !important; text-decoration: underline !important; font-weight: bold !important; display: inline !important; word-break: break-all !important; cursor: pointer !important; -webkit-text-fill-color:  #d4af37 !important;">' + escapeHtml(cleanUrl) + '</span>';
        }

        result += escapeHtml(trailing);
        lastIndex = matchIndex + url.length;
    }

    result += escapeHtml(raw.slice(lastIndex)).replace(/\n/g, '<br>');

    return `
        <div class="fb-caption-wrapper" dir="${dir}">
            <span class="fb-clamped-text-fixed">${result}</span>
            <span class="fb-see-more-btn" onclick="toggleFBCaption(this, event)">See more...</span>
        </div>
    `;
}

// ===== See More اور See Less کا ٹوگل فنکشن =====
window.toggleFBCaption = function(btn, event) {
    if (event) {
        event.stopPropagation();
        event.preventDefault();
    }
    
    const wrapper = btn.closest('.fb-caption-wrapper');
// نیا کلاس نام یہاں استعمال کریں
const textEl = wrapper.querySelector('.fb-clamped-text-fixed, .fb-expanded-text');
const isExpanded = textEl.classList.contains('fb-expanded-text');

if (isExpanded) {
    textEl.classList.remove('fb-expanded-text');
    textEl.classList.add('fb-clamped-text-fixed');
    btn.innerText = 'See more...';
} else {
    textEl.classList.remove('fb-clamped-text-fixed');
    textEl.classList.add('fb-expanded-text');
    btn.innerText = 'See less...';
}
};

const state = {
  lang: sessionStorage.getItem("royalLanguage") || "en",
  gateway: null,
  hub: null,
  admin: sessionStorage.getItem("royalAdmin") === "1",
  token: sessionStorage.getItem("royalAdminToken") || "",
};
const languages = ["en", "zh", "ar", "ps", "ru", "ur"];

const hubData = {
  en: {
    trade: [
      ["Global Markets for Chilghoza Pine Nuts", "USA • China • Central Asia • Middle East"],
      ["USA Market & Buyers for Chilghoza Pine Nuts", "Buyers • requirements • opportunities"],
      ["China Market & Buyers for Chilghoza Pine Nuts", "Trade desk • buyers • market intelligence"],
      ["Export & Logistics for Chilghoza Pine Nuts", "Packaging • documentation • shipping • customs"],
      ["Product & Quality Standards for Chilghoza Pine Nuts", "Kernels • in-shell • grades • specifications"],
      ["Supply Chain & Traceability of Chilghoza Pine Nuts", "Forest → collector → processing → packing → export"],
      ["Geographical Indication (GI) of Chilghoza Pine Nuts", "Origin • identity • protection"],
      ["Organic Chemistry & Natural Quality of Chilghoza Pine Nuts", "Natural composition • quality • food science"],
      ["Processing, Packaging & Value Addition for Chilghoza Pine Nuts", "Drying • roasting • grading • storage"],
      ["Sustainable & Ethical Trade of Chilghoza Pine Nuts", "Communities • forests • responsible trade"],
    ],
    research: [
      ["Geographical Origin & GI Research on Chilghoza Pine Nuts", "Origin • geography • GI research"],
      ["Chilghoza Pine Nuts Biology & Botany", "Species • biology • botany"],
      ["Nutrition Value & Natural Composition of Chilghoza Pine Nuts", "Nutrition • composition • natural quality"],
      ["Chilghoza Pine Nuts Forests & Ecology", "Forests • ecology • ecosystems"],
      ["Biodiversity & Wildlife in Chilghoza Pine Nuts Forests", "Wildlife • biodiversity • habitats"],
      ["Climate & Global Green Environment for Chilghoza Pine Nuts", "Climate • environment • resilience"],
      ["Forest Conservation & Restoration for Chilghoza Pine Nuts", "Conservation • restoration • stewardship"],
      ["Supply Chain & Livelihoods of Chilghoza Pine Nuts Communities", "Communities • livelihoods • value chain"],
      ["Sustainable Harvesting & Awareness for Chilghoza Pine Nuts", "Harvesting • awareness • best practice"],
      ["Research, Policy & Partnerships for Chilghoza Pine Nuts", "Research • policy • partnerships"],
    ],
  },
  zh: {
    trade: [
      ["Chilghoza Pine Nuts 全球市场", "美国 • 中国 • 中亚 • 中东"],
      ["Chilghoza Pine Nuts 美国市场与买家", "买家 • 要求 • 机会"],
      ["Chilghoza Pine Nuts 中国市场与买家", "贸易平台 • 买家 • 市场信息"],
      ["Chilghoza Pine Nuts 出口与物流", "包装 • 文件 • 运输 • 海关"],
      ["Chilghoza Pine Nuts 产品与质量标准", "果仁 • 带壳 • 等级 • 规格"],
      ["Chilghoza Pine Nuts 供应链与可追溯性", "森林 → 采集者 → 加工 → 包装 → 出口"],
      ["Chilghoza Pine Nuts 地理标志（GI）", "原产地 • 身份 • 保护"],
      ["Chilghoza Pine Nuts 有机化学与天然品质", "天然成分 • 品质 • 食品科学"],
      ["Chilghoza Pine Nuts 加工、包装与增值", "干燥 • 烘焙 • 分级 • 储存"],
      ["Chilghoza Pine Nuts 可持续与道德贸易", "社区 • 森林 • 负责任贸易"],
    ],
    research: [
      ["Chilghoza Pine Nuts 地理原产地与GI研究", "原产地 • 地理 • GI研究"],
      ["Chilghoza Pine Nuts 生物学与植物学", "物种 • 生物学 • 植物学"],
      ["Chilghoza Pine Nuts 营养价值与天然成分", "营养 • 成分 • 天然品质"],
      ["Chilghoza Pine Nuts 森林与生态", "森林 • 生态 • 生态系统"],
      ["Chilghoza Pine Nuts 森林中的生物多样性与野生动物", "野生动物 • 生物多样性 • 栖息地"],
      ["Chilghoza Pine Nuts 气候与全球绿色环境", "气候 • 环境 • 韧性"],
      ["Chilghoza Pine Nuts 森林保护与恢复", "保护 • 恢复 • 管理"],
      ["Chilghoza Pine Nuts 社区的供应链与生计", "社区 • 生计 • 价值链"],
      ["Chilghoza Pine Nuts 可持续采收与意识", "采收 • 意识 • 最佳实践"],
      ["Chilghoza Pine Nuts 研究、政策与伙伴关系", "研究 • 政策 • 伙伴关系"],
    ],
  },
  ar: {
    trade: [
      ["الأسواق العالمية لـ Chilghoza Pine Nuts", "الولايات المتحدة • الصين • آسيا الوسطى • الشرق الأوسط"],
      ["سوق ومشترو Chilghoza Pine Nuts في الولايات المتحدة", "المشترون • المتطلبات • الفرص"],
      ["سوق ومشترو Chilghoza Pine Nuts في الصين", "مكتب التجارة • المشترون • معلومات السوق"],
      ["تصدير ولوجستيات Chilghoza Pine Nuts", "التعبئة • الوثائق • الشحن • الجمارك"],
      ["معايير المنتج والجودة لـ Chilghoza Pine Nuts", "اللب • بالقشرة • الدرجات • المواصفات"],
      ["سلسلة الإمداد وتتبع Chilghoza Pine Nuts", "الغابة ← الجامع ← المعالجة ← التعبئة ← التصدير"],
      ["المؤشر الجغرافي (GI) لـ Chilghoza Pine Nuts", "المنشأ • الهوية • الحماية"],
      ["الكيمياء العضوية والجودة الطبيعية لـ Chilghoza Pine Nuts", "التركيب الطبيعي • الجودة • علوم الغذاء"],
      ["المعالجة والتعبئة والقيمة المضافة لـ Chilghoza Pine Nuts", "تجفيف • تحميص • فرز • تخزين"],
      ["التجارة المستدامة والأخلاقية لـ Chilghoza Pine Nuts", "المجتمعات • الغابات • التجارة المسؤولة"],
    ],
    research: [
      ["بحث المنشأ الجغرافي وGI لـ Chilghoza Pine Nuts", "المنشأ • الجغرافيا • بحث GI"],
      ["بيولوجيا ونباتات Chilghoza Pine Nuts", "الأنواع • البيولوجيا • علم النبات"],
      ["القيمة الغذائية والتركيب الطبيعي لـ Chilghoza Pine Nuts", "التغذية • التركيب • الجودة الطبيعية"],
      ["غابات وبيئة Chilghoza Pine Nuts", "الغابات • البيئة • النظم البيئية"],
      ["التنوع الحيوي والحياة البرية في غابات Chilghoza Pine Nuts", "الحياة البرية • التنوع الحيوي • الموائل"],
      ["المناخ والبيئة الخضراء العالمية لـ Chilghoza Pine Nuts", "المناخ • البيئة • المرونة"],
      ["حفظ واستعادة غابات Chilghoza Pine Nuts", "الحفظ • الاستعادة • الرعاية"],
      ["سلسلة الإمداد وسبل العيش لمجتمعات Chilghoza Pine Nuts", "المجتمعات • سبل العيش • سلسلة القيمة"],
      ["الحصاد المستدام والتوعية لـ Chilghoza Pine Nuts", "الحصاد • التوعية • أفضل الممارسات"],
      ["البحث والسياسات والشراكات لـ Chilghoza Pine Nuts", "البحث • السياسات • الشراكات"],
    ],
  },
  ps: {
    trade: [
      ["د Chilghoza Pine Nuts نړیوال بازارونه", "امریکا • چین • منځنۍ اسیا • منځنی ختیځ"],
      ["د Chilghoza Pine Nuts د امریکا بازار او پېرودونکي", "پېرودونکي • اړتیاوې • فرصتونه"],
      ["د Chilghoza Pine Nuts د چین بازار او پېرودونکي", "سوداګریز میز • پېرودونکي • د بازار معلومات"],
      ["د Chilghoza Pine Nuts صادرات او لوژستیک", "بسته بندي • اسناد • لېږد • ګمرک"],
      ["د Chilghoza Pine Nuts د محصول او کیفیت معیارونه", "مغز • له پوستکي سره • درجې • مشخصات"],
      ["د Chilghoza Pine Nuts اکمالاتي ځنځیر او تعقیب", "ځنګل → راټولوونکی → پروسس → بسته بندي → صادرات"],
      ["د Chilghoza Pine Nuts جغرافیایي نښه (GI)", "اصليت • پېژندنه • ساتنه"],
      ["د Chilghoza Pine Nuts عضوي کیمیا او طبیعي کیفیت", "طبیعي جوړښت • کیفیت • د خوړو ساینس"],
      ["د Chilghoza Pine Nuts پروسس، بسته بندي او ارزښت زیاتونه", "وچول • پخول • درجه بندي • زېرمه"],
      ["د Chilghoza Pine Nuts دوامداره او اخلاقي سوداګري", "ټولنې • ځنګلونه • مسؤله سوداګري"],
    ],
    research: [
      ["د Chilghoza Pine Nuts جغرافیایي اصليت او GI څېړنه", "اصليت • جغرافیه • GI څېړنه"],
      ["د Chilghoza Pine Nuts بیولوژي او بوټپوهنه", "ډولونه • بیولوژي • بوټپوهنه"],
      ["د Chilghoza Pine Nuts غذایي ارزښت او طبیعي جوړښت", "تغذیه • جوړښت • طبیعي کیفیت"],
      ["د Chilghoza Pine Nuts ځنګلونه او ایکولوژي", "ځنګلونه • ایکولوژي • ایکوسیستم"],
      ["د Chilghoza Pine Nuts ځنګلونو ژوي او حیاتي تنوع", "ژوي • حیاتي تنوع • استوګنځایونه"],
      ["د Chilghoza Pine Nuts اقلیم او نړیوال شین چاپېریال", "اقلیم • چاپېریال • مقاومت"],
      ["د Chilghoza Pine Nuts د ځنګل ساتنه او بیا رغونه", "ساتنه • بیا رغونه • پالنه"],
      ["د Chilghoza Pine Nuts ټولنو اکمالاتي ځنځیر او معیشت", "ټولنې • معیشت • ارزښت ځنځیر"],
      ["د Chilghoza Pine Nuts دوامداره حاصل او پوهاوی", "حاصل • پوهاوی • غوره کړنلارې"],
      ["د Chilghoza Pine Nuts څېړنه، پاليسي او مشارکت", "څېړنه • پاليسي • مشارکت"],
    ],
  },
  ru: {
    trade: [
      ["Мировые рынки Chilghoza Pine Nuts", "США • Китай • Центральная Азия • Ближний Восток"],
      ["Рынок и покупатели Chilghoza Pine Nuts в США", "Покупатели • требования • возможности"],
      ["Рынок и покупатели Chilghoza Pine Nuts в Китае", "Торговый стол • покупатели • рыночная аналитика"],
      ["Экспорт и логистика Chilghoza Pine Nuts", "Упаковка • документы • доставка • таможня"],
      ["Стандарты продукта и качества Chilghoza Pine Nuts", "Ядра • в скорлупе • сорта • спецификации"],
      ["Цепочка поставок и прослеживаемость Chilghoza Pine Nuts", "Лес → сборщик → переработка → упаковка → экспорт"],
      ["Географическое указание (GI) Chilghoza Pine Nuts", "Происхождение • идентичность • защита"],
      ["Органическая химия и природное качество Chilghoza Pine Nuts", "Природный состав • качество • пищевая наука"],
      ["Переработка, упаковка и добавленная стоимость Chilghoza Pine Nuts", "Сушка • обжарка • сортировка • хранение"],
      ["Устойчивая и этичная торговля Chilghoza Pine Nuts", "Сообщества • леса • ответственная торговля"],
    ],
    research: [
      ["Исследование географического происхождения и GI Chilghoza Pine Nuts", "Происхождение • география • исследование GI"],
      ["Биология и ботаника Chilghoza Pine Nuts", "Вид • биология • ботаника"],
      ["Пищевая ценность и природный состав Chilghoza Pine Nuts", "Питание • состав • природное качество"],
      ["Леса и экология Chilghoza Pine Nuts", "Леса • экология • экосистемы"],
      ["Биоразнообразие и дикая природа в лесах Chilghoza Pine Nuts", "Дикая природа • биоразнообразие • среды"],
      ["Климат и глобальная зеленая среда Chilghoza Pine Nuts", "Климат • окружающая среда • устойчивость"],
      ["Сохранение и восстановление лесов Chilghoza Pine Nuts", "Сохранение • восстановление • управление"],
      ["Цепочка поставок и средства к существованию сообществ Chilghoza Pine Nuts", "Сообщества • средства к существованию • цепочка ценности"],
      ["Устойчивый сбор и осведомленность о Chilghoza Pine Nuts", "Сбор • осведомленность • лучшие практики"],
      ["Исследования, политика и партнерства Chilghoza Pine Nuts", "Исследования • политика • партнерства"],
    ],
  },
  ur: {
    trade: [
      ["Chilghoza Pine Nuts کی عالمی منڈیاں", "امریکہ • چین • وسطی ایشیا • مشرق وسطیٰ"],
      ["Chilghoza Pine Nuts کے لیے امریکی منڈی اور خریدار", "خریدار • تقاضے • مواقع"],
      ["Chilghoza Pine Nuts کے لیے چینی منڈی اور خریدار", "تجارتی ڈیسک • خریدار • مارکیٹ انٹیلیجنس"],
      ["Chilghoza Pine Nuts کی برآمد اور لاجسٹکس", "پیکنگ • دستاویزات • شپنگ • کسٹم"],
      ["Chilghoza Pine Nuts کے مصنوعات اور معیار کے معیارات", "مغز • چھلکے والے • درجے • وضاحتیں"],
      ["Chilghoza Pine Nuts کی سپلائی چین اور سراغ لگانا", "جنگل → جمع کرنے والا → پروسیسنگ → پیکنگ → برآمد"],
      ["Chilghoza Pine Nuts کا جغرافیائی اشارہ (GI)", "اصل • شناخت • تحفظ"],
      ["Chilghoza Pine Nuts کی نامیاتی کیمسٹری اور قدرتی معیار", "قدرتی مرکب • معیار • فوڈ سائنس"],
      ["Chilghoza Pine Nuts کی پروسیسنگ، پیکنگ اور ویلیو ایڈیشن", "خشک کرنا • بھوننا • درجہ بندی • ذخیرہ"],
      ["Chilghoza Pine Nuts کی پائیدار اور اخلاقی تجارت", "کمیونٹیز • جنگلات • ذمہ دار تجارت"],
    ],
    research: [
      ["Chilghoza Pine Nuts کے جغرافیائی اصل اور GI تحقیق", "اصل • جغرافیہ • GI تحقیق"],
      ["Chilghoza Pine Nuts کی حیاتیات اور نباتیات", "انواع • حیاتیات • نباتیات"],
      ["Chilghoza Pine Nuts کی غذائی قدر اور قدرتی مرکب", "غذائیت • مرکب • قدرتی معیار"],
      ["Chilghoza Pine Nuts کے جنگلات اور ماحولیات", "جنگلات • ماحولیات • ماحولیاتی نظام"],
      ["Chilghoza Pine Nuts کے جنگلات میں حیاتیاتی تنوع اور جنگلی حیات", "جنگلی حیات • حیاتیاتی تنوع • مسکن"],
      ["Chilghoza Pine Nuts کے لیے آب و ہوا اور عالمی سبز ماحول", "آب و ہوا • ماحول • لچک"],
      ["Chilghoza Pine Nuts کے جنگلات کا تحفظ اور بحالی", "تحفظ • بحالی • نگرانی"],
      ["Chilghoza Pine Nuts کمیونٹیز کی سپلائی چین اور معاش", "کمیونٹیز • معاش • ویلیو چین"],
      ["Chilghoza Pine Nuts کی پائیدار کٹائی اور آگاہی", "کٹائی • آگاہی • بہترین عمل"],
      ["Chilghoza Pine Nuts کی تحقیق، پالیسی اور شراکت داری", "تحقیق • پالیسی • شراکت داری"],
    ],
  },
};
/* =========================================================
   CLOUDINARY AUTO-OPTIMIZATION
   ✅ v4: FAST + BEST QUALITY + WATERMARK SAFE
========================================================= */
function cloudinaryOptimize(url, width, height, crop = 'limit') {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  
  // 1. اگر واٹر مارک پہلے سے لگا ہو تو دوبارہ نہ لگائیں
  if (url.includes('l_text:Arial')) return url;

  // 2. پرانے سائز کو صاف کریں
  let cleanUrl = url.replace(/\/upload\/w_\d+,h_\d+,c_[a-z]+\//, '/upload/');
  cleanUrl = cleanUrl.replace(/\/upload\/w_\d+\//, '/upload/');

  // 3. واٹر مارک (ہلکا اور تیز)
  const watermark = 'l_text:Arial_30:Royal%20Chilghoza%20Pine%20Nuts,co_rgb:FFFFFF,o_40,g_south_east,x_20,y_20';

  // 4. 🟢 ویڈیوز کے لیے (720p تک، کوالٹی آٹو)
  if (url.includes('/video/upload/')) {
    const vidWidth = width && width < 720 ? width : 720;
    return cleanUrl.replace('/upload/', `/upload/w_${vidWidth},c_limit,q_auto,vc_auto/${watermark}/`);
  }

  // 5. PDF یا raw فائلوں کو نہ چھیڑیں
  if (url.includes('/raw/upload/')) {
    return url;
  }

  // 6. 🟢 تصاویر کے لیے (ایج ٹو ایج، بہترین کلر، اور تیز لوڈنگ)
  const imgWidth = width || 1200; // 1200 پکسل ایج ٹو ایج کے لیے بہترین ہے
  return cleanUrl.replace('/upload/', `/upload/w_${imgWidth},c_limit,q_auto:best,f_auto/${watermark}/`);
}

/* =========================================================
   VISIT TRACKING (silent, admin only)
========================================================= */
async function trackVisit() {
  try {
    // Only track once per browser session
    if (sessionStorage.getItem("royalVisitTracked") === "1") return;
    sessionStorage.setItem("royalVisitTracked", "1");

    await fetch("/api/track-visit", { method: "POST" });
  } catch (e) {
    // Silent fail — never disturb the user
  }
}

/* =========================================================
   TESTIMONIALS / REVIEWS (Luxury Rating Bar + Dropdown List + Anti-Bot)
========================================================= */
let reviewsData = [];

async function loadReviews() {
  try {
    const val = await getFromKV("reviews_data");
    reviewsData = Array.isArray(val) ? val : [];
  } catch (e) {
    reviewsData = [];
  }
}

window.toggleMainReviewsList = function() {
  const list = document.getElementById("mainReviewsDropList");
  const btn = document.getElementById("toggleMainReviewsBtn");
  if (!list || !btn) return;
  const isOpen = list.style.display === "grid";
  list.style.display = isOpen ? "none" : "grid";
  btn.textContent = isOpen ? (btn.dataset.openTxt || "▾ View All Reviews") : (btn.dataset.closeTxt || "▴ Hide Reviews");
};

function openPublicReviewModal() {
  const old = document.getElementById("publicReviewModal");
  if (old) old.remove();

  const lang = (typeof state !== "undefined" && state && state.lang) ? state.lang : "en";
  const isUr = (lang === "ur" || lang === "ar");
  const tt = (en, ur, zh) => lang === "ur" ? ur : (lang === "zh" ? zh : en);

  const n1 = Math.floor(2 + Math.random() * 6);
  const n2 = Math.floor(1 + Math.random() * 5);
  const mathAns = n1 + n2;

  const modal = document.createElement("div");
  modal.id = "publicReviewModal";
  modal.style.cssText = "position:fixed;inset:0;background:rgba(1,10,5,0.88);backdrop-filter:blur(6px);z-index:1000001;display:flex;align-items:center;justify-content:center;padding:14px;";

  let starsChosen = 5;
  modal.innerHTML = `
    <div dir="${isUr ? "rtl" : "ltr"}" style="width:100%;max-width:440px;max-height:86dvh;overflow-y:auto;background:linear-gradient(165deg,#062113,#03120a);color:#f4f1e9;border:1.5px solid rgba(212,175,55,.65);border-radius:18px;padding:18px;box-shadow:0 24px 60px rgba(0,0,0,.85);font-family:${isUr ? "'Noto Nastaliq Urdu',Arial,sans-serif" : "'Inter',Arial,sans-serif"};">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;border-bottom:1px solid rgba(212,175,55,.22);padding-bottom:8px;">
        <h3 style="margin:0;color:#f5df86;font-size:1.1rem;">⭐ ${tt("Share Your Feedback", "اپنی رائے دیں", "发表您的评价")}</h3>
        <button type="button" id="prClose" style="width:32px;height:32px;border-radius:50%;border:1px solid rgba(212,175,55,.45);background:rgba(212,175,55,.1);color:#d4af37;font-weight:800;cursor:pointer;">✕</button>
      </div>

      <input type="text" id="prTrap" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px;opacity:0;height:0;width:0;">

      <label style="display:block;font-size:.76rem;color:#d4af37;font-weight:700;margin-bottom:4px;">${tt("Star Rating", "اسٹار ریٹنگ", "星级评分")}</label>
      <div id="prStars" style="margin-bottom:10px;">
        ${[1,2,3,4,5].map(n => `<button type="button" data-pr-s="${n}" style="background:none;border:none;font-size:1.7rem;cursor:pointer;color:#facc15;padding:2px 4px;">★</button>`).join("")}
      </div>

      <label style="display:block;font-size:.76rem;color:#d4af37;font-weight:700;margin:6px 0 4px;">${tt("Your Name *", "آپ کا نام *", "您的姓名 *")}</label>
      <input id="prName" style="width:100%;padding:9px 11px;border-radius:9px;border:1px solid rgba(212,175,55,.35);background:rgba(2,14,8,.9);color:#fff;font-size:.88rem;" placeholder="${tt("Full Name", "ممل نام", "姓名")}">

      <label style="display:block;font-size:.76rem;color:#d4af37;font-weight:700;margin:8px 0 4px;">${tt("Country / City", "ملک / شہر", "国家/城市")}</label>
      <input id="prCountry" style="width:100%;padding:9px 11px;border-radius:9px;border:1px solid rgba(212,175,55,.35);background:rgba(2,14,8,.9);color:#fff;font-size:.88rem;" placeholder="${tt("e.g. Pakistan, China, UAE", "مثلاً پاکستان، دبئی، چین", "例如：中国 / 巴基斯坦")}">

      <div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0 4px;">
        <label style="font-size:.76rem;color:#d4af37;font-weight:700;">${tt("Short Review (Max 9 words) *", "مختصر رائے (زیادہ سے زیادہ 9 الفاظ) *", "简短评价 (最多9个词) *")}</label>
        <span id="prWordCnt" style="font-size:.7rem;color:#86efac;font-weight:700;">0 / 9</span>
      </div>
      <textarea id="prText" rows="2" maxlength="90" style="width:100%;padding:9px 11px;border-radius:9px;border:1px solid rgba(212,175,55,.35);background:rgba(2,14,8,.9);color:#fff;font-size:.88rem;" placeholder="${tt("No phone numbers or links allowed", "نمبر یا لنک لکھنے کی اجازت نہیں", "请勿输入电话或网址")}"></textarea>

      <label style="display:block;font-size:.76rem;color:#d4af37;font-weight:700;margin:8px 0 4px;">🛡️ ${tt("Human Check:", "انسانی تصدیق:", "人机验证:")} <span dir="ltr">${n1} + ${n2} = ?</span></label>
      <input id="prHuman" type="number" dir="ltr" style="width:100%;padding:8px 11px;border-radius:9px;border:1px solid rgba(212,175,55,.35);background:rgba(2,14,8,.9);color:#fff;font-size:.88rem;" placeholder="${tt("Enter answer", "جواب لکھیں", "请输入答案")}">

      <div id="prMsg" style="margin-top:8px;font-size:.78rem;font-weight:700;min-height:18px;"></div>
      <button type="button" id="prSubmit" style="width:100%;margin-top:8px;padding:11px;border:none;border-radius:10px;background:linear-gradient(135deg,#e7c655,#c69626);color:#03120a;font-weight:900;font-size:.9rem;cursor:pointer;">
        ⭐ ${tt("Submit Review", "ریویو بھیجیں", "提交评价")}
      </button>
    </div>
  `;

  document.body.appendChild(modal);
  modal.querySelector("#prClose").onclick = () => modal.remove();
  modal.addEventListener("click", e => { if (e.target === modal) modal.remove(); });

  modal.querySelectorAll("[data-pr-s]").forEach(b => {
    b.onclick = () => {
      starsChosen = +b.dataset.prS;
      modal.querySelectorAll("[data-pr-s]").forEach(x => {
        x.style.color = (+x.dataset.prS <= starsChosen) ? "#facc15" : "#4b5563";
      });
    };
  });

  const textEl = modal.querySelector("#prText");
  const cntEl = modal.querySelector("#prWordCnt");
  const msgEl = modal.querySelector("#prMsg");

  textEl.oninput = () => {
    const w = textEl.value.trim().split(/\s+/).filter(Boolean);
    cntEl.textContent = `${w.length} / 9`;
    cntEl.style.color = w.length > 9 ? "#f87171" : "#86efac";
  };

  modal.querySelector("#prSubmit").onclick = async () => {
    const name = modal.querySelector("#prName").value.trim();
    const country = modal.querySelector("#prCountry").value.trim();
    const text = textEl.value.trim();
    const humanVal = Number(modal.querySelector("#prHuman").value);
    const trapWebsite = modal.querySelector("#prTrap").value;
    const words = text.split(/\s+/).filter(Boolean);

    if (humanVal !== mathAns) {
      msgEl.style.color = "#f87171";
      msgEl.textContent = "❌ " + tt("Please solve the simple math check correctly.", "براہ کرم جمع کا درست جواب لکھیں۔", "请正确填写验证答案。");
      return;
    }
    if (name.length < 3 || !text) {
      msgEl.style.color = "#f87171";
      msgEl.textContent = "❌ " + tt("Name and short review are required.", "نام اور رائے لکھنا لازمی ہے۔", "请填写姓名和评价。");
      return;
    }
    if (/\d{5,}|https?:\/\/|www\.|wa\.me|\.com|\.pk|\.cn|<|>/i.test(text + " " + name)) {
      msgEl.style.color = "#f87171";
      msgEl.textContent = "❌ " + tt("Phone numbers and links are blocked.", "موبائل نمبر اور لنکس کی اجازت نہیں ہے۔", "禁止输入电话或链接。");
      return;
    }
    if (words.length > 9) {
      msgEl.style.color = "#f87171";
      msgEl.textContent = "❌ " + tt("Maximum 9 words allowed.", "زیادہ سے زیادہ 9 الفاظ لکھ سکتے ہیں۔", "最多只能输入9个词。");
      return;
    }

    const btn = modal.querySelector("#prSubmit");
    btn.disabled = true;
    msgEl.style.color = "#f5df86";
    msgEl.textContent = "⏳ " + tt("Submitting...", "بھیجا جا رہا ہے...", "提交中...");

    try {
      const hdrs = { "Content-Type": "application/json" };
      if (state && state.admin && state.token) hdrs.Authorization = "Bearer " + state.token;
      const r = await fetch("/api/reviews/public-submit", {
        method: "POST",
        headers: hdrs,
        body: JSON.stringify({ name, country, rating: starsChosen, text, trapWebsite })
      });
      const d = await r.json();
      if (!d.ok) {
        msgEl.style.color = "#f87171";
        msgEl.textContent = "❌ " + (d.error || "Failed");
        btn.disabled = false;
        return;
      }
      msgEl.style.color = "#86efac";
      msgEl.textContent = "✅ " + tt("Submitted! It will appear after Admin approval.", "شکریہ! آپ کی رائے ایڈمن منظوری کے بعد ظاہر ہوگی۔", "感谢！审核通过后将显示。");
      if (state && state.admin) { await loadReviews(); renderReviews(); }
      setTimeout(() => modal.remove(), 1400);
    } catch (e) {
      msgEl.style.color = "#f87171";
      msgEl.textContent = "❌ Network error";
      btn.disabled = false;
    }
  };
}

function renderReviews() {
  const grid = document.getElementById("reviewsGrid");
  if (!grid) return;

  const lang = (typeof state !== "undefined" && state && state.lang) ? state.lang : "en";
  const tt = (en, ur, zh) => lang === "ur" ? ur : (lang === "zh" ? zh : en);

  const oldWrap = document.getElementById("publicReviewActionWrap");
  if (oldWrap) oldWrap.remove();

  const publishedOnly = reviewsData.filter(r => r && r.published !== false);
  const pendingCount = reviewsData.filter(r => r && r.published === false).length;
  const visible = state.admin ? reviewsData : publishedOnly;

  const avgNum = publishedOnly.length
    ? (publishedOnly.reduce((a, b) => a + (Number(b.rating) || 5), 0) / publishedOnly.length).toFixed(1)
    : "5.0";
  const filledStars = Math.round(Number(avgNum));
  const summaryStars = "★".repeat(filledStars) + "☆".repeat(5 - filledStars);

  const openTxt = tt(`▾ View All Reviews (${visible.length})`, `▾ تمام ریویوز دیکھیں (${visible.length})`, `▾ 查看全部评价 (${visible.length})`);
  const closeTxt = tt("▴ Hide Reviews List", "▴ ریویو لسٹ بند کریں", "▴ 收起评价列表");

  const cardsHtml = visible.length ? visible.map((r) => {
    const realIndex = reviewsData.findIndex(x => x === r);
    const initial = (r.name || "?").trim().charAt(0).toUpperCase();
    const stars = "★".repeat(r.rating || 5) + "☆".repeat(5 - (r.rating || 5));
    const hiddenBadge = (state.admin && r.published === false)
      ? `<div class="gateway-hidden-badge" style="top:8px;left:8px;font-size:0.55rem;padding:4px 8px;">🌫 HIDDEN</div>`
      : "";

    const adminBtns = state.admin ? `
      <div class="hub-media-item-actions">
        <button class="hub-action-btn" data-review-edit="${realIndex}" title="Edit" type="button">✏️</button>
        <button class="hub-action-btn danger" data-review-delete="${realIndex}" title="Delete" type="button">🗑</button>
      </div>
    ` : "";

    return `
      <article class="review-card" style="position:relative;">
        ${hiddenBadge}
        ${adminBtns}
        <div class="review-stars">${stars}</div>
        <p class="review-text">${escapeHtml(r.text || "").replace(/\n/g, '<br>')}</p>
        <div class="review-author">
          <div class="review-avatar">${escapeHtml(initial)}</div>
          <div class="review-author-info">
            <span class="review-author-name">${escapeHtml(r.name || "Anonymous")}</span>
            <span class="review-author-meta">${escapeHtml(r.country || "")}${r.role ? " · " + escapeHtml(r.role) : ""}</span>
          </div>
        </div>
      </article>
    `;
  }).join("") : `<p class="review-empty">${tt("No reviews yet. Be the first to share your experience!", "ابھی کوئی ریویو نہیں۔ پہلی رائے آپ دیں!", "暂无评价。")}</p>`;

  grid.style.display = "block";
  grid.innerHTML = `
    <div class="glass-card" style="border-radius:18px;padding:18px 20px;border:1px solid rgba(212,175,55,.42);background:linear-gradient(145deg,rgba(10,47,30,.75),rgba(3,20,10,.92));display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;">
      <div>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <span style="color:#facc15;font-size:1.35rem;letter-spacing:2px;text-shadow:0 0 12px rgba(250,204,21,.45);">${summaryStars}</span>
          <b style="font-size:1.35rem;color:#f5df86;">${publishedOnly.length ? avgNum + " / 5.0" : tt("Verified Reviews", "تصدیق شدہ ریویوز", "认证评价")}</b>
        </div>
        <div style="font-size:.82rem;color:#c8c2b2;margin-top:4px;">
          ${publishedOnly.length} ${tt("Published Global Reviews", "عالمی خریداروں کی آراء", "条真实评价")}
          ${(state.admin && pendingCount > 0) ? ` · <span style="color:#fbbf24;font-weight:800;">🔔 ${pendingCount} Pending</span>` : ""}
        </div>
      </div>

      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        ${visible.length ? `
          <button type="button" id="toggleMainReviewsBtn" onclick="toggleMainReviewsList()" data-open-txt="${escapeHtml(openTxt)}" data-close-txt="${escapeHtml(closeTxt)}" class="btn btn-glass" style="padding:10px 16px;font-size:.84rem;border-color:rgba(212,175,55,.55);color:#f2d77a;">
            ${escapeHtml(openTxt)}
          </button>
        ` : ""}
        <button type="button" id="openPublicReviewBtn" class="btn btn-gold" style="padding:10px 18px;font-size:.84rem;">
          ⭐ ${tt("Give Website Review", "رائے دیں", "发表评价")}
        </button>
      </div>
    </div>

    <div id="mainReviewsDropList" class="reviews-grid" style="display:none;margin-top:18px;">
      ${cardsHtml}
    </div>
  `;

  const pubBtn = document.getElementById("openPublicReviewBtn");
  if (pubBtn) pubBtn.onclick = openPublicReviewModal;

  if (state.admin) {
    grid.querySelectorAll("[data-review-edit]").forEach((b) =>
      (b.onclick = (e) => { e.stopPropagation(); editReview(+b.dataset.reviewEdit); })
    );
    grid.querySelectorAll("[data-review-delete]").forEach((b) =>
      (b.onclick = (e) => { e.stopPropagation(); deleteReview(+b.dataset.reviewDelete); })
    );
  }
}

async function saveReviewsKV() {
  return await saveToKV("reviews_data", reviewsData);
}

function editReview(index) {
  const r = reviewsData[index] || { name: "", country: "", role: "", text: "", rating: 5, published: true };
  const isPublished = r.published !== false;

  openEditModal(
    `✏️ ${index === -1 ? "Add New Review" : "Edit Review"}`,
    `
    <label>Client Name: <span style="color:#ff6b6b">*</span></label>
    <input type="text" id="revName" value="${escapeHtml(r.name || "")}">

    <label>Country:</label>
    <input type="text" id="revCountry" value="${escapeHtml(r.country || "")}" placeholder="e.g. China, UAE, USA">

    <label>Role / Company (optional):</label>
    <input type="text" id="revRole" value="${escapeHtml(r.role || "")}" placeholder="e.g. Importer, Wholesaler">

    <label>Rating (1-5 stars):</label>
    <select id="revRating">
      <option value="5" ${r.rating === 5 ? "selected" : ""}>★★★★★ (5)</option>
      <option value="4" ${r.rating === 4 ? "selected" : ""}>★★★★☆ (4)</option>
      <option value="3" ${r.rating === 3 ? "selected" : ""}>★★★☆☆ (3)</option>
      <option value="2" ${r.rating === 2 ? "selected" : ""}>★★☆☆☆ (2)</option>
      <option value="1" ${r.rating === 1 ? "selected" : ""}>★☆☆☆☆ (1)</option>
    </select>

    <label>Review Text (Max 9 words recommended): <span style="color:#ff6b6b">*</span></label>
    <textarea id="revText" rows="3" placeholder="Write the client's feedback...">${escapeHtml(r.text || "")}</textarea>

    <label style="margin-top:18px;">Visibility:</label>
    <div class="gw-visibility-options">
      <label class="gw-radio"><input type="radio" name="revVis" value="hide" ${!isPublished ? 'checked' : ''}> 🌫 <b>Hide</b> from visitors (Draft)</label>
      <label class="gw-radio"><input type="radio" name="revVis" value="show" ${isPublished ? 'checked' : ''}> 👁 <b>Show</b> to everyone</label>
    </div>
    `,
    async () => {
      const name = document.getElementById("revName").value.trim();
      const country = document.getElementById("revCountry").value.trim();
      const role = document.getElementById("revRole").value.trim();
      const rating = parseInt(document.getElementById("revRating").value, 10) || 5;
      const text = document.getElementById("revText").value.trim();
      const vis = document.querySelector('input[name="revVis"]:checked').value;
      const published = vis === "show";

      if (!name) { setEditStatus("❌ Name required", "error"); return; }
      if (!text) { setEditStatus("❌ Review text required", "error"); return; }

      const newReview = { name, country, role, rating, text, published };
      if (index === -1) reviewsData.unshift(newReview);
      else reviewsData[index] = newReview;

      setEditStatus("Saving...", "");
      const ok = await saveReviewsKV();
      if (ok) {
        renderReviews();
        if (typeof window.royalToast === "function") window.royalToast("✅ ریویو محفوظ ہو گیا!", "success");
        setEditStatus("✅ Review saved!", "success");
        setTimeout(closeEditModal, 900);
      } else {
        setEditStatus("❌ Save failed.", "error");
      }
    }
  );
}

async function deleteReview(index) {
  const r = reviewsData[index];
  if (!r) return;
  if (!confirm(`🗑 Delete review from "${r.name}"?`)) return;
  reviewsData.splice(index, 1);
  const ok = await saveReviewsKV();
  if (ok) {
    renderReviews();
    if (typeof window.royalToast === "function") window.royalToast("🗑️ ریویو مستقل ڈیلیٹ ہو گیا!", "success");
  } else {
    alert("❌ Delete failed.");
  }
}

function addNewReview() {
  editReview(-1);
}

const DEFAULT_GALLERY = [
  ["01-chilghoza-lot.jpg", "Chilghoza Pine Nuts Lot Inspection & Grading"],
  ["02-chilghoza-cones.jpg", "Harvested Cones of Chilghoza Pine Nuts"],
  ["03-chilghoza-kernel.jpg", "Premium Shelled Kernels of Chilghoza Pine Nuts"],
  ["04-chilghoza-harvest.jpg", "Sustainable Harvesting of Chilghoza Pine Nuts"],
  ["05-chilghoza-raw-kernels.jpg", "Raw Selection of Chilghoza Pine Nuts"],
  ["06-chilghoza-cone-closeup.jpg", "Macro Detail of Chilghoza Pine Nuts Cone"],
  ["07-chilghoza-products-display.jpg", "Export Packaging of Chilghoza Pine Nuts"],
  ["08-chilghoza-forest.jpg", "Chilas, Diamer Native Chilghoza Pine Nuts Forest"],
];

const T = {
  en: {
    navHome: "Home", navTrade: "Global Trade", navResearch: "Research & Knowledge",
    navGallery: "Gallery", admin: "Admin",
    eyebrow: "PAKISTAN · ORIGIN · GLOBAL",
    heroRoyal: "Royal", heroTitle: "Chilghoza Pine Nuts",
    heroText: "From the Chilghoza Pine Nuts forests of Pakistan to the world — connecting premium quality, authentic origin, responsible supply chains and knowledge.",
    exploreTrade: "Explore Global Trade", exploreResearch: "Explore Research",
    gatewayEyebrow: "TWO PRIMARY GATEWAYS",
    gatewayTitle: "One Royal Chilghoza Pine Nuts Ecosystem",
    tradeTitle: "GLOBAL TRADE",
    tradeText: "Premium quality · Worldwide export · Markets and buyers",
    researchTitle: "RESEARCH & KNOWLEDGE",
    researchText: "Science · Origin · Forests · Ecology · Knowledge",
    openGateway: "Open Gateway",
    galleryEyebrow: "ROYAL FIELD ARCHIVE",
    galleryTitle: "Chilghoza Pine Nuts Gallery",
    galleryText: "Eight editable visual records from forest, harvest, grading and export.",
    aiTitle: "Royal AI Assistant",
    aiText: "Ask about Chilghoza Pine Nuts, trade, quality, forests and research.",
    aiPlaceholder: "Ask about Chilghoza Pine Nuts...", ask: "Ask AI",
    directInquiry: "DIRECT TRADE INQUIRY",
    whatsappTitle: "WhatsApp Chilghoza Pine Nuts Trade Desk",
    officeEyebrow: "CONTACT · OFFICE · PARTNERSHIP",
    officeTitle: "Office Address",
    back: "Back",
    hubContent: "Knowledge Hub",
    hubBody: "This full mini-website page is ready for Admin content, articles, market information, research records and detailed descriptions.",
    whatsappTrade: "WhatsApp Trade",
    mediaTitle: "Images · Videos · PDFs",
    mediaEmpty: "Dynamic media will appear here after upload.",
    visitorAI: "Visitor Assistant", adminAI: "Admin Assistant",
    profileEyebrow: "ROYAL LEADERSHIP · PAKISTAN · ORIGIN · GLOBAL",
    profileRole: "Founder & CEO",
    profileDescription: "From the mountains and forests of Pakistan to the world — building a trusted connection between authentic origin, premium quality, global trade and knowledge.",
    profileTag1: "PAKISTAN", profileTag2: "ORIGIN",
    profileTag3: "GLOBAL TRADE", profileTag4: "KNOWLEDGE",
    office1Title: "Headquarters & Native Origin",
    office2Title: "Regional Operations Hub",
    office3Title: "Federal & Trade Desk",
    office4Title: "International Trade Desk",
    reviewsEyebrow: "TRUSTED BY BUYERS WORLDWIDE",
    reviewsTitle: "What Our Clients Say",
    reviewsText: "Real feedback from international buyers and trade partners.",
  },
  zh: {
    navHome: "首页", navTrade: "全球贸易", navResearch: "研究与知识",
    navGallery: "图库", admin: "管理",
    eyebrow: "巴基斯坦 · 原产地 · 全球",
    heroRoyal: "皇家", heroTitle: "Chilghoza Pine Nuts",
    heroText: "从巴基斯坦的 Chilghoza Pine Nuts 森林走向世界，连接优质品质、真实原产地、责任供应链与知识。",
    exploreTrade: "探索全球贸易", exploreResearch: "探索研究",
    gatewayEyebrow: "两大核心门户",
    gatewayTitle: "一个皇家 Chilghoza Pine Nuts 生态系统",
    tradeTitle: "全球贸易",
    tradeText: "优质品质 · 全球出口 · 市场与买家",
    researchTitle: "研究与知识",
    researchText: "科学 · 原产地 · 森林 · 生态 · 知识",
    openGateway: "打开门户",
    galleryEyebrow: "皇家实地档案",
    galleryTitle: "Chilghoza Pine Nuts 图库",
    galleryText: "来自森林、采收、分级和出口的八项可编辑视觉记录。",
    aiTitle: "皇家 AI 助手",
    aiText: "咨询 Chilghoza Pine Nuts、贸易、品质、森林和研究。",
    aiPlaceholder: "询问 Chilghoza Pine Nuts...", ask: "询问 AI",
    directInquiry: "直接贸易咨询",
    whatsappTitle: "WhatsApp Chilghoza Pine Nuts 贸易台",
    officeEyebrow: "联系 · 办公室 · 合作",
    officeTitle: "办公室地址",
    back: "返回",
    hubContent: "知识中心",
    hubBody: "此完整迷你网站页面已准备好接收管理员内容、文章、市场信息和研究记录。",
    whatsappTrade: "WhatsApp 贸易",
    mediaTitle: "图片 · 视频 · PDF",
    mediaEmpty: "上传后动态媒体将显示在这里。",
    visitorAI: "访客助手", adminAI: "管理员助手",
    profileEyebrow: "皇家领导层 · 巴基斯坦 · 原产地 · 全球",
    profileRole: "创始人兼首席执行官",
    profileDescription: "从巴基斯坦的山脉和森林走向世界 — 在真实原产地、优质品质、全球贸易与知识之间建立值得信赖的联系。",
    profileTag1: "巴基斯坦", profileTag2: "原产地",
    profileTag3: "全球贸易", profileTag4: "知识",
    office1Title: "总部与原产地",
    office2Title: "区域运营中心",
    office3Title: "联邦与贸易办公室",
    office4Title: "国际贸易办公室",
    reviewsEyebrow: "受到全球买家的信赖",
    reviewsTitle: "客户评价",
    reviewsText: "来自国际买家和贸易伙伴的真实反馈。",
  },
  ar: {
    navHome: "الرئيسية", navTrade: "التجارة العالمية", navResearch: "البحث والمعرفة",
    navGallery: "المعرض", admin: "الإدارة",
    eyebrow: "باكستان · المنشأ · العالم",
    heroRoyal: "رويال", heroTitle: "Chilghoza Pine Nuts",
    heroText: "من غابات Chilghoza Pine Nuts في باكستان إلى العالم، نربط الجودة الفاخرة والمنشأ الأصيل وسلاسل الإمداد المسؤولة والمعرفة.",
    exploreTrade: "استكشف التجارة العالمية", exploreResearch: "استكشف البحث",
    gatewayEyebrow: "بوابتان رئيسيتان",
    gatewayTitle: "منظومة Royal Chilghoza Pine Nuts واحدة",
    tradeTitle: "التجارة العالمية",
    tradeText: "جودة فاخرة · تصدير عالمي · أسواق ومشترون",
    researchTitle: "البحث والمعرفة",
    researchText: "علم · منشأ · غابات · بيئة · معرفة",
    openGateway: "افتح البوابة",
    galleryEyebrow: "الأرشيف الميداني الملكي",
    galleryTitle: "معرض Chilghoza Pine Nuts",
    galleryText: "ثمانية سجلات مرئية قابلة للتحرير من الغابة والحصاد والفرز والتصدير.",
    aiTitle: "مساعد رويال الذكي",
    aiText: "اسأل عن Chilghoza Pine Nuts والتجارة والجودة والغابات والبحث.",
    aiPlaceholder: "اسأل عن Chilghoza Pine Nuts...", ask: "اسأل AI",
    directInquiry: "استفسار تجاري مباشر",
    whatsappTitle: "مكتب WhatsApp لتجارة Chilghoza Pine Nuts",
    officeEyebrow: "اتصال · مكتب · شراكة",
    officeTitle: "عناوين المكاتب",
    back: "رجوع",
    hubContent: "مركز المعرفة",
    hubBody: "صفحة موقع مصغر كاملة جاهزة للمحتوى والمقالات ومعلومات السوق وسجلات البحث.",
    whatsappTrade: "تجارة WhatsApp",
    mediaTitle: "صور · فيديو · PDF",
    mediaEmpty: "ستظهر الوسائط الديناميكية هنا بعد الرفع.",
    visitorAI: "مساعد الزوار", adminAI: "مساعد الإدارة",
    profileEyebrow: "القيادة الملكية · باكستان · المنشأ · العالم",
    profileRole: "المؤسس والرئيس التنفيذي",
    profileDescription: "من جبال وغابات باكستان إلى العالم — نبني اتصالاً موثوقاً بين المنشأ الأصيل والجودة الفاخرة والتجارة العالمية والمعرفة.",
    profileTag1: "باكستان", profileTag2: "المنشأ",
    profileTag3: "التجارة العالمية", profileTag4: "المعرفة",
    office1Title: "المقر الرئيسي والمنشأ الأصلي",
    office2Title: "مركز العمليات الإقليمي",
    office3Title: "مكتب التجارة الفيدرالي",
    office4Title: "مكتب التجارة الدولية",
    reviewsEyebrow: "موثوق به من المشترين في جميع أنحاء العالم",
    reviewsTitle: "ماذا يقول عملاؤنا",
    reviewsText: "ملاحظات حقيقية من المشترين الدوليين وشركاء التجارة.",
  },
  ps: {
    navHome: "کور", navTrade: "نړیواله سوداګري", navResearch: "څېړنه او پوهه",
    navGallery: "انځورونه", admin: "اداره",
    eyebrow: "پاکستان · اصليت · نړۍ",
    heroRoyal: "رایل", heroTitle: "Chilghoza Pine Nuts",
    heroText: "د پاکستان د Chilghoza Pine Nuts له ځنګلونو څخه نړۍ ته — غوره کیفیت، اصليت، مسؤل اکمالاتي ځنځیر او پوهه سره نښلوو.",
    exploreTrade: "نړیواله سوداګري وګورئ", exploreResearch: "څېړنه وګورئ",
    gatewayEyebrow: "دوه اساسي دروازې",
    gatewayTitle: "یو Royal Chilghoza Pine Nuts ایکوسیستم",
    tradeTitle: "نړیواله سوداګري",
    tradeText: "غوره کیفیت · نړیوال صادرات · بازارونه او پېرودونکي",
    researchTitle: "څېړنه او پوهه",
    researchText: "ساینس · اصليت · ځنګلونه · ایکولوژي · پوهه",
    openGateway: "دروازه پرانیزئ",
    galleryEyebrow: "رایل میداني ارشیف",
    galleryTitle: "Chilghoza Pine Nuts ګالري",
    galleryText: "د ځنګل، حاصل، درجه بندۍ او صادراتو اته د بدلون وړ بصري ریکارډونه.",
    aiTitle: "رایل AI مرستیال",
    aiText: "د Chilghoza Pine Nuts، سوداګرۍ، کیفیت، ځنګلونو او څېړنې په اړه وپوښتئ.",
    aiPlaceholder: "د Chilghoza Pine Nuts په اړه وپوښتئ...", ask: "AI وپوښتئ",
    directInquiry: "مستقیم سوداګریز تماس",
    whatsappTitle: "WhatsApp Chilghoza Pine Nuts سوداګریز دفتر",
    officeEyebrow: "اړیکه · دفتر · مشارکت",
    officeTitle: "د دفتر پته",
    back: "شاته",
    hubContent: "د پوهې مرکز",
    hubBody: "دا بشپړه Mini-Website پاڼه د اډمین محتوا، مقالو، بازار معلوماتو او څېړنیزو ریکارډونو لپاره چمتو ده.",
    whatsappTrade: "WhatsApp سوداګري",
    mediaTitle: "انځورونه · ویډیو · PDF",
    mediaEmpty: "متحرک رسنۍ به د اپلوډ وروسته دلته ښکاره شي.",
    visitorAI: "د کاروونکي مرستیال", adminAI: "د اډمین مرستیال",
    profileEyebrow: "شاهي مشرۍ · پاکستان · اصليت · نړۍ",
    profileRole: "بنسټګر او اجرایوي رییس",
    profileDescription: "د پاکستان له غرونو او ځنګلونو څخه نړۍ ته — د اصلي اصليت، غوره کیفیت، نړیوالې سوداګرۍ او پوهې ترمنځ باوري اړیکه جوړوو.",
    profileTag1: "پاکستان", profileTag2: "اصليت",
    profileTag3: "نړیواله سوداګري", profileTag4: "پوهه",
    office1Title: "مرکزي دفتر او اصلي اصليت",
    office2Title: "سیمه ییز عملیاتي مرکز",
    office3Title: "فدرالي او سوداګریز دفتر",
    office4Title: "نړیوال سوداګریز دفتر",
    reviewsEyebrow: "د نړۍ په ګوټ ګوټ کې د پیریدونکو باور",
    reviewsTitle: "زموږ پیریدونکي څه وايي",
    reviewsText: "د نړیوالو پیریدونکو او سوداګریزو شریکانو ریښتیني نظرونه.",
  },
  ru: {
    navHome: "Главная", navTrade: "Мировая торговля", navResearch: "Исследования и знания",
    navGallery: "Галерея", admin: "Админ",
    eyebrow: "ПАКИСТАН · ПРОИСХОЖДЕНИЕ · МИР",
    heroRoyal: "Роял", heroTitle: "Chilghoza Pine Nuts",
    heroText: "Из лесов Chilghoza Pine Nuts Пакистана в мир — премиальное качество, подлинное происхождение, ответственная цепочка поставок и знания.",
    exploreTrade: "Мировая торговля", exploreResearch: "Исследования",
    gatewayEyebrow: "ДВА ОСНОВНЫХ ПОРТАЛА",
    gatewayTitle: "Единая экосистема Royal Chilghoza Pine Nuts",
    tradeTitle: "МИРОВАЯ ТОРГОВЛЯ",
    tradeText: "Премиальное качество · мировой экспорт · рынки и покупатели",
    researchTitle: "ИССЛЕДОВАНИЯ И ЗНАНИЯ",
    researchText: "Наука · происхождение · леса · экология · знания",
    openGateway: "Открыть портал",
    galleryEyebrow: "КОРОЛЕВСКИЙ ПОЛЕВОЙ АРХИВ",
    galleryTitle: "Галерея Chilghoza Pine Nuts",
    galleryText: "Восемь редактируемых визуальных записей из леса, сбора, сортировки и экспорта.",
    aiTitle: "Королевский AI помощник",
    aiText: "Спросите о Chilghoza Pine Nuts, торговле, качестве, лесах и исследованиях.",
    aiPlaceholder: "Спросите о Chilghoza Pine Nuts...", ask: "Спросить AI",
    directInquiry: "ПРЯМОЙ ТОРГОВЫЙ ЗАПРОС",
    whatsappTitle: "WhatsApp торговый отдел Chilghoza Pine Nuts",
    officeEyebrow: "КОНТАКТ · ОФИС · ПАРТНЕРСТВО",
    officeTitle: "Адреса офисов",
    back: "Назад",
    hubContent: "Центр знаний",
    hubBody: "Эта полная страница мини-сайта готова для контента администратора, статей, рыночной информации и исследований.",
    whatsappTrade: "WhatsApp торговля",
    mediaTitle: "Изображения · Видео · PDF",
    mediaEmpty: "Динамические материалы появятся здесь после загрузки.",
    visitorAI: "Помощник посетителя", adminAI: "Помощник администратора",
    profileEyebrow: "КОРОЛЕВСКОЕ РУКОВОДСТВО · ПАКИСТАН · ПРОИСХОЖДЕНИЕ · МИР",
    profileRole: "Основатель и генеральный директор",
    profileDescription: "От гор и лесов Пакистана к миру — строим надежную связь между подлинным происхождением, премиальным качеством, мировой торговлей и знаниями.",
    profileTag1: "ПАКИСТАН", profileTag2: "ПРОИСХОЖДЕНИЕ",
    profileTag3: "МИРОВАЯ ТОРГОВЛЯ", profileTag4: "ЗНАНИЯ",
    office1Title: "Штаб-квартира и родное происхождение",
    office2Title: "Региональный операционный центр",
    office3Title: "Федеральный торговый офис",
    office4Title: "Международный торговый офис",
    reviewsEyebrow: "НАМ ДОВЕРЯЮТ ПОКУПАТЕЛИ ПО ВСЕМУ МИРУ",
    reviewsTitle: "Что говорят наши клиенты",
    reviewsText: "Реальные отзывы международных покупателей и торговых партнёров.",
  },
  ur: {
    navHome: "ہوم", navTrade: "عالمی تجارت", navResearch: "تحقیق اور علم",
    navGallery: "گیلری", admin: "ایڈمن",
    eyebrow: "پاکستان · اصل · عالمی",
    heroRoyal: "رائل", heroTitle: "Chilghoza Pine Nuts",
    heroText: "پاکستان کے Chilghoza Pine Nuts کے جنگلات سے دنیا تک — بہترین معیار، مستند اصل، ذمہ دار سپلائی چین اور علم کو جوڑنا۔",
    exploreTrade: "عالمی تجارت دیکھیں", exploreResearch: "تحقیق دیکھیں",
    gatewayEyebrow: "دو بنیادی دروازے",
    gatewayTitle: "ایک رائل Chilghoza Pine Nuts ماحولیاتی نظام",
    tradeTitle: "عالمی تجارت",
    tradeText: "بہترین معیار · دنیا بھر میں برآمد · منڈیاں اور خریدار",
    researchTitle: "تحقیق اور علم",
    researchText: "سائنس · اصل · جنگلات · ماحولیات · علم",
    openGateway: "دروازہ کھولیں",
    galleryEyebrow: "رائل فیلڈ آرکائیو",
    galleryTitle: "Chilghoza Pine Nuts گیلری",
    galleryText: "جنگل، کٹائی، درجہ بندی اور برآمد سے آٹھ قابل ترمیم بصری ریکارڈ۔",
    aiTitle: "رائل AI اسسٹنٹ",
    aiText: "Chilghoza Pine Nuts، تجارت، معیار، جنگلات اور تحقیق کے بارے میں پوچھیں۔",
    aiPlaceholder: "Chilghoza Pine Nuts کے بارے میں پوچھیں...", ask: "AI سے پوچھیں",
    directInquiry: "براہ راست تجارتی استفسار",
    whatsappTitle: "WhatsApp Chilghoza Pine Nuts تجارتی ڈیسک",
    officeEyebrow: "رابطہ · دفتر · شراکت داری",
    officeTitle: "دفتر کا پتہ",
    back: "واپس",
    hubContent: "نالج ہب",
    hubBody: "یہ مکمل منی ویب سائٹ صفحہ ایڈمن مواد، مضامین، مارکیٹ کی معلومات، تحقیقی ریکارڈ اور تفصیلی وضاحتوں کے لیے تیار ہے۔",
    whatsappTrade: "WhatsApp تجارت",
    mediaTitle: "تصاویر · ویڈیوز · PDFs",
    mediaEmpty: "اپ لوڈ کے بعد متحرک میڈیا یہاں ظاہر ہوگا۔",
    visitorAI: "وزیٹر اسسٹنٹ", adminAI: "ایڈمن اسسٹنٹ",
    profileEyebrow: "رائل قیادت · پاکستان · اصل · عالمی",
    profileRole: "بانی اور سی ای او",
    profileDescription: "پاکستان کے پہاڑوں اور جنگلات سے دنیا تک — مستند اصل، بہترین معیار، عالمی تجارت اور علم کے درمیان ایک قابل اعتماد ربط قائم کرنا۔",
    profileTag1: "پاکستان", profileTag2: "اصل",
    profileTag3: "عالمی تجارت", profileTag4: "علم",
    office1Title: "ہیڈ کوارٹر اور آبائی اصل",
    office2Title: "علاقائی آپریشنز ہب",
    office3Title: "وفاقی اور تجارتی ڈیسک",
    office4Title: "بین الاقوامی تجارتی ڈیسک",
    reviewsEyebrow: "دنیا بھر کے خریداروں کا اعتماد",
    reviewsTitle: "ہمارے گاہک کیا کہتے ہیں",
    reviewsText: "بین الاقوامی خریداروں اور تجارتی شراکت داروں کی حقیقی رائے۔",
  },
};

/* =========================================================
   STATE DATA (KV-driven)
========================================================= */

const DEFAULT_GATEWAYS = [
  { id: "trade", icon: "◈", builtin: true, published: true },
  { id: "research", icon: "✦", builtin: true, published: true }
];

const DEFAULT_OFFICES = [
  "Chilas, Diamer District, Gilgit-Baltistan, Pakistan",
  "Gilgit, Gilgit-Baltistan, Pakistan",
  "Islamabad, Pakistan",
  "China / International Export Hub",
];

let offices = [...DEFAULT_OFFICES];
let galleryItems = [...DEFAULT_GALLERY];
let heroImageUrl = "001.jpg";
let profileImageUrl = "royal-profile-pic.jpg";
let gatewayTradeData = { title: null, text: null };
let gatewayResearchData = { title: null, text: null };
let customHubData = null;
let gateways = null;
let hubMediaCache = {};

/* =========================================================
   KV HELPERS
========================================================= */

async function getFromKV(key) {
  try {
    const r = await fetch("/api/kv/get/" + encodeURIComponent(key));
    if (!r.ok) return null;
    const data = await r.json();
    return data.ok ? data.value : null;
  } catch (e) {
    return null;
  }
}

async function saveToKV(key, value) {
  try {
    const r = await fetch("/api/kv/set", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + state.token,
      },
      body: JSON.stringify({ key, value }),
    });
    const data = await r.json();
    return data.ok;
  } catch (e) {
    return false;
  }
}

/* =========================================================
   CORE FUNCTIONS
========================================================= */

function tx(k) {
  return (T[state.lang] && T[state.lang][k]) || T.en[k] || k;
}

function hubs(type) {
  if (customHubData && customHubData[state.lang] && Array.isArray(customHubData[state.lang][type])) {
    return customHubData[state.lang][type];
  }
  const defaults = (hubData[state.lang] || hubData.en)[type];
  if (defaults) return defaults;
  return [];
}

function ensureCustomHub(type) {
  if (!customHubData) customHubData = {};
  if (!customHubData[state.lang]) customHubData[state.lang] = {};
  if (!Array.isArray(customHubData[state.lang][type])) {
    const defaults = (hubData[state.lang] || hubData.en)[type];
    customHubData[state.lang][type] = defaults ? JSON.parse(JSON.stringify(defaults)) : [];
  }
  return customHubData[state.lang][type];
}

async function saveHubsKV() {
  const ok = await saveToKV("hubs_data", customHubData);

  // === خودکار hub_slugs sync (worker.js کے SSR کے لیے) ===
  if (ok) {
    try {
      const slugs = {
        trade: getEnglishHubsList("trade").map(([title]) => slugify(title)),
        research: getEnglishHubsList("research").map(([title]) => slugify(title))
      };
      
      await saveToKV("hub_slugs", slugs);
    } catch (e) { /* ignore */ }
  }

  return ok;
}

function getEnglishHubsList(type) {
  if (customHubData && customHubData.en && Array.isArray(customHubData.en[type])) {
    return customHubData.en[type];
  }
  return hubData.en[type] || [];
}

function getGateways() {
  if (Array.isArray(gateways) && gateways.length > 0) return gateways;
  return JSON.parse(JSON.stringify(DEFAULT_GATEWAYS));
}

function getVisibleGateways() {
  const all = getGateways();
  if (state.admin) return all;
  return all.filter(gw => gw.published !== false);
}

function getGatewayTitle(gw) {
  if (gw.builtin && gw.id === "trade") return gatewayTradeData.title || tx("tradeTitle");
  if (gw.builtin && gw.id === "research") return gatewayResearchData.title || tx("researchTitle");
  if (gw.title && typeof gw.title === "object") {
    return gw.title[state.lang] || gw.title.en || gw.title.ur || "Gateway";
  }
  return "Gateway";
}

function getGatewayText(gw) {
  if (gw.builtin && gw.id === "trade") return gatewayTradeData.text || tx("tradeText");
  if (gw.builtin && gw.id === "research") return gatewayResearchData.text || tx("researchText");
  if (gw.text && typeof gw.text === "object") {
    return gw.text[state.lang] || gw.text.en || gw.text.ur || "";
  }
  return "";
}

async function saveGatewaysKV() {
  return await saveToKV("gateways_data", gateways);
}

function applyLanguage() {
  hubMediaCache = {};
  document.documentElement.lang = state.lang;
  document.documentElement.dir = (state.lang === "ar" || state.lang === "ur") ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((e) => (e.textContent = tx(e.dataset.i18n)));
  document.querySelectorAll("[data-i18n-placeholder]").forEach((e) => (e.placeholder = tx(e.dataset.i18nPlaceholder)));
  document.querySelectorAll("#languageSelect,#gatewayLanguage,#hubLanguage").forEach((s) => (s.value = state.lang));
  const aiModeLabel = document.getElementById("aiModeLabel");
  if (aiModeLabel) aiModeLabel.textContent = state.admin ? tx("adminAI") : tx("visitorAI");

  applyGatewayContent();
  renderGateways();
  renderOffices();
  renderGallery();
    if (typeof window.refreshRoyalMainStore === "function") window.refreshRoyalMainStore();
  if (state.gateway) renderGateway(state.gateway);
  if (state.hub) renderHub(state.hub.type, state.hub.index);
}

function applyGatewayContent() {
  const tradeTitleEl = document.querySelector('[data-i18n="tradeTitle"]');
  const tradeTextEl = document.querySelector('[data-i18n="tradeText"]');
  const researchTitleEl = document.querySelector('[data-i18n="researchTitle"]');
  const researchTextEl = document.querySelector('[data-i18n="researchText"]');

  if (gatewayTradeData.title && tradeTitleEl) tradeTitleEl.textContent = gatewayTradeData.title;
  if (gatewayTradeData.text && tradeTextEl) tradeTextEl.textContent = gatewayTradeData.text;
  if (gatewayResearchData.title && researchTitleEl) researchTitleEl.textContent = gatewayResearchData.title;
  if (gatewayResearchData.text && researchTextEl) researchTextEl.textContent = gatewayResearchData.text;
}

function setLanguage(lang) {
  if (!languages.includes(lang)) return;
  state.lang = lang;
  sessionStorage.setItem("royalLanguage", lang);
  applyLanguage();
}
/* =========================================================
   GALLERY FONTS LOADER — 5 Google Fonts for Headlines
   (dynamically loads only when needed — SEO safe)
========================================================= */
let galleryFontsLoaded = false;
function loadGalleryFonts() {
  if (galleryFontsLoaded) return;
  galleryFontsLoaded = true;

  const fonts = [
  "Playfair+Display:ital,wght@0,500;0,700;1,500",
  "Cormorant+Garamond:wght@500;600;700",
  "Cinzel:wght@500;600;700",
  "Montserrat:wght@600;700;800",
  "Oswald:wght@500;600;700",
  "Noto+Sans+SC:wght@400;500;700",
  "Noto+Serif+SC:wght@500;700",
  "Ma+Shan+Zheng",
  "ZCOOL+XiaoWei",
  "Long+Cang"
].join("&family=");

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${fonts}&display=swap`;
  link.crossOrigin = "anonymous";
  document.head.appendChild(link);
}

function renderGallery() {
  const grid = document.getElementById("galleryGrid");
  if (!grid) return;

  grid.innerHTML = galleryItems.map((item, i) => {
    const src = item[0] || "";
const type = item[2] || "image";
const style = item[4] || {};

// Bilingual captions — old: string / new: object
let capEN, capZH;
if (typeof item[1] === "string") {
  capEN = item[1] || "";
  capZH = "";
} else if (item[1] && typeof item[1] === "object") {
  capEN = item[1].en || "";
  capZH = item[1].zh || "";
} else {
  capEN = ""; capZH = "";
}

// Bilingual headlines — old: string / new: object
let headlineEN, headlineZH;
if (typeof item[3] === "string") {
  headlineEN = item[3] || "";
  headlineZH = "";
} else if (item[3] && typeof item[3] === "object") {
  headlineEN = item[3].en || "";
  headlineZH = item[3].zh || "";
} else {
  headlineEN = ""; headlineZH = "";
}

// User language
const lang = (typeof state !== "undefined" && state.lang) ? state.lang : "en";
const cap = (lang === "zh" && capZH) ? capZH : capEN;
const headline = (lang === "zh" && headlineZH) ? headlineZH : headlineEN;

// Per-language styles
const isZH = (lang === "zh");
const fontEN = style.fontEN || style.font || "'Playfair Display', serif";
const fontZH = style.fontZH || "'Noto Sans SC', sans-serif";
const sizeEN = style.sizeEN || style.size || "18px";
const sizeZH = style.sizeZH || style.size || "20px";
const bgEN = (style.en && style.en.bg) || style.bg || "#d4af37";
const colorEN = (style.en && style.en.color) || style.color || "#0a1810";
const bgZH = (style.zh && style.zh.bg) || "#c8102e";
const colorZH = (style.zh && style.zh.color) || "#ffffff";

const font = isZH ? fontZH : fontEN;
const size = isZH ? sizeZH : sizeEN;
const bg = isZH ? bgZH : bgEN;
const color = isZH ? colorZH : colorEN;

    // Media HTML
let mediaHtml = "";
if (type === "video") {
  mediaHtml = `<video src="${cloudinaryOptimize(src, 1280)}" controls controlsList="nodownload" oncontextmenu="return false;" disablePictureInPicture preload="metadata" playsinline></video>`;
} else if (type === "pdf") {
  mediaHtml = `<div class="gallery-pdf-preview"><span>📄</span><b>PDF Document</b></div>`;
} else {
  mediaHtml = `<img src="${cloudinaryOptimize(src, 1280)}" data-fullsrc="${cloudinaryOptimize(src, 1920)}" alt="${escapeHtml(cap)}" loading="lazy" onerror="this.classList.add('failed')">`;
}

    // Headline HTML
    const headlineHtml = headline ? `
      <div class="gallery-headline" style="font-family:${font}; font-size:${size}; background:${bg}; color:${color};">
        ${escapeHtml(headline)}
      </div>
    ` : "";

    // Admin buttons
    const adminBtns = state.admin ? `
      <div class="gallery-item-actions">
        <button class="hub-action-btn" data-gallery-edit="${i}" title="Edit" type="button">✏️</button>
        ${i > 0 ? `<button class="hub-action-btn" data-gallery-up="${i}" title="Move Up" type="button">⬆</button>` : ""}
        ${i < galleryItems.length - 1 ? `<button class="hub-action-btn" data-gallery-down="${i}" title="Move Down" type="button">⬇</button>` : ""}
        <button class="hub-action-btn danger" data-gallery-delete="${i}" title="Delete" type="button">🗑</button>
      </div>
    ` : "";

    return `<figure class="gallery-item" data-gallery-index="${i}" data-gallery-type="${type}">
  ${adminBtns}
  <div class="gallery-item-media">${mediaHtml}</div>
  ${headlineHtml}
  <figcaption><span>${String(i + 1).padStart(2, "0")}</span>${renderCaptionWithSeeMore(cap)}</figcaption>
</figure>`;
  }).join("");

  // Attach admin buttons
  if (state.admin) {
    grid.querySelectorAll("[data-gallery-edit]").forEach((b) =>
      (b.onclick = (e) => { e.stopPropagation(); editGalleryItem(+b.dataset.galleryEdit); })
    );
    grid.querySelectorAll("[data-gallery-up]").forEach((b) =>
      (b.onclick = (e) => { e.stopPropagation(); moveGalleryItem(+b.dataset.galleryUp, -1); })
    );
    grid.querySelectorAll("[data-gallery-down]").forEach((b) =>
      (b.onclick = (e) => { e.stopPropagation(); moveGalleryItem(+b.dataset.galleryDown, 1); })
    );
    grid.querySelectorAll("[data-gallery-delete]").forEach((b) =>
      (b.onclick = (e) => { e.stopPropagation(); deleteGalleryItem(+b.dataset.galleryDelete); })
    );
  }

  // Create button
  renderGalleryCreateButton();
    observeVideos();
}

/* =========================================================
   CREATE: NEW GALLERY ITEM (BILINGUAL)
========================================================= */
function createGalleryItem() {
  openEditModal(
    `👑 Add New Gallery Item`,
    `
    <label>Upload File (Image / Video / PDF):</label>
    <input type="file" id="newGalleryFile" accept="image/*,video/*,application/pdf">
    
    <label>OR Paste URL:</label>
    <input type="text" id="newGalleryUrl" placeholder="https://..." value="">
    
    <label style="margin-top:18px;">HEADLINE — English:</label>
    <input type="text" id="newGalleryHeadEN" placeholder="English headline...">
    
    <label>HEADLINE — 中文:</label>
    <input type="text" id="newGalleryHeadZH" placeholder="中文标题...">
    
    <label style="margin-top:18px; color:var(--gold); font-weight:600;">━━━ ENGLISH STYLE ━━━</label>
    
    <label>English Font:</label>
    <select id="newGalleryFontEN">
      <option value="'Playfair Display', serif">Playfair Display (Classic)</option>
      <option value="'Cormorant Garamond', serif">Cormorant Garamond (Elegant)</option>
      <option value="'Cinzel', serif">Cinzel (Roman)</option>
      <option value="'Montserrat', sans-serif">Montserrat (Bold)</option>
      <option value="'Oswald', sans-serif">Oswald (Strong)</option>
    </select>
    
    <label>English Size:</label>
    <select id="newGallerySizeEN">
      <option value="14px">S — Small (14px)</option>
      <option value="18px" selected>M — Medium (18px)</option>
      <option value="22px">L — Large (22px)</option>
      <option value="28px">XL — Extra Large (28px)</option>
      <option value="34px">XXL — Huge (34px)</option>
    </select>
    
    <label>English BG Color:</label>
    <input type="color" id="newGalleryBgEN" value="#d4af37" style="width:100%;height:40px;border-radius:8px;border:1px solid var(--line);cursor:pointer;padding:4px;">
    
    <label>English Text Color:</label>
    <input type="color" id="newGalleryColorEN" value="#0a1810" style="width:100%;height:40px;border-radius:8px;border:1px solid var(--line);cursor:pointer;padding:4px;">
    
    <label style="margin-top:18px; color:var(--gold); font-weight:600;">━━━ 中文样式 ━━━</label>
    
    <label>Chinese Font:</label>
    <select id="newGalleryFontZH">
      <option value="'Noto Sans SC', sans-serif" selected>Noto Sans SC (简体)</option>
      <option value="'Noto Serif SC', serif">Noto Serif SC (宋体)</option>
      <option value="'Ma Shan Zheng', cursive">Ma Shan Zheng (书法)</option>
      <option value="'ZCOOL XiaoWei', serif">ZCOOL XiaoWei (雅致)</option>
      <option value="'Long Cang', cursive">Long Cang (草书)</option>
    </select>
    
    <label>Chinese Size:</label>
    <select id="newGallerySizeZH">
      <option value="16px">S — Small (16px)</option>
      <option value="20px" selected>M — Medium (20px)</option>
      <option value="24px">L — Large (24px)</option>
      <option value="30px">XL — Extra Large (30px)</option>
      <option value="36px">XXL — Huge (36px)</option>
    </select>
    
    <label>Chinese BG Color:</label>
    <input type="color" id="newGalleryBgZH" value="#c8102e" style="width:100%;height:40px;border-radius:8px;border:1px solid var(--line);cursor:pointer;padding:4px;">
    
    <label>Chinese Text Color:</label>
    <input type="color" id="newGalleryColorZH" value="#ffffff" style="width:100%;height:40px;border-radius:8px;border:1px solid var(--line);cursor:pointer;padding:4px;">
    
    <label style="margin-top:18px;">CAPTION — English:</label>
    <textarea id="newGalleryCapEN" rows="3" placeholder="English caption..." style="width:100%; padding:12px 14px; border-radius:8px; border:1px solid var(--line); background:rgba(3,20,10,0.7); color:var(--text); font-family:var(--body-font); font-size:0.9rem; resize:vertical;"></textarea>
    
    <label>CAPTION — 中文:</label>
    <textarea id="newGalleryCapZH" rows="3" placeholder="中文说明..." style="width:100%; padding:12px 14px; border-radius:8px; border:1px solid var(--line); background:rgba(3,20,10,0.7); color:var(--text); font-family:var(--body-font); font-size:0.9rem; resize:vertical;"></textarea>
    `,
    async () => {
      const fileInput = document.getElementById("newGalleryFile");
      const urlInput = document.getElementById("newGalleryUrl");
      const headENInput = document.getElementById("newGalleryHeadEN");
      const headZHInput = document.getElementById("newGalleryHeadZH");
      const fontENInput = document.getElementById("newGalleryFontEN");
      const fontZHInput = document.getElementById("newGalleryFontZH");
      const sizeENInput = document.getElementById("newGallerySizeEN");
      const sizeZHInput = document.getElementById("newGallerySizeZH");
      const bgENInput = document.getElementById("newGalleryBgEN");
      const colorENInput = document.getElementById("newGalleryColorEN");
      const bgZHInput = document.getElementById("newGalleryBgZH");
      const colorZHInput = document.getElementById("newGalleryColorZH");
      const capENInput = document.getElementById("newGalleryCapEN");
      const capZHInput = document.getElementById("newGalleryCapZH");

      const headlineEN = headENInput.value.trim();
      const headlineZH = headZHInput.value.trim();
      const capEN = capENInput.value.trim();
      const capZH = capZHInput.value.trim();
      let src = urlInput.value.trim();
      let type = "image";

      if (!capEN && !capZH) { 
        setEditStatus("❌ Caption required (at least one language)", "error"); 
        return; 
      }

      if (fileInput.files[0]) {
        const file = fileInput.files[0];
        const ext = (file.name.split(".").pop() || "").toLowerCase();
        if (["mp4", "webm", "mov", "avi"].includes(ext)) type = "video";
        else if (["pdf"].includes(ext)) type = "pdf";
        else type = "image";

        setEditStatus("Uploading...", "");
        const uploadedUrl = await uploadToCloudinary(file, "gallery");
        if (uploadedUrl) src = uploadedUrl;
        else { setEditStatus("❌ Upload failed", "error"); return; }
      }

      if (!src) { setEditStatus("❌ No file or URL provided", "error"); return; }

      setEditStatus("Saving...", "");
      galleryItems.push([
        src,
        { en: capEN, zh: capZH },
        type,
        { en: headlineEN, zh: headlineZH },
        {
          fontEN: fontENInput.value,
          fontZH: fontZHInput.value,
          sizeEN: sizeENInput.value,
          sizeZH: sizeZHInput.value,
          en: { bg: bgENInput.value, color: colorENInput.value },
          zh: { bg: bgZHInput.value, color: colorZHInput.value }
        }
      ]);
      const ok = await saveToKV("gallery_data", galleryItems);

      if (ok) {
        renderGallery();
        setEditStatus("✅ Gallery item added!", "success");
        setTimeout(closeEditModal, 1000);
      } else {
        setEditStatus("❌ Save failed", "error");
      }
    }
  );
}
/* =========================================================
   DELETE: GALLERY ITEM
========================================================= */
async function deleteGalleryItem(index) {
  const item = galleryItems[index];
  if (!item) return;
  const oldSrc = item[0] || "";
  const type = item[2] || "image";
  let capText = "item";
  if (typeof item[1] === "string") capText = item[1] || "item";
  else if (item[1] && typeof item[1] === "object") capText = item[1].en || item[1].zh || "item";
  const typeLabel = type === "video" ? "video" : type === "pdf" ? "PDF" : "image";

  if (!confirm(`🗑 Delete this ${typeLabel} permanently?\n\n"${capText}"\n\nIt will also be removed from Cloudinary.`)) return;

  if (oldSrc) await window.destroyCloudinaryUrl(oldSrc);
  galleryItems.splice(index, 1);
  const ok = await saveToKV("gallery_data", galleryItems);
  if (ok) {
    renderGallery();
    window.royalToast("🗑️ گیلری آئٹم کلاؤڈنری سے مستقل ڈیلیٹ ہو گیا!", "success");
  } else {
    window.royalToast("❌ ڈیلیٹ ناکام رہا!", "error");
  }
}
/* =========================================================
   MOVE: GALLERY ITEM (Up / Down)
========================================================= */
async function moveGalleryItem(index, direction) {
  const newIndex = index + direction;
  if (newIndex < 0 || newIndex >= galleryItems.length) return;
  
  [galleryItems[index], galleryItems[newIndex]] = [galleryItems[newIndex], galleryItems[index]];
  
  const ok = await saveToKV("gallery_data", galleryItems);
  if (ok) {
    renderGallery();
  }
}
/* =========================================================
   RENDER: GALLERY CREATE BUTTON (Admin Only)
========================================================= */
function renderGalleryCreateButton() {
  const grid = document.getElementById("galleryGrid");
  if (!grid) return;
  
  const oldBtn = document.getElementById("createGalleryBtn");
  if (oldBtn) oldBtn.remove();
  
  if (!state.admin) return;
  
  const btn = document.createElement("button");
  btn.id = "createGalleryBtn";
  btn.type = "button";
  btn.className = "gallery-create-btn";
  btn.innerHTML = `
    <span>➕</span>
    <b>Create New Gallery Item</b>
    <small>Add image, video, or PDF to the gallery</small>
  `;
  btn.onclick = createGalleryItem;
  
  grid.parentNode.insertBefore(btn, grid);
}
/* =========================================================
   RENDER GATEWAYS — Main Page Dynamic
========================================================= */

function renderGateways() {
  const grid = document.getElementById("gatewayGrid");
  if (!grid) return;

  const allGateways = getGateways();
  const visibleGateways = getVisibleGateways();
  const listToRender = state.admin ? allGateways : visibleGateways;

  if (listToRender.length === 0) {
    grid.innerHTML = `<p style="text-align:center;color:var(--muted);padding:40px;">No gateways available yet.</p>`;
    return;
  }

  const html = listToRender.map((gw) => {
    const realIndex = allGateways.findIndex(g => g.id === gw.id);
    const title = getGatewayTitle(gw);
    const text = getGatewayText(gw);
    const icon = gw.icon || "◆";
    const isHidden = gw.published === false;

    const adminBtns = state.admin ? `
      <div class="gateway-card-actions">
        <button class="hub-action-btn" data-gw-edit="${realIndex}" title="Edit" type="button">✏️</button>
        ${realIndex > 0 ? `<button class="hub-action-btn" data-gw-up="${realIndex}" title="Move Up" type="button">⬆</button>` : ""}
        ${realIndex < allGateways.length - 1 ? `<button class="hub-action-btn" data-gw-down="${realIndex}" title="Move Down" type="button">⬇</button>` : ""}
        ${!gw.builtin ? `<button class="hub-action-btn danger" data-gw-delete="${realIndex}" title="Delete" type="button">🗑</button>` : ""}
      </div>
    ` : "";

    const hiddenBadge = (state.admin && isHidden) ? `
      <div class="gateway-hidden-badge">🌫 HIDDEN from visitors</div>
    ` : "";

    return `
      <article class="gateway-card glass-card ${isHidden ? 'gateway-hidden' : ''}" style="position:relative;">
        ${adminBtns}
        ${hiddenBadge}
        <div class="gateway-icon">${icon}</div>
        <p class="eyebrow">${String(realIndex + 1).padStart(2, "0")} · CHILGHOZA PINE NUTS</p>
        <h2 class="gateway-title">${escapeHtml(title)}</h2>
        <p class="gateway-text">${escapeHtml(text)}</p>
        <button class="btn btn-gold" data-open-gateway="${gw.id}" type="button">${tx("openGateway")}</button>
      </article>
    `;
  }).join("");

  const createBtn = state.admin ? `
    <button class="create-hub-btn" data-create-gateway type="button">
      <span>➕</span>
      <b>Create New Gateway</b>
      <small>Add a new gateway to the main page</small>
    </button>
  ` : "";

  grid.innerHTML = html + createBtn;

  grid.querySelectorAll("[data-open-gateway]").forEach((b) =>
    (b.onclick = (e) => {
      e.preventDefault();
      openGateway(b.dataset.openGateway);
    })
  );

  if (state.admin) {
    grid.querySelectorAll("[data-gw-edit]").forEach((b) =>
      (b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); editGatewayItem(+b.dataset.gwEdit); })
    );
    grid.querySelectorAll("[data-gw-up]").forEach((b) =>
      (b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); moveGateway(+b.dataset.gwUp, -1); })
    );
    grid.querySelectorAll("[data-gw-down]").forEach((b) =>
      (b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); moveGateway(+b.dataset.gwDown, 1); })
    );
    grid.querySelectorAll("[data-gw-delete]").forEach((b) =>
      (b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); deleteGatewayItem(+b.dataset.gwDelete); })
    );
    const cb = grid.querySelector("[data-create-gateway]");
    if (cb) cb.onclick = createNewGateway;
  }
}

/* =========================================================
   GATEWAY CRUD
========================================================= */

function createNewGateway() {
  const currentLang = state.lang;
  const langLabel = currentLang.toUpperCase();

  openEditModal(
    "🆕 Create New Gateway",
    `
    <label>Icon (emoji or symbol):</label>
    <input type="text" id="newGwIcon" placeholder="◆" value="🆕" maxlength="4">

    <label>Gateway Title (${langLabel}): <span style="color:#ff6b6b">*</span></label>
    <input type="text" id="newGwTitle" placeholder="New Gateway 1">

    <label>Gateway Description (${langLabel}):</label>
    <textarea id="newGwText" rows="2" placeholder="Short description..."></textarea>

    <label style="margin-top:18px;">Visibility:</label>
    <div class="gw-visibility-options">
      <label class="gw-radio"><input type="radio" name="newGwVis" value="hide" checked> 🌫 <b>Hide</b> from visitors (Draft)</label>
      <label class="gw-radio"><input type="radio" name="newGwVis" value="show"> 👁 <b>Show</b> to everyone</label>
    </div>

    <p class="admin-note" style="margin-top:14px;">💡 You can add hubs after creating. The gateway remains hidden until you publish it.</p>
    `,
    async () => {
      const icon = document.getElementById("newGwIcon").value.trim() || "🆕";
      const title = document.getElementById("newGwTitle").value.trim();
      const text = document.getElementById("newGwText").value.trim();
      const vis = document.querySelector('input[name="newGwVis"]:checked').value;
      const published = vis === "show";

      if (!title) { setEditStatus("❌ Title required", "error"); return; }

      const newId = "gw_" + Date.now();

      if (!gateways) gateways = JSON.parse(JSON.stringify(DEFAULT_GATEWAYS));

      gateways.push({
        id: newId,
        icon: icon,
        builtin: false,
        published: published,
        title: { [currentLang]: title, en: currentLang === "en" ? title : "" },
        text: { [currentLang]: text, en: currentLang === "en" ? text : "" }
      });

      if (!customHubData) customHubData = {};
      if (!customHubData[currentLang]) customHubData[currentLang] = {};
      customHubData[currentLang][newId] = [];

      setEditStatus("Saving...", "");
      const ok1 = await saveGatewaysKV();
      const ok2 = await saveHubsKV();

      if (ok1 && ok2) {
        renderGateways();
        setEditStatus("✅ Gateway created! " + (published ? "(Visible)" : "(Hidden)"), "success");
        setTimeout(closeEditModal, 1200);
      } else {
        setEditStatus("❌ Save failed.", "error");
      }
    }
  );
}

function editGatewayItem(index) {
  const allGateways = getGateways();
  const gw = allGateways[index];
  if (!gw) return;

  const currentTitle = getGatewayTitle(gw);
  const currentText = getGatewayText(gw);
  const currentIcon = gw.icon || "◆";
  const isPublished = gw.published !== false;

  openEditModal(
    `✏️ Edit Gateway #${index + 1}`,
    `
    <label>Icon:</label>
    <input type="text" id="editGwIcon" value="${escapeHtml(currentIcon)}" maxlength="4">

    <label>Gateway Title (${state.lang.toUpperCase()}):</label>
    <input type="text" id="editGwTitle" value="${escapeHtml(currentTitle)}">

    <label>Gateway Description (${state.lang.toUpperCase()}):</label>
    <textarea id="editGwText" rows="2">${escapeHtml(currentText)}</textarea>

    <label style="margin-top:18px;">Visibility:</label>
    <div class="gw-visibility-options">
      <label class="gw-radio"><input type="radio" name="editGwVis" value="hide" ${!isPublished ? 'checked' : ''}> 🌫 <b>Hide</b> from visitors (Draft)</label>
      <label class="gw-radio"><input type="radio" name="editGwVis" value="show" ${isPublished ? 'checked' : ''}> 👁 <b>Show</b> to everyone</label>
    </div>
    `,
    async () => {
      const newIcon = document.getElementById("editGwIcon").value.trim() || "◆";
      const newTitle = document.getElementById("editGwTitle").value.trim();
      const newText = document.getElementById("editGwText").value.trim();
      const vis = document.querySelector('input[name="editGwVis"]:checked').value;
      const published = vis === "show";

      if (!newTitle) { setEditStatus("❌ Title required", "error"); return; }

      setEditStatus("Saving...", "");

      if (gw.builtin && gw.id === "trade") {
        const ok1 = await saveToKV("gateway_trade_title", newTitle);
        const ok2 = await saveToKV("gateway_trade_text", newText);
        if (!gateways) gateways = JSON.parse(JSON.stringify(DEFAULT_GATEWAYS));
        const realGw = gateways.find(g => g.id === "trade");
        if (realGw) { realGw.published = published; realGw.icon = newIcon; }
        const ok3 = await saveGatewaysKV();
        if (ok1 && ok2 && ok3) {
          gatewayTradeData = { title: newTitle, text: newText };
        } else { setEditStatus("❌ Save failed.", "error"); return; }
      } else if (gw.builtin && gw.id === "research") {
        const ok1 = await saveToKV("gateway_research_title", newTitle);
        const ok2 = await saveToKV("gateway_research_text", newText);
        if (!gateways) gateways = JSON.parse(JSON.stringify(DEFAULT_GATEWAYS));
        const realGw = gateways.find(g => g.id === "research");
        if (realGw) { realGw.published = published; realGw.icon = newIcon; }
        const ok3 = await saveGatewaysKV();
        if (ok1 && ok2 && ok3) {
          gatewayResearchData = { title: newTitle, text: newText };
        } else { setEditStatus("❌ Save failed.", "error"); return; }
      } else {
        if (!gateways) gateways = JSON.parse(JSON.stringify(DEFAULT_GATEWAYS));
        const realGw = gateways.find(g => g.id === gw.id);
        if (realGw) {
          realGw.icon = newIcon;
          realGw.published = published;
          if (!realGw.title) realGw.title = {};
          if (!realGw.text) realGw.text = {};
          realGw.title[state.lang] = newTitle;
          realGw.text[state.lang] = newText;
          const ok = await saveGatewaysKV();
          if (!ok) { setEditStatus("❌ Save failed.", "error"); return; }
        }
      }

      renderGateways();
      setEditStatus("✅ Saved!", "success");
      setTimeout(closeEditModal, 1000);
    }
  );
}

async function deleteGatewayItem(index) {
  const allGateways = getGateways();
  const gw = allGateways[index];
  if (!gw) return;

  if (gw.builtin) {
    alert("❌ Default gateways (Global Trade, Research & Knowledge) cannot be deleted.");
    return;
  }

  const title = getGatewayTitle(gw);
  if (!confirm(`🗑 Delete gateway "${title}"?\n\nAll hubs inside it will also be removed.\n\nThis action cannot be undone.`)) return;

  if (!gateways) gateways = JSON.parse(JSON.stringify(DEFAULT_GATEWAYS));
  gateways.splice(index, 1);

  if (customHubData) {
    Object.keys(customHubData).forEach(lang => {
      if (customHubData[lang] && customHubData[lang][gw.id]) {
        delete customHubData[lang][gw.id];
      }
    });
  }

  const ok1 = await saveGatewaysKV();
  const ok2 = await saveHubsKV();

  if (ok1 && ok2) {
    renderGateways();
  } else {
    alert("❌ Delete failed.");
  }
}

async function moveGateway(index, direction) {
  if (!gateways) gateways = JSON.parse(JSON.stringify(DEFAULT_GATEWAYS));
  const newIndex = index + direction;
  if (newIndex < 0 || newIndex >= gateways.length) return;

  [gateways[index], gateways[newIndex]] = [gateways[newIndex], gateways[index]];

  const ok = await saveGatewaysKV();
  if (ok) {
    renderGateways();
  }
}

/* =========================================================
   OFFICES
========================================================= */

function renderOffices() {
  const titles = [tx("office1Title"), tx("office2Title"), tx("office3Title"), tx("office4Title")];
  const grid = document.getElementById("officeGrid");
  if (!grid) return;

  grid.innerHTML = offices.map((a, i) => `
    <article class="office-card">
      <button class="edit-btn" data-edit-office="${i}" type="button" title="Edit Office">✏️</button>
      <span>${String(i + 1).padStart(2, "0")}</span>
      <h3>${titles[i]}</h3>
      <p>${String(a).replace(/\n/g, '<br>')}</p>
    </article>
  `).join("");

  for (let i = 0; i < 4; i++) {
    const el = document.getElementById("office" + (i + 1) + "Input");
    if (el) el.value = offices[i] || "";
  }

  document.querySelectorAll("[data-edit-office]").forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      editOffice(+btn.dataset.editOffice);
    };
  });
}

function editOffice(index) {
  const titles = [tx("office1Title"), tx("office2Title"), tx("office3Title"), tx("office4Title")];
  const current = offices[index] || "";

  openEditModal(
    `✏️ Edit Office #${index + 1} — ${titles[index]}`,
    `
    <label>Office Address:</label>
    <textarea id="editOfficeAddr" rows="3">${escapeHtml(current)}</textarea>
    `,
    async () => {
      const newAddr = document.getElementById("editOfficeAddr").value.trim();
      if (!newAddr) { setEditStatus("❌ Address required", "error"); return; }

      const newOffices = [...offices];
      newOffices[index] = newAddr;

      setEditStatus("Saving...", "");
      const ok = await saveToKV("offices", newOffices);
      if (ok) {
        offices = newOffices;
        renderOffices();
        setEditStatus("✅ Office saved!", "success");
        setTimeout(closeEditModal, 1000);
      } else {
        setEditStatus("❌ Save failed.", "error");
      }
    }
  );
}

function editGatewayProfile() {
  const currentName = document.getElementById("gatewayProfileName").textContent;
  const currentRole = document.getElementById("gatewayProfileRole").textContent;
  const currentDesc = document.getElementById("gatewayProfileDesc").textContent;
  
  openEditModal(
    "👤 Edit Gateway Profile",
    `
    <label>Current Profile Picture:</label>
    <img id="gatewayProfileImagePreview" src="${document.getElementById('gatewayProfileImage').src}" class="edit-modal-preview" style="border-radius:50%;width:120px;height:120px;margin:10px auto;display:block;">
    
    <label>Upload New Picture:</label>
    <input type="file" id="editGatewayProfileFile" accept="image/*">
    
    <label>OR Paste Image URL:</label>
    <input type="text" id="editGatewayProfileUrl" placeholder="https://..." value="${document.getElementById('gatewayProfileImage').src}">
    
    <label>Full Name:</label>
    <input type="text" id="editGatewayProfileName" value="${escapeHtml(currentName)}">
    
    <label>Role / Designation:</label>
    <input type="text" id="editGatewayProfileRole" value="${escapeHtml(currentRole)}">
    
    <label>Profile Description:</label>
    <textarea id="editGatewayProfileDesc" rows="4" style="width:100%; padding:12px 14px; border-radius:8px; border:1px solid var(--line); background:rgba(3,20,10,0.7); color:var(--text); font-family:var(--body-font); font-size:0.9rem; resize:vertical;">${escapeHtml(currentDesc)}</textarea>
    `,
    async () => {
      const fileInput = document.getElementById("editGatewayProfileFile");
      const urlInput = document.getElementById("editGatewayProfileUrl");
      const nameInput = document.getElementById("editGatewayProfileName");
      const roleInput = document.getElementById("editGatewayProfileRole");
      const descInput = document.getElementById("editGatewayProfileDesc");

      let newImgUrl = urlInput.value.trim();

      if (fileInput.files[0]) {
        setEditStatus("Uploading...", "");
        const uploadedUrl = await uploadToCloudinary(fileInput.files[0], "profile");
        if (uploadedUrl) newImgUrl = uploadedUrl;
        else { setEditStatus("❌ Upload failed", "error"); return; }
      }

      setEditStatus("Saving...", "");
      
      const gwId = state.gateway || "global"; 
      await saveToKV(`gw_profile_${gwId}_img`, newImgUrl);
      await saveToKV(`gw_profile_${gwId}_name`, nameInput.value.trim());
      await saveToKV(`gw_profile_${gwId}_role`, roleInput.value.trim());
      await saveToKV(`gw_profile_${gwId}_desc`, descInput.value.trim());

      document.getElementById("gatewayProfileImage").src = newImgUrl;
      document.getElementById("gatewayProfileName").textContent = nameInput.value.trim();
      document.getElementById("gatewayProfileRole").textContent = roleInput.value.trim();
      document.getElementById("gatewayProfileDesc").textContent = descInput.value.trim();

localStorage.setItem(`gw_profile_${gwId}_img`, newImgUrl);
localStorage.setItem(`gw_profile_${gwId}_name`, nameInput.value.trim());
localStorage.setItem(`gw_profile_${gwId}_role`, roleInput.value.trim());
localStorage.setItem(`gw_profile_${gwId}_desc`, descInput.value.trim());
      
      setEditStatus("✅ Profile updated!", "success");
      setTimeout(closeEditModal, 1000);
    }
  );
}

/* =========================================================
   GATEWAY / HUB NAVIGATION
========================================================= */

async function openGateway(type) {
    pauseAllVideos();
  document.body.classList.add("subview");
  state.gateway = type;
  state.hub = null;
  document.getElementById("mainPage").hidden = true;
  document.getElementById("hubView").classList.remove("open");
  document.getElementById("gatewayView").classList.add("open");
  
  // ✅ await لگا دیں تاکہ ڈیٹا لوڈ ہونے کا انتظار کرے
  await renderGateway(type); 
  
  window.scrollTo(0, 0);

  // ✅ URL تبدیل کریں
  const newUrl = `/${type}`;
  if (window.location.pathname !== newUrl) {
    history.pushState({ gateway: type }, "", newUrl);
  }
}

async function renderGateway(type) {
  const allGateways = getGateways();
  const gw = allGateways.find(g => g.id === type);
  const gwTitle = gw ? getGatewayTitle(gw) : "Gateway";
  const gwText = gw ? getGatewayText(gw) : "";

  const gwLabels = {
    en: "PRIMARY GATEWAY",
    zh: "主要门户",
    ar: "البوابة الرئيسية",
    ps: "لومړنۍ دروازه",
    ru: "ОСНОВНОЙ ПОРТАЛ",
    ur: "بنیادی دروازہ"
  };
  document.getElementById("gatewayEyebrow").textContent = gwLabels[state.lang] || gwLabels.en;
  document.getElementById("gatewayTitleText").textContent = gwTitle;
  document.getElementById("gatewayDescription").textContent = gwText;

  const profileCard = document.querySelector('.gateway-profile-card');
if (profileCard) {
  profileCard.classList.remove('is-revealing');
  profileCard.classList.add('is-loading');
}

try {
  const [gwProfImg, gwProfName, gwProfRole, gwProfDesc] = await Promise.all([
    getFromKV(`gw_profile_${type}_img`).catch(() => null),
    getFromKV(`gw_profile_${type}_name`).catch(() => null),
    getFromKV(`gw_profile_${type}_role`).catch(() => null),
    getFromKV(`gw_profile_${type}_desc`).catch(() => null)
  ]);
  
  if (gwProfName) document.getElementById("gatewayProfileName").textContent = gwProfName;
  if (gwProfRole) document.getElementById("gatewayProfileRole").textContent = gwProfRole;
  if (gwProfDesc) document.getElementById("gatewayProfileDesc").textContent = gwProfDesc;

  if (gwProfImg) {
    const imgEl = document.getElementById("gatewayProfileImage");
    if (imgEl.src !== gwProfImg) {
      await new Promise((resolve) => {
        const tempImg = new Image();
        tempImg.onload = () => {
          imgEl.src = gwProfImg;
          resolve();
        };
        tempImg.onerror = () => {
          imgEl.src = gwProfImg;
          resolve();
        };
        tempImg.src = gwProfImg;
      });
    }
  }

  if (profileCard) {
    setTimeout(() => {
      profileCard.classList.add('is-revealing');
      setTimeout(() => {
        profileCard.classList.remove('is-loading', 'is-revealing');
      }, 800); 
    }, 50);
  }

} catch (e) {
  if (profileCard) {
    profileCard.classList.add('is-revealing');
    setTimeout(() => {
      profileCard.classList.remove('is-loading', 'is-revealing');
    }, 800);
  }
}

  const list = hubs(type);
  const container = document.getElementById("hubGridPage");
  if (!container) return;

  if (list.length === 0) {
    container.innerHTML = state.admin
      ? `<p style="text-align:center;padding:40px;color:var(--muted);">No hubs yet. Click below to add one.</p>`
      : `<p style="text-align:center;padding:40px;color:var(--muted);">Content coming soon.</p>`;
  } else {
    container.innerHTML = list.map(([title, desc], i) => {
      const hubKey = `${type}_${i}`;
      const adminBtns = state.admin ? `
        <div class="hub-section-actions">
          <button class="hub-action-btn" data-hub-edit="${type}:${i}" title="Edit Hub" type="button">✏️</button>
          ${i > 0 ? `<button class="hub-action-btn" data-hub-up="${type}:${i}" title="Move Up" type="button">⬆</button>` : ""}
          ${i < list.length - 1 ? `<button class="hub-action-btn" data-hub-down="${type}:${i}" title="Move Down" type="button">⬇</button>` : ""}
          <button class="hub-action-btn danger" data-hub-delete="${type}:${i}" title="Delete Hub" type="button">🗑</button>
        </div>
      ` : "";

      const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Inquiry about " + title)}`;

      return `
        <article class="hub-section" data-hub-section="${hubKey}" id="hub-${hubKey}">
          ${adminBtns}
          <div class="hub-section-header">
            <div class="hub-section-number">HUB ${String(i + 1).padStart(2, "0")}</div>
            <h2 class="hub-section-title">${escapeHtml(title)}</h2>
            <div class="hub-section-desc">${renderCaptionWithSeeMore(desc)}</div>
          </div>
          <div class="hub-section-media" id="hub-media-${hubKey}">
            <div class="hub-media-loading">Loading media...</div>
          </div>
          <div class="hub-section-footer">
            <a href="${waLink}" target="_blank" rel="noopener" class="btn btn-gold hub-wa-btn">
              💬 WhatsApp Trade
            </a>
          </div>
        </article>
      `;
    }).join("");
  }

  if (state.admin) {
    const createBtn = `
      <button class="create-hub-btn" data-create-hub="${type}" type="button">
        <span>➕</span>
        <b>Create New Hub</b>
        <small>Add a new knowledge hub to this gateway</small>
      </button>
    `;
    container.insertAdjacentHTML("beforeend", createBtn);
  }

  if (state.admin) {
    container.querySelectorAll("[data-hub-edit]").forEach((b) =>
      (b.onclick = (e) => { e.stopPropagation(); const [t, i] = b.dataset.hubEdit.split(":"); editHub(t, +i); })
    );
    container.querySelectorAll("[data-hub-delete]").forEach((b) =>
      (b.onclick = (e) => { e.stopPropagation(); const [t, i] = b.dataset.hubDelete.split(":"); deleteHub(t, +i); })
    );
    container.querySelectorAll("[data-hub-up]").forEach((b) =>
      (b.onclick = (e) => { e.stopPropagation(); const [t, i] = b.dataset.hubUp.split(":"); moveHub(t, +i, -1); })
    );
    container.querySelectorAll("[data-hub-down]").forEach((b) =>
      (b.onclick = (e) => { e.stopPropagation(); const [t, i] = b.dataset.hubDown.split(":"); moveHub(t, +i, 1); })
    );
    const createEl = container.querySelector("[data-create-hub]");
    if (createEl) createEl.onclick = () => createHub(createEl.dataset.createHub);
  }

  list.forEach((_, i) => {
    renderHubSectionMedia(type, i);
  });
}

function openHub(type, index) {
  state.hub = { type, index };
  document.getElementById("gatewayView").classList.remove("open");
  document.getElementById("hubView").classList.add("open");
  renderHub(type, index);
  window.scrollTo(0, 0);

  // ✅ URL تبدیل کریں
  const list = hubs(type);
  const hubItem = list[index];
  if (hubItem) {
    const slug = slugify(hubItem[0]);
    const newUrl = `/${type}/${slug}`;
    if (window.location.pathname !== newUrl) {
      history.pushState({ gateway: type, hub: index }, "", newUrl);
    }
  }
}

function renderHub(type, index) {
  const list = hubs(type);
  const item = list[index] || ["", ""];
  const [title, desc] = item;
  const hubNoEl = document.getElementById("hubNo");
  const hubTitleEl = document.getElementById("hubTitleText");
  const hubDescEl = document.getElementById("hubDescription");
  const hubWaEl = document.getElementById("hubWhatsapp");
  if (hubNoEl) hubNoEl.textContent = `${type === "trade" ? tx("tradeTitle") : tx("researchTitle")} · ${String(index + 1).padStart(2, "0")}`;
  if (hubTitleEl) hubTitleEl.textContent = title;
  if (hubDescEl) hubDescEl.innerHTML = renderCaptionWithSeeMore(desc);
  if (hubWaEl) hubWaEl.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Inquiry about " + title)}`;
  renderHubMedia(type, index);
}

function closeGateway() { 
    pauseAllVideos();
  document.body.classList.remove("subview");
  state.gateway = null;
  state.hub = null;
  document.getElementById("gatewayView").classList.remove("open");
  document.getElementById("hubView").classList.remove("open");
  document.getElementById("mainPage").hidden = false;

  // ✅ URL واپس مین پیج پر
  if (window.location.pathname !== "/") {
    history.pushState({}, "", "/");
  }
}

function escapeHtml(s) {
  if (!s) return "";
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
function linkify(text) {
  if (!text) return "";
  
  const urlRegex = /(https?:\/\/[^\s<]+|www\.[^\s<]+|facebook\.com\/[^\s<]+|fb\.com\/[^\s<]+|ep\.gov\.pk[^\s<]*)/gi;
  
  return text.replace(urlRegex, function(url) {
    let href = url;
    if (!href.startsWith('http')) {
      href = 'https://' + url;
    }
    // ✅ موبائل براؤزر کے بگ کو مارنے کے لیے <a> کی جگہ <span> اور onclick کا استعمال
    return '<span onclick="window.open(\'' + href + '\', \'_blank\')" style="color:  #d4af37 !important; text-decoration: underline !important; font-weight: bold !important; word-break: break-all !important; cursor: pointer !important; display: inline !important; -webkit-text-fill-color:  #d4af37 !important;">' + url + '</span>';
  });
}

/* =========================================================
   SLUG GENERATOR — Converts hub title to URL slug
========================================================= */
function slugify(text) {
  if (!text) return "";
  const stopWords = ["for","of","on","the","and","with","in","at","to","by","a","an"];
  let words = String(text)
    .toLowerCase()
    .replace(/for chilghoza pine nuts/gi, "")
    .replace(/of chilghoza pine nuts/gi, "")
    .replace(/on chilghoza pine nuts/gi, "")
    .replace(/chilghoza pine nuts/gi, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(w => w && !stopWords.includes(w));
  words = words.slice(0, 3);
  return words.join("-");
}
/* =========================================================
   HUB CRUD
========================================================= */

function createHub(type) {
  const gw = getGateways().find(g => g.id === type);
  const typeLabel = gw ? getGatewayTitle(gw) : "Hub";
  openEditModal(
    `🆕 Create New Hub — ${typeLabel}`,
    `
    <label>Hub Title: <span style="color:#ff6b6b">*</span></label>
    <input type="text" id="newHubTitle" placeholder="Enter hub title...">
    <label>Short Description:</label>
    <textarea id="newHubDesc" rows="2" placeholder="Short subtitle..."></textarea>
    `,
    async () => {
      const title = document.getElementById("newHubTitle").value.trim();
      const desc = document.getElementById("newHubDesc").value.trim();
      if (!title) { setEditStatus("❌ Title required", "error"); return; }

      const list = ensureCustomHub(type);
      list.push([title, desc]);

      setEditStatus("Saving...", "");
      const ok = await saveHubsKV();
      if (ok) {
        renderGateway(type);
        setEditStatus("✅ Hub created!", "success");
        setTimeout(closeEditModal, 1000);
      } else {
        setEditStatus("❌ Save failed.", "error");
      }
    }
  );
}

function editHub(type, index) {
  const list = hubs(type);
  const [currentTitle, currentDesc] = list[index] || ["", ""];
  const gw = getGateways().find(g => g.id === type);
  const typeLabel = gw ? getGatewayTitle(gw) : "Hub";

  openEditModal(
    `✏️ Edit Hub — ${typeLabel} #${index + 1}`,
    `
    <label>Hub Title: <span style="color:#ff6b6b">*</span></label>
    <input type="text" id="editHubTitle" value="${escapeHtml(currentTitle)}">
    <label>Short Description:</label>
    <textarea id="editHubDesc" rows="2">${escapeHtml(currentDesc)}</textarea>
    `,
    async () => {
      const newTitle = document.getElementById("editHubTitle").value.trim();
      const newDesc = document.getElementById("editHubDesc").value.trim();
      if (!newTitle) { setEditStatus("❌ Title required", "error"); return; }

      const list2 = ensureCustomHub(type);
      list2[index] = [newTitle, newDesc];

      setEditStatus("Saving...", "");
      const ok = await saveHubsKV();
      if (ok) {
        renderGateway(type);
        setEditStatus("✅ Hub updated!", "success");
        setTimeout(closeEditModal, 1000);
      } else {
        setEditStatus("❌ Save failed.", "error");
      }
    }
  );
}

async function deleteHub(type, index) {
  const list = hubs(type);
  const [title] = list[index] || ["", ""];

  if (!confirm(`🗑 Delete hub "${title}"?\n\nThis action cannot be undone.`)) return;

  const list2 = ensureCustomHub(type);
  list2.splice(index, 1);

  const ok = await saveHubsKV();
  if (ok) {
    renderGateway(type);
  } else {
    alert("❌ Delete failed.");
  }
}

async function moveHub(type, index, direction) {
  const list = ensureCustomHub(type);
  const newIndex = index + direction;
  if (newIndex < 0 || newIndex >= list.length) return;

  [list[index], list[newIndex]] = [list[newIndex], list[index]];

  const ok = await saveHubsKV();
  if (ok) {
    renderGateway(type);
  }
}

/* =========================================================
   HUB MEDIA
========================================================= */

async function loadHubMedia(type, index) {
  const key = `hub_media_${type}_${index}`;
  if (hubMediaCache[key] !== undefined) return hubMediaCache[key];
  const val = await getFromKV(key);
  const arr = Array.isArray(val) ? val : [];
  hubMediaCache[key] = arr;
  return arr;
}

async function saveHubMedia(type, index, arr) {
  const key = `hub_media_${type}_${index}`;
  hubMediaCache[key] = arr;
  return await saveToKV(key, arr);
}

async function renderHubMedia(type, index) {
  const container = document.getElementById("hubMedia");
  if (!container) return;

  const parentCard = container.closest(".hub-media");
  const arr = await loadHubMedia(type, index);
  
  const lang = (typeof state !== "undefined" && state.lang) ? state.lang : "en";

  if (arr.length === 0 && !state.admin) {
    if (parentCard) parentCard.style.display = "none";
    return;
  }

  if (parentCard) parentCard.style.display = "";

  const uploadBtn = state.admin
    ? `<button class="btn btn-gold hubMediaUploadBtn" id="hubMediaUploadBtn" type="button">➕ Upload Media</button>`
    : "";

  if (arr.length === 0) {
    container.innerHTML = uploadBtn + `<p class="hub-media-empty">${tx("mediaEmpty")}</p>`;
  } else {
    const items = arr.map((m, i) => {
      // Bilingual caption + headline
      let capEN = "", capZH = "", headEN = "", headZH = "";
      if (typeof m.name === "string") { capEN = m.name || ""; }
      else if (m.name && typeof m.name === "object") {
        capEN = m.name.en || ""; capZH = m.name.zh || "";
      }
      if (typeof m.headline === "string") { headEN = m.headline || ""; }
      else if (m.headline && typeof m.headline === "object") {
        headEN = m.headline.en || ""; headZH = m.headline.zh || "";
      }
      
      const isZH = (lang === "zh");
      const caption = (isZH && capZH) ? capZH : capEN;
      const headline = (isZH && headZH) ? headZH : headEN;
      
      const style = m.style || {};
      const fontEN = style.fontEN || "'Playfair Display', serif";
      const fontZH = style.fontZH || "'Noto Sans SC', sans-serif";
      const sizeEN = style.sizeEN || "18px";
      const sizeZH = style.sizeZH || "20px";
      const bgEN = (style.en && style.en.bg) || "#d4af37";
      const colorEN = (style.en && style.en.color) || "#0a1810";
      const bgZH = (style.zh && style.zh.bg) || "#c8102e";
      const colorZH = (style.zh && style.zh.color) || "#ffffff";
      
      const font = isZH ? fontZH : fontEN;
      const size = isZH ? sizeZH : sizeEN;
      const bg = isZH ? bgZH : bgEN;
      const color = isZH ? colorZH : colorEN;

      const adminBtns = state.admin ? `
        <div class="hub-media-item-actions">
          <button class="hub-action-btn" data-media-edit="${type}:${index}:${i}" title="Edit" type="button">✏️</button>
          <button class="hub-action-btn danger" data-media-delete="${type}:${index}:${i}" title="Delete" type="button">🗑</button>
        </div>
      ` : "";

      let preview = "";
      if (m.type === "image") {
        preview = `<img src="${cloudinaryOptimize(m.url, 1200, 800)}" alt="${escapeHtml(caption)}" loading="lazy">`;
      } else if (m.type === "video") {
        preview = `<video src="${cloudinaryOptimize(m.url, 1200, 800)}" controls controlsList="nodownload" oncontextmenu="return false;" disablePictureInPicture preload="metadata"></video>`;
      } else {
        preview = `<div class="hub-media-pdf"><span>📄</span><b>${escapeHtml(caption)}</b></div>`;
      }

      const headlineHtml = headline ? `
        <div class="gallery-headline" style="font-family:${font}; font-size:${size}; background:${bg}; color:${color};">
          ${escapeHtml(headline)}
        </div>
      ` : "";

      const captionHtml = caption
  ? `<div class="hub-media-caption">${renderCaptionWithSeeMore(caption)}</div>`
  : "";
      return `
        <div class="hub-media-item" 
             data-lightbox-src="${cloudinaryOptimize(m.url, 1600, 2000, 'limit')}"
             data-lightbox-alt="${escapeHtml(caption)}">
          ${preview}
          ${headlineHtml}
          ${captionHtml}
          ${adminBtns}
        </div>
      `;
    }).join("");

    container.innerHTML = uploadBtn + `<div class="hub-media-grid">${items}</div>`;
  }

  if (state.admin) {
    const btn = document.getElementById("hubMediaUploadBtn");
    if (btn) btn.onclick = () => uploadHubMedia(type, index);

    container.querySelectorAll("[data-media-delete]").forEach((b) => {
      b.onclick = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const [t, idx, mi] = b.dataset.mediaDelete.split(":");
        await deleteHubMediaItem(t, +idx, +mi);
      };
    });

    container.querySelectorAll("[data-media-edit]").forEach((b) => {
      b.onclick = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const [t, idx, mi] = b.dataset.mediaEdit.split(":");
        editHubMediaItem(t, +idx, +mi);
      };
    });
  } 
observeVideos();
}

async function renderHubSectionMedia(type, index) {
  const hubKey = `${type}_${index}`;
  const container = document.getElementById(`hub-media-${hubKey}`);
  if (!container) return;

  const arr = await loadHubMedia(type, index);
  
  const lang = (typeof state !== "undefined" && state.lang) ? state.lang : "en";

  if (arr.length === 0 && !state.admin) {
    container.style.display = "none";
    return;
  }

  container.style.display = "";

  const uploadBtn = state.admin
    ? `<button class="btn btn-gold hubMediaUploadBtn" data-media-upload="${type}:${index}" type="button">➕ Upload Media</button>`
    : "";

  if (arr.length === 0) {
    container.innerHTML = uploadBtn + `<p class="hub-media-empty">No media yet. Upload images, videos or PDFs.</p>`;
  } else {
    const items = arr.map((m, i) => {
      // Bilingual caption + headline
      let capEN = "", capZH = "", headEN = "", headZH = "";
      if (typeof m.name === "string") { capEN = m.name || ""; }
      else if (m.name && typeof m.name === "object") {
        capEN = m.name.en || ""; capZH = m.name.zh || "";
      }
      if (typeof m.headline === "string") { headEN = m.headline || ""; }
      else if (m.headline && typeof m.headline === "object") {
        headEN = m.headline.en || ""; headZH = m.headline.zh || "";
      }
      
      const isZH = (lang === "zh");
      const caption = (isZH && capZH) ? capZH : capEN;
      const headline = (isZH && headZH) ? headZH : headEN;
      
      const style = m.style || {};
      const fontEN = style.fontEN || "'Playfair Display', serif";
      const fontZH = style.fontZH || "'Noto Sans SC', sans-serif";
      const sizeEN = style.sizeEN || "18px";
      const sizeZH = style.sizeZH || "20px";
      const bgEN = (style.en && style.en.bg) || "#d4af37";
      const colorEN = (style.en && style.en.color) || "#0a1810";
      const bgZH = (style.zh && style.zh.bg) || "#c8102e";
      const colorZH = (style.zh && style.zh.color) || "#ffffff";
      
      const font = isZH ? fontZH : fontEN;
      const size = isZH ? sizeZH : sizeEN;
      const bg = isZH ? bgZH : bgEN;
      const color = isZH ? colorZH : colorEN;

      const adminBtns = state.admin ? `
        <div class="hub-media-item-actions">
          <button class="hub-action-btn" data-media-edit="${type}:${index}:${i}" title="Edit" type="button">✏️</button>
          <button class="hub-action-btn danger" data-media-delete="${type}:${index}:${i}" title="Delete" type="button">🗑</button>
        </div>
      ` : "";

      let preview = "";
      if (m.type === "image") {
        preview = `<img src="${cloudinaryOptimize(m.url, 1200, 800)}" alt="${escapeHtml(caption)}" loading="lazy">`;
      } else if (m.type === "video") {
        preview = `<video src="${cloudinaryOptimize(m.url, 1200, 800)}" controls controlsList="nodownload" oncontextmenu="return false;" disablePictureInPicture preload="metadata"></video>`;
      } else {
        preview = `<div class="hub-media-pdf"><span>📄</span><b>${escapeHtml(caption)}</b></div>`;
      }

      const headlineHtml = headline ? `
        <div class="gallery-headline" style="font-family:${font}; font-size:${size}; background:${bg}; color:${color};">
          ${escapeHtml(headline)}
        </div>
      ` : "";

      const captionHtml = caption
  ? `<div class="hub-media-caption">${renderCaptionWithSeeMore(caption)}</div>`
  : "";
      return `
        <div class="hub-media-item" 
             data-lightbox-src="${cloudinaryOptimize(m.url, 1600, 2000, 'limit')}"
             data-lightbox-alt="${escapeHtml(caption)}">
          ${preview}
          ${headlineHtml}
          ${captionHtml}
          ${adminBtns}
        </div>
      `;
    }).join("");

    container.innerHTML = uploadBtn + `<div class="hub-media-grid">${items}</div>`;
  }

  if (state.admin) {
    const upBtn = container.querySelector("[data-media-upload]");
    if (upBtn) {
      const [t, i] = upBtn.dataset.mediaUpload.split(":");
      upBtn.onclick = () => uploadHubMedia(t, +i);
    }

    container.querySelectorAll("[data-media-delete]").forEach((b) => {
      b.onclick = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const [t, idx, mi] = b.dataset.mediaDelete.split(":");
        await deleteHubMediaItem(t, +idx, +mi);
      };
    });

    container.querySelectorAll("[data-media-edit]").forEach((b) => {
      b.onclick = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const [t, idx, mi] = b.dataset.mediaEdit.split(":");
        editHubMediaItem(t, +idx, +mi);
      };
    });
  } 
    observeVideos();
}

function uploadHubMedia(type, index) {
  openEditModal(
    "📤 Upload Media to Hub",
    `
    <label>File (image / video / PDF): <span style="color:#ff6b6b">*</span></label>
    <input type="file" id="hubMediaFile" accept="image/*,video/*,application/pdf">
    
    <label style="margin-top:18px;">HEADLINE — English:</label>
    <input type="text" id="hubMediaHeadEN" placeholder="English headline...">
    
    <label>HEADLINE — 中文:</label>
    <input type="text" id="hubMediaHeadZH" placeholder="中文标题...">
    
    <label style="margin-top:18px; color:var(--gold); font-weight:600;">━━━ ENGLISH STYLE ━━━</label>
    
    <label>English Font:</label>
    <select id="hubMediaFontEN">
      <option value="'Playfair Display', serif">Playfair Display</option>
      <option value="'Cormorant Garamond', serif">Cormorant Garamond</option>
      <option value="'Cinzel', serif">Cinzel</option>
      <option value="'Montserrat', sans-serif">Montserrat</option>
      <option value="'Oswald', sans-serif">Oswald</option>
    </select>
    
    <label>English Size:</label>
    <select id="hubMediaSizeEN">
      <option value="14px">S (14px)</option>
      <option value="18px" selected>M (18px)</option>
      <option value="22px">L (22px)</option>
      <option value="28px">XL (28px)</option>
      <option value="34px">XXL (34px)</option>
    </select>
    
    <label>English BG Color:</label>
    <input type="color" id="hubMediaBgEN" value="#d4af37" style="width:100%;height:40px;border-radius:8px;cursor:pointer;padding:4px;">
    
    <label>English Text Color:</label>
    <input type="color" id="hubMediaColorEN" value="#0a1810" style="width:100%;height:40px;border-radius:8px;cursor:pointer;padding:4px;">
    
    <label style="margin-top:18px; color:var(--gold); font-weight:600;">━━━ 中文样式 ━━━</label>
    
    <label>Chinese Font:</label>
    <select id="hubMediaFontZH">
  <option value="'Noto Sans SC', sans-serif" style="font-family: 'Noto Sans SC', sans-serif;" selected>Noto Sans SC</option>
  <option value="'Noto Serif SC', serif" style="font-family: 'Noto Serif SC', serif;">Noto Serif SC</option>
  <option value="'Ma Shan Zheng', cursive" style="font-family: 'Ma Shan Zheng', cursive;">Ma Shan Zheng</option>
  <option value="'ZCOOL XiaoWei', serif" style="font-family: 'ZCOOL XiaoWei', serif;">ZCOOL XiaoWei</option>
  <option value="'Long Cang', cursive" style="font-family: 'Long Cang', cursive;">Long Cang</option>
</select>
    
    <label>Chinese Size:</label>
    <select id="hubMediaSizeZH">
      <option value="16px">S (16px)</option>
      <option value="20px" selected>M (20px)</option>
      <option value="24px">L (24px)</option>
      <option value="30px">XL (30px)</option>
      <option value="36px">XXL (36px)</option>
    </select>
    
    <label>Chinese BG Color:</label>
    <input type="color" id="hubMediaBgZH" value="#c8102e" style="width:100%;height:40px;border-radius:8px;cursor:pointer;padding:4px;">
    
    <label>Chinese Text Color:</label>
    <input type="color" id="hubMediaColorZH" value="#ffffff" style="width:100%;height:40px;border-radius:8px;cursor:pointer;padding:4px;">
    
    <label style="margin-top:18px;">CAPTION — English:</label>
    <textarea id="hubMediaCapEN" rows="3" placeholder="English caption..." style="width:100%; padding:12px 14px; border-radius:8px; border:1px solid var(--line); background:rgba(3,20,10,0.7); color:var(--text); font-family:var(--body-font); font-size:0.9rem; resize:vertical;"></textarea>
    
    <label>CAPTION — 中文:</label>
    <textarea id="hubMediaCapZH" rows="3" placeholder="中文说明..." style="width:100%; padding:12px 14px; border-radius:8px; border:1px solid var(--line); background:rgba(3,20,10,0.7); color:var(--text); font-family:var(--body-font); font-size:0.9rem; resize:vertical;"></textarea>
    `,
    async () => {
      const fileInput = document.getElementById("hubMediaFile");
      const headEN = document.getElementById("hubMediaHeadEN").value.trim();
      const headZH = document.getElementById("hubMediaHeadZH").value.trim();
      const fontEN = document.getElementById("hubMediaFontEN").value;
      const fontZH = document.getElementById("hubMediaFontZH").value;
      const sizeEN = document.getElementById("hubMediaSizeEN").value;
      const sizeZH = document.getElementById("hubMediaSizeZH").value;
      const bgEN = document.getElementById("hubMediaBgEN").value;
      const colorEN = document.getElementById("hubMediaColorEN").value;
      const bgZH = document.getElementById("hubMediaBgZH").value;
      const colorZH = document.getElementById("hubMediaColorZH").value;
      const capEN = document.getElementById("hubMediaCapEN").value.trim();
      const capZH = document.getElementById("hubMediaCapZH").value.trim();

      const file = fileInput.files[0];
      if (!file) { setEditStatus("❌ Select a file first", "error"); return; }
      if (!capEN && !capZH) { setEditStatus("❌ Caption required", "error"); return; }

      setEditStatus("Uploading to Cloudinary...", "");
      const folder = `hubs/${type}-${index}`;
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);

      try {
        const r = await fetch("/api/media/upload", {
          method: "POST",
          headers: { Authorization: "Bearer " + state.token },
          body: fd,
        });
        const d = await r.json();
        if (!d.ok) {
          setEditStatus("❌ Upload failed: " + (d.error || "unknown"), "error");
          return;
        }

        const ext = (file.name.split(".").pop() || "").toLowerCase();
        let mtype = "image";
        if (["mp4","webm","mov","avi"].includes(ext)) mtype = "video";
        else if (["pdf","doc","docx"].includes(ext)) mtype = "raw";

        const arr = await loadHubMedia(type, index);
        arr.push({
          url: d.url,
          public_id: d.public_id || d.key,
          name: { en: capEN, zh: capZH },
          headline: { en: headEN, zh: headZH },
          type: mtype,
          size: d.bytes || file.size,
          uploaded: Date.now(),
          style: {
            fontEN, fontZH, sizeEN, sizeZH,
            en: { bg: bgEN, color: colorEN },
            zh: { bg: bgZH, color: colorZH }
          }
        });

        setEditStatus("Saving...", "");
        const ok = await saveHubMedia(type, index, arr);
        if (ok) {
          setEditStatus("✅ Uploaded!", "success");
          if (state.gateway && !state.hub) {
            await renderHubSectionMedia(type, index);
          } else {
            await renderHubMedia(type, index);
          }
          setTimeout(closeEditModal, 1000);
        } else {
          setEditStatus("❌ Save failed", "error");
        }
      } catch (e) {
        setEditStatus("❌ Error: " + e.message, "error");
      }
    }
  );
}

async function deleteHubMediaItem(type, index, mediaIndex) {
  if (!confirm("🗑 Delete this media?\n\nThis will also permanently remove it from Cloudinary.")) return;

  const arr = await loadHubMedia(type, index);
  const item = arr[mediaIndex];
  if (!item) return;

  try {
    const r = await fetch("/api/media/" + encodeURIComponent(item.public_id) + "?type=" + item.type, {
      method: "DELETE",
      headers: { Authorization: "Bearer " + state.token }
    });
    const d = await r.json();
    if (!d.ok) console.warn("Cloudinary delete warning:", d.error);
  } catch (e) { console.error("Cloudinary delete error:", e); }

  arr.splice(mediaIndex, 1);
  const ok = await saveHubMedia(type, index, arr);
  if (ok) {
    alert("✅ کامیابی!\n\nیہ میڈیا کلاؤڈنری اور ڈیٹا بیس (KV) سے مستقل طور پر ڈیلیٹ ہو گیا ہے۔");
    if (state.gateway && !state.hub) {
      await renderHubSectionMedia(type, index);
    } else {
      await renderHubMedia(type, index);
    }
  } else {
    alert("❌ Delete failed to save in KV.");
  }
}
function editHubMediaItem(type, index, mediaIndex) {
  const arr = hubMediaCache[`hub_media_${type}_${index}`] || [];
  const item = arr[mediaIndex];
  if (!item) return;

  // Bilingual caption + headline
  let capEN = "", capZH = "", headEN = "", headZH = "";
  if (typeof item.name === "string") {
    capEN = item.name || "";
  } else if (item.name && typeof item.name === "object") {
    capEN = item.name.en || "";
    capZH = item.name.zh || "";
  }
  if (typeof item.headline === "string") {
    headEN = item.headline || "";
  } else if (item.headline && typeof item.headline === "object") {
    headEN = item.headline.en || "";
    headZH = item.headline.zh || "";
  }

  const style = item.style || {};
  const fontEN = style.fontEN || "'Playfair Display', serif";
  const fontZH = style.fontZH || "'Noto Sans SC', sans-serif";
  const sizeEN = style.sizeEN || "18px";
  const sizeZH = style.sizeZH || "20px";
  const bgEN = (style.en && style.en.bg) || "#d4af37";
  const colorEN = (style.en && style.en.color) || "#0a1810";
  const bgZH = (style.zh && style.zh.bg) || "#c8102e";
  const colorZH = (style.zh && style.zh.color) || "#ffffff";

  let previewHtml = "";
  if (item.type === "image") {
    previewHtml = `<img src="${item.url}" class="edit-modal-preview">`;
  } else if (item.type === "video") {
    previewHtml = `<video src="${item.url}" controls class="edit-modal-preview"></video>`;
  } else {
    previewHtml = `<p style="color:var(--muted);text-align:center;padding:20px;">📄 PDF File</p>`;
  }

  openEditModal(
    `✏️ Edit Media`,
    `
    <label>Preview:</label>
    ${previewHtml}
    
    <label style="margin-top:18px; color:var(--gold); font-weight:600;">━━━ REPLACE MEDIA (OPTIONAL) ━━━</label>
    <label>Upload New File:</label>
    <input type="file" id="editHubMediaFile" accept="image/*,video/*,application/pdf" style="width:100%; padding:10px; border-radius:8px; border:1px solid var(--line); background:rgba(3,20,10,0.7); color:var(--text); margin-bottom:8px;">
    
    <label>OR Paste URL:</label>
    <input type="text" id="editHubMediaUrl" value="${escapeHtml(item.url)}" placeholder="https://..." style="width:100%; padding:12px 14px; border-radius:8px; border:1px solid var(--line); background:rgba(3,20,10,0.7); color:var(--text); font-family:var(--body-font); font-size:0.9rem;">
    
    <label style="margin-top:18px;">HEADLINE — English:</label>
    <input type="text" id="editHubMediaHeadEN" value="${escapeHtml(headEN)}" placeholder="English headline...">
    
    <label>HEADLINE — 中文:</label>
    <input type="text" id="editHubMediaHeadZH" value="${escapeHtml(headZH)}" placeholder="中文标题...">
    
    <label style="margin-top:18px; color:var(--gold); font-weight:600;">━━━ ENGLISH STYLE ━━━</label>
    
    <label>English Font:</label>
    <select id="editHubMediaFontEN">
  <option value="'Playfair Display', serif" ${fontEN.includes("Playfair") ? "selected" : ""}>Playfair Display (Classic)</option>
  <option value="'Cormorant Garamond', serif" ${fontEN.includes("Cormorant") ? "selected" : ""}>Cormorant Garamond (Elegant)</option>
  <option value="'Cinzel', serif" ${fontEN.includes("Cinzel") ? "selected" : ""}>Cinzel (Roman)</option>
  <option value="'Montserrat', sans-serif" ${fontEN.includes("Montserrat") ? "selected" : ""}>Montserrat (Bold)</option>
  <option value="'Oswald', sans-serif" ${fontEN.includes("Oswald") ? "selected" : ""}>Oswald (Strong)</option>
</select>
    
    <label>English Size:</label>
    <select id="editHubMediaSizeEN">
      <option value="14px" ${sizeEN === "14px" ? "selected" : ""}>S (14px)</option>
      <option value="18px" ${sizeEN === "18px" ? "selected" : ""}>M (18px)</option>
      <option value="22px" ${sizeEN === "22px" ? "selected" : ""}>L (22px)</option>
      <option value="28px" ${sizeEN === "28px" ? "selected" : ""}>XL (28px)</option>
      <option value="34px" ${sizeEN === "34px" ? "selected" : ""}>XXL (34px)</option>
    </select>
    
    <label>English BG Color:</label>
    <input type="color" id="editHubMediaBgEN" value="${bgEN}" style="width:100%;height:40px;border-radius:8px;cursor:pointer;padding:4px;">
    
    <label>English Text Color:</label>
    <input type="color" id="editHubMediaColorEN" value="${colorEN}" style="width:100%;height:40px;border-radius:8px;cursor:pointer;padding:4px;">
    
    <label style="margin-top:18px; color:var(--gold); font-weight:600;">━━━ 中文样式 ━━━</label>
    
    <label>Chinese Font:</label>
    <select id="editHubMediaFontZH">
  <option value="'Noto Sans SC', sans-serif" ${fontZH.includes("Noto") ? "selected" : ""}>Noto Sans SC (简体)</option>
  <option value="'Noto Serif SC', serif" ${fontZH.includes("Noto Serif") ? "selected" : ""}>Noto Serif SC (宋体)</option>
  <option value="'Ma Shan Zheng', cursive" ${fontZH.includes("Ma Shan") ? "selected" : ""}>Ma Shan Zheng (书法)</option>
  <option value="'ZCOOL XiaoWei', serif" ${fontZH.includes("ZCOOL") ? "selected" : ""}>ZCOOL XiaoWei (雅致)</option>
  <option value="'Long Cang', cursive" ${fontZH.includes("Long Cang") ? "selected" : ""}>Long Cang (草书)</option>
</select>
    
    <label>Chinese Size:</label>
    <select id="editHubMediaSizeZH">
      <option value="16px" ${sizeZH === "16px" ? "selected" : ""}>S (16px)</option>
      <option value="20px" ${sizeZH === "20px" ? "selected" : ""}>M (20px)</option>
      <option value="24px" ${sizeZH === "24px" ? "selected" : ""}>L (24px)</option>
      <option value="30px" ${sizeZH === "30px" ? "selected" : ""}>XL (30px)</option>
      <option value="36px" ${sizeZH === "36px" ? "selected" : ""}>XXL (36px)</option>
    </select>
    
    <label>Chinese BG Color:</label>
    <input type="color" id="editHubMediaBgZH" value="${bgZH}" style="width:100%;height:40px;border-radius:8px;cursor:pointer;padding:4px;">
    
    <label>Chinese Text Color:</label>
    <input type="color" id="editHubMediaColorZH" value="${colorZH}" style="width:100%;height:40px;border-radius:8px;cursor:pointer;padding:4px;">
    
    <label style="margin-top:18px;">CAPTION — English:</label>
    <textarea id="editHubMediaCapEN" rows="3" placeholder="English caption..." style="width:100%; padding:12px 14px; border-radius:8px; border:1px solid var(--line); background:rgba(3,20,10,0.7); color:var(--text); font-family:var(--body-font); font-size:0.9rem; resize:vertical;">${escapeHtml(capEN)}</textarea>
    
    <label>CAPTION — 中文:</label>
    <textarea id="editHubMediaCapZH" rows="3" placeholder="中文说明..." style="width:100%; padding:12px 14px; border-radius:8px; border:1px solid var(--line); background:rgba(3,20,10,0.7); color:var(--text); font-family:var(--body-font); font-size:0.9rem; resize:vertical;">${escapeHtml(capZH)}</textarea>
    `,
    async () => {
      const fileInput = document.getElementById("editHubMediaFile");
      const urlInput = document.getElementById("editHubMediaUrl");
      const headEN = document.getElementById("editHubMediaHeadEN").value.trim();
      const headZH = document.getElementById("editHubMediaHeadZH").value.trim();
      const fontEN = document.getElementById("editHubMediaFontEN").value;
      const fontZH = document.getElementById("editHubMediaFontZH").value;
      const sizeEN = document.getElementById("editHubMediaSizeEN").value;
      const sizeZH = document.getElementById("editHubMediaSizeZH").value;
      const bgEN = document.getElementById("editHubMediaBgEN").value;
      const colorEN = document.getElementById("editHubMediaColorEN").value;
      const bgZH = document.getElementById("editHubMediaBgZH").value;
      const colorZH = document.getElementById("editHubMediaColorZH").value;
      const capEN = document.getElementById("editHubMediaCapEN").value.trim();
      const capZH = document.getElementById("editHubMediaCapZH").value.trim();

      if (!capEN && !capZH) { setEditStatus("❌ Caption required", "error"); return; }

      let newUrl = urlInput.value.trim();
      let newPublicId = item.public_id;
      let newType = item.type;

      // ✅ اگر نئی فائل اپلوڈ کی گئی ہے
if (fileInput.files[0]) {
  const confirmReplace = confirm("⚠️ Kya aap waqai is media ko replace karna chahte hain?\n\nPurani file Cloudinary se permanently delete ho jayegi.");
  if (!confirmReplace) return;

  setEditStatus("Uploading new media...", "");
  const file = fileInput.files[0];
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  if (["mp4","webm","mov","avi"].includes(ext)) newType = "video";
  else if (["pdf","doc","docx"].includes(ext)) newType = "raw";
  else newType = "image";

  const fd = new FormData();
  fd.append("file", file);
  fd.append("folder", `hubs/${type}-${index}`);

  try {
    const r = await fetch("/api/media/upload", {
      method: "POST",
      headers: { Authorization: "Bearer " + state.token },
      body: fd,
    });
    const d = await r.json();
    if (d.ok) {
      // ✅ نیا کوڈ: پرانی تصویر Cloudinary سے ڈیلیٹ کریں
      if (item.public_id) {
        try {
          await fetch("/api/media/" + encodeURIComponent(item.public_id) + "?type=" + item.type, {
            method: "DELETE",
            headers: { Authorization: "Bearer " + state.token }
          });
        } catch (e) { console.log("Old file delete failed", e); }
      }
      newUrl = d.url;
      newPublicId = d.public_id || d.key;
    } else {
      setEditStatus("❌ Upload failed: " + (d.error || "unknown"), "error");
      return;
    }
  } catch (e) {
    setEditStatus("❌ Upload error: " + e.message, "error");
    return;
  }
}

      if (!newUrl) { setEditStatus("❌ URL or File required", "error"); return; }

      setEditStatus("Saving...", "");
        // ✅ نیا کوڈ: کیش ڈیلیٹ کرنے کے بجائے موجودہ ڈیٹا استعمال کریں تاکہ پرانی کیپشن واپس نہ آئے
let arr2 = hubMediaCache[`hub_media_${type}_${index}`];
if (!arr2) {
  arr2 = await loadHubMedia(type, index);
}
      
      // ✅ URL, ID اور Type اپڈیٹ کریں
      arr2[mediaIndex].url = newUrl;
      arr2[mediaIndex].public_id = newPublicId;
      arr2[mediaIndex].type = newType;
      
      // باقی کیپشن اور سٹائل اپڈیٹ کریں
      arr2[mediaIndex].name = { en: capEN, zh: capZH };
      arr2[mediaIndex].headline = { en: headEN, zh: headZH };
      arr2[mediaIndex].style = {
        fontEN, fontZH, sizeEN, sizeZH,
        en: { bg: bgEN, color: colorEN },
        zh: { bg: bgZH, color: colorZH }
      };
      
            const ok = await saveHubMedia(type, index, arr2);

      if (ok) {
        setEditStatus("✅ Media updated!", "success");
        
        // ✅ یہاں کنفرمیشن الرٹ آئے گا
        alert("✅ کامیابی!\n\nنئی کیپشن اور میڈیا محفوظ ہو گیا ہے۔\nپرانا ڈیٹا (KV سے کیپشن اور Cloudinary سے تصویر) مستقل ڈیلیٹ ہو چکا ہے۔");

        if (state.gateway && !state.hub) {
          await renderHubSectionMedia(type, index);
        } else {
          await renderHubMedia(type, index);
        }
        setTimeout(closeEditModal, 1000);
      } else {
        setEditStatus("❌ Save failed", "error");
      }
    }
  );
}


/* =========================================================
   AI ASSISTANT
========================================================= */

async function askAI(message) {
  const box = document.getElementById("aiMessages");
  if (!box) return;
  box.innerHTML += `<p><b>You:</b> ${escapeHtml(message)}</p>`;
  try {
    const headers = { "Content-Type": "application/json" };
    if (state.admin && state.token) headers.Authorization = `Bearer ${state.token}`;
    const r = await fetch("/api/ai", {
      method: "POST",
      headers,
      body: JSON.stringify({ message, mode: state.admin ? "admin" : "visitor", language: state.lang }),
    });
    const data = await r.json();
    if (data.reply) {
      box.innerHTML += `<p><b>Royal AI:</b> <span dir="auto">${escapeHtml(data.reply)}</span></p>`;
    } else {
      box.innerHTML += `<p><b>Royal AI:</b> <span dir="auto" style="color:#ff6b6b">Error: ${escapeHtml(JSON.stringify(data))}</span></p>`;
    }
  } catch (err) {
    box.innerHTML += `<p><b>Royal AI:</b> <span dir="auto" style="color:#ff6b6b">Fetch Error: ${escapeHtml(err.message)}</span></p>`;
  }
  box.scrollTop = box.scrollHeight;
}

/* =========================================================
   THEME CUSTOMIZER
========================================================= */

const THEME_KEY = "royalThemeV2";
let pickers = {};

function initColorPickers() {
  if (typeof iro === "undefined") { console.warn("iro.js not loaded"); return; }

  const saved = JSON.parse(localStorage.getItem(THEME_KEY) || "null") || {};
  const defaults = {
    bg: saved.bg || "#03140A",
    gold: saved.gold || "#D4AF37",
    text: saved.text || "#F4F1E9",
    heading: saved.heading || "#F4F1E9",
    captionText: saved.captionText || "#F5F1E8",
    captionBg: saved.captionBg || "#0A2F1E",
    mediaBox: saved.mediaBox || "#0A2F1E"
  };

  pickers.bg = new iro.ColorPicker("#pickerBg", {
    width: 130, color: defaults.bg, borderWidth: 1, borderColor: "rgba(212,175,55,0.3)",
    layout: [{ component: iro.ui.Wheel }, { component: iro.ui.Slider, options: { sliderType: "value" } }]
  });
  pickers.gold = new iro.ColorPicker("#pickerGold", {
    width: 130, color: defaults.gold, borderWidth: 1, borderColor: "rgba(212,175,55,0.3)",
    layout: [{ component: iro.ui.Wheel }, { component: iro.ui.Slider, options: { sliderType: "value" } }]
  });
  pickers.text = new iro.ColorPicker("#pickerText", {
    width: 130, color: defaults.text, borderWidth: 1, borderColor: "rgba(212,175,55,0.3)",
    layout: [{ component: iro.ui.Wheel }, { component: iro.ui.Slider, options: { sliderType: "value" } }]
  });
  pickers.heading = new iro.ColorPicker("#pickerHeading", {
    width: 130, color: defaults.heading, borderWidth: 1, borderColor: "rgba(212,175,55,0.3)",
    layout: [{ component: iro.ui.Wheel }, { component: iro.ui.Slider, options: { sliderType: "value" } }]
  });

  pickers.bg.on("color:change", (color) => {
    document.getElementById("hexBg").textContent = color.hexString.toUpperCase();
    document.documentElement.style.setProperty("--forest", color.hexString);
    autoSaveTheme();
  });
  pickers.gold.on("color:change", (color) => {
    document.getElementById("hexGold").textContent = color.hexString.toUpperCase();
    document.documentElement.style.setProperty("--gold", color.hexString);
    autoSaveTheme();
  });
  pickers.text.on("color:change", (color) => {
    document.getElementById("hexText").textContent = color.hexString.toUpperCase();
    document.documentElement.style.setProperty("--text", color.hexString);
    autoSaveTheme();
  });
  pickers.heading.on("color:change", (color) => {
    document.getElementById("hexHeading").textContent = color.hexString.toUpperCase();
    document.documentElement.style.setProperty("--cream", color.hexString);
    autoSaveTheme();
  });

  // ===== NEW: Media Caption Pickers =====
  const captionTextEl = document.getElementById("pickerCaptionText");
  const captionBgEl = document.getElementById("pickerCaptionBg");
  const mediaBoxEl = document.getElementById("pickerMediaBox");

  if (captionTextEl) {
    pickers.captionText = new iro.ColorPicker("#pickerCaptionText", {
      width: 130, color: defaults.captionText, borderWidth: 1, borderColor: "rgba(212,175,55,0.3)",
      layout: [{ component: iro.ui.Wheel }, { component: iro.ui.Slider, options: { sliderType: "value" } }]
    });
    pickers.captionText.on("color:change", (color) => {
      document.getElementById("hexCaptionText").textContent = color.hexString.toUpperCase();
      document.documentElement.style.setProperty("--caption-text-color", color.hexString);
      autoSaveTheme();
    });
  }
  if (captionBgEl) {
    pickers.captionBg = new iro.ColorPicker("#pickerCaptionBg", {
      width: 130, color: defaults.captionBg, borderWidth: 1, borderColor: "rgba(212,175,55,0.3)",
      layout: [{ component: iro.ui.Wheel }, { component: iro.ui.Slider, options: { sliderType: "value" } }]
    });
    pickers.captionBg.on("color:change", (color) => {
      document.getElementById("hexCaptionBg").textContent = color.hexString.toUpperCase();
      document.documentElement.style.setProperty("--caption-bg-color", color.hexString);
      autoSaveTheme();
    });
  }
  if (mediaBoxEl) {
    pickers.mediaBox = new iro.ColorPicker("#pickerMediaBox", {
      width: 130, color: defaults.mediaBox, borderWidth: 1, borderColor: "rgba(212,175,55,0.3)",
      layout: [{ component: iro.ui.Wheel }, { component: iro.ui.Slider, options: { sliderType: "value" } }]
    });
    pickers.mediaBox.on("color:change", (color) => {
      document.getElementById("hexMediaBox").textContent = color.hexString.toUpperCase();
      document.documentElement.style.setProperty("--media-box-bg", color.hexString);
      autoSaveTheme();
    });
  }

  // ===== NEW: Load caption size + weight =====
  const sizeEl = document.getElementById("captionFontSize");
  const weightEl = document.getElementById("captionFontWeight");
  if (sizeEl) {
    sizeEl.value = saved.captionFontSize || 1.05;
    document.getElementById("captionSizeVal").textContent = (saved.captionFontSize || 1.05) + "rem";
    document.documentElement.style.setProperty("--caption-font-size", (saved.captionFontSize || 1.05) + "rem");
  }
  if (weightEl) {
    weightEl.value = saved.captionFontWeight || "500";
    const labels = { "300": "Light", "400": "Normal", "500": "Medium", "600": "Semi Bold", "700": "Bold" };
    document.getElementById("captionWeightVal").textContent = labels[saved.captionFontWeight || "500"];
    document.documentElement.style.setProperty("--caption-font-weight", saved.captionFontWeight || "500");
  }

  loadTypography(saved);
}

function loadTypography(saved) {
  const baseFont = document.getElementById("baseFont");
  const headingScale = document.getElementById("headingScale");
  const headingFont = document.getElementById("headingFont");
  const bodyFont = document.getElementById("bodyFont");
  if (!baseFont) return;

  const baseSize = saved.baseFont || 16;
  const headScale = saved.headingScale || 1;

  baseFont.value = baseSize;
  headingScale.value = headScale;
  document.getElementById("baseFontVal").textContent = baseSize + "px";
  document.getElementById("headingScaleVal").textContent = headScale + "x";
  document.documentElement.style.setProperty("--font-scale", baseSize / 16);

  if (saved.headingFont) {
    headingFont.value = saved.headingFont;
    document.documentElement.style.setProperty("--heading-font", saved.headingFont);
  }
  if (saved.bodyFont) {
    bodyFont.value = saved.bodyFont;
    document.documentElement.style.setProperty("--body-font", saved.bodyFont);
  }
}

function readThemeFromUI() {
  return {
    bg: pickers.bg ? pickers.bg.color.hexString : "#03140A",
    gold: pickers.gold ? pickers.gold.color.hexString : "#D4AF37",
    text: pickers.text ? pickers.text.color.hexString : "#F4F1E9",
    heading: pickers.heading ? pickers.heading.color.hexString : "#F4F1E9",
    baseFont: parseFloat(document.getElementById("baseFont")?.value) || 16,
    headingScale: parseFloat(document.getElementById("headingScale")?.value) || 1,
    headingFont: document.getElementById("headingFont")?.value || "'Playfair Display', Georgia, serif",
    bodyFont: document.getElementById("bodyFont")?.value || "'Inter', Arial, sans-serif",
    captionFontSize: parseFloat(document.getElementById("captionFontSize")?.value) || 1.05,
    captionFontWeight: document.getElementById("captionFontWeight")?.value || "500",
    captionText: pickers.captionText ? pickers.captionText.color.hexString : "#F5F1E8",
    captionBg: pickers.captionBg ? pickers.captionBg.color.hexString : "#0A2F1E",
    captionFontEN: document.getElementById("captionFontEN")?.value || "'Playfair Display', serif",
    captionFontZH: document.getElementById("captionFontZH")?.value || "'Noto Sans SC', sans-serif",
    captionFontAR: document.getElementById("captionFontAR")?.value || "'Cairo', sans-serif",
    captionFontUR: document.getElementById("captionFontUR")?.value || "'Noto Nastaliq Urdu', serif",
    mediaBox: pickers.mediaBox ? pickers.mediaBox.color.hexString : "#0A2F1E"
  };
}

/* =========================================================
   GLOBAL THEME — Save/Load from KV (Admin-controlled)
========================================================= */
async function saveThemeGlobal() {
  if (!state.admin || !state.token) return false;
  const theme = readThemeFromUI();
  try {
    const r = await fetch("/api/kv/set", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + state.token,
      },
      body: JSON.stringify({ key: "site_theme", value: theme }),
    });
    const data = await r.json();
    
    // ✅ جب ایڈمن سیو کرے تو براؤزر میں بھی محفوظ کر لو تاکہ فوراً لوڈ ہو
    if (data.ok) {
      localStorage.setItem("royalGlobalTheme", JSON.stringify(theme));
      localStorage.setItem(THEME_KEY, JSON.stringify(theme));
    }
    
    return data.ok;
  } catch (e) {
    return false;
  }
}

async function loadThemeGlobal() {
  try {
    const r = await fetch("/api/kv/get/site_theme");
    if (!r.ok) return null;
    const data = await r.json();
    return data.ok && data.value && typeof data.value === "object" ? data.value : null;
  } catch (e) {
    return null;
  }
}

function autoSaveTheme() {
  try { localStorage.setItem(THEME_KEY, JSON.stringify(readThemeFromUI())); } catch (e) {}
}

function applyFullTheme(theme) {
  if (!theme) return;
  const root = document.documentElement;
  if (theme.bg) root.style.setProperty("--forest", theme.bg);
  if (theme.gold) root.style.setProperty("--gold", theme.gold);
  if (theme.text) root.style.setProperty("--text", theme.text);
  if (theme.heading) root.style.setProperty("--cream", theme.heading);
  if (theme.baseFont) root.style.setProperty("--font-scale", theme.baseFont / 16);
  if (theme.headingFont) root.style.setProperty("--heading-font", theme.headingFont);
  if (theme.bodyFont) root.style.setProperty("--body-font", theme.bodyFont);

  // ===== Apply caption styles =====
  if (theme.captionFontSize) root.style.setProperty("--caption-font-size", theme.captionFontSize + "rem");
  if (theme.captionFontWeight) root.style.setProperty("--caption-font-weight", theme.captionFontWeight);
  if (theme.captionText) root.style.setProperty("--caption-text-color", theme.captionText);
  if (theme.captionBg) root.style.setProperty("--caption-bg-color", theme.captionBg);
    if (theme.captionFontEN) root.style.setProperty("--caption-font-en", theme.captionFontEN);
if (theme.captionFontZH) root.style.setProperty("--caption-font-zh", theme.captionFontZH);
if (theme.captionFontAR) root.style.setProperty("--caption-font-ar", theme.captionFontAR);
if (theme.captionFontUR) root.style.setProperty("--caption-font-ur", theme.captionFontUR);
  if (theme.mediaBox) root.style.setProperty("--media-box-bg", theme.mediaBox);

  if (document.getElementById("hexBg") && theme.bg) document.getElementById("hexBg").textContent = theme.bg.toUpperCase();
  if (document.getElementById("hexGold") && theme.gold) document.getElementById("hexGold").textContent = theme.gold.toUpperCase();
  if (document.getElementById("hexText") && theme.text) document.getElementById("hexText").textContent = theme.text.toUpperCase();
  if (document.getElementById("hexHeading") && theme.heading) document.getElementById("hexHeading").textContent = theme.heading.toUpperCase();

  // ===== Update caption hex labels =====
  if (document.getElementById("hexCaptionText") && theme.captionText) document.getElementById("hexCaptionText").textContent = theme.captionText.toUpperCase();
  if (document.getElementById("hexCaptionBg") && theme.captionBg) document.getElementById("hexCaptionBg").textContent = theme.captionBg.toUpperCase();
  if (document.getElementById("hexMediaBox") && theme.mediaBox) document.getElementById("hexMediaBox").textContent = theme.mediaBox.toUpperCase();
}

function initThemeControls() {
  const baseFont = document.getElementById("baseFont");
  const headingScale = document.getElementById("headingScale");
  const headingFont = document.getElementById("headingFont");
  const bodyFont = document.getElementById("bodyFont");

  if (baseFont) baseFont.addEventListener("input", () => {
    const val = parseFloat(baseFont.value);
    document.getElementById("baseFontVal").textContent = val + "px";
    document.documentElement.style.setProperty("--font-scale", val / 16);
    autoSaveTheme();
  });
  if (headingScale) headingScale.addEventListener("input", () => {
    const val = parseFloat(headingScale.value);
    document.getElementById("headingScaleVal").textContent = val + "x";
    autoSaveTheme();
  });
  if (headingFont) headingFont.addEventListener("change", () => {
    document.documentElement.style.setProperty("--heading-font", headingFont.value);
    autoSaveTheme();
  });
  if (bodyFont) bodyFont.addEventListener("change", () => {
    document.documentElement.style.setProperty("--body-font", bodyFont.value);
    autoSaveTheme();
  });

  // ===== Caption Font Size + Weight =====
  const captionFontSize = document.getElementById("captionFontSize");
  const captionFontWeight = document.getElementById("captionFontWeight");

  if (captionFontSize) captionFontSize.addEventListener("input", () => {
    const val = parseFloat(captionFontSize.value);
    document.getElementById("captionSizeVal").textContent = val + "rem";
    document.documentElement.style.setProperty("--caption-font-size", val + "rem");
    autoSaveTheme();
  });
  if (captionFontWeight) captionFontWeight.addEventListener("change", () => {
    const labels = { "300": "Light", "400": "Normal", "500": "Medium", "600": "Semi Bold", "700": "Bold" };
    document.getElementById("captionWeightVal").textContent = labels[captionFontWeight.value];
    document.documentElement.style.setProperty("--caption-font-weight", captionFontWeight.value);
    autoSaveTheme();
  });
// ===== Caption Fonts Listeners (لائیو اپڈیٹ کے لیے) =====
const cFontEN = document.getElementById("captionFontEN");
const cFontZH = document.getElementById("captionFontZH");
const cFontAR = document.getElementById("captionFontAR");
const cFontUR = document.getElementById("captionFontUR");

if (cFontEN) cFontEN.addEventListener("change", () => { document.documentElement.style.setProperty("--caption-font-en", cFontEN.value); autoSaveTheme(); });
if (cFontZH) cFontZH.addEventListener("change", () => { document.documentElement.style.setProperty("--caption-font-zh", cFontZH.value); autoSaveTheme(); });
if (cFontAR) cFontAR.addEventListener("change", () => { document.documentElement.style.setProperty("--caption-font-ar", cFontAR.value); autoSaveTheme(); });
if (cFontUR) cFontUR.addEventListener("change", () => { document.documentElement.style.setProperty("--caption-font-ur", cFontUR.value); autoSaveTheme(); });

  // ✅ نیا Save بٹن (کنفرمیشن الرٹ کے ساتھ)
  const saveBtn = document.getElementById("themeSave");
  if (saveBtn) {
    saveBtn.addEventListener("click", async () => {
      autoSaveTheme();
      const status = document.getElementById("adminStatus");
      if (status) status.textContent = "⏳ Saving for ALL users...";
      
      // بٹن پر لوڈنگ کا اثر
      const originalText = saveBtn.textContent;
      saveBtn.textContent = "⏳ Saving...";
      saveBtn.disabled = true;

      const ok = await saveThemeGlobal();
      
      saveBtn.disabled = false;
      saveBtn.textContent = originalText;

      if (ok) {
        if (status) status.textContent = "✅ Theme permanently saved for ALL users!";
        // ✅ واضح کنفرمیشن پاپ اپ
        alert("✅ Theme Saved Successfully!\n\nThis theme is now final and will appear for all visitors worldwide.");
      } else {
        if (status) status.textContent = "❌ Save failed. Please login again.";
        alert("❌ Save failed! Please check your connection or login again.");
      }
    });
  }

  const resetBtn = document.getElementById("themeReset");
  if (resetBtn) resetBtn.addEventListener("click", () => {
    localStorage.removeItem(THEME_KEY);
    localStorage.removeItem("royalGlobalTheme");
    const defaults = {
      bg: "#03140A", gold: "#D4AF37", text: "#F4F1E9", heading: "#F4F1E9",
      captionFontSize: 1.05, captionFontWeight: "500",
      captionText: "#F5F1E8", captionBg: "#0A2F1E", mediaBox: "#0A2F1E"
    };
    applyFullTheme(defaults);
    if (pickers.bg) pickers.bg.color.hexString = defaults.bg;
    if (pickers.gold) pickers.gold.color.hexString = defaults.gold;
    if (pickers.text) pickers.text.color.hexString = defaults.text;
    if (pickers.heading) pickers.heading.color.hexString = defaults.heading;
    if (pickers.captionText) pickers.captionText.color.hexString = defaults.captionText;
    if (pickers.captionBg) pickers.captionBg.color.hexString = defaults.captionBg;
    if (pickers.mediaBox) pickers.mediaBox.color.hexString = defaults.mediaBox;
    if (baseFont) { baseFont.value = 16; document.getElementById("baseFontVal").textContent = "16px"; }
    if (headingScale) { headingScale.value = 1; document.getElementById("headingScaleVal").textContent = "1.0x"; }
    if (captionFontSize) { captionFontSize.value = 1.05; document.getElementById("captionSizeVal").textContent = "1.05rem"; }
    if (captionFontWeight) { captionFontWeight.value = "500"; document.getElementById("captionWeightVal").textContent = "Medium"; }
    document.documentElement.style.setProperty("--font-scale", 1);
    document.documentElement.style.setProperty("--caption-font-size", "1.05rem");
    document.documentElement.style.setProperty("--caption-font-weight", "500");
    document.documentElement.style.setProperty("--caption-text-color", "#F5F1E8");
    document.documentElement.style.setProperty("--caption-bg-color", "#0A2F1E");
    document.documentElement.style.setProperty("--media-box-bg", "#0A2F1E");
    saveThemeGlobal();
    const status = document.getElementById("adminStatus");
    if (status) status.textContent = "↺ Theme reset for ALL users.";
  });
}

/* =========================================================
   MEDIA MANAGEMENT
========================================================= */

function formatSize(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function getMediaIcon(name) {
  const ext = (name.split(".").pop() || "").toLowerCase();
  if (["jpg","jpeg","png","gif","webp","svg"].includes(ext)) return "🖼️";
  if (["mp4","webm","mov","avi"].includes(ext)) return "🎬";
  if (ext === "pdf") return "📄";
  return "📎";
}

function renderMediaList(files) {
  const container = document.getElementById("mediaListContainer"); // اگر آپ کی آئی ڈی مختلف ہے تو اسے ویسے ہی رہنے دیں
  if (!container) return;

  if (!files || files.length === 0) {
    container.innerHTML = `<div class="media-empty">No files uploaded yet.</div>`;
    return;
  }

  container.innerHTML = files.map(file => {
    const icon = getMediaIcon(file.name);
    const isImage = file.resource_type === "image";
    const thumbHtml = isImage
      ? `<img class="media-thumb" src="${file.url}" alt="${file.name}" loading="lazy">`
      : `<div class="media-thumb">${icon}</div>`;

    // 🟢 نیا کوڈ: لائیو اور غیر استعمال شدہ کا لیبل
    const statusBadge = file.isLive 
      ? `<span style="background:#28a745; color:white; padding:2px 6px; border-radius:4px; font-size:10px; margin-left:5px; display:inline-block;">🟢 LIVE</span>` 
      : `<span style="background:#dc3545; color:white; padding:2px 6px; border-radius:4px; font-size:10px; margin-left:5px; display:inline-block;">🔴 UNUSED</span>`;

    return `
      <div class="media-item" style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #333; padding:10px 0;">
        <div class="media-info" style="display:flex; align-items:center; gap:10px;">
          ${thumbHtml}
          <div class="media-details">
            <div class="media-name" style="display:flex; align-items:center;">
              ${statusBadge}
              <span style="margin-left:8px; word-break:break-all;">${file.name}</span>
            </div>
            <div class="media-meta" style="font-size:12px; color:#aaa; margin-top:5px;">
              ${formatSize(file.size)} | ${file.resource_type}
            </div>
          </div>
        </div>
        <div class="media-actions">
          <button onclick="deleteMedia('${file.public_id}', '${file.resource_type}')" class="btn-delete" style="background:#dc3545; color:white; border:none; padding:6px 12px; border-radius:4px; cursor:pointer;">🗑️</button>
        </div>
      </div>
    `;
  }).join("");
}

async function deleteMedia(publicId, resourceType) {
  if (!confirm(`Delete "${publicId}"?`)) return;
  const status = document.getElementById("mediaStatus");
  if (status) status.textContent = "Deleting...";
  try {
    const r = await fetch("/api/media/" + encodeURIComponent(publicId) + "?type=" + resourceType, {
      method: "DELETE",
      headers: { Authorization: "Bearer " + state.token }
    });
    const data = await r.json();
    if (data.ok) {
      if (status) status.textContent = "✅ Deleted: " + publicId;
      loadMediaList();
    } else {
      if (status) status.textContent = "Delete failed.";
    }
  } catch (err) {
    if (status) status.textContent = "Delete error: " + err.message;
  }
}

function copyMediaUrl(url) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(() => {
      const status = document.getElementById("mediaStatus");
      if (status) status.textContent = "✅ URL copied: " + url;
    });
  }
}

window.deleteMedia = deleteMedia;
window.copyMediaUrl = copyMediaUrl;

/* =========================================================
   EDIT MODAL SYSTEM
========================================================= */

let currentEditSaveHandler = null;

function openEditModal(title, bodyHtml, onSave) {
  const modal = document.getElementById("editModal");
  if (!modal) return;
  document.getElementById("editModalTitle").textContent = title;
  document.getElementById("editModalBody").innerHTML = bodyHtml;
  document.getElementById("editModalStatus").textContent = "";
  document.getElementById("editModalStatus").className = "edit-status";
  currentEditSaveHandler = onSave;
  modal.showModal();
}

function closeEditModal() {
  const modal = document.getElementById("editModal");
  if (modal) modal.close();
  currentEditSaveHandler = null;
}

function setEditStatus(msg, type = "") {
  const el = document.getElementById("editModalStatus");
  if (el) {
    el.textContent = msg;
    el.className = "edit-status " + type;
  }
}

async function uploadToCloudinary(file, folder = "edits") {
  if (!file) return null;
  const fd = new FormData();
  fd.append("file", file);
  fd.append("folder", folder);
  const r = await fetch("/api/media/upload", {
    method: "POST",
    headers: { Authorization: "Bearer " + state.token },
    body: fd,
  });
  const data = await r.json();
  return data.ok ? data.url : null;
}

/* =========================================================
   EDIT: HERO IMAGE
========================================================= */

function editHeroImage() {
  openEditModal("🖼️ Edit Hero Image", `
    <label>Current Hero Image:</label>
    <img src="${heroImageUrl}" class="edit-modal-preview" alt="Hero">
    <label>Upload New Hero Image:</label>
    <input type="file" id="editHeroFile" accept="image/*">
    <label>OR Paste Image URL:</label>
    <input type="text" id="editHeroUrl" placeholder="https://..." value="${heroImageUrl}">
  `, async () => {
    const fileInput = document.getElementById("editHeroFile");
    const urlInput = document.getElementById("editHeroUrl");
    let newUrl = urlInput.value.trim();

    if (fileInput.files[0]) {
      setEditStatus("Uploading...", "");
      const uploadedUrl = await uploadToCloudinary(fileInput.files[0], "hero");
      if (uploadedUrl) newUrl = uploadedUrl;
      else { setEditStatus("❌ Upload failed", "error"); return; }
    }

    if (!newUrl) { setEditStatus("❌ No image URL provided", "error"); return; }

    setEditStatus("Saving...", "");
    const ok = await saveToKV("hero_image", newUrl);
    if (ok) {
      heroImageUrl = newUrl;
      applyHeroImage();
      setEditStatus("✅ Hero image saved!", "success");
      setTimeout(closeEditModal, 1000);
    } else {
      setEditStatus("❌ Save failed", "error");
    }
  });
}

function applyHeroImage() {
  const heroBg = document.getElementById("heroBg");
  if (heroBg) {
    heroBg.style.background = `url("${cloudinaryOptimize(heroImageUrl, 1920, 1080)}") center / cover no-repeat`;
    heroBg.style.backgroundColor = "var(--forest)";
    heroBg.style.backgroundBlendMode = "luminosity";
    heroBg.style.opacity = "0.85";
    heroBg.style.filter = "brightness(0.55) saturate(1.1) contrast(1.05)";
    heroBg.style.transform = "scale(1.05)";
  }
}

/* =========================================================
   EDIT: PROFILE PICTURE
========================================================= */

function editProfileImage() {
  openEditModal("👤 Edit Profile Picture", `
    <label>Current Profile Picture:</label>
    <img src="${profileImageUrl}" class="edit-modal-preview" alt="Profile" style="border-radius:50%;width:160px;height:160px;max-height:160px;margin:10px auto;display:block;">
    <label>Upload New Profile Picture:</label>
    <input type="file" id="editProfileFile" accept="image/*">
    <label>OR Paste Image URL:</label>
    <input type="text" id="editProfileUrl" placeholder="https://..." value="${profileImageUrl}">
  `, async () => {
    const fileInput = document.getElementById("editProfileFile");
    const urlInput = document.getElementById("editProfileUrl");
    let newUrl = urlInput.value.trim();

    if (fileInput.files[0]) {
      setEditStatus("Uploading...", "");
      const uploadedUrl = await uploadToCloudinary(fileInput.files[0], "profile");
      if (uploadedUrl) newUrl = uploadedUrl;
      else { setEditStatus("❌ Upload failed", "error"); return; }
    }

    if (!newUrl) { setEditStatus("❌ No URL", "error"); return; }

    setEditStatus("Saving...", "");
    const ok = await saveToKV("profile_image", newUrl);
    if (ok) {
      profileImageUrl = newUrl;
      applyProfileImage();
      setEditStatus("✅ Profile picture saved!", "success");
      setTimeout(closeEditModal, 1000);
    } else {
      setEditStatus("❌ Save failed", "error");
    }
  });
}

function applyProfileImage() {
  const img = document.getElementById("profileImage");
  if (img) img.src = cloudinaryOptimize(profileImageUrl, 600, 600);
}

/* =========================================================
   EDIT: GALLERY ITEM
========================================================= */

function editGalleryItem(index) {
  const item = galleryItems[index] || ["", "", "image", "", {}];
  const currentSrc = item[0] || "";
  const currentType = item[2] || "image";
  const currentStyle = item[4] || {};
  
  let capEN = "", capZH = "";
  if (typeof item[1] === "string") { capEN = item[1] || ""; }
  else if (item[1] && typeof item[1] === "object") {
    capEN = item[1].en || ""; capZH = item[1].zh || "";
  }
  
  let headEN = "", headZH = "";
  if (typeof item[3] === "string") { headEN = item[3] || ""; }
  else if (item[3] && typeof item[3] === "object") {
    headEN = item[3].en || ""; headZH = item[3].zh || "";
  }
  
  const fontEN = currentStyle.fontEN || currentStyle.font || "'Playfair Display', serif";
  const fontZH = currentStyle.fontZH || "'Noto Sans SC', sans-serif";
  const sizeEN = currentStyle.sizeEN || currentStyle.size || "18px";
  const sizeZH = currentStyle.sizeZH || currentStyle.size || "20px";
  const bgEN = (currentStyle.en && currentStyle.en.bg) || currentStyle.bg || "#d4af37";
  const colorEN = (currentStyle.en && currentStyle.en.color) || currentStyle.color || "#0a1810";
  const bgZH = (currentStyle.zh && currentStyle.zh.bg) || "#c8102e";
  const colorZH = (currentStyle.zh && currentStyle.zh.color) || "#ffffff";

  let previewHtml = "";
  if (currentType === "video") {
    previewHtml = `<video src="${currentSrc}" controls style="max-width:100%; max-height:180px; border-radius:10px; margin-top:8px;"></video>`;
  } else if (currentType === "pdf") {
    previewHtml = `<div style="padding:20px; text-align:center; background:#0a2f1e; border-radius:10px; margin-top:8px; color:var(--gold);">📄 PDF Document</div>`;
  } else {
    previewHtml = `<img src="${currentSrc}" class="edit-modal-preview" alt="Gallery">`;
  }

  openEditModal(
    `✏️ Edit Gallery Item #${index + 1}`,
    `
    <label>Current ${currentType.toUpperCase()}:</label>
    ${previewHtml}
    
    <label style="margin-top:18px;">HEADLINE — English:</label>
    <input type="text" id="editGalleryHeadEN" value="${escapeHtml(headEN)}" placeholder="English headline...">
    
    <label>HEADLINE — 中文:</label>
    <input type="text" id="editGalleryHeadZH" value="${escapeHtml(headZH)}" placeholder="中文标题...">
    
    <label style="margin-top:18px; color:var(--gold); font-weight:600;">━━━ ENGLISH STYLE ━━━</label>
    
    <label>English Font:</label>
    <select id="editGalleryFontEN">
      <option value="'Playfair Display', serif" ${fontEN.includes("Playfair") ? "selected" : ""}>Playfair Display (Classic)</option>
      <option value="'Cormorant Garamond', serif" ${fontEN.includes("Cormorant") ? "selected" : ""}>Cormorant Garamond (Elegant)</option>
      <option value="'Cinzel', serif" ${fontEN.includes("Cinzel") ? "selected" : ""}>Cinzel (Roman)</option>
      <option value="'Montserrat', sans-serif" ${fontEN.includes("Montserrat") ? "selected" : ""}>Montserrat (Bold)</option>
      <option value="'Oswald', sans-serif" ${fontEN.includes("Oswald") ? "selected" : ""}>Oswald (Strong)</option>
    </select>
    
    <label>English Size:</label>
    <select id="editGallerySizeEN">
      <option value="14px" ${sizeEN === "14px" ? "selected" : ""}>S — Small (14px)</option>
      <option value="18px" ${sizeEN === "18px" ? "selected" : ""}>M — Medium (18px)</option>
      <option value="22px" ${sizeEN === "22px" ? "selected" : ""}>L — Large (22px)</option>
      <option value="28px" ${sizeEN === "28px" ? "selected" : ""}>XL — Extra Large (28px)</option>
      <option value="34px" ${sizeEN === "34px" ? "selected" : ""}>XXL — Huge (34px)</option>
    </select>
    
    <label>English BG Color:</label>
    <input type="color" id="editGalleryBgEN" value="${bgEN}" style="width:100%;height:40px;border-radius:8px;border:1px solid var(--line);cursor:pointer;padding:4px;">
    
    <label>English Text Color:</label>
    <input type="color" id="editGalleryColorEN" value="${colorEN}" style="width:100%;height:40px;border-radius:8px;border:1px solid var(--line);cursor:pointer;padding:4px;">
    
    <label style="margin-top:18px; color:var(--gold); font-weight:600;">━━━ 中文样式 ━━━</label>
    
    <label>Chinese Font:</label>
    <select id="editGalleryFontZH">
      <option value="'Noto Sans SC', sans-serif" ${fontZH.includes("Noto") ? "selected" : ""}>Noto Sans SC (简体)</option>
      <option value="'Noto Serif SC', serif" ${fontZH.includes("Noto Serif") ? "selected" : ""}>Noto Serif SC (宋体)</option>
      <option value="'Ma Shan Zheng', cursive" ${fontZH.includes("Ma Shan") ? "selected" : ""}>Ma Shan Zheng (书法)</option>
      <option value="'ZCOOL XiaoWei', serif" ${fontZH.includes("ZCOOL") ? "selected" : ""}>ZCOOL XiaoWei (雅致)</option>
      <option value="'Long Cang', cursive" ${fontZH.includes("Long Cang") ? "selected" : ""}>Long Cang (草书)</option>
    </select>
    
    <label>Chinese Size:</label>
    <select id="editGallerySizeZH">
      <option value="16px" ${sizeZH === "16px" ? "selected" : ""}>S — Small (16px)</option>
      <option value="20px" ${sizeZH === "20px" ? "selected" : ""}>M — Medium (20px)</option>
      <option value="24px" ${sizeZH === "24px" ? "selected" : ""}>L — Large (24px)</option>
      <option value="30px" ${sizeZH === "30px" ? "selected" : ""}>XL — Extra Large (30px)</option>
      <option value="36px" ${sizeZH === "36px" ? "selected" : ""}>XXL — Huge (36px)</option>
    </select>
    
    <label>Chinese BG Color:</label>
    <input type="color" id="editGalleryBgZH" value="${bgZH}" style="width:100%;height:40px;border-radius:8px;border:1px solid var(--line);cursor:pointer;padding:4px;">
    
    <label>Chinese Text Color:</label>
    <input type="color" id="editGalleryColorZH" value="${colorZH}" style="width:100%;height:40px;border-radius:8px;border:1px solid var(--line);cursor:pointer;padding:4px;">
    
    <label style="margin-top:18px;">CAPTION — English:</label>
    <textarea id="editGalleryCapEN" rows="4" placeholder="English caption..." style="width:100%; padding:12px 14px; border-radius:8px; border:1px solid var(--line); background:rgba(3,20,10,0.7); color:var(--text); font-family:var(--body-font); font-size:0.9rem; resize:vertical;">${escapeHtml(capEN)}</textarea>
    
    <label>CAPTION — 中文:</label>
    <textarea id="editGalleryCapZH" rows="4" placeholder="中文说明..." style="width:100%; padding:12px 14px; border-radius:8px; border:1px solid var(--line); background:rgba(3,20,10,0.7); color:var(--text); font-family:var(--body-font); font-size:0.9rem; resize:vertical;">${escapeHtml(capZH)}</textarea>
    
    <label>Upload New File (optional):</label>
    <input type="file" id="editGalleryFile" accept="image/*,video/*,application/pdf">
    
    <label>OR Paste URL:</label>
    <input type="text" id="editGalleryUrl" placeholder="https://..." value="${currentSrc}">
    `,
    async () => {
      const headENInput = document.getElementById("editGalleryHeadEN");
      const headZHInput = document.getElementById("editGalleryHeadZH");
      const fontENInput = document.getElementById("editGalleryFontEN");
      const fontZHInput = document.getElementById("editGalleryFontZH");
      const sizeENInput = document.getElementById("editGallerySizeEN");
      const sizeZHInput = document.getElementById("editGallerySizeZH");
      const bgENInput = document.getElementById("editGalleryBgEN");
      const colorENInput = document.getElementById("editGalleryColorEN");
      const bgZHInput = document.getElementById("editGalleryBgZH");
      const colorZHInput = document.getElementById("editGalleryColorZH");
      const capENInput = document.getElementById("editGalleryCapEN");
      const capZHInput = document.getElementById("editGalleryCapZH");
      const fileInput = document.getElementById("editGalleryFile");
      const urlInput = document.getElementById("editGalleryUrl");

      const newHeadEN = headENInput.value.trim();
      const newHeadZH = headZHInput.value.trim();
      const newCapEN = capENInput.value.trim();
      const newCapZH = capZHInput.value.trim();
      
      let newSrc = urlInput.value.trim();
      let newType = currentType;

      if (!newCapEN && !newCapZH) { 
        setEditStatus("❌ Caption required", "error"); 
        return; 
      }

      if (fileInput.files[0]) {
        const file = fileInput.files[0];
        const ext = (file.name.split(".").pop() || "").toLowerCase();
        if (["mp4", "webm", "mov", "avi"].includes(ext)) newType = "video";
        else if (["pdf"].includes(ext)) newType = "pdf";
        else newType = "image";

        setEditStatus("Uploading...", "");
        const uploadedUrl = await uploadToCloudinary(file, "gallery");
        if (uploadedUrl) newSrc = uploadedUrl;
        else { setEditStatus("❌ Upload failed", "error"); return; }
      }

      if (!newSrc) { setEditStatus("❌ No file or URL", "error"); return; }

      setEditStatus("Saving...", "");
      
      galleryItems[index] = [
        newSrc,
        { en: newCapEN, zh: newCapZH },
        newType,
        { en: newHeadEN, zh: newHeadZH },
        {
          fontEN: fontENInput.value,
          fontZH: fontZHInput.value,
          sizeEN: sizeENInput.value,
          sizeZH: sizeZHInput.value,
          en: { bg: bgENInput.value, color: colorENInput.value },
          zh: { bg: bgZHInput.value, color: colorZHInput.value }
        }
      ];
      
      const ok = await saveToKV("gallery_data", galleryItems);

      if (ok) {
        renderGallery();
        if (newSrc && currentSrc && newSrc !== currentSrc) {
          window.destroyCloudinaryUrl(currentSrc);
        }
        window.royalToast("✅ گیلری آئٹم محفوظ ہو گیا!", "success");
        setEditStatus("✅ Gallery item saved!", "success");
        setTimeout(closeEditModal, 1000);
      } else {
        setEditStatus("❌ Save failed", "error");
      }
    }
  );
}

 /* =========================================================
   LOAD ALL KV CONTENT (Optimized for Speed)
========================================================= */

async function loadAllKVContent() {
  try {
    const localTheme = localStorage.getItem("royalGlobalTheme");
    if (localTheme) applyFullTheme(JSON.parse(localTheme));

    let siteTheme = null, heroVal = null, profileVal = null, gal = null, off = null;
    let customHubs = null, gwData = null, gt = null, gx = null, rt = null, rx = null;

    let usedBundle = false;
    try {
      const qs = state.admin ? "?fresh=1" : "";
      if (!window.__royalWebsiteBundlePromise || state.admin) {
        window.__royalWebsiteBundlePromise = fetch("/api/website-bundle" + qs).then(r => r.json()).catch(() => null);
      }
      const b = await window.__royalWebsiteBundlePromise;
      if (b && b.ok) {
        usedBundle = true;
        siteTheme = b.siteTheme; heroVal = b.heroImage; profileVal = b.profileImage;
        gal = b.galleryData; off = b.offices; customHubs = b.hubsData; gwData = b.gatewaysData;
        gt = b.gt; gx = b.gx; rt = b.rt; rx = b.rx;
        if (Array.isArray(b.reviewsData)) {
          reviewsData = b.reviewsData;
          if (typeof renderReviews === "function") renderReviews();
        }
      }
    } catch (e) {}

    if (!usedBundle) {
      [siteTheme, heroVal, profileVal, gal, off, customHubs, gwData, gt, gx, rt, rx] = await Promise.all([
        loadThemeGlobal(),
        getFromKV("hero_image"),
        getFromKV("profile_image"),
        getFromKV("gallery_data"),
        getFromKV("offices"),
        getFromKV("hubs_data"),
        getFromKV("gateways_data"),
        getFromKV("gateway_trade_title"),
        getFromKV("gateway_trade_text"),
        getFromKV("gateway_research_title"),
        getFromKV("gateway_research_text")
      ]);
    }

    if (siteTheme) {
      applyFullTheme(siteTheme);
      localStorage.setItem("royalGlobalTheme", JSON.stringify(siteTheme));
      localStorage.setItem(THEME_KEY, JSON.stringify(siteTheme));
    }
    if (heroVal) { heroImageUrl = heroVal; applyHeroImage(); }
    if (profileVal) { profileImageUrl = profileVal; applyProfileImage(); }
    if (gal && Array.isArray(gal) && gal.length > 0) { galleryItems = gal; renderGallery(); }

    if (off && Array.isArray(off) && off.length === 4) {
      offices = off; renderOffices();
    } else if (state.admin && state.token) {
      await saveToKV("offices", DEFAULT_OFFICES);
    }

    if (customHubs && typeof customHubs === "object" && !Array.isArray(customHubs)) { customHubData = customHubs; }
    if (gwData && Array.isArray(gwData) && gwData.length >= 2) { gateways = gwData; }

    if (gt) gatewayTradeData.title = gt;
    if (gx) gatewayTradeData.text = gx;
    if (rt) gatewayResearchData.title = rt;
    if (rx) gatewayResearchData.text = rx;

    applyGatewayContent();
    renderGateways();
  } catch (e) { /* silent */ }

  setTimeout(handleRoute, 80);
}

/* =========================================================
   ADMIN MODE
========================================================= */

function activateAdminUI() {
  document.getElementById("adminLoginBox").hidden = true;
  document.getElementById("adminTools").hidden = false;
  document.getElementById("adminStatus").textContent =
    "Admin Mode active. Click ✏️ buttons to edit. Theme, media, offices, hubs and AI are ready.";
  document.body.classList.add("admin-mode");

  setTimeout(() => {
    initColorPickers();
    initThemeControls();
    renderOffices();
    renderGallery();
    renderGateways();
  }, 100);
}

function deactivateAdminUI() {
  document.body.classList.remove("admin-mode");
  document.getElementById("adminLoginBox").hidden = false;
  document.getElementById("adminTools").hidden = true;
  document.getElementById("adminStatus").textContent =
    "Secure Admin Mode enables management tools and changes Royal AI into an Admin Assistant.";
  renderGateways();
}

/* =========================================================
   INITIALIZATION
========================================================= */

function init() {
  loadGalleryFonts();
  // Check URL immediately - hide main page if not home
const currentPath = window.location.pathname;
if (currentPath !== "/" && currentPath !== "") {
  const mainPage = document.getElementById("mainPage");
  const gatewayView = document.getElementById("gatewayView");
  if (mainPage) mainPage.hidden = true;
  if (gatewayView) gatewayView.classList.add("open");
}
  renderGallery();
  renderOffices();
  renderGateways();

  const editHeroBtn = document.getElementById("editHeroBtn");
  if (editHeroBtn) editHeroBtn.onclick = editHeroImage;

  const editGwProfileBtn = document.getElementById("editGatewayProfileBtn");
if (editGwProfileBtn) editGwProfileBtn.onclick = editGatewayProfile;

  const editProfileBtn = document.getElementById("editProfileBtn");
  if (editProfileBtn) editProfileBtn.onclick = editProfileImage;

  const editModalClose = document.getElementById("editModalClose");
  if (editModalClose) editModalClose.onclick = closeEditModal;

  const editModalCancel = document.getElementById("editModalCancel");
  if (editModalCancel) editModalCancel.onclick = closeEditModal;

  const editModalSave = document.getElementById("editModalSave");
  if (editModalSave) {
    editModalSave.onclick = async () => {
      if (currentEditSaveHandler) await currentEditSaveHandler();
    };
  }

  const mainWhatsapp = document.getElementById("mainWhatsapp");
  if (mainWhatsapp) {
    mainWhatsapp.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Chilghoza Pine Nuts Trade Inquiry")}`;
  }

  document.querySelectorAll("[data-open-gateway]").forEach((b) =>
    (b.onclick = (e) => {
      e.preventDefault();
      document.getElementById("mobileDrawer").classList.remove("open");
      openGateway(b.dataset.openGateway);
    })
  );

  const gatewayBackEl = document.getElementById("gatewayBack");
  if (gatewayBackEl) gatewayBackEl.onclick = closeGateway;

  const hubBackEl = document.getElementById("hubBack");
  if (hubBackEl) {
    hubBackEl.onclick = () => { 
        pauseAllVideos();
      state.hub = null;
      document.getElementById("hubView").classList.remove("open");
      document.getElementById("gatewayView").classList.add("open");
      renderGateway(state.gateway);
    };
  }

  ["languageSelect", "gatewayLanguage", "hubLanguage"].forEach((id) => {
    const s = document.getElementById(id);
    if (!s) return;
    s.innerHTML = document.getElementById("languageSelect").innerHTML;
    s.onchange = (e) => setLanguage(e.target.value);
  });

  const menuOpenEl = document.getElementById("menuOpen");
  if (menuOpenEl) menuOpenEl.onclick = () =>
    document.getElementById("mobileDrawer").classList.add("open");

  const menuCloseEl = document.getElementById("menuClose");
  if (menuCloseEl) menuCloseEl.onclick = () =>
    document.getElementById("mobileDrawer").classList.remove("open");

  const adminOpen = document.getElementById("adminOpen");
  if (adminOpen) adminOpen.onclick = () => document.getElementById("adminDialog").showModal();

  const adminOpenMobile = document.getElementById("adminOpenMobile");
  if (adminOpenMobile) {
    adminOpenMobile.onclick = () => {
      document.getElementById("mobileDrawer").classList.remove("open");
      document.getElementById("adminDialog").showModal();
    };
  }

  const adminCloseEl = document.getElementById("adminClose");
  if (adminCloseEl) adminCloseEl.onclick = () =>
    document.getElementById("adminDialog").close();

  const adminLoginEl = document.getElementById("adminLogin");
if (adminLoginEl) {
  adminLoginEl.onclick = async () => {
    const token = document.getElementById("adminToken").value.trim();
    if (!token) return;

    // Cloudflare سے پاسورڈ کی تصدیق کریں
    try {
      const r = await fetch("/api/kv/set", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + token,
        },
        body: JSON.stringify({ key: "admin_auth_test", value: "test" }),
      });

      const data = await r.json();

      if (data.ok) {
        // پاسورڈ بالکل صحیح ہے
        state.admin = true;
        state.token = token;
        sessionStorage.setItem("royalAdmin", "1");
        sessionStorage.setItem("royalAdminToken", token);
        activateAdminUI();
        applyLanguage();
      } else {
        // پاسورڈ غلط ہے
        alert("❌ غلط پاسورڈ! براہ کرم دوبارہ کوشش کریں۔");
        document.getElementById("adminToken").value = "";
      }
    } catch (e) {
      alert("❌ کنیکشن میں مسئلہ ہے۔ دوبارہ کوشش کریں۔");
    }
  };
}

  const logoutBtn = document.getElementById("adminLogout");
  if (logoutBtn) {
    logoutBtn.onclick = () => {
      if (!confirm("Logout from Admin Mode?")) return;
      state.admin = false;
      state.token = "";
      sessionStorage.removeItem("royalAdmin");
      sessionStorage.removeItem("royalAdminToken");
      deactivateAdminUI();
      applyLanguage();
    };
  }

  const mediaUpload = document.getElementById("mediaUpload");
  if (mediaUpload) {
    mediaUpload.onclick = async () => {
      const fileInput = document.getElementById("mediaFile");
      const file = fileInput.files[0];
      const status = document.getElementById("mediaStatus");
      if (!file) { status.textContent = "Select a file first."; return; }
      status.textContent = "Uploading…";
      try {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", document.getElementById("mediaFolder").value);
        const descEl = document.getElementById("mediaDescription");
        const titleEl = document.getElementById("mediaTitle");
        if (descEl && descEl.value) fd.append("description", descEl.value);
        if (titleEl && titleEl.value) fd.append("title", titleEl.value);

        const r = await fetch("/api/media/upload", {
          method: "POST",
          headers: { Authorization: "Bearer " + state.token },
          body: fd,
        });
        const d = await r.json();
        status.textContent = d.ok ? "✅ Uploaded: " + d.key : (d.error || "Upload failed");
        if (d.ok) {
          fileInput.value = "";
          if (descEl) descEl.value = "";
          if (titleEl) titleEl.value = "";
          loadMediaList();
        }
      } catch (e) {
        status.textContent = "Upload failed: " + e.message;
      }
    };
  }


  const saveAddressesBtn = document.getElementById("saveAddresses");
  if (saveAddressesBtn) {
    saveAddressesBtn.addEventListener("click", async () => {
      const newOffices = [];
      for (let i = 1; i <= 4; i++) {
        const el = document.getElementById("office" + i + "Input");
        newOffices.push(el ? el.value.trim() : "");
      }
      if (newOffices.some(o => !o)) {
        alert("تمام 4 دفاتر کے ایڈریس بھریں۔");
        return;
      }
      const status = document.getElementById("adminStatus");
      if (status) status.textContent = "Saving offices...";
      const ok = await saveToKV("offices", newOffices);
      if (ok) {
        offices = newOffices;
        renderOffices();
        if (status) status.textContent = "✅ Offices saved!";
      } else {
        if (status) status.textContent = "❌ Save failed. Login again.";
      }
    });
  }

  const resetAddressesBtn = document.getElementById("resetAddresses");
  if (resetAddressesBtn) {
    resetAddressesBtn.addEventListener("click", async () => {
      if (!confirm("Reset all offices?")) return;
      const ok = await saveToKV("offices", DEFAULT_OFFICES);
      if (ok) {
        offices = [...DEFAULT_OFFICES];
        renderOffices();
        const status = document.getElementById("adminStatus");
        if (status) status.textContent = "↻ Offices reset.";
      }
    });
  }

  const createFolderBtn = document.getElementById("createFolderBtn");
  if (createFolderBtn) {
    createFolderBtn.onclick = async () => {
      const name = document.getElementById("newFolderName").value.trim();
      const status = document.getElementById("folderStatus");
      if (!name) { status.textContent = "❌ Enter folder name"; return; }
      status.textContent = "Creating...";
      try {
        const r = await fetch("/api/media/folder", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + state.token,
          },
          body: JSON.stringify({ folder: name }),
        });
        const d = await r.json();
        status.textContent = d.ok ? "✅ Folder created: " + d.folder : "❌ " + (d.error || "Failed");
      } catch (e) {
        status.textContent = "❌ Error: " + e.message;
      }
    };
  }

  const aiForm = document.getElementById("aiForm");
  if (aiForm) {
    aiForm.onsubmit = (e) => {
      e.preventDefault();
      const q = document.getElementById("aiInput").value.trim();
      if (q) { askAI(q); document.getElementById("aiInput").value = ""; }
    };
  }

  if (state.admin) {
  const savedTheme = JSON.parse(localStorage.getItem(THEME_KEY) || "null");
  if (savedTheme) applyFullTheme(savedTheme);
}

  if (state.admin) activateAdminUI();

  loadAllKVContent();
  trackVisit();
  const loadStatsBtn = document.getElementById("loadStatsBtn");
if (loadStatsBtn) loadStatsBtn.onclick = loadVisitStats;

loadReviews().then(() => {
  renderReviews();
});
const addReviewBtn = document.getElementById("addReviewBtn");
if (addReviewBtn) addReviewBtn.onclick = addNewReview;

  applyLanguage();

window.addEventListener("popstate", handleRoute);
    // ✅ نیا کوڈ: اینیمیشن کو صحیح وقت پر کال کریں
setTimeout(initLanguageAnimations, 1000);
    // Cloudinary Usage Button Listener
const checkCldBtn = document.getElementById("checkCloudinaryUsageBtn");
if (checkCldBtn) checkCldBtn.onclick = loadCloudinaryUsage;
}

/* =========================================================
   AUTO-DETECT LANGUAGE — Cookie-based (10 years persistence)
========================================================= */
(function autoDetectLanguage() {
  try {
    // ✅ Cookie reader
    function getCookie(name) {
      const parts = document.cookie.split(";");
      for (let i = 0; i < parts.length; i++) {
        const c = parts[i].trim();
        if (c.indexOf(name + "=") === 0) {
          return c.substring(name.length + 1);
        }
      }
      return null;
    }

    // ✅ 1. COOKIE — اگر "Saved" ہو تو prompt نہیں
    const saved = getCookie("rlSaved");
    if (saved === "1") {
      const lang = getCookie("rlLang") || "en";
      sessionStorage.setItem("royalLanguage", lang);
      sessionStorage.setItem("royalPrompted", "1");
      return;
    }

    // ✅ 2. session چیک کریں
    const sessionLang = sessionStorage.getItem("royalLanguage");
    const sessionPrompted = sessionStorage.getItem("royalPrompted");
    if (sessionLang && sessionPrompted === "1") return;

    // ✅ 3. Browser language — چینی
    const browserLang = (navigator.language || "").toLowerCase();
    if (browserLang.startsWith("zh")) {
      sessionStorage.setItem("royalLanguage", "zh");
      sessionStorage.setItem("royalPrompted", "1");
      return;
    }
      } catch (e) { /* silent */ }
})();

/* =========================================================
   NEW: Language Switch Animation (PERFECT OVERLAY VERSION)
========================================================= */
function initLanguageAnimations() {
    // 1. بوٹ ڈیٹیکشن (Google/AI bots ko animation nahi dikhegi)
    const ua = navigator.userAgent.toLowerCase();
    const botPatterns = ["googlebot", "bingbot", "yandexbot", "baiduspider", "chatgpt", "gptbot", "claude", "anthropic", "deepseek", "perplexity", "grok", "xai", "curl", "wget", "headless", "bot", "crawler", "spider", "lighthouse"];
    if (botPatterns.some(pattern => ua.includes(pattern))) return;

    const langSelect = document.getElementById("languageSelect");
    if (!langSelect) return;

    // اگر پہلے سے اوورلے موجود ہے تو دوبارہ نہ بنائیں
    if (document.getElementById("langOverlayBadge")) return;

    // 2. لینگویج سوئچ کے گرد گلو لگائیں
    langSelect.classList.add("lang-glow-animation");

    // 3. گولڈن گلاس اوورلے بنائیں
    const badge = document.createElement("div");
    badge.id = "langOverlayBadge";
    let isEn = true;
    
    // 4. اوورلے کی ڈیزائن اور پوزیشننگ
    badge.style.cssText = `
        position: fixed;
        z-index: 5000;
        background: rgba(212, 175, 55, 0.25); /* گولڈن شفاف بیک گراؤنڈ */
        border: 2px solid #d4af37;
        border-radius: 6px;
        color: #03140a;
        font-size: 0.85rem;
        font-weight: 800;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 15px rgba(212, 175, 55, 0.8), inset 0 0 10px rgba(212, 175, 55, 0.5);
        transition: opacity 0.3s ease, transform 0.3s ease;
        pointer-events: none; /* تاکہ صارف اصل لینگویج سوئچ پر کلک کر سکے */
        white-space: nowrap;
        backdrop-filter: blur(4px);
        animation: goldPulse 2s infinite alternate;
    `;
    
    badge.innerHTML = `🇬🇧 English / EN`;
    document.body.appendChild(badge);

    // 5. اوورلے کو بالکل لینگویج سوئچ کے خانے پر فٹ کریں
    let rafId = null;
    const positionBadge = () => {
        if (rafId) return;
        rafId = requestAnimationFrame(() => {
            rafId = null;
            const rect = langSelect.getBoundingClientRect();
            badge.style.top = rect.top + "px";
            badge.style.left = rect.left + "px";
            badge.style.width = rect.width + "px";
            badge.style.height = rect.height + "px";
        });
    };

    positionBadge();
    window.addEventListener("scroll", positionBadge, { passive: true });
    window.addEventListener("resize", positionBadge, { passive: true });

    const flipInterval = setInterval(() => {
        if (document.hidden || badge.style.display === "none") return;
        isEn = !isEn;
        badge.style.opacity = '0';
        badge.style.transform = 'scale(0.95)';
        setTimeout(() => {
            badge.innerHTML = isEn ? "🇬🇧 English / EN" : "🇨🇳 中文 / ZH";
            badge.style.opacity = '1';
            badge.style.transform = 'scale(1)';
        }, 300);
    }, 3000);

    // 7. کلک کرنے پر اینیمیشن ختم کریں
    function stopAnimations() {
        langSelect.classList.remove("lang-glow-animation");
        clearInterval(flipInterval);
        if (badge) badge.remove();
        
        // کوکی سیو کریں (1 سال کے لیے)
        const exp = new Date();
        exp.setFullYear(exp.getFullYear() + 1);
        document.cookie = "rlSaved=1; expires=" + exp.toUTCString() + "; path=/";
        
        langSelect.removeEventListener("click", stopAnimations);
        langSelect.removeEventListener("change", stopAnimations);
        window.removeEventListener("scroll", positionBadge);
        window.removeEventListener("resize", positionBadge);
    }

    langSelect.addEventListener("click", stopAnimations);
    langSelect.addEventListener("change", stopAnimations);
}

/* =========================================================
   VIDEO MANAGEMENT SYSTEM (Auto-Pause on Scroll & Navigation)
========================================================= */
function pauseAllVideos() {
  document.querySelectorAll('video').forEach(video => {
    if (!video.paused) {
      video.pause();
    }
  });
}

const videoObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting && entry.target.tagName === 'VIDEO') {
      if (!entry.target.paused) {
        entry.target.pause();
      }
    }
  });
}, { threshold: 0.1 });

function observeVideos() {
  document.querySelectorAll('video').forEach(video => {
    videoObserver.observe(video);
    video.autoplay = false; 
  });
}
/* ========================================================= */

// ✅ نیا کوڈ: Cloudinary Usage Checker Logic
async function loadCloudinaryUsage() {
  const btn = document.getElementById("checkCloudinaryUsageBtn");
  const box = document.getElementById("cloudinaryUsageBox");
  if (!btn || !box) return;

  btn.disabled = true;
  btn.innerText = "⏳ Loading...";
  box.style.display = "block";
  box.innerHTML = `<p class="admin-note">Fetching data from Cloudinary...</p>`;

  try {
    const r = await fetch("/api/media/usage", {
      headers: { Authorization: "Bearer " + state.token }
    });
    const data = await r.json();

    if (data.ok) {
      box.innerHTML = `
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:15px;">
          <div style="background:rgba(212,175,55,0.1); padding:10px; border-radius:8px; border:1px solid rgba(212,175,55,0.3);">
            <span style="color:var(--muted); font-size:0.8rem;">Storage Used</span>
            <div style="font-size:1.2rem; font-weight:bold; color:var(--gold);">${data.storage}</div>
          </div>
          <div style="background:rgba(212,175,55,0.1); padding:10px; border-radius:8px; border:1px solid rgba(212,175,55,0.3);">
            <span style="color:var(--muted); font-size:0.8rem;">Bandwidth Used</span>
            <div style="font-size:1.2rem; font-weight:bold; color:var(--gold);">${data.bandwidth}</div>
          </div>
        </div>
        <div style="margin-top:10px; display:flex; justify-content:space-between; font-size:0.85rem; color:var(--text);">
          <span>Total Files: <b>${data.resources}</b></span>
          <span>Plan: <b>${data.plan}</b></span>
        </div>
      `;
    } else {
      box.innerHTML = `<p style="color:#ff6b6b; font-size:0.9rem;">❌ Error: ${data.error}</p>`;
    }
  } catch (e) {
    box.innerHTML = `<p style="color:#ff6b6b; font-size:0.9rem;">❌ Connection Error</p>`;
  } finally {
    btn.disabled = false;
    btn.innerText = "📊 Check Cloudinary Storage";
  }
}

document.addEventListener("DOMContentLoaded", init);

/* =========================================================
   GALLERY LIGHTBOX — Zoom, Pan, Drag
   (Click any gallery image to open full-screen with zoom)
========================================================= */
/* =========================================================
   VISITS DASHBOARD (admin only)
========================================================= */
async function loadVisitStats() {
  const box = document.getElementById("statsBox");
  if (!box) return;
  box.innerHTML = `<p class="admin-note" style="text-align:center;">⏳ Loading...</p>`;

  try {
    const r = await fetch("/api/visit-stats", {
      headers: { Authorization: "Bearer " + state.token }
    });
    const data = await r.json();

    if (!data.ok) {
      box.innerHTML = `<p class="admin-note" style="color:#ff6b6b;text-align:center;">❌ ${data.error || "Failed to load"}</p>`;
      return;
    }

    const total = data.total || 0;
    const byCountry = data.byCountry || {};
    const daily = data.daily || {};

    const countries = Object.entries(byCountry).sort((a, b) => b[1] - a[1]).slice(0, 10);
    const countryRows = countries.map(([c, n]) =>
      `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid rgba(212,175,55,0.15);">
        <span>🌍 ${c}</span><b style="color:var(--gold);">${n}</b>
      </div>`
    ).join("");

    const days = Object.entries(daily).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 7);
    const dayRows = days.map(([d, n]) =>
      `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid rgba(212,175,55,0.15);">
        <span>📅 ${d}</span><b style="color:var(--gold);">${n}</b>
      </div>`
    ).join("");

    box.innerHTML = `
      <div style="text-align:center;margin-bottom:16px;">
        <div style="font-size:2.5rem;font-family:var(--heading-font);color:var(--gold);line-height:1;">${total}</div>
        <div style="color:var(--muted);font-size:0.85rem;letter-spacing:0.15em;text-transform:uppercase;margin-top:4px;">Total Visits</div>
      </div>

      <div style="margin-top:20px;">
        <h4 style="color:var(--gold2);font-family:var(--heading-font);font-weight:500;margin:0 0 10px;">🌍 Top Countries</h4>
        ${countryRows || '<p class="admin-note">No data yet.</p>'}
      </div>

      <div style="margin-top:20px;">
        <h4 style="color:var(--gold2);font-family:var(--heading-font);font-weight:500;margin:0 0 10px;">📅 Last 7 Days</h4>
        ${dayRows || '<p class="admin-note">No data yet.</p>'}
      </div>
    `;
  } catch (e) {
    box.innerHTML = `<p class="admin-note" style="color:#ff6b6b;text-align:center;">❌ Error: ${e.message}</p>`;
  }
}

(function initLightbox() {
  const lightbox = document.getElementById("galleryLightbox");
  const stage = document.getElementById("lightboxStage");
  const img = document.getElementById("lightboxImage");
  const closeBtn = document.getElementById("lightboxClose");
  const zoomLevel = document.getElementById("zoomLevel");
  if (!lightbox || !stage || !img) return;

  let scale = 1;
  let translateX = 0;
  let translateY = 0;
  let isDragging = false;
  let startX = 0, startY = 0;
  let startTX = 0, startTY = 0;
  let lastTap = 0;

  function applyTransform() {
    img.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;
    if (zoomLevel) zoomLevel.textContent = Math.round(scale * 100) + "%";
  }

  function resetView() {
    scale = 1; translateX = 0; translateY = 0;
    applyTransform();
  }

  function openLightbox(src, alt) {
    img.src = src;
    img.alt = alt || "";
    resetView();
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");
    resetView();
  }

  // Open on gallery image click
  document.addEventListener("click", (e) => {
    const gImg = e.target.closest(".gallery-item img");
    if (!gImg || gImg.classList.contains("failed")) return;
    e.preventDefault();
    openLightbox(gImg.dataset.fullsrc || gImg.src, gImg.alt);
  });

  // Close
  if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox || e.target === stage) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox.classList.contains("open")) closeLightbox();
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "+" || e.key === "=") { scale = Math.min(scale * 1.2, 5); applyTransform(); }
    if (e.key === "-" || e.key === "_") { scale = Math.max(scale / 1.2, 1); if (scale === 1) { translateX = 0; translateY = 0; } applyTransform(); }
    if (e.key === "0") resetView();
  });

  // Zoom buttons
  lightbox.querySelectorAll("[data-zoom]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const action = btn.dataset.zoom;
      if (action === "in") scale = Math.min(scale * 1.25, 5);
      if (action === "out") { scale = Math.max(scale / 1.25, 1); if (scale === 1) { translateX = 0; translateY = 0; } }
      if (action === "reset") { resetView(); return; }
      applyTransform();
    });
  });

  // Wheel zoom
  stage.addEventListener("wheel", (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    scale = Math.min(Math.max(scale * delta, 1), 5);
    if (scale === 1) { translateX = 0; translateY = 0; }
    applyTransform();
  }, { passive: false });

  // Drag / pan (mouse + touch)
  stage.addEventListener("pointerdown", (e) => {
    if (scale <= 1) return;
    isDragging = true;
    stage.classList.add("dragging");
    startX = e.clientX; startY = e.clientY;
    startTX = translateX; startTY = translateY;
    try { stage.setPointerCapture(e.pointerId); } catch (err) {}
  });
  stage.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    translateX = startTX + (e.clientX - startX);
    translateY = startTY + (e.clientY - startY);
    applyTransform();
  });
  stage.addEventListener("pointerup", (e) => {
    isDragging = false;
    stage.classList.remove("dragging");
    try { stage.releasePointerCapture(e.pointerId); } catch (err) {}
  });
  stage.addEventListener("pointercancel", () => {
    isDragging = false;
    stage.classList.remove("dragging");
  });

  // Pinch zoom + double-tap
  let pinchStartDist = 0;
  let pinchStartScale = 1;
  stage.addEventListener("touchstart", (e) => {
    if (e.touches.length === 2) {
      pinchStartDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      pinchStartScale = scale;
    }
    const now = Date.now();
    if (e.touches.length === 1 && now - lastTap < 300) {
      if (scale > 1) resetView();
      else { scale = 2; applyTransform(); }
      lastTap = 0;
    } else {
      lastTap = now;
    }
  }, { passive: true });

  stage.addEventListener("touchmove", (e) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      scale = Math.min(Math.max(pinchStartScale * (dist / pinchStartDist), 1), 5);
      if (scale === 1) { translateX = 0; translateY = 0; }
      applyTransform();
    }
  }, { passive: false });
})();
/* =========================================================
   HUB MEDIA LIGHTBOX — Gallery جیسا (Hub images پر کلک سے lightbox)
========================================================= */
document.addEventListener("click", (e) => {
  const mediaItem = e.target.closest(".hub-media-item");
  if (!mediaItem) return;
  if (e.target.closest("[data-media-delete], [data-media-edit]")) return;
  if (e.target.closest("figcaption, .hub-media-caption")) return;
  
  const src = mediaItem.dataset.lightboxSrc;
  const alt = mediaItem.dataset.lightboxAlt || "";
  if (!src) return;
  
  e.preventDefault();
  
  const lightbox = document.getElementById("galleryLightbox");
  const img = document.getElementById("lightboxImage");
  const zoomLevel = document.getElementById("zoomLevel");
  if (!lightbox || !img) return;
  
  img.src = src;
  img.alt = alt;
  img.style.transform = "translate(0px, 0px) scale(1)";
  if (zoomLevel) zoomLevel.textContent = "100%";
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("lightbox-open");
});

/* =========================================================
   SEO HUB ROUTES — Auto-open hub from URL
   /trade/global-markets  → opens Global Trade, Hub #01
   /research/forests-ecology → opens Research, Hub #04
========================================================= */

/* ---------- Dynamic slugs (from hubs_data) ---------- */
function getHubSlugs() {
  const slugs = { trade: [], research: [] };
  ["trade", "research"].forEach(gateway => {
    const list = (customHubData && customHubData.en && Array.isArray(customHubData.en[gateway]))
      ? customHubData.en[gateway]
      : (hubData.en[gateway] || []);
    slugs[gateway] = list.map(([title]) => slugify(title)).filter(Boolean);
  });
  return slugs;
}

/* ---------- Legacy slugs (backward compatibility) ---------- */
const LEGACY_HUB_SLUGS = {
  trade: ["global-markets", "usa-market", "china-market", "export-logistics", "product-quality", "supply-chain", "gi-indication", "organic-chemistry", "processing-packaging", "sustainable-trade"],
  research: ["geographical-origin", "biology-botany", "nutrition-value", "forests-ecology", "biodiversity-wildlife", "climate-environment", "forest-conservation", "supply-chain-livelihoods", "sustainable-harvesting", "research-policy"]
};
  

function updateSEOTags(gateway, hubTitle, hubDesc) {
  const gatewayName = gateway === "trade" ? "Global Trade" : "Research & Knowledge";

  // 1. Title
  const newTitle = hubTitle
    ? `${hubTitle} | Royal Chilghoza Pine Nuts`
    : `Royal Chilghoza Pine Nuts — ${gatewayName}`;
  document.title = newTitle;

  // 2. Meta description
  let descEl = document.querySelector('meta[name="description"]');
  if (descEl) {
    descEl.setAttribute("content",
      hubDesc
        ? `${hubDesc} — Royal Chilghoza Pine Nuts, Pakistan. چلغوزہ Chilgoza.`
        : "Royal Chilghoza Pine Nuts — Global Trade and Research & Knowledge Ecosystem."
    );
  }

  // 3. Meta keywords
  let kwEl = document.querySelector('meta[name="keywords"]');
  if (kwEl) {
    kwEl.setAttribute("content",
      `Chilghoza, Chilgoza, Pine Nuts, چلغوزہ, 松子, Royal Chilghoza, ${hubTitle || gatewayName}, Pakistan, Export`
    );
  }

  // 4. Canonical URL
  let canonicalEl = document.querySelector('link[rel="canonical"]');
  if (!canonicalEl) {
    canonicalEl = document.createElement("link");
    canonicalEl.setAttribute("rel", "canonical");
    document.head.appendChild(canonicalEl);
  }
  canonicalEl.setAttribute("href", window.location.href);

  // 5. og:title
  let ogTitle = document.querySelector('meta[property="og:title"]');
  if (!ogTitle) {
    ogTitle = document.createElement("meta");
    ogTitle.setAttribute("property", "og:title");
    document.head.appendChild(ogTitle);
  }
  ogTitle.setAttribute("content", newTitle);

  // 6. og:description
  let ogDesc = document.querySelector('meta[property="og:description"]');
  if (!ogDesc) {
    ogDesc = document.createElement("meta");
    ogDesc.setAttribute("property", "og:description");
    document.head.appendChild(ogDesc);
  }
  if (hubDesc) ogDesc.setAttribute("content", hubDesc);

  // 7. og:url
  let ogUrl = document.querySelector('meta[property="og:url"]');
  if (!ogUrl) {
    ogUrl = document.createElement("meta");
    ogUrl.setAttribute("property", "og:url");
    document.head.appendChild(ogUrl);
  }
  ogUrl.setAttribute("content", window.location.href);
}

async function openHubFromURL() {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, "");
  const parts = path.split("/");
  if (parts.length !== 2) return false;

  const [gateway, slug] = parts;
  const dynamicSlugs = getHubSlugs();
let hubIndex = dynamicSlugs[gateway] ? dynamicSlugs[gateway].indexOf(slug) : -1;

// Legacy fallback
if (hubIndex === -1 && LEGACY_HUB_SLUGS[gateway]) {
  hubIndex = LEGACY_HUB_SLUGS[gateway].indexOf(slug);
}
if (hubIndex === -1) return false;

  // Open the gateway
  await openGateway(gateway);

  // Get hub data
  const list = hubs(gateway);
  const hubItem = list[hubIndex];
  if (!hubItem) return false;
  const [hubTitle, hubDesc] = hubItem;

  // Update SEO tags
  updateSEOTags(gateway, hubTitle, hubDesc);

  // 🟢 سمارٹ سکرولنگ سسٹم (صارف کی ٹچ کا احترام کرتے ہوئے)
  const targetId = `hub-${gateway}_${hubIndex}`;
  let userTookOver = false;

  // اگر صارف نے سکرین کو ٹچ کیا یا خود سکرول کیا، تو آٹو سکرول بند ہو جائے
  const stopAutoScroll = () => { userTookOver = true; };
  window.addEventListener('touchstart', stopAutoScroll, { once: true, passive: true });
  window.addEventListener('wheel', stopAutoScroll, { once: true, passive: true });

  const safeScroll = () => {
    if (userTookOver) return; // اگر صارف نے ٹچ کر دیا تو کچھ نہ کریں
    
    const hubEl = document.getElementById(targetId);
    if (hubEl) {
      const yOffset = -120; 
      const y = hubEl.getBoundingClientRect().top + window.pageYOffset + yOffset;
      
      // سیدھا ہب پر سکرول کریں
      window.scrollTo({ top: y, behavior: "smooth" });

      // گولڈن ہائی لائٹ ایفیکٹ
      hubEl.style.transition = "box-shadow 0.5s";
      hubEl.style.boxShadow = "0 0 0 3px var(--gold), 0 0 60px rgba(212,175,55,0.45)";
      setTimeout(() => { hubEl.style.boxShadow = ""; }, 2800);
    }
  };

  // 1. فوراً سکرول کریں (تاکہ صارف کو انتظار نہ لگے)
  setTimeout(safeScroll, 100); 

  // 2. تصاویر لوڈ ہونے کے بعد پوزیشن درست کریں
  setTimeout(safeScroll, 1000);
  
  // 3. ویڈیوز لوڈ ہونے کے بعد آخری بار پوزیشن درست کریں
  setTimeout(safeScroll, 2500);

  return true;
}

/* =========================================================
   ROUTING — URL کے مطابق صحیح صفحہ کھولیں
   /                       → Home
   /trade یا /research     → Gateway
   /trade/global-markets   → Gateway + Hub پر scroll
========================================================= */
function handleRoute() {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, "");
  const parts = path.split("/").filter(p => p);

  // کیس 1: ہوم پیج
  if (parts.length === 0) {
    if (state.gateway || state.hub) closeGateway();
    return;
  }

  const gateway = parts[0];
  const validIds = getGateways().map(g => g.id);
  if (!validIds.includes(gateway)) return;

  // کیس 2: صرف گیٹ وے (مثلاً /trade)
  if (parts.length === 1) {
    if (state.hub) {
      state.hub = null;
      document.getElementById("hubView").classList.remove("open");
      document.getElementById("gatewayView").classList.add("open");
      renderGateway(gateway);
    } else if (state.gateway !== gateway) {
      openGateway(gateway);
    }
    return;
  }

  // کیس 3: گیٹ وے + ہب (مثلاً /trade/global-markets)
  if (parts.length === 2) {
    openHubFromURL();
  }
}
/* =========================================================
   ROYAL STORE FRONTEND + ADMIN MANAGER (STEP 2)
   ⚠️ Existing site/hubs code untouched
========================================================= */

(function initRoyalStoreModule() {
  const isStorePage = window.location.pathname === "/store" || window.location.pathname.startsWith("/store/");
  const isAdmin = (typeof state !== "undefined" && state && state.admin) || sessionStorage.getItem("royalAdmin") === "1";
  const token = (typeof state !== "undefined" && state && state.token) || sessionStorage.getItem("royalAdminToken") || "";

  // Helpers
  function esc(s) {
    if (typeof escapeHtml === "function") return escapeHtml(s);
    return String(s || "").replace(/[&<>'"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[c]));
  }
  function money(n) {
    return "Rs. " + Number(n || 0).toLocaleString("en-PK");
  }
  async function kvGet(key, fallback) {
    if (typeof getFromKV === "function") {
      const v = await getFromKV(key);
      return v === null || v === undefined ? fallback : v;
    }
    try {
      const r = await fetch("/api/kv/get/" + encodeURIComponent(key));
      const d = await r.json();
      return d.ok && d.value !== null ? d.value : fallback;
    } catch (e) { return fallback; }
  }
  async function kvSet(key, value) {
    if (typeof saveToKV === "function") return await saveToKV(key, value);
    try {
      const r = await fetch("/api/kv/set", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
        body: JSON.stringify({ key, value })
      });
      const d = await r.json();
      return !!d.ok;
    } catch (e) { return false; }
  }
  async function uploadImage(file) {
    if (typeof uploadToCloudinary === "function") {
      return await uploadToCloudinary(file, "store");
    }
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "store");
      const r = await fetch("/api/media/upload", {
        method: "POST",
        headers: { Authorization: "Bearer " + token },
        body: fd
      });
      const d = await r.json();
      return d.ok ? d.url : null;
    } catch (e) { return null; }
  }

  // Global store cache
let storeCache = { settings: null, sections: [], products: [], reviews: [], ratingStats: { avg: "0", count: 0 } };

async function loadStorePublic() {
  if (window.__ROYAL_STORE_DATA__) {
    storeCache = window.__ROYAL_STORE_DATA__;
    renderStoreReviewsClient();
    return storeCache;
  }
  try {
    const r = await fetch("/api/store/public");
    const d = await r.json();
    if (d.ok) {
      storeCache = {
        settings: d.settings,
        sections: d.sections || [],
        products: d.products || [],
        reviews: d.reviews || [],
        ratingStats: d.ratingStats || { avg: "0", count: 0 }
      };
      renderStoreReviewsClient();
    }
  } catch (e) {}
  return storeCache;
}

function renderStoreReviewsClient() {
  const box = document.getElementById("storeReviewsBox");
  if (!box) return;

  const reviews = (storeCache.reviews && Array.isArray(storeCache.reviews))
    ? storeCache.reviews.filter(r => r && r.published !== false)
    : [];
  const rs = storeCache.ratingStats || { avg: "0", count: 0 };

  if (!reviews.length) {
    box.innerHTML = "";
    return;
  }

  const starStr = (rv) => "★".repeat(Math.max(1, Number(rv || 5))) + "☆".repeat(5 - Math.max(1, Number(rv || 5)));

  box.innerHTML = `
    <div style="margin-top:26px;">
      <h2 class="section-title" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
        ⭐ Customer Reviews
        ${rs.count > 0 ? `<span style="font-size:.8rem;font-weight:700;color:var(--gold);">${rs.avg}/5 · ${rs.count} Verified</span>` : ""}
      </h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px;">
        ${reviews.slice(0, 12).map(r => {
          const rv = Math.max(1, Number(r.rating || 5));
          const initial = String(r.name || "?").trim().charAt(0).toUpperCase();
          return `
            <div style="background:var(--card);color:var(--text-dark);border-radius:12px;padding:12px;border:1px solid rgba(212,175,55,.4);">
              <div style="color:#D4AF37;font-size:1rem;letter-spacing:2px;">${starStr(rv)}</div>
              <p style="margin:6px 0;font-size:.85rem;line-height:1.45;">${esc(r.text || "")}</p>
              <div style="display:flex;align-items:center;gap:8px;margin-top:8px;">
                <span style="width:28px;height:28px;border-radius:50%;background:#03140A;color:#D4AF37;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:.8rem;">${esc(initial)}</span>
                <span style="font-size:.78rem;font-weight:700;">${esc(r.name || "Customer")}</span>
                ${r.country ? `<span style="font-size:.72rem;color:#6b7280;">· ${esc(r.country)}</span>` : ""}
              </div>
            </div>`;
        }).join("")}
      </div>
    </div>
  `;
}

  /* =====================================================
     A) STORE FRONTEND: Variants + Cart + Checkout
  ===================================================== */
  let cart = [];
  try { cart = JSON.parse(sessionStorage.getItem("royalStoreCart") || "[]"); } catch (e) { cart = []; }

  function saveCart() {
    sessionStorage.setItem("royalStoreCart", JSON.stringify(cart));
    updateCartBadge();
  }

  function updateCartBadge() {
    const pill = document.getElementById("cartCountPill");
    if (pill) pill.textContent = "Cart: " + cart.reduce((a, b) => a + (b.qty || 1), 0);
  }

  function calcSalePct(price, oldPrice) {
    const p = Number(price || 0), o = Number(oldPrice || 0);
    if (o > p && o > 0) return Math.round(((o - p) / o) * 100);
    return 0;
  }

  function bindStoreCards() {
    const grid = document.getElementById("storeProductGrid");
    if (!grid) return;

    // Variant buttons
    grid.querySelectorAll(".v-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".card");
        if (!card) return;
        card.querySelectorAll(".v-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const price = Number(btn.dataset.vPrice || 0);
        const oldPrice = Number(btn.dataset.vOld || 0);
        const nowEl = card.querySelector("[data-price-now]");
        const oldEl = card.querySelector("[data-price-old]");
        if (nowEl) nowEl.textContent = money(price);
        if (oldEl) {
          oldEl.textContent = money(oldPrice);
          oldEl.style.display = oldPrice > price ? "inline" : "none";
        }
        const saleBadge = card.querySelector(".sale-badge");
        if (saleBadge) {
          const pct = calcSalePct(price, oldPrice);
          saleBadge.textContent = pct > 0 ? pct + "% OFF" : "";
          saleBadge.style.display = pct > 0 ? "inline-block" : "none";
        }
      });
    });

    // Add to Cart / Order COD
    grid.querySelectorAll("[data-add-cart]").forEach(btn => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".card");
        if (!card) return;
        const prodId = card.dataset.productId;
        const activeV = card.querySelector(".v-btn.active") || card.querySelector(".v-btn");
        const variantLabel = activeV ? activeV.dataset.vLabel : "1 KG";
        const price = activeV ? Number(activeV.dataset.vPrice || 0) : 0;
        const oldPrice = activeV ? Number(activeV.dataset.vOld || 0) : 0;
          const onlinePrice = activeV ? Number(activeV.dataset.vOnline || 0) : 0;
        const nameEl = card.querySelector(".card-name");
        const imgEl = card.querySelector("img");
        const product = {
          id: prodId,
          name: nameEl ? nameEl.textContent.trim() : "Product",
          image: imgEl ? imgEl.src : "",
          variantLabel,
          price,
          oldPrice,
            onlinePrice,
          qty: 1
        };
        openCheckoutModal(product);
      });
    });

    updateCartBadge();
  }

    function getActivePaymentChannels(s) {
    const pay = (s && s.payments) || {};
    if (Array.isArray(s && s.paymentAccounts) && s.paymentAccounts.length > 0) {
      return s.paymentAccounts;
    }
    const defaults = [
      {
        id: "acc_meezan",
        name: "Meezan Bank",
        badge: "Business Account",
        title: String(pay.bankTitle || "MARKHOR PINE NUTS TRADERS").trim(),
        account: "98480105697692",
        iban: String(pay.bankIban || "PK84MEZN0098480105697692").trim(),
        branch: "Chilas Branch",
        logo: "",
        qr: "",
        visible: true
      },
      {
        id: "acc_easypaisa",
        name: "EasyPaisa",
        badge: "Mobile Wallet",
        title: String(pay.walletTitle || "SYED AZEEM SHAH").trim(),
        account: String(pay.easypaisa || "03336665688").trim(),
        iban: "PK11TMFB0000000031479937",
        branch: "",
        logo: "",
        qr: String(pay.raastQrUrl || "").trim(),
        visible: true
      }
    ];
    if (pay.jazzcash) {
      defaults.push({
        id: "acc_jazzcash",
        name: "JazzCash",
        badge: "Mobile Wallet",
        title: String(pay.walletTitle || "SYED AZEEM SHAH").trim(),
        account: String(pay.jazzcash).trim(),
        iban: "",
        branch: "",
        logo: "",
        qr: "",
        visible: true
      });
    }
    if (pay.sadapay) {
      defaults.push({
        id: "acc_sadapay",
        name: "SadaPay",
        badge: "Digital Bank",
        title: String(pay.walletTitle || "SYED AZEEM SHAH").trim(),
        account: String(pay.sadapay).trim(),
        iban: "",
        branch: "",
        logo: "",
        qr: "",
        visible: true
      });
    }
    return defaults;
  }

  function openCheckoutModal(product) {
    const existing = document.getElementById("royalCheckoutModal");
    if (existing) existing.remove();

    const langBadge = document.getElementById("langOverlayBadge");
    if (langBadge) langBadge.style.display = "none";

    const s = storeCache.settings || {};
    const numOr = (v, d) => (v === undefined || v === null || v === "") ? d : Number(v);
    const onlineDiscount = numOr(s.onlineDiscount, 200);
    const waNumber = String(s.whatsapp || "923336665688").replace(/\D/g, "") || "923336665688";

    const lang = (typeof state !== "undefined" && state && state.lang) ? state.lang : "en";
    const isUr = (lang === "ur" || lang === "ar");
    const dir = isUr ? "rtl" : "ltr";
    const tt = (en, ur, zh) => lang === "ur" ? ur : (lang === "zh" ? zh : en);
    const baseFont = isUr ? "'Noto Nastaliq Urdu','Noto Sans Arabic',Arial,sans-serif" : "'Inter',Arial,sans-serif";

    const channels = getActivePaymentChannels(s).filter(c => c && c.visible !== false);

    const tabsHtml = channels.map((c, idx) => {
      const ico = c.logo
        ? `<img src="${esc(c.logo)}" alt="" style="width:18px;height:18px;border-radius:4px;object-fit:contain;background:#fff;vertical-align:middle;" onerror="this.style.display='none'">`
        : (/bank|meezan|alfalah|hbl|ubl|mcb|allied|raast/i.test(c.name) ? "🏦" : "📱");
      return `
      <button type="button" class="rc-ch-tab ${idx === 0 ? "active" : ""}" data-rc-ch="${esc(c.id)}">
        ${ico} <span>${esc(c.name)}</span>
      </button>`;
    }).join("");

    const panelsHtml = channels.length ? channels.map((c, idx) => {
      const qrData = String(c.iban || c.account || c.name || "").trim();
      const autoQr = "https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=" + encodeURIComponent(qrData);
      const qrSrc = String(c.qr || "").trim() || autoQr;
      const logoHtml = c.logo
        ? `<img src="${esc(c.logo)}" alt="${esc(c.name)}" style="width:44px;height:44px;border-radius:10px;object-fit:contain;background:#fff;border:1px solid #d4af37;padding:2px;flex-shrink:0;" onerror="this.style.display='none'">`
        : `<div style="width:42px;height:42px;border-radius:10px;background:#062113;color:#d4af37;display:flex;align-items:center;justify-content:center;font-size:1.3rem;flex-shrink:0;">${/bank|meezan|alfalah|hbl|ubl|mcb|allied/i.test(c.name) ? "🏦" : "📱"}</div>`;

      return `
      <div class="rc-ch-panel" data-rc-ch-panel="${esc(c.id)}" style="display:${idx === 0 ? "block" : "none"};">
        <div class="rc-acc-card">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
            ${logoHtml}
            <div style="min-width:0;">
              ${c.badge ? `<span class="rc-acc-badge">${esc(c.badge)}</span>` : ""}
              <div class="rc-acc-name">${esc(c.name)}</div>
              <div class="rc-acc-title" style="margin-bottom:0;">${esc(c.title || "")}${c.branch ? ` · ${esc(c.branch)}` : ""}</div>
            </div>
          </div>

          ${c.account ? `
          <div class="rc-copy-row">
            <div>
              <span class="rc-copy-lbl">${tt("Account / Mobile No", "اکاؤنٹ / موبائل نمبر", "账号 / 手机号")}</span>
              <b dir="ltr" class="rc-copy-val">${esc(c.account)}</b>
            </div>
            <button type="button" class="rc-copy-btn" data-copy-val="${esc(c.account)}">${tt("Copy", "کاپی", "复制")}</button>
          </div>` : ""}

          ${c.iban ? `
          <div class="rc-copy-row">
            <div>
              <span class="rc-copy-lbl">IBAN / Raast</span>
              <b dir="ltr" class="rc-copy-val" style="font-size:.76rem;">${esc(c.iban)}</b>
            </div>
            <button type="button" class="rc-copy-btn" data-copy-val="${esc(c.iban)}">${tt("Copy", "کاپی", "复制")}</button>
          </div>` : ""}

          <div class="rc-qr-wrap">
            <img src="${esc(qrSrc)}" onerror="if(this.dataset.fb)return;this.dataset.fb=1;this.src='${esc(autoQr)}';" alt="QR" class="rc-qr-img">
            <div class="rc-qr-info">
              <div>${tt("Scan QR with any Banking, EasyPaisa or JazzCash app.", "کسی بھی بینک، ایزی پیسہ یا جیز کیش ایپ سے QR اسکین کریں۔", "请使用任何银行或钱包应用扫码付款。")}</div>
              <a href="${esc(qrSrc)}" target="_blank" rel="noopener" class="rc-qr-link">⬇ ${tt("Open / Download QR", "QR کھولیں / محفوظ کریں", "打开/下载二维码")}</a>
            </div>
          </div>
        </div>
      </div>`;
    }).join("") : `<div style="padding:12px;text-align:center;font-size:.82rem;color:#f5df86;">${tt("No online accounts active. Please select Cash on Delivery or contact WhatsApp.", "فی الحال آن لائن اکاؤنٹ دستیاب نہیں۔ براہ کرم COD منتخب کریں۔", "暂无在线账户，请选择货到付款。")}</div>`;

    const modal = document.createElement("div");
    modal.id = "royalCheckoutModal";
    modal.style.cssText = "position:fixed;inset:0;background:rgba(1,10,5,0.88);backdrop-filter:blur(6px);z-index:1000001;display:flex;align-items:center;justify-content:center;padding:10px;overflow:auto;";

    modal.innerHTML = `
      <style>
        #royalCheckoutModal * { box-sizing: border-box; }
        .rc-shell {
          width:100%; max-width:500px; max-height:93vh; overflow-y:auto;
          background:linear-gradient(165deg, #062113 0%, #03120a 100%);
          color:#f4f1e9; border:1.5px solid rgba(212,175,55,0.6);
          border-radius:20px; padding:18px;
          box-shadow:0 24px 60px rgba(0,0,0,0.85), 0 0 30px rgba(212,175,55,0.12);
          font-family:${baseFont};
        }
        .rc-top { display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:12px; padding-bottom:10px; border-bottom:1px solid rgba(212,175,55,0.22); }
        .rc-brand-mini { font-size:.66rem; letter-spacing:2px; color:#d4af37; text-transform:uppercase; font-weight:700; }
        .rc-title { margin:2px 0 0; font-size:1.15rem; color:#f4f1e9; font-weight:800; font-family:var(--heading-font,'Playfair Display',serif); }
        .rc-help-pill { border:1px solid rgba(212,175,55,0.55); background:rgba(212,175,55,0.12); color:#f5df86; border-radius:99px; padding:5px 10px; font-size:.72rem; font-weight:800; cursor:pointer; }
        .rc-close { width:34px; height:34px; border-radius:50%; border:1px solid rgba(212,175,55,0.45); background:rgba(212,175,55,0.1); color:#d4af37; font-size:1rem; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:center; }
        .rc-help-box { display:none; margin-bottom:12px; padding:10px; border-radius:12px; background:rgba(2,14,8,0.9); border:1px solid rgba(212,175,55,0.45); }
        .rc-help-chips { display:flex; flex-wrap:wrap; gap:5px; margin-bottom:8px; }
        .rc-help-chip { border:1px solid rgba(212,175,55,0.4); background:rgba(212,175,55,0.1); color:#f5df86; border-radius:99px; padding:4px 9px; font-size:.7rem; cursor:pointer; font-weight:700; }
        .rc-prod-bar { display:flex; gap:12px; align-items:center; background:rgba(255,255,255,0.04); border:1px solid rgba(212,175,55,0.3); border-radius:14px; padding:10px; margin-bottom:12px; }
        .rc-prod-thumb { width:56px; height:56px; border-radius:10px; border:1px solid rgba(212,175,55,0.4); background:rgba(212,175,55,0.08); display:flex; align-items:center; justify-content:center; overflow:hidden; flex-shrink:0; font-size:1.5rem; }
        .rc-prod-thumb img { width:100%; height:100%; object-fit:cover; display:block; }
        .rc-lbl-row { display:flex; justify-content:space-between; align-items:center; margin:10px 0 5px; gap:6px; }
        .rc-lbl { font-size:.76rem; font-weight:700; color:#d4af37; letter-spacing:.3px; }
        .rc-chk { font-size:.7rem; font-weight:800; color:#9ca3af; }
        .rc-chk.ok { color:#4ade80; }
        .rc-chk.warn { color:#fbbf24; }
        .rc-inp {
          width:100%; padding:10px 12px; border-radius:10px;
          border:1px solid rgba(212,175,55,0.32); background:rgba(2,14,8,0.85);
          color:#fff; font-size:.9rem; outline:none; transition:border-color .2s;
        }
        .rc-inp:focus { border-color:#d4af37; box-shadow:0 0 0 2px rgba(212,175,55,0.18); }
        .rc-inp.valid { border-color:#22c55e; }
        .rc-inp::placeholder { color:rgba(244,241,233,0.4); }
        .rc-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
        @media(max-width:420px){ .rc-grid-2 { grid-template-columns:1fr; } }

        .rc-del-grid { display:grid; gap:8px; margin-top:4px; }
        .rc-del-card {
          display:flex; align-items:center; justify-content:space-between; gap:10px;
          padding:11px 12px; border-radius:12px; cursor:pointer; text-align:inherit;
          background:rgba(255,255,255,0.03); border:1px solid rgba(212,175,55,0.25);
          color:#e5e1d5; transition:all .18s ease; width:100%;
        }
        .rc-del-card.active {
          background:linear-gradient(135deg, rgba(212,175,55,0.2), rgba(212,175,55,0.07));
          border:1.5px solid #d4af37; box-shadow:0 0 14px rgba(212,175,55,0.16);
        }
        .rc-del-main { display:flex; align-items:center; gap:10px; }
        .rc-del-ico { font-size:1.25rem; }
        .rc-del-name { font-size:.86rem; font-weight:800; color:#fff; }
        .rc-del-sub { font-size:.72rem; color:#c8c2b2; margin-top:2px; }
        .rc-del-dot { width:18px; height:18px; border-radius:50%; border:2px solid rgba(212,175,55,0.5); flex-shrink:0; display:flex; align-items:center; justify-content:center; font-size:.68rem; }
        .rc-del-card.active .rc-del-dot { background:#d4af37; border-color:#d4af37; color:#03120a; font-weight:900; }

        .rc-qty-row { display:flex; align-items:center; gap:8px; }
        .rc-qty-btn { width:40px; height:40px; border-radius:10px; border:1px solid rgba(212,175,55,0.45); background:rgba(212,175,55,0.12); color:#d4af37; font-size:1.2rem; font-weight:800; cursor:pointer; }

        .rc-pay-cards { display:grid; gap:8px; margin-top:4px; }
        .rc-pay-card {
          width:100%; padding:12px; border-radius:12px; cursor:pointer; text-align:inherit;
          background:rgba(255,255,255,0.03); border:1px solid rgba(212,175,55,0.28);
          color:#f4f1e9; transition:all .18s ease;
        }
        .rc-pay-card.active {
          background:linear-gradient(135deg, #e2c04c 0%, #c49628 100%);
          border:1.5px solid #f5df86; color:#04160c;
          box-shadow:0 6px 18px rgba(212,175,55,0.25);
        }
        .rc-pay-card.active .rc-pay-sub { color:#122e1d; }
        .rc-pay-sub { font-size:.74rem; opacity:.9; margin-top:3px; font-weight:600; }

        .rc-pay-box { margin-top:10px; padding:12px; border-radius:14px; background:rgba(2,14,8,0.75); border:1px dashed rgba(212,175,55,0.55); }
        .rc-amt-banner { background:rgba(212,175,55,0.12); border:1px solid rgba(212,175,55,0.35); border-radius:10px; padding:9px 12px; text-align:center; font-size:.9rem; font-weight:800; color:#f5df86; margin-bottom:10px; }
        .rc-ch-tabs { display:grid; grid-template-columns:repeat(auto-fit, minmax(125px, 1fr)); gap:7px; margin-bottom:10px; }
        .rc-ch-tab { display:flex; align-items:center; justify-content:center; gap:6px; padding:8px 8px; border-radius:9px; border:1px solid rgba(212,175,55,0.35); background:rgba(255,255,255,0.04); color:#d4af37; font-size:.78rem; font-weight:800; cursor:pointer; }
        .rc-ch-tab.active { background:#d4af37; color:#03120a; border-color:#f5df86; }
        .rc-acc-card { background:#f8f5ec; color:#0a1c11; border-radius:12px; padding:12px; border:1.5px solid #d4af37; }
        .rc-acc-badge { display:inline-block; background:#062113; color:#d4af37; font-size:.62rem; font-weight:800; padding:2px 8px; border-radius:99px; text-transform:uppercase; }
        .rc-acc-name { font-size:1rem; font-weight:900; color:#062113; margin-top:3px; }
        .rc-acc-title { font-size:.76rem; font-weight:700; color:#3a5243; }
        .rc-copy-row { display:flex; align-items:center; justify-content:space-between; gap:8px; background:#fff; border:1px solid #dfd7c2; border-radius:8px; padding:7px 10px; margin-bottom:6px; }
        .rc-copy-lbl { display:block; font-size:.66rem; color:#666; font-weight:700; }
        .rc-copy-val { font-size:.86rem; color:#062113; word-break:break-all; }
        .rc-copy-btn { border:none; background:#062113; color:#d4af37; border-radius:7px; padding:6px 10px; font-size:.72rem; font-weight:800; cursor:pointer; flex-shrink:0; }
        .rc-qr-wrap { display:flex; align-items:center; gap:10px; margin-top:8px; padding-top:8px; border-top:1px dashed #d4c9ab; }
        .rc-qr-img { width:105px; height:105px; border-radius:8px; border:1px solid #d4af37; background:#fff; object-fit:contain; flex-shrink:0; }
        .rc-qr-info { font-size:.74rem; color:#2b4233; line-height:1.45; }
        .rc-qr-link { display:inline-block; margin-top:5px; color:#062113; font-weight:800; text-decoration:underline; }

        .rc-overseas-box {
          display:none; margin-top:12px; padding:14px; border-radius:14px;
          background:linear-gradient(145deg, rgba(212,175,55,0.16), rgba(180,83,9,0.12));
          border:1.5px solid #d4af37; color:#fef3c7;
        }
        .rc-overseas-title { font-size:.94rem; font-weight:900; color:#f5df86; margin-bottom:6px; display:flex; align-items:center; gap:6px; }
        .rc-overseas-text { font-size:.8rem; line-height:1.55; color:#f4ebd0; margin:0; }

        .rc-submit {
          width:100%; margin-top:14px; padding:13px 16px; border-radius:12px;
          border:1px solid #f5df86; cursor:pointer;
          background:linear-gradient(135deg, #e7c655 0%, #c69626 100%);
          color:#03120a; font-size:.95rem; font-weight:900;
          box-shadow:0 8px 22px rgba(212,175,55,0.28);
          transition:transform .12s ease;
        }
        .rc-submit:active { transform:scale(0.99); }
        .rc-submit.overseas {
          background:linear-gradient(135deg, #25D366 0%, #128C7E 100%);
          color:#fff; border-color:#86efac;
          box-shadow:0 8px 22px rgba(37,211,102,0.28);
        }
      </style>

      <div class="rc-shell" dir="${dir}">
        <div class="rc-top">
          <div>
            <div class="rc-brand-mini">Royal Chilghoza · Checkout</div>
            <h3 class="rc-title">${tt("Complete Your Order", "اپنا آرڈر مکمل کریں", "完成您的订单")}</h3>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <button type="button" id="rcHelpBtn" class="rc-help-pill">🤖 ${tt("Help", "مدد", "帮助")}</button>
            <button type="button" id="rcCloseBtn" class="rc-close" aria-label="Close">✕</button>
          </div>
        </div>

        <div id="rcHelpDrawer" class="rc-help-box">
          <div style="font-size:.75rem;color:#f5df86;font-weight:800;margin-bottom:6px;">🤖 ${tt("Royal Saver Help — Ask anything about ordering:", "رائل سیور ہیلپ — آرڈر کے حوالے سے پوچھیں:", "下单助手：")}</div>
          <div class="rc-help-chips">
            <button type="button" class="rc-help-chip" data-rc-q="${tt("How do I upload payment slip?", "پیمنٹ رسید کیسے لگائیں؟", "如何上传付款截图？")}">${tt("Payment Slip?", "پیمنٹ رسید؟", "付款截图？")}</button>
            <button type="button" class="rc-help-chip" data-rc-q="${tt("How does Overseas delivery work?", "اوورسیز ڈلیوری کیسے ہوتی ہے؟", "国际快递怎么发货？")}">${tt("Overseas Shipping?", "اوورسیز؟", "国际物流？")}</button>
            <button type="button" class="rc-help-chip" data-rc-q="${tt("When will my order be confirmed?", "آرڈر کنفرم کب ہوگا؟", "订单何时确认？")}">${tt("Confirmation?", "کنفرمیشن؟", "订单确认？")}</button>
          </div>
          <div style="display:flex;gap:6px;">
            <input id="rcHelpInput" class="rc-inp" style="padding:7px 10px;font-size:.8rem;" placeholder="${tt("Type your question...", "اپنا سوال لکھیں...", "输入问题...")}">
            <button type="button" id="rcHelpSend" style="border:none;background:#d4af37;color:#03120a;border-radius:9px;padding:0 12px;font-weight:800;font-size:.78rem;cursor:pointer;">${tt("Ask", "پوچھیں", "提问")}</button>
          </div>
          <div id="rcHelpAns" style="margin-top:7px;font-size:.78rem;color:#bbf7d0;line-height:1.45;"></div>
        </div>

        <div class="rc-prod-bar">
          <div class="rc-prod-thumb">
            ${product.image
              ? `<img src="${esc(product.image)}" alt="" onerror="this.remove();this.parentNode.textContent='🌰';">`
              : `<span>🌰</span>`}
          </div>
          <div style="flex:1;min-width:0;">
            <div style="font-weight:800;font-size:.9rem;color:#fff;">${esc(product.name)}</div>
            <div style="font-size:.78rem;color:#d4af37;margin-top:2px;">
              ${tt("Size", "وزن", "规格")}: <b>${esc(product.variantLabel)}</b> · <span id="rcHeaderUnit">${money(product.price)}</span>
            </div>
          </div>
        </div>

        <div class="rc-grid-2">
          <div>
            <div class="rc-lbl-row">
              <label class="rc-lbl">${tt("Full Name *", "مکمل نام *", "姓名 *")}</label>
              <span class="rc-chk" id="chkName"></span>
            </div>
            <input id="rcName" class="rc-inp" type="text" placeholder="${tt("Your full name", "آپ کا نام", "您的姓名")}">
          </div>
          <div>
            <div class="rc-lbl-row">
              <label class="rc-lbl">${tt("WhatsApp / Mobile *", "واٹس ایپ / موبائل *", "WhatsApp / 手机号 *")}</label>
              <span class="rc-chk" id="chkPhone"></span>
            </div>
            <input id="rcPhone" class="rc-inp" type="tel" dir="ltr" placeholder="03XXXXXXXXX" style="text-align:left;">
          </div>
        </div>

        <div class="rc-lbl-row"><label class="rc-lbl">${tt("Delivery Method", "ڈیلیوری کا طریقہ منتخب کریں", "选择配送方式")}</label></div>
        <input type="hidden" id="rcDelivery" value="COD All Pakistan">
        <div class="rc-del-grid" id="rcDeliveryCards">
          <button type="button" class="rc-del-card active" data-del-val="COD All Pakistan">
            <div class="rc-del-main">
              <span class="rc-del-ico">🚚</span>
              <div>
                <div class="rc-del-name">${tt("All Pakistan Courier (COD / Advance)", "آل پاکستان کوریئر (لیپرڈز / TCS / پاک پوسٹ)", "全巴基斯坦快递")}</div>
                <div class="rc-del-sub">${tt("Leopards / TCS / Pakistan Post", "گھر بیٹھے محفوظ پارسل", "安全快捷送达")}</div>
              </div>
            </div>
            <span class="rc-del-dot">✓</span>
          </button>

          <button type="button" class="rc-del-card" data-del-val="Rawalpindi By-Hand Pickup">
            <div class="rc-del-main">
              <span class="rc-del-ico">🤝</span>
              <div>
                <div class="rc-del-name">${tt("Rawalpindi / Islamabad By-Hand", "راولپنڈی / اسلام آباد ہاتھوں ہاتھ", "拉瓦尔品第 / 伊斯兰堡自取")}</div>
                <div class="rc-del-sub">${tt("Committee Chowk / Direct Handover", "کمیٹی چوک پر براہِ راست وصولی", "委员会广场自取")}</div>
              </div>
            </div>
            <span class="rc-del-dot"></span>
          </button>

          <button type="button" class="rc-del-card" data-del-val="Overseas Pakistan Post">
            <div class="rc-del-main">
              <span class="rc-del-ico">✈️</span>
              <div>
                <div class="rc-del-name">${tt("Overseas / International Parcel", "اوورسیز / بیرونِ ملک پارسل", "海外国际包裹")}</div>
                <div class="rc-del-sub">${tt("Shipping charges & arrival time confirmed on WhatsApp first", "پہلے واٹس ایپ پر ڈیلیوری چارجز اور وقت فکس ہوگا", "先在 WhatsApp 确认国际运费和到达时间")}</div>
              </div>
            </div>
            <span class="rc-del-dot"></span>
          </button>
        </div>

        <div class="rc-grid-2">
          <div>
            <div class="rc-lbl-row">
              <label class="rc-lbl" id="rcCityLabel">${tt("City / District", "شہر / ضلع", "城市 / 地区")}</label>
              <span class="rc-chk" id="chkCity"></span>
            </div>
            <input id="rcCity" class="rc-inp" type="text" placeholder="${tt("e.g. Islamabad, Lahore", "مثلاً اسلام آباد، لاہور", "例如：北京 / 迪拜")}">
          </div>
          <div>
            <div class="rc-lbl-row">
              <label class="rc-lbl">${tt("Quantity (Kg / Packs)", "مقدار (کلو / پیک)", "数量 (公斤/包)")}</label>
            </div>
            <div class="rc-qty-row">
              <button type="button" class="rc-qty-btn" id="rcQtyMinus">−</button>
              <input id="rcQty" class="rc-inp" type="number" min="0.5" step="0.5" value="1" style="text-align:center;font-weight:800;">
              <button type="button" class="rc-qty-btn" id="rcQtyPlus">+</button>
            </div>
          </div>
        </div>

        <div class="rc-lbl-row">
          <label class="rc-lbl">${tt("Complete Address *", "مکمل پتہ *", "详细收货地址 *")}</label>
          <span class="rc-chk" id="chkAddress"></span>
        </div>
        <textarea id="rcAddress" class="rc-inp" rows="2" placeholder="${tt("House, street, area, famous landmark...", "مکان نمبر، گلی، علاقہ، قریبی مشہور جگہ...", "门牌号、街道、区域...")}"></textarea>

        <div id="rcOverseasNotice" class="rc-overseas-box">
          <div class="rc-overseas-title">⚠️ ${tt("Overseas Confirmation Required Before Payment", "اوورسیز آرڈر: پیمنٹ سے پہلے واٹس ایپ کنفرمیشن لازمی ہے", "海外订单：付款前需通过 WhatsApp 确认")}</div>
          <p class="rc-overseas-text">
            ${tt(
              "Please do NOT pay yet. International shipping charges and estimated arrival time depend on your country and parcel weight. First send your request on WhatsApp — once our team fixes shipping charges & arrival time with you, you will pay the final total.",
              "براہِ کرم ابھی کوئی ادائیگی نہ کریں! انٹرنیشنل ڈیلیوری چارجز اور پہنچنے کا وقت آپ کے ملک اور وزن کے مطابق طے ہوتا ہے۔ پہلے واٹس ایپ پر درخواست بھیجیں؛ چارجز اور وقت طے ہونے کے بعد مکمل ادائیگی کریں۔",
              "请暂时不要付款！国际运费和预计到达时间取决于您的国家和重量。请先通过 WhatsApp 确认运费和到达时间后再付款。"
            )}
          </p>
        </div>

        <div id="rcPaymentSection">
          <div class="rc-lbl-row"><label class="rc-lbl">${tt("Payment Option", "پیمنٹ کا طریقہ منتخب کریں", "选择付款方式")}</label></div>
          <input type="hidden" id="rcPayment" value="${channels.length ? "full_online" : "cod_only"}">
          <div class="rc-pay-cards">
            <button type="button" class="rc-pay-card ${channels.length ? "active" : ""}" data-rc-pay="full_online">
              <div style="font-size:.9rem;font-weight:900;">⚡ ${tt("Advance / Online Payment", "ایڈوانس / آن لائن پیمنٹ", "预付款 / 在线支付")} ${onlineDiscount > 0 ? `(-Rs.${onlineDiscount})` : ""}</div>
              <div class="rc-pay-sub">${tt("Fast dispatch + discount", "تیز تر ڈسپیچ + ڈسکاؤنٹ", "快速发货 + 折扣")}</div>
            </button>
            <button type="button" class="rc-pay-card ${channels.length ? "" : "active"}" data-rc-pay="cod_only">
              <div style="font-size:.9rem;font-weight:900;">📦 ${tt("Cash on Delivery (COD)", "کیش آن ڈیلیوری (COD)", "货到付款 (COD)")}</div>
              <div class="rc-pay-sub">${tt("Pay on delivery at your doorstep", "پارسل ملنے پر گھر پر ادائیگی کریں", "货到付款")}</div>
            </button>
          </div>

          <div id="rcPayBox" class="rc-pay-box">
            <div id="rcPayAmountLine" class="rc-amt-banner"></div>
            <input type="hidden" id="rcPayChannel" value="${esc(channels[0] ? channels[0].name : "")}">
            <div class="rc-ch-tabs" id="rcChTabs">${tabsHtml}</div>
            <div id="rcChPanels">${panelsHtml}</div>

            ${channels.length ? `
            <div class="rc-lbl-row" style="margin-top:10px;">
              <label class="rc-lbl">1. ${tt("Payment Slip / Screenshot", "1. ادائیگی کی سلپ / اسکرین شاٹ", "1. 付款截图")}</label>
              <span class="rc-chk" id="chkSlip"></span>
            </div>
            <input id="rcSlip" class="rc-inp" type="file" accept="image/*" style="padding:8px;">
            <div id="rcOcrStatus" style="font-size:.73rem;color:#c8c2b2;margin:5px 0;">${tt("Attach payment screenshot — AI will verify receipt & detect TID.", "رسید منتخب کریں — AI خودکار تصدیق اور TID ریڈ کرے گا۔", "选择截图后 AI 将自动识别验证。")}</div>
            <img id="rcSlipPreview" style="display:none;width:100%;max-height:170px;object-fit:contain;border:1px solid rgba(212,175,55,0.4);border-radius:10px;margin-bottom:8px;background:#020d07;" alt="receipt preview">

            <div class="rc-lbl-row">
              <label class="rc-lbl">2. ${tt("Transaction ID / TID", "2. ٹرانزیکشن آئی ڈی (TID)", "2. 交易号 (TID)")}</label>
              <span class="rc-chk" id="chkTid"></span>
            </div>
            <input id="rcTid" class="rc-inp" type="text" dir="ltr" placeholder="TID / Ref No" style="text-align:left;">
            ` : ""}
          </div>
        </div>

        <button type="button" id="rcSubmitBtn" class="rc-submit">
          ${tt("Submit Order Request", "آرڈر کی درخواست بھیجیں", "提交订单申请")}
        </button>
        <div id="rcMsg" style="margin-top:10px;font-size:.82rem;font-weight:700;text-align:center;"></div>
      </div>
    `;

    document.body.appendChild(modal);

    function closeCheckout() {
      modal.remove();
      if (langBadge) langBadge.style.display = "flex";
    }
    modal.querySelector("#rcCloseBtn").onclick = closeCheckout;

    // Customer Helper AI Drawer
    const helpBtn = modal.querySelector("#rcHelpBtn");
    const helpDrawer = modal.querySelector("#rcHelpDrawer");
    const helpInput = modal.querySelector("#rcHelpInput");
    const helpSend = modal.querySelector("#rcHelpSend");
    const helpAns = modal.querySelector("#rcHelpAns");

    async function askCustomerHelper(q) {
      if (!q) return;
      helpAns.style.color = "#f5df86";
      helpAns.textContent = "⏳ " + tt("Royal Saver Help is checking...", "مدد لوڈ ہو رہی ہے...", "正在查询...");
      try {
        const r = await fetch("/api/customer-help", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: q, lang })
        });
        const d = await r.json();
        helpAns.style.color = "#bbf7d0";
        helpAns.textContent = "🤖 " + (d.reply || "WhatsApp: +92 333 6665688");
      } catch (e) {
        helpAns.textContent = "WhatsApp: +92 333 6665688";
      }
    }
    helpBtn.onclick = () => {
      helpDrawer.style.display = helpDrawer.style.display === "block" ? "none" : "block";
    };
    helpSend.onclick = () => askCustomerHelper(helpInput.value.trim());
    modal.querySelectorAll("[data-rc-q]").forEach(b => {
      b.onclick = () => askCustomerHelper(b.dataset.rcQ);
    });

    const delInput = modal.querySelector("#rcDelivery");
    const paySection = modal.querySelector("#rcPaymentSection");
    const overseasBox = modal.querySelector("#rcOverseasNotice");
    const cityLabel = modal.querySelector("#rcCityLabel");
    const cityInput = modal.querySelector("#rcCity");
    const nameInput = modal.querySelector("#rcName");
    const phoneInput = modal.querySelector("#rcPhone");
    const addrInput = modal.querySelector("#rcAddress");
    const submitBtn = modal.querySelector("#rcSubmitBtn");
    const payInput = modal.querySelector("#rcPayment");
    const payBox = modal.querySelector("#rcPayBox");
    const payAmountLine = modal.querySelector("#rcPayAmountLine");
    const qtyInput = modal.querySelector("#rcQty");
    const slipInput = modal.querySelector("#rcSlip");
    const slipPreview = modal.querySelector("#rcSlipPreview");
    const ocrStatus = modal.querySelector("#rcOcrStatus");
    const tidInput = modal.querySelector("#rcTid");
    const payChannelInput = modal.querySelector("#rcPayChannel");

    let slipFile = null;
    let slipUrl = "";
    let lastSlipAi = null;

    function isOverseasSelected() {
      return delInput.value === "Overseas Pakistan Post";
    }

    // Real Smart Validation (No fake checkmarks)
    const chkAddrWrap = document.createElement("div");
    chkAddrWrap.id = "rcAddrChecklist";
    chkAddrWrap.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;font-size:.68rem;font-weight:700;";
    addrInput.insertAdjacentElement("afterend", chkAddrWrap);

    function hasFakeWords(str) {
      return /\b(xyz|abc|abcd|test|fake|dummy|asdf|qwerty|andromeda|maras|mars|sky and star|none|null|demo)\b/i.test(str);
    }

    function validateFields() {
      const nVal = nameInput.value.trim();
      const chkName = modal.querySelector("#chkName");
      const nameClean = nVal.replace(/[^a-zA-Z\u0600-\u06FF\u4e00-\u9fff\s]/g, "").trim();
      const nameOk = nameClean.length >= 3 && !hasFakeWords(nVal) && !/^(.)\1+$/.test(nameClean);
      if (nameOk) {
        chkName.className = "rc-chk ok"; chkName.textContent = "✓ OK"; nameInput.classList.add("valid");
      } else {
        chkName.className = nVal ? "rc-chk warn" : "rc-chk";
        chkName.textContent = nVal ? tt("Enter real name", "اصلی نام لکھیں", "请输入真实姓名") : "";
        nameInput.classList.remove("valid");
      }

      let pRaw = phoneInput.value.trim().replace(/[\s\-()]/g, "");
      let pDigits = pRaw.replace(/\D/g, "");
      const chkPhone = modal.querySelector("#chkPhone");
      let phoneOk = false;
      if (isOverseasSelected()) {
        phoneOk = pDigits.length >= 8 && pDigits.length <= 15 && !/^(\d)\1+$/.test(pDigits) && (pRaw.startsWith("+") || pRaw.startsWith("00") || pDigits.length <= 13);
      } else {
        let pk = pDigits;
        if (pk.startsWith("0092")) pk = "0" + pk.slice(4);
        else if (pk.startsWith("92")) pk = "0" + pk.slice(2);
        phoneOk = /^03[0-9]{9}$/.test(pk);
      }
      if (phoneOk) {
        chkPhone.className = "rc-chk ok"; chkPhone.textContent = "✓ Valid"; phoneInput.classList.add("valid");
      } else {
        chkPhone.className = pDigits.length > 0 ? "rc-chk warn" : "rc-chk";
        chkPhone.textContent = pDigits.length > 0
          ? (isOverseasSelected() ? tt("Use +CountryCode", "+ملک کوڈ لکھیں", "请加国际区号") : tt("Use 03XXXXXXXXX", "03XXXXXXXXX لکھیں", "请用03XXXXXXXXX"))
          : "";
        phoneInput.classList.remove("valid");
      }

      const cVal = cityInput.value.trim();
      const chkCity = modal.querySelector("#chkCity");
      const cityOk = cVal.length >= 3 && !/\d/.test(cVal) && !hasFakeWords(cVal) && !/^(sea|na|city)$/i.test(cVal);
      if (cityOk) {
        chkCity.className = "rc-chk ok"; chkCity.textContent = "✓"; cityInput.classList.add("valid");
      } else {
        chkCity.className = cVal ? "rc-chk warn" : "rc-chk";
        chkCity.textContent = cVal ? tt("Valid city?", "درست شہر؟", "城市？") : "";
        cityInput.classList.remove("valid");
      }

      const aVal = addrInput.value.trim();
const chkAddr = modal.querySelector("#chkAddress");
const isFakeA = hasFakeWords(aVal);
const hasHouse = /(house|flat|shop|office|hotel|plot|room|floor|h\.?\s*no|#|\b\d{1,5}\b)/i.test(aVal);
const hasStreet = /(street|st\.?|gali|road|rd\.?|lane|sector|block|phase|chowk|main)/i.test(aVal);
const hasArea = /(colony|town|mohalla|abad|nagar|pur|garden|bahria|dha|gulberg|model|johar|clifton|saddar|near|masjid|school|bazar|market|stop|village|city|tehsil|dist)/i.test(aVal);

const chip = (ok, lbl) => `<span style="padding:2px 7px;border-radius:99px;border:1px solid ${ok ? '#22c55e' : 'rgba(212,175,55,0.3)'};color:${ok ? '#4ade80' : '#9ca3af'};background:${ok ? 'rgba(34,197,94,0.12)' : 'transparent'};">${ok ? '✓' : '○'} ${lbl}</span>`;
chkAddrWrap.innerHTML = chip(hasHouse, tt("House/No", "مکان/دکان", "门牌")) + chip(hasStreet, tt("Street/Road", "گلی/روڈ", "街道")) + chip(hasArea, tt("Area/Landmark", "علاقہ/نشان", "区域"));

clearTimeout(window.__addrAiTimer);
if (aVal.length >= 10) {
  chkAddr.className = "rc-chk";
  chkAddr.textContent = "⏳ " + tt("AI checking...", "AI چیک کر رہا ہے...", "AI 检查中...");
  addrInput.classList.remove("valid");
  window.__addrAiTimer = setTimeout(async () => {
    try {
      const r = await fetch("/api/store/address-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: (modal.querySelector("#rcName")?.value || "").trim(),
          phone: (modal.querySelector("#rcPhone")?.value || "").trim(),
          city: (modal.querySelector("#rcCity")?.value || "").trim(),
          address: aVal,
          deliveryMethod: (modal.querySelector("#rcDelivery")?.value || "COD All Pakistan")
        })
      });
      const d = await r.json();
      const ai = (d && d.ai) || {};
      if (ai.quality === "good") {
        chkAddr.className = "rc-chk ok";
        chkAddr.textContent = "🤖 ✓ " + tt("AI Verified", "AI تصدیق شدہ", "AI 已验证") + (ai.reason ? " — " + ai.reason : "");
        addrInput.classList.add("valid");
      } else if (ai.quality === "fake") {
        chkAddr.className = "rc-chk warn";
        chkAddr.textContent = "🤖 ❌ " + tt("AI Invalid Address", "AI غلط پتہ", "AI 无效地址") + (ai.reason ? ": " + ai.reason : "");
        addrInput.classList.remove("valid");
      } else {
        chkAddr.className = "rc-chk warn";
        chkAddr.textContent = "🤖 ⚠ " + tt("AI Vague Address", "AI نامکمل پتہ", "AI 地址模糊") + (ai.reason ? ": " + ai.reason : "");
        addrInput.classList.remove("valid");
      }
    } catch (e) {
      chkAddr.className = "rc-chk warn";
      chkAddr.textContent = "⚠ " + tt("AI check failed", "AI چیک ناکام", "AI 检查失败");
    }
  }, 800);
} else if (aVal.length > 0) {
  chkAddr.className = "rc-chk warn";
  chkAddr.textContent = tt("Address too short", "پتہ بہت مختصر ہے", "地址太短");
  addrInput.classList.remove("valid");
} else {
  chkAddr.className = "rc-chk";
  chkAddr.textContent = "";
  addrInput.classList.remove("valid");
}

      if (tidInput) {
        const tVal = tidInput.value.trim();
        const chkTid = modal.querySelector("#chkTid");
        if (/^[a-zA-Z0-9\-]{6,25}$/.test(tVal)) {
          chkTid.className = "rc-chk ok"; chkTid.textContent = "✓"; tidInput.classList.add("valid");
        } else {
          chkTid.className = tVal ? "rc-chk warn" : "rc-chk"; chkTid.textContent = ""; tidInput.classList.remove("valid");
        }
      }
    }

    nameInput.addEventListener("input", validateFields);
    phoneInput.addEventListener("input", validateFields);
    cityInput.addEventListener("input", validateFields);
    addrInput.addEventListener("input", validateFields);
    if (tidInput) tidInput.addEventListener("input", validateFields);

    let abandonedSent = false;
    function saveAbandonedLeadIfReady() {
      if (abandonedSent) return;
      const n = nameInput.value.trim();
      const pDigits = phoneInput.value.replace(/\D/g, "");
      if (n.length >= 3 && pDigits.length >= 10 && !hasFakeWords(n)) {
        abandonedSent = true;
        try {
          fetch("/api/store/abandoned", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: n,
              phone: phoneInput.value.trim(),
              city: cityInput.value.trim(),
              address: addrInput.value.trim(),
              product: product.name,
              variant: product.variantLabel,
              qty: qtyInput.value || 1,
              total: Number(product.price || 0) * (parseFloat(qtyInput.value || 1) || 1)
            })
          }).catch(() => {});
        } catch (e) {}
      }
    }
    modal.querySelector("#rcCloseBtn").onclick = () => {
      saveAbandonedLeadIfReady();
      closeCheckout();
    };
      
    function refreshUI() {
      const qty = Math.max(0.5, parseFloat(qtyInput.value || 1) || 1);
      const basePrice = Number(product.price || 0);
      const codUnit = Number(product.codPrice || 0) > 0 ? Number(product.codPrice) : basePrice;
      const onlineUnit = Number(product.onlinePrice || 0) > 0
        ? Number(product.onlinePrice)
        : Math.max(0, basePrice - Number(onlineDiscount || 0));

      const codTotal = Math.max(0, codUnit * qty);
      const onlineTotal = Math.max(0, onlineUnit * qty);

      const advCard = modal.querySelector('[data-rc-pay="full_online"]');
      const codCard = modal.querySelector('[data-rc-pay="cod_only"]');
      if (advCard) {
        const sub = advCard.querySelector(".rc-pay-sub");
        if (sub) sub.innerHTML = `${tt("Fast dispatch + discount", "تیز تر ڈسپیچ + ڈسکاؤنٹ", "快速发货 + 折扣")}: <b>${money(onlineTotal)}</b> (${qty} × ${money(onlineUnit)})`;
      }
      if (codCard) {
        const sub = codCard.querySelector(".rc-pay-sub");
        if (sub) sub.innerHTML = `${tt("Pay on delivery", "ڈیلیوری پر ادائیگی", "货到付款")}: <b>${money(codTotal)}</b> (${qty} × ${money(codUnit)})`;
      }

      if (isOverseasSelected()) {
        paySection.style.display = "none";
        overseasBox.style.display = "block";
        cityLabel.textContent = tt("Country & City *", "ملک اور شہر *", "国家与城市 *");
        cityInput.placeholder = tt("e.g. UAE - Dubai / UK - London", "مثلاً دبئی، لندن، امریکہ", "例如：阿联酋迪拜 / 美国");
        submitBtn.classList.add("overseas");
        submitBtn.textContent = "💬 " + tt("Request Shipping & Time on WhatsApp", "واٹس ایپ پر ڈیلیوری چارجز اور وقت معلوم کریں", "在 WhatsApp 咨询运费与时间");
      } else {
        paySection.style.display = "block";
        overseasBox.style.display = "none";
        cityLabel.textContent = tt("City / District", "شہر / ضلع", "城市 / 地区");
        cityInput.placeholder = tt("e.g. Islamabad, Lahore", "مثلاً اسلام آباد، لاہور", "城市 / 地区");
        submitBtn.classList.remove("overseas");
        submitBtn.textContent = tt("Submit Order Request", "آرڈر کی درخواست بھیجیں", "提交订单申请");

        if (payInput.value === "cod_only") {
          payBox.style.display = "none";
        } else {
          payBox.style.display = "block";
          payAmountLine.textContent = tt("Advance / Online Amount to Pay: ", "ایڈوانس / آن لائن رقم: ", "需支付预付款金额: ") + money(onlineTotal);
        }
      }
      validateFields();
    }

    modal.querySelectorAll(".rc-del-card").forEach(card => {
      card.onclick = () => {
        modal.querySelectorAll(".rc-del-card").forEach(c => {
          c.classList.remove("active");
          const d = c.querySelector(".rc-del-dot");
          if (d) d.textContent = "";
        });
        card.classList.add("active");
        const dot = card.querySelector(".rc-del-dot");
        if (dot) dot.textContent = "✓";
        delInput.value = card.dataset.delVal;
        refreshUI();
      };
    });

    modal.querySelectorAll(".rc-pay-card").forEach(card => {
      card.onclick = () => {
        modal.querySelectorAll(".rc-pay-card").forEach(c => c.classList.remove("active"));
        card.classList.add("active");
        payInput.value = card.dataset.rcPay;
        refreshUI();
      };
    });

    modal.querySelectorAll(".rc-ch-tab").forEach(tab => {
      tab.onclick = () => {
        const chId = tab.dataset.rcCh;
        const chObj = channels.find(x => x.id === chId);
        modal.querySelectorAll(".rc-ch-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        modal.querySelectorAll(".rc-ch-panel").forEach(p => {
          p.style.display = p.dataset.rcChPanel === chId ? "block" : "none";
        });
        if (chObj) payChannelInput.value = chObj.name;
      };
    });

    modal.querySelector("#rcQtyMinus").onclick = () => {
      const v = Math.max(0.5, (parseFloat(qtyInput.value || 1) || 1) - 0.5);
      qtyInput.value = v;
      refreshUI();
    };
    modal.querySelector("#rcQtyPlus").onclick = () => {
      const v = (parseFloat(qtyInput.value || 1) || 1) + 0.5;
      qtyInput.value = v;
      refreshUI();
    };
    qtyInput.oninput = refreshUI;
    qtyInput.onchange = refreshUI;
    refreshUI();

    modal.querySelectorAll("[data-copy-val]").forEach(b => {
      b.onclick = () => {
        const v = b.dataset.copyVal || "";
        if (navigator.clipboard) navigator.clipboard.writeText(v);
        b.textContent = tt("Copied ✓", "کاپی ✓", "已复制 ✓");
        setTimeout(() => { b.textContent = tt("Copy", "کاپی", "复制"); }, 1200);
      };
    });

    async function loadTesseract() {
      if (window.Tesseract) return;
      await new Promise((resolve, reject) => {
        const sc = document.createElement("script");
        sc.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
        sc.onload = resolve;
        sc.onerror = reject;
        document.head.appendChild(sc);
      });
    }

    async function compressSlipForUpload(file) {
      return new Promise((resolve) => {
        try {
          const img = new Image();
          const reader = new FileReader();
          reader.onload = (e) => {
            img.onload = () => {
              const maxW = 800;
              const scale = Math.min(1, maxW / img.width);
              const w = Math.round(img.width * scale);
              const h = Math.round(img.height * scale);
              const canvas = document.createElement("canvas");
              canvas.width = w;
              canvas.height = h;
              canvas.getContext("2d").drawImage(img, 0, 0, w, h);
              canvas.toBlob((blob) => {
                if (!blob) { resolve(file); return; }
                resolve(new File([blob], "slip.jpg", { type: "image/jpeg" }));
              }, "image/jpeg", 0.55);
            };
            img.onerror = () => resolve(file);
            img.src = e.target.result;
          };
          reader.onerror = () => resolve(file);
          reader.readAsDataURL(file);
        } catch (e) { resolve(file); }
      });
    }

    if (slipInput) {
      slipInput.onchange = async () => {
        const f = slipInput.files && slipInput.files[0];
        const chkSlip = modal.querySelector("#chkSlip");
        if (!f) {
          slipFile = null; slipUrl = ""; lastSlipAi = null;
          slipPreview.style.display = "none";
          if (chkSlip) { chkSlip.className = "rc-chk"; chkSlip.textContent = ""; }
          return;
        }
        slipFile = f;
        slipPreview.src = URL.createObjectURL(f);
        slipPreview.style.display = "block";
        slipUrl = "";
        lastSlipAi = null;
        ocrStatus.style.color = "#f5df86";
        ocrStatus.textContent = "⏳ " + tt("Uploading & checking receipt with AI...", "رسید اپ لوڈ اور AI سے چیک ہو رہی ہے...", "正在上传并使用 AI 验证截图...");

        try {
          const compFile = await compressSlipForUpload(f);
          const fdx = new FormData();
          fdx.append("file", compFile);
          const upR = await fetch("/api/store/slip-upload", { method: "POST", body: fdx });
          const upD = await upR.json();
          if (upD && upD.ok && upD.url) {
            slipUrl = upD.url;
            lastSlipAi = upD.slipAi || null;
          }
        } catch (upErr) { console.error("slip upload:", upErr); }

        if (lastSlipAi && lastSlipAi.checked) {
          if (lastSlipAi.verdict === "FAKE_OR_UNRELATED") {
            ocrStatus.style.color = "#fca5a5";
            ocrStatus.textContent = "⚠️ " + tt("This does not look like a bank/wallet receipt. Please attach a genuine payment screenshot.", "یہ بینک یا ایزی پیسہ کی اصل رسید نہیں لگ رہی! براہ کرم اصلی رسید لگائیں۔", "这看起来不是有效的付款截图，请上传真实的银行/钱包转账截图。");
            if (chkSlip) { chkSlip.className = "rc-chk warn"; chkSlip.textContent = "⚠ Invalid Slip"; }
            return;
          }
          if (lastSlipAi.isReceipt) {
            if (lastSlipAi.tid && !tidInput.value.trim()) {
              tidInput.value = lastSlipAi.tid;
              validateFields();
            }
            ocrStatus.style.color = "#86efac";
            ocrStatus.textContent = "✅ " + tt("AI Receipt Detected: ", "رسید کی شناخت ہو گئی: ", "AI 已识别截图: ") +
              (lastSlipAi.bankOrApp || "Bank") +
              (lastSlipAi.amountPkr ? " · Rs." + lastSlipAi.amountPkr : "") +
              (lastSlipAi.tid ? " · TID: " + lastSlipAi.tid : "");
            if (chkSlip) { chkSlip.className = "rc-chk ok"; chkSlip.textContent = "✓ Receipt OK"; }
            if (tidInput.value.trim()) return;
          }
        }

        // Fallback OCR if TID still empty
        if (!tidInput.value.trim()) {
          ocrStatus.style.color = "#c8c2b2";
          ocrStatus.textContent = tt("Reading TID...", "TID پڑھی جا رہی ہے...", "正在读取交易号...");
          try {
            await loadTesseract();
            const res = await window.Tesseract.recognize(f, "eng");
            const text = (res && res.data && res.data.text) || "";
            const nums = text.match(/\b\d{8,15}\b/g) || [];
            if (nums.length) {
              tidInput.value = nums[0];
              validateFields();
              ocrStatus.style.color = "#86efac";
              ocrStatus.textContent = "✅ " + tt("TID detected: ", "TID مل گئی: ", "已识别交易号: ") + nums[0];
              if (chkSlip) { chkSlip.className = "rc-chk ok"; chkSlip.textContent = "✓ Attached"; }
            } else {
              ocrStatus.textContent = tt("Could not auto-read TID, please type manually.", "TID خود نہیں پڑھی جا سکی، براہ کرم خود لکھیں۔", "无法自动读取交易号，请手动输入。");
            }
          } catch (e) {
            ocrStatus.textContent = tt("Please type TID manually.", "براہ کرم TID خود لکھیں۔", "请手动输入交易号。");
          }
        }
      };
    }

    submitBtn.onclick = async () => {
      const msg = modal.querySelector("#rcMsg");
      const name = nameInput.value.trim();
      const phone = phoneInput.value.trim();
      const city = cityInput.value.trim();
      const address = addrInput.value.trim();
      const deliveryMethod = delInput.value;
      const overseas = isOverseasSelected();
      const qty = Math.max(0.5, parseFloat(qtyInput.value || 1) || 1);
      const paymentMode = overseas ? "overseas_quote" : payInput.value;
      const paymentChannel = overseas ? "Overseas WhatsApp Quote" : (payChannelInput ? payChannelInput.value : "");
      const paymentTid = overseas ? "SHIPPING_TBD" : (tidInput ? tidInput.value.trim() : "");

      if (!name || !phone || !address || (overseas && !city)) {
        msg.style.color = "#f87171";
        msg.textContent = overseas
          ? tt("❌ Name, WhatsApp number, Country/City and Address are required.", "❌ نام، واٹس ایپ نمبر، ملک/شہر اور پتہ لازمی ہیں۔", "❌ 姓名、WhatsApp、国家/城市和地址均为必填项。")
          : tt("❌ Name, phone and address are required.", "❌ نام، فون نمبر اور پتہ لازمی ہیں۔", "❌ 姓名、电话和地址为必填项。");
        return;
      }

      if (!overseas && paymentMode !== "cod_only" && channels.length) {
        if (!slipFile && !paymentTid) {
          msg.style.color = "#f87171";
          msg.textContent = tt("❌ Please attach payment slip or enter TID.", "❌ براہ کرم پیمنٹ کی سلپ لگائیں یا TID لکھیں۔", "❌ 请上传付款截图或填写交易号。");
          return;
        }
        if (lastSlipAi && lastSlipAi.verdict === "FAKE_OR_UNRELATED") {
          msg.style.color = "#f87171";
          msg.textContent = tt("❌ Attached image is not a valid payment receipt. Please upload your bank/wallet screenshot.", "❌ منسلک تصویر بینک کی رسید نہیں ہے۔ براہ کرم اصلی پیمنٹ سلپ لگائیں۔", "❌ 附件不是有效的付款截图。");
          return;
        }
      }

      msg.style.color = "#d4af37";
      msg.textContent = tt("Submitting order for verification...", "آرڈر تصدیق کے لیے بھیجا جا رہا ہے...", "正在提交订单...");
      submitBtn.disabled = true;

      try {
        const r = await fetch("/api/store/order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: product.id,
            variantLabel: product.variantLabel,
            qty,
            name, phone, city, address,
            deliveryMethod,
            paymentMode,
            paymentChannel,
            paymentTid,
            paymentSlip: overseas ? "" : (slipUrl || ""),
            slipAi: overseas ? null : lastSlipAi
          })
        });
        const d = await r.json();
        if (!d.ok) {
          msg.style.color = "#f87171";
          msg.textContent = "❌ " + (d.error || "Order failed");
          submitBtn.disabled = false;
          return;
        }

        try {
          const myOrders = JSON.parse(localStorage.getItem("royalMyOrders") || "[]");
          const filtered = myOrders.filter(x => x.id !== d.orderId);
          filtered.unshift({
            id: d.orderId, token: d.token || "", total: d.total,
            portalUrl: d.portalUrl, product: product.name,
            variant: product.variantLabel, qty: qty, status: d.status, at: Date.now()
          });
          localStorage.setItem("royalMyOrders", JSON.stringify(filtered.slice(0, 30)));
          localStorage.setItem("royalCustomerPhone", phone);
        } catch (e) {}

        const overseasWaText = encodeURIComponent(
          `Assalam o Alaikum! 🌍 OVERSEAS ORDER QUOTE REQUEST (#${d.orderId})\n` +
          `Product: ${product.name} (${product.variantLabel}) x${qty}\n` +
          `Product Value: ${money(d.total)} (Shipping charges NOT included yet)\n` +
          `Name: ${name}\n` +
          `Country/City: ${city}\n` +
          `Address: ${address}\n\n` +
          `Please share International Shipping Charges & Estimated Arrival Time before payment.\n` +
          `Order Status Link: ${d.portalUrl}`
        );
        const finalWaLink = overseas ? `https://wa.me/${waNumber}?text=${overseasWaText}` : d.whatsappLink;

        modal.querySelector(".rc-shell").innerHTML = `
          <div style="text-align:center;padding:8px 4px;">
            <div style="font-size:2.4rem;margin-bottom:6px;">${overseas ? "✈️" : "⏳"}</div>
            <h3 style="margin:0 0 6px;color:#f5df86;">
              ${overseas
                ? tt("Overseas Request Registered:", "اوورسیز درخواست درج ہو گئی:", "海外订单咨询已登记:")
                : tt("Order Received (Verification Pending):", "آرڈر موصول (ایڈمن تصدیق باقی):", "订单已提交 (等待管理员审核):")} #${esc(d.orderId)}
            </h3>
            <p style="font-size:.9rem;margin:6px 0;color:#4ade80;">
              ${overseas
                ? tt("Product Price:", "پروڈکٹ قیمت:", "产品价格:") + ` <b>${money(d.total)}</b> + ` + tt("Shipping (To be confirmed)", "ڈیلیوری چارجز (واٹس ایپ پر طے ہوں گے)", "运费待确认")
                : tt("Amount:", "کل رقم:", "总计:") + ` <b>${money(d.total)}</b>`}
            </p>
            <p style="font-size:.82rem;color:#d6d0c0;line-height:1.5;margin:8px 0 14px;">
              ${overseas
                ? tt("Send your request on WhatsApp below. Do NOT pay until we confirm shipping charges & arrival time.", "نیچے واٹس ایپ پر درخواست بھیجیں۔ جب تک ہم ڈیلیوری چارجز اور پہنچنے کا وقت فکس نہ کریں، پیمنٹ نہ کریں۔", "请在下方 WhatsApp 联系确认运费和到达时间后再付款。")
                : tt("Our team will verify your payment / details and confirm your order shortly. You can send your details on WhatsApp or track live status below.", "ہماری ٹیم آپ کا بیلنس/TID اور تفصیلات چیک کر کے جلد آرڈر کنفرم کرے گی۔ آپ نیچے واٹس ایپ پر میسج بھیج سکتے ہیں یا اسٹیٹس دیکھ سکتے ہیں۔", "我们将在核对付款和信息后确认您的订单。您可在下方追踪状态或联系 WhatsApp。")}
            </p>
            <div style="display:flex;flex-direction:column;gap:9px;">
              <a href="${esc(finalWaLink)}" target="_blank" rel="noopener" style="background:#25D366;color:#fff;text-align:center;padding:12px;border-radius:11px;font-weight:900;text-decoration:none;">
                💬 ${overseas ? tt("Request Shipping & Time on WhatsApp", "واٹس ایپ پر ڈیلیوری چارجز پوچھیں", "在 WhatsApp 咨询运费") : tt("Send Order / Slip on WhatsApp", "واٹس ایپ پر آرڈر / سلپ بھیجیں", "在 WhatsApp 发送")}
              </a>
              <a href="${esc(d.portalUrl)}" target="_blank" rel="noopener" style="background:linear-gradient(135deg,#e7c655,#c69626);color:#03120a;text-align:center;padding:12px;border-radius:11px;font-weight:900;text-decoration:none;">
                📦 ${tt("Track Order Status", "آرڈر کا اسٹیٹس دیکھیں", "追踪订单状态")}
              </a>
              <button type="button" id="rcDoneClose" style="background:rgba(255,255,255,0.08);color:#f4f1e9;border:1px solid rgba(212,175,55,0.35);padding:10px;border-radius:11px;font-weight:700;cursor:pointer;">
                ${tt("Close", "بند کریں", "关闭")}
              </button>
            </div>
          </div>
        `;
        const dc = modal.querySelector("#rcDoneClose");
        if (dc) dc.onclick = closeCheckout;
      } catch (e) {
        msg.style.color = "#f87171";
        msg.textContent = "❌ Network error: " + e.message;
        submitBtn.disabled = false;
      }
    };
  }
  window.openRoyalCheckout = openCheckoutModal;
  window.__royalSyncStoreSettings = function(newSettings) {
    storeCache.settings = newSettings;
  };
  
  /* =====================================================
     B) ADMIN STORE MANAGER (Products, Sections, Settings)
  ===================================================== */
  function ensureAdminFloatBtn() {
  // Floating button disabled (will move into My Orders for admin only).
}

  async function openAdminPanel() {
    const existing = document.getElementById("royalAdminPanelModal");
    if (existing) existing.remove();

    const settings = await kvGet("store_settings", storeCache.settings || {});
    const sections = await kvGet("store_sections", storeCache.sections || []);
    const products = await kvGet("store_products", storeCache.products || []);

    const modal = document.createElement("div");
    modal.id = "royalAdminPanelModal";
    modal.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.8);z-index:10000;display:flex;align-items:center;justify-content:center;padding:10px;overflow:auto;";
    modal.innerHTML = `
      <div style="background:#14161A;color:#E8E4D9;width:100%;max-width:560px;border-radius:16px;border:2px solid #D4AF37;padding:16px;max-height:94vh;overflow:auto;font-family:Arial,sans-serif;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="margin:0;color:#D4AF37;">🛠 Royal Store Admin</h3>
          <button type="button" id="raClose" style="background:#333;color:#fff;border:none;border-radius:8px;padding:6px 10px;cursor:pointer;">✕</button>
        </div>

        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
          <button type="button" data-ra-tab="products" class="ra-tab" style="background:#D4AF37;color:#111;border:none;padding:7px 10px;border-radius:8px;font-weight:800;cursor:pointer;">Products</button>
          <button type="button" data-ra-tab="sections" class="ra-tab" style="background:#333;color:#D4AF37;border:none;padding:7px 10px;border-radius:8px;font-weight:800;cursor:pointer;">Sections</button>
          <button type="button" data-ra-tab="settings" class="ra-tab" style="background:#333;color:#D4AF37;border:none;padding:7px 10px;border-radius:8px;font-weight:800;cursor:pointer;">Settings</button>
        </div>

        <div id="raBody"></div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector("#raClose").onclick = () => modal.remove();

    const body = modal.querySelector("#raBody");

    function renderProductsTab() {
      body.innerHTML = `
        <button type="button" id="raAddProd" style="background:#1E7D3A;color:#fff;border:none;padding:9px 12px;border-radius:8px;font-weight:800;margin-bottom:10px;cursor:pointer;">➕ Add New Product</button>
        <div id="raProdList"></div>
      `;
      const listEl = body.querySelector("#raProdList");
      listEl.innerHTML = products.map((p, idx) => {
        const v0 = (p.variants && p.variants[0]) || { label: "1 KG", price: 0, oldPrice: 0 };
        return `
          <div style="background:#1f2329;border:1px solid #333;border-radius:10px;padding:10px;margin-bottom:8px;">
            <div style="display:flex;justify-content:space-between;gap:8px;">
              <b style="color:#D4AF37;font-size:.9rem;">${esc(p.name)}</b>
              <span style="font-size:.75rem;color:#aaa;">${esc(p.sectionId || "")}</span>
            </div>
            <div style="font-size:.8rem;margin:4px 0;color:#ccc;">${esc(v0.label)}: <b>${money(v0.price)}</b> ${v0.oldPrice > v0.price ? `<s>${money(v0.oldPrice)}</s>` : ""}</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
              <button type="button" data-edit-prod="${idx}" style="background:#D4AF37;color:#111;border:none;padding:5px 9px;border-radius:6px;font-weight:700;cursor:pointer;">✏️ Edit</button>
              <button type="button" data-del-prod="${idx}" style="background:#9B1B30;color:#fff;border:none;padding:5px 9px;border-radius:6px;font-weight:700;cursor:pointer;">🗑 Delete</button>
            </div>
          </div>
        `;
      }).join("") || `<p style="color:#aaa;font-size:.85rem;">No products yet.</p>`;

      body.querySelector("#raAddProd").onclick = () => openProductForm(null);
      listEl.querySelectorAll("[data-edit-prod]").forEach(b => b.onclick = () => openProductForm(+b.dataset.editProd));
      listEl.querySelectorAll("[data-del-prod]").forEach(b => b.onclick = async () => {
        if (!confirm("Delete product?")) return;
        products.splice(+b.dataset.delProd, 1);
        await kvSet("store_products", products);
        renderProductsTab();
      });
    }

    function openProductForm(index) {
      const isNew = index === null || index === undefined || index === -1;
      const p = isNew ? {
        id: "prod_" + Date.now(),
        sectionId: (sections[0] && sections[0].id) || "sec_chilgoza",
        name: "", nameUr: "", desc: "", badge: "SALE", soldCount: "", image: "", pdfUrl: "",
        variants: [{ label: "1 KG", price: 7000, oldPrice: 8500 }],
        visible: true, order: products.length + 1
      } : JSON.parse(JSON.stringify(products[index]));

      const variantsStr = (p.variants || []).map(v => `${v.label}|${v.price}|${v.oldPrice || 0}`).join("\n");

      body.innerHTML = `
        <h4 style="color:#D4AF37;margin:6px 0;">${isNew ? "Add Product" : "Edit Product"}</h4>
        <label style="font-size:.78rem;">Name (EN) *</label>
        <input id="rpName" value="${esc(p.name)}" style="width:100%;padding:8px;margin:4px 0 8px;border-radius:6px;border:1px solid #444;background:#111;color:#fff;">
        <label style="font-size:.78rem;">Name (UR)</label>
        <input id="rpNameUr" value="${esc(p.nameUr || "")}" style="width:100%;padding:8px;margin:4px 0 8px;border-radius:6px;border:1px solid #444;background:#111;color:#fff;">
        <label style="font-size:.78rem;">Section</label>
        <select id="rpSection" style="width:100%;padding:8px;margin:4px 0 8px;border-radius:6px;border:1px solid #444;background:#111;color:#fff;">
          ${sections.map(s => `<option value="${esc(s.id)}" ${s.id === p.sectionId ? "selected" : ""}>${esc(s.name)}</option>`).join("")}
        </select>
        <label style="font-size:.78rem;">Description</label>
        <textarea id="rpDesc" rows="2" style="width:100%;padding:8px;margin:4px 0 8px;border-radius:6px;border:1px solid #444;background:#111;color:#fff;">${esc(p.desc || "")}</textarea>
        <label style="font-size:.78rem;">Badge (SALE / BEST SELLING / Premium)</label>
        <input id="rpBadge" value="${esc(p.badge || "")}" style="width:100%;padding:8px;margin:4px 0 8px;border-radius:6px;border:1px solid #444;background:#111;color:#fff;">
        <label style="font-size:.78rem;">Sold Count (e.g. 1250+)</label>
        <input id="rpSold" value="${esc(p.soldCount || "")}" style="width:100%;padding:8px;margin:4px 0 8px;border-radius:6px;border:1px solid #444;background:#111;color:#fff;">
        <label style="font-size:.78rem;">Image URL</label>
        <input id="rpImage" value="${esc(p.image || "")}" style="width:100%;padding:8px;margin:4px 0 4px;border-radius:6px;border:1px solid #444;background:#111;color:#fff;">
        <input id="rpFile" type="file" accept="image/*" style="margin:4px 0 8px;color:#ccc;">
        <label style="font-size:.78rem;">Variants (each line: Label|Price|OldPrice)</label>
        <textarea id="rpVariants" rows="3" style="width:100%;padding:8px;margin:4px 0 8px;border-radius:6px;border:1px solid #444;background:#111;color:#fff;">${esc(variantsStr)}</textarea>
        <div id="rpMsg" style="font-size:.8rem;margin-bottom:8px;"></div>
        <button type="button" id="rpSave" style="background:#1E7D3A;color:#fff;border:none;padding:10px 14px;border-radius:8px;font-weight:800;cursor:pointer;">Save Product</button>
        <button type="button" id="rpCancel" style="background:#444;color:#fff;border:none;padding:10px 14px;border-radius:8px;font-weight:700;cursor:pointer;margin-left:6px;">Cancel</button>
      `;

      body.querySelector("#rpCancel").onclick = renderProductsTab;
      body.querySelector("#rpSave").onclick = async () => {
        const msg = body.querySelector("#rpMsg");
        const name = body.querySelector("#rpName").value.trim();
        if (!name) { msg.textContent = "❌ Name required"; msg.style.color = "#ff6b6b"; return; }

        let img = body.querySelector("#rpImage").value.trim();
        const file = body.querySelector("#rpFile").files[0];
        if (file) {
          msg.textContent = "Uploading image..."; msg.style.color = "#D4AF37";
          const url = await uploadImage(file);
          if (!url) { msg.textContent = "❌ Upload failed"; msg.style.color = "#ff6b6b"; return; }
          img = url;
        }

        const variants = body.querySelector("#rpVariants").value.split("\n").map(line => {
          const parts = line.split("|").map(x => x.trim());
          return { label: parts[0] || "1 KG", price: Number(parts[1] || 0), oldPrice: Number(parts[2] || 0) };
        }).filter(v => v.label);

        p.name = name;
        p.nameUr = body.querySelector("#rpNameUr").value.trim();
        p.sectionId = body.querySelector("#rpSection").value;
        p.desc = body.querySelector("#rpDesc").value.trim();
        p.badge = body.querySelector("#rpBadge").value.trim();
        p.soldCount = body.querySelector("#rpSold").value.trim();
        p.image = img;
        p.variants = variants.length ? variants : [{ label: "1 KG", price: 0, oldPrice: 0 }];

        if (isNew) products.push(p); else products[index] = p;

        msg.textContent = "Saving..."; msg.style.color = "#D4AF37";
        const ok = await kvSet("store_products", products);
        if (ok) {
          msg.textContent = "✅ Saved! Reloading store...";
          setTimeout(() => window.location.reload(), 800);
        } else {
          msg.textContent = "❌ Save failed";
          msg.style.color = "#ff6b6b";
        }
      };
    }

    function renderSectionsTab() {
      body.innerHTML = `
        <button type="button" id="raAddSec" style="background:#1E7D3A;color:#fff;border:none;padding:9px 12px;border-radius:8px;font-weight:800;margin-bottom:10px;cursor:pointer;">➕ Add New Section</button>
        <div id="raSecList"></div>
      `;
      const listEl = body.querySelector("#raSecList");
      listEl.innerHTML = sections.map((s, i) => `
        <div style="background:#1f2329;border:1px solid #333;border-radius:10px;padding:10px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;">
          <div>
            <b style="color:#D4AF37;">${esc(s.name)}</b>
            <div style="font-size:.72rem;color:#aaa;">ID: ${esc(s.id)} · Order: ${esc(s.order || i + 1)}</div>
          </div>
          <div>
            <button type="button" data-del-sec="${i}" style="background:#9B1B30;color:#fff;border:none;padding:5px 9px;border-radius:6px;cursor:pointer;">🗑</button>
          </div>
        </div>
      `).join("");
      listEl.querySelectorAll("[data-del-sec]").forEach(b => b.onclick = async () => {
        if (!confirm("Delete section?")) return;
        sections.splice(+b.dataset.delSec, 1);
        await kvSet("store_sections", sections);
        renderSectionsTab();
      });
      body.querySelector("#raAddSec").onclick = async () => {
        const name = prompt("Section Name (e.g. Shilajit, Dry Fruits, Gift Boxes):");
        if (!name) return;
        const id = "sec_" + name.toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 20) + "_" + Date.now().toString(36).slice(-3);
        sections.push({ id, name, nameUr: "", badge: "New", banner: "", visible: true, order: sections.length + 1 });
        await kvSet("store_sections", sections);
        renderSectionsTab();
      };
    }

    function renderSettingsTab() {
      const th = settings.theme || {};
      const advVal = (settings.advanceAmount !== undefined && settings.advanceAmount !== null) ? Number(settings.advanceAmount) : 0;
      const discVal = (settings.onlineDiscount !== undefined && settings.onlineDiscount !== null) ? Number(settings.onlineDiscount) : 0;
      body.innerHTML = `
        <label style="font-size:.78rem;">Store Name</label>
        <input id="rsName" value="${esc(settings.storeName || "")}" style="width:100%;padding:8px;margin:4px 0 8px;border-radius:6px;border:1px solid #444;background:#111;color:#fff;">
        <label style="font-size:.78rem;">WhatsApp Number</label>
        <input id="rsWa" value="${esc(settings.whatsapp || "923336665688")}" style="width:100%;padding:8px;margin:4px 0 8px;border-radius:6px;border:1px solid #444;background:#111;color:#fff;">
        <label style="font-size:.78rem;">COD Advance Amount (PKR)</label>
        <input id="rsAdv" type="number" min="0" value="${advVal}" style="width:100%;padding:8px;margin:4px 0 8px;border-radius:6px;border:1px solid #444;background:#111;color:#fff;">
        <label style="font-size:.78rem;">Full Online Discount (PKR)</label>
        <input id="rsDisc" type="number" min="0" value="${discVal}" style="width:100%;padding:8px;margin:4px 0 8px;border-radius:6px;border:1px solid #444;background:#111;color:#fff;">
        <label style="font-size:.78rem;">Gold Color</label>
        <input id="rsGold" type="color" value="${esc(th.gold || "#D4AF37")}" style="width:100%;height:36px;margin:4px 0 8px;">
        <label style="font-size:.78rem;">Sale Badge Color</label>
        <input id="rsSale" type="color" value="${esc(th.sale || "#9B1B30")}" style="width:100%;height:36px;margin:4px 0 8px;">
        <div id="rsMsg" style="font-size:.8rem;margin-bottom:8px;"></div>
        <button type="button" id="rsSave" style="background:#1E7D3A;color:#fff;border:none;padding:10px 14px;border-radius:8px;font-weight:800;cursor:pointer;">Save Settings</button>
      `;
      body.querySelector("#rsSave").onclick = async () => {
        const msg = body.querySelector("#rsMsg");
        settings.storeName = body.querySelector("#rsName").value.trim();
        settings.whatsapp = body.querySelector("#rsWa").value.replace(/\D/g, "");
        const advRaw = body.querySelector("#rsAdv").value.trim();
        const discRaw = body.querySelector("#rsDisc").value.trim();
        settings.advanceAmount = advRaw === "" ? 0 : Math.max(0, Number(advRaw) || 0);
        settings.onlineDiscount = discRaw === "" ? 0 : Math.max(0, Number(discRaw) || 0);
        settings.theme = Object.assign({}, settings.theme || {}, {
          gold: body.querySelector("#rsGold").value,
          sale: body.querySelector("#rsSale").value
        });
        msg.textContent = "Saving..."; msg.style.color = "#D4AF37";
        const ok = await kvSet("store_settings", settings);
        if (ok) {
          msg.textContent = "✅ Settings saved!";
          setTimeout(() => window.location.reload(), 800);
        } else {
          msg.textContent = "❌ Failed";
          msg.style.color = "#ff6b6b";
        }
      };
    }

    modal.querySelectorAll(".ra-tab").forEach(btn => {
      btn.onclick = () => {
        modal.querySelectorAll(".ra-tab").forEach(b => {
          b.style.background = "#333"; b.style.color = "#D4AF37";
        });
        btn.style.background = "#D4AF37"; btn.style.color = "#111";
        const tab = btn.dataset.raTab;
        if (tab === "products") renderProductsTab();
        if (tab === "sections") renderSectionsTab();
        if (tab === "settings") renderSettingsTab();
      };
    });

    renderProductsTab();
  }
  window.openAdminPanel = openAdminPanel;
  // Init on DOM ready
  async function boot() {
    await loadStorePublic();
    if (isStorePage) {
      bindStoreCards();
    }
    ensureAdminFloatBtn();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

/* =========================================================
   ROYAL MAIN PAGE INLINE STORE SECTION (STEP 2B)
   Gateways کے نیچے اور Gallery سے اوپر ڈائنامک اسٹور
========================================================= */
(function initMainPageRoyalStore() {
  if (window.__royalMainStoreLoaded) return;
  window.__royalMainStoreLoaded = true;

  function esc(s) {
    if (typeof escapeHtml === "function") return escapeHtml(s);
    return String(s || "").replace(/[&<>'"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[c]));
  }
  function money(n) {
    return "Rs. " + Number(n || 0).toLocaleString("en-PK");
  }
  function isAdminNow() {
    return (typeof state !== "undefined" && state && state.admin) || sessionStorage.getItem("royalAdmin") === "1";
  }
  async function kvGetSafe(key, fallback) {
    try {
      if (typeof getFromKV === "function") {
        const v = await getFromKV(key);
        return v === null || v === undefined ? fallback : v;
      }
      const r = await fetch("/api/kv/get/" + encodeURIComponent(key));
      const d = await r.json();
      return d.ok && d.value !== null ? d.value : fallback;
    } catch (e) { return fallback; }
  }
  async function kvSetSafe(key, value) {
    try {
      if (typeof saveToKV === "function") return await saveToKV(key, value);
      const token = (typeof state !== "undefined" && state && state.token) || sessionStorage.getItem("royalAdminToken") || "";
      const r = await fetch("/api/kv/set", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
        body: JSON.stringify({ key, value })
      });
      const d = await r.json();
      return !!d.ok;
    } catch (e) { return false; }
  }
  async function uploadMediaFile(file, folder) {
    try {
      if (typeof uploadToCloudinary === "function") {
        const url = await uploadToCloudinary(file, folder || "store");
        if (url) return url;
      }
      const token = (typeof state !== "undefined" && state && state.token) || sessionStorage.getItem("royalAdminToken") || "";
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder || "store");
      const r = await fetch("/api/media/upload", {
        method: "POST",
        headers: { Authorization: "Bearer " + token },
        body: fd
      });
      const d = await r.json();
      return d.ok ? d.url : null;
    } catch (e) { return null; }
  }

  const DEFAULT_SETTINGS = {
    storeName: "Royal Chilgoza & Dry Fruits Store",
    storeNameUr: "رائل چلغوزہ اور خشک میوہ جات",
    storeNameZh: "皇家松子与干果商店",
    storeTagline: "From the wild mountains of Chilas to your doorstep — 100% Natural & Wild-Harvested.",
    storeTaglineUr: "چلاس کے جنگلات سے آپ کے دروازے تک — 100% قدرتی اور جنگلی طور پر حاصل کردہ۔",
    storeTaglineZh: "源自奇拉斯野生山林，直达您的家门 — 100% 天然野生采摘。",
    whatsapp: "923336665688",
    advanceAmount: 500,
    onlineDiscount: 200,
    theme: {
      bg: "#07140c",
      card: "#f7f3ea",
      gold: "#d4af37",
      copper: "#c87d3b",
      sale: "#9b1b30",
      fontHeading: "'Playfair Display', Georgia, serif",
      fontBody: "'Inter', Arial, sans-serif"
    }
  };

  const DEFAULT_SECTIONS = [
    { id: "sec_chilgoza", name: "Chilgoza Pine Nuts", nameUr: "چلغوزہ پائن نٹس", nameZh: "巴基斯坦松子", badge: "BEST SELLING", banner: "", visible: true, order: 1, style: {} },
    { id: "sec_shilajit", name: "Shilajit (Pure)", nameUr: "خالص سلاجیت", nameZh: "纯天然喜来芝", badge: "PREMIUM", banner: "", visible: true, order: 2, style: {} },
    { id: "sec_dryfruits", name: "Dry Fruits & Nuts", nameUr: "خشک میوہ جات", nameZh: "干果与坚果", badge: "FRESH STOCK", banner: "", visible: true, order: 3, style: {} },
    { id: "sec_gifts", name: "Gift Boxes", nameUr: "تحفہ باکسز", nameZh: "礼盒系列", badge: "TOP TRENDING", banner: "", visible: true, order: 4, style: {} }
  ];

  const DEFAULT_PRODUCTS = [
    {
      id: "prod_chilgoza_export",
      sectionId: "sec_chilgoza",
      name: "Premium Export Quality Roasted Chilgoza",
      nameUr: "پریمیم ایکسپورٹ کوالٹی روسٹڈ چلغوزہ",
      nameZh: "特级出口烘焙松子",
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
      nameZh: "传统烘焙松子",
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

  let data = { settings: null, sections: [], products: [] };

  function getLang() {
    return (typeof state !== "undefined" && state && state.lang) ? state.lang : "en";
  }
  function pickName(obj) {
    const lang = getLang();
    if (lang === "zh" && obj.nameZh) return obj.nameZh;
    if (lang === "ur" && obj.nameUr) return obj.nameUr;
    return obj.name || obj.nameUr || obj.nameZh || "";
  }
    function pickDesc(obj) {
  const lang = getLang();
  if (lang === "zh" && obj.descZh) return obj.descZh;
  if (lang === "ur" && obj.descUr) return obj.descUr;
  return obj.desc || obj.descUr || obj.descZh || "";
}
  function pickTagline(s) {
    const lang = getLang();
    if (lang === "zh" && s.storeTaglineZh) return s.storeTaglineZh;
    if (lang === "ur" && s.storeTaglineUr) return s.storeTaglineUr;
    return s.storeTagline || "";
  }
  function calcPct(price, oldPrice) {
    const p = Number(price || 0), o = Number(oldPrice || 0);
    return o > p && o > 0 ? Math.round(((o - p) / o) * 100) : 0;
  }

  function findInsertPoint() {
    const gallery = document.getElementById("galleryGrid");
    if (gallery) {
      // galleryGrid سے اوپر والا سیکشن ڈھونڈیں
      let node = gallery;
      while (node && node.parentNode && node.parentNode.id !== "mainPage") {
        node = node.parentNode;
      }
      if (node && node.parentNode) return { parent: node.parentNode, before: node };
    }
    const main = document.getElementById("mainPage");
    return { parent: main, before: null };
  }

  function ensureContainer() {
    let el = document.getElementById("royalMainStoreSection");
    if (el) return el;
    const point = findInsertPoint();
    if (!point.parent) return null;
    el = document.createElement("section");
    el.id = "royalMainStoreSection";
    el.className = "royal-store-inline-section";
    if (point.before) point.parent.insertBefore(el, point.before);
    else point.parent.appendChild(el);
    return el;
  }

  function injectStyle() {
    if (document.getElementById("royalInlineStoreStyle")) return;
    const st = document.createElement("style");
    st.id = "royalInlineStoreStyle";
    st.textContent = `
      .royal-store-inline-section {
        margin: 34px auto;
        padding: 22px 16px;
        border-radius: 20px;
        background: linear-gradient(180deg, rgba(8,24,15,0.96), rgba(5,14,9,0.98));
        border: 1px solid rgba(212,175,55,0.38);
        box-shadow: 0 18px 50px rgba(0,0,0,0.45);
        color: #e8e4d9;
      }
    .rms-head { text-align:center; margin-bottom: 18px; background: var(--rms-store-bg, #07140c); font-family: var(--rms-font-body, Arial, sans-serif); font-size: calc(1rem * var(--rms-font-scale, 1)); }
    .rms-eyebrow { color:#d4af37; letter-spacing:2px; font-size:.72rem; font-weight:700; text-transform:uppercase; }
    .rms-title { font-family: var(--heading-font, 'Playfair Display', serif); color:#d4af37; font-size: clamp(1.35rem, 4vw, 2rem); margin:6px 0 8px; }
    .rms-tagline { color: var(--rms-store-text, #cfc9ba); font-size:.88rem; max-width:680px; margin:0 auto 10px; font-family: var(--rms-font-body, Arial, sans-serif); }
    .rms-quickbar { display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin:12px 0 18px; font-family: var(--rms-font-body, Arial, sans-serif); }
    .rms-pill-btn { background:rgba(212,175,55,0.12); border:1px solid rgba(212,175,55,0.55); color:#d4af37; padding:7px 13px; border-radius:999px; font-size:.78rem; font-weight:700; cursor:pointer; text-decoration:none; }
    .rms-block { margin: 22px 0; padding:16px; border-radius:16px; background: var(--rms-store-bg, #07140c); border:1px solid rgba(212,175,55,0.22); position:relative; font-family: var(--rms-font-body, Arial, sans-serif); font-size: calc(1rem * var(--rms-font-scale, 1)); }
    .rms-block-head { display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; margin-bottom:12px; }
    .rms-block-title { color: var(--rms-gold, #d4af37); font-family: var(--rms-font, 'Playfair Display', serif); font-size:1.22rem; margin:0; }
    .rms-badge { background:var(--rms-gold, #d4af37); color:#0a1810; font-size:.65rem; font-weight:800; padding:3px 8px; border-radius:6px; margin-left:6px; vertical-align:middle; }
    .rms-grid { display:flex; gap:12px; overflow-x:auto; scroll-snap-type:x mandatory; -webkit-overflow-scrolling:touch; padding:4px 2px 10px; scrollbar-width:none; }
    .rms-grid::-webkit-scrollbar { display:none; }
    .rms-grid .rms-card { flex:0 0 78%; max-width:78%; scroll-snap-align:start; }
    .rms-card { background: var(--rms-card-bg, #f7f3ea); color:var(--rms-text-dark, #1a1a1a); border-radius:14px; overflow:hidden; border:1px solid rgba(212,175,55,0.45); display:flex; flex-direction:column; position:relative; }
    .rms-card-img { position:relative; aspect-ratio:1/1; background:radial-gradient(circle at center, rgba(212,175,55,0.18), #121418 70%); overflow:hidden; display:flex; align-items:center; justify-content:center; }
    .rms-card-img img { width:100%; height:100%; object-fit:cover; display:block; font-size:0; color:transparent; }
    .rms-sale { position:absolute; top:8px; left:8px; background: var(--rms-sale, #9b1b30); color:#fff; font-size:.66rem; font-weight:800; padding:3px 7px; border-radius:5px; }
    .rms-goldtag { position:absolute; top:8px; right:8px; background:var(--rms-gold, #d4af37); color:#111; font-size:.62rem; font-weight:800; padding:3px 7px; border-radius:5px; }
    .rms-card-body { padding:10px; display:flex; flex-direction:column; gap:5px; flex:1; background: var(--rms-card-bg, #f7f3ea); color: var(--rms-text-dark, #1a1a1a); }
    .rms-card-name { font-weight:800; font-size:.86rem; line-height:1.25; color:var(--rms-text-dark, #111); }
    .rms-card-desc { font-size:.74rem; color:var(--rms-text-dark, #555); opacity:.85; line-height:1.35; margin-top:2px; background: var(--rms-cap-bg, transparent); padding:4px 6px; border-radius:4px; }
    .rms-sold { font-size:.7rem; color:#8a5a1f; font-weight:700; }
    .rms-price-row { display:flex; align-items:baseline; gap:6px; flex-wrap:wrap; }
    .rms-price-now { font-size:1.02rem; font-weight:900; color:#0b3d1f; }
    .rms-price-old { font-size:.74rem; text-decoration:line-through; color:#8a8a8a; }
    .rms-variants { display:flex; gap:5px; flex-wrap:wrap; margin-top:2px; }
    .rms-vbtn { border:1px solid #c9c3b4; background:#fff; color:#222; padding:3px 7px; border-radius:6px; font-size:.68rem; cursor:pointer; }
    .rms-vbtn.active { background:#111; color:#d4af37; border-color:#d4af37; }
    .rms-order-btn { margin-top:auto; background:#0a1810; color:#d4af37; border:1px solid #d4af37; padding:8px; border-radius:8px; font-weight:800; font-size:.78rem; cursor:pointer; }
    .rms-admin-row { display:flex; gap:6px; justify-content:flex-end; margin-bottom:6px; }
    .rms-admin-btn { background:var(--rms-gold, #d4af37); color:#0a1810; border:none; border-radius:999px; width:30px; height:30px; font-weight:900; cursor:pointer; }
    .rms-admin-btn.danger { background:#b3263a; color:#fff; }
    .rms-create-box { border:2px dashed rgba(212,175,55,0.55); border-radius:16px; padding:22px 14px; text-align:center; color:#d4af37; cursor:pointer; margin-top:14px; background:rgba(212,175,55,0.04); }
    .rms-create-box:hover { background:rgba(212,175,55,0.1); }
    .rms-modal-bg { position:fixed; inset:0; background:rgba(0,0,0,0.82); z-index:10050; display:flex; align-items:center; justify-content:center; padding:12px; }
    .rms-modal { background:#14161a; color:#e8e4d9; width:100%; max-width:520px; max-height:92vh; overflow:auto; border-radius:16px; border:2px solid #d4af37; padding:16px; font-family:Arial,sans-serif; }
    .rms-modal label { display:block; font-size:.76rem; margin:8px 0 3px; color:#d4af37; font-weight:700; }
    .rms-modal input, .rms-modal textarea, .rms-modal select { width:100%; padding:8px; border-radius:7px; border:1px solid #444; background:#0b0c10; color:#fff; font-size:.86rem; }
    .rms-modal-actions { display:flex; gap:8px; margin-top:12px; }
    @media(min-width:720px) { .rms-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(210px, 1fr)); overflow-x:visible; } .rms-grid .rms-card { flex:initial; max-width:100%; } }
    .rms-sale, .rms-goldtag, .rms-vbtn, .rms-price-row, .rms-pill-btn { direction:ltr; unicode-bidi:isolate; }
  `;
  document.head.appendChild(st);
}

  async function loadData() {
    const isAdm = (typeof isAdmin === "function" ? isAdmin() : ((typeof state !== "undefined" && state && state.admin) || sessionStorage.getItem("royalAdmin") === "1"));
    if (!isAdm) {
      try {
        if (!window.__royalPublicStorePromise) {
          window.__royalPublicStorePromise = fetch("/api/store/public").then(r => r.json()).catch(() => null);
        }
        const d = await window.__royalPublicStorePromise;
        if (d && d.ok) {
          const settings = (d.settings && typeof d.settings === "object") ? d.settings : JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
          const sections = Array.isArray(d.sections) && d.sections.length ? d.sections : JSON.parse(JSON.stringify(DEFAULT_SECTIONS));
          const products = Array.isArray(d.products) ? d.products : JSON.parse(JSON.stringify(DEFAULT_PRODUCTS));
          const reviews = Array.isArray(d.reviews) ? d.reviews : [];
          data = { settings, sections, products, reviews };
          return data;
        }
      } catch (e) {}
    }
    let [settings, sections, products, reviews] = await Promise.all([
      kvGetSafe("store_settings", null),
      kvGetSafe("store_sections", null),
      kvGetSafe("store_products", null),
      kvGetSafe("store_reviews", [])
    ]);
    if (!settings || typeof settings !== "object") settings = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
    if (!Array.isArray(sections) || !sections.length) sections = JSON.parse(JSON.stringify(DEFAULT_SECTIONS));
    if (!Array.isArray(products)) products = JSON.parse(JSON.stringify(DEFAULT_PRODUCTS));
    if (!Array.isArray(reviews)) reviews = [];
    data = { settings, sections, products, reviews };
    return data;
  }

  function render() {
    injectStyle();
    const container = ensureContainer();
    if (!container) return;
const langCode = getLang();
const isUr = (langCode === "ur" || langCode === "ar");
container.setAttribute("dir", isUr ? "rtl" : "ltr");
const uiT = (en, ur, zh) => langCode === "ur" ? ur : (langCode === "zh" ? zh : en);
    const admin = isAdminNow();
    const s = data.settings || DEFAULT_SETTINGS;
    const th = s.theme || {};
      if (container) {
  const mode = th.mode || "dark";
  const modeDefaults = {
    dark:   { bg: "#07140c", card: "#f7f3ea", capBg: "#0b1410" },
    forest: { bg: "#0a2818", card: "#f7f3ea", capBg: "#0d3320" },
    light:  { bg: "#f6f3ea", card: "#ffffff", capBg: "#e8e2d0" }
  };
  const md = modeDefaults[mode] || modeDefaults.dark;
  const bgColor = th.bg || md.bg;
  const cardColor = th.card || md.card;
  const capBg = th.capBg || md.capBg;
  const fontBody = th.fontBody || "'Inter',Arial,sans-serif";
  const fontScale = th.fontScale || "1";

  function __contrast(hex) {
    if (!hex) return "#ffffff";
    let h = String(hex).replace("#","");
    if (h.length === 3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
    const r = parseInt(h.slice(0,2),16) || 0;
    const g = parseInt(h.slice(2,4),16) || 0;
    const b = parseInt(h.slice(4,6),16) || 0;
    const lum = (0.299*r + 0.587*g + 0.114*b) / 255;
    return lum > 0.55 ? "#1a1a1a" : "#ffffff";
  }

  const storeText = __contrast(bgColor);
  const cardText = __contrast(cardColor);

  container.style.setProperty("--rms-store-bg", bgColor);
  container.style.setProperty("--rms-card-bg", cardColor);
  container.style.setProperty("--rms-text-dark", cardText);
  container.style.setProperty("--rms-store-text", storeText);
  container.style.setProperty("--rms-cap-bg", capBg);
  container.style.setProperty("--rms-font-body", fontBody);
  container.style.setProperty("--rms-font-scale", fontScale);
  container.style.setProperty("--rms-gold", th.gold || "#d4af37");
  container.style.setProperty("--rms-sale", th.sale || "#9b1b30");
  container.style.background = bgColor;
  container.style.color = storeText;
  container.style.borderColor = "rgba(212,175,55,0.5)";
  container.style.fontFamily = fontBody;
  container.style.fontSize = "calc(1rem * " + fontScale + ")";
}
    const visibleSections = (data.sections || []).filter(x => admin || x.visible !== false).sort((a, b) => (a.order || 0) - (b.order || 0));

    const title = pickName({ name: s.storeName, nameUr: s.storeNameUr, nameZh: s.storeNameZh });
    const tagline = pickTagline(s);

    const quickBar = `
  <div class="rms-quickbar">
    <a class="rms-pill-btn" href="/store" style="background:linear-gradient(135deg,#e7c655,#c69626);color:#03120a;border-color:#e7c655;font-weight:900;line-height:1.15;padding:8px 16px;">🛍 <span style="font-size:.92rem;">Browse All Products</span><br><span style="font-size:.68rem;font-weight:600;opacity:.85;">تمام پروڈکٹس دیکھیں</span></a>
    <a class="rms-pill-btn" href="https://wa.me/${esc(s.whatsapp || "923336665688")}" target="_blank" rel="noopener">💬 ${uiT("WhatsApp Order", "واٹس ایپ آرڈر", "WhatsApp 下单")}</a>
<a class="rms-pill-btn" href="javascript:void(0)" id="rmsMyOrdersBtn">📋 ${uiT("My Orders", "میرے آرڈرز", "我的订单")}</a>
    ${admin ? `
          <button type="button" class="rms-pill-btn" id="rmsEditSettingsBtn">⚙ ${uiT("Store Theme / Settings", "اسٹور تھیم / سیٹنگز", "商店主题设置")}</button>
          <button type="button" class="rms-pill-btn" id="rmsAdminPanelBtn2" onclick="if(typeof openAdminPanel==='function') openAdminPanel();">🛠 ${uiT("Store Admin", "اسٹور ایڈمن", "商店管理")}</button>
          <button type="button" class="rms-pill-btn" id="rmsOrdersPanelBtn2">📦 ${uiT("Orders / CODSaver", "آرڈرز / CODSaver", "订单 / CODSaver")}</button>
        ` : ""}
  </div>
`;

    const sectionsHtml = visibleSections.map((sec, secIdx) => {
      const secStyle = sec.style || {};
      const blockStyle = [
        secStyle.bg ? `background:${secStyle.bg};` : "",
        secStyle.gold ? `--rms-gold:${secStyle.gold};` : `--rms-gold:${th.gold || "#d4af37"};`,
        secStyle.cardBg ? `--rms-card-bg:${secStyle.cardBg};` : "",
        secStyle.sale ? `--rms-sale:${secStyle.sale};` : "",
        secStyle.font ? `--rms-font:${secStyle.font};` : ""
      ].join(" ");

      const prods = (data.products || [])
  .filter(p => p.sectionId === sec.id && (admin || p.visible !== false))
  .sort((a, b) => (a.order || 0) - (b.order || 0));
if (!admin && prods.length === 0) return "";

      const adminSecBtns = admin ? `
  <div class="rms-admin-row">
    ${sec.visible === false ? `<span style="font-size:.62rem;background:#555;color:#fff;padding:2px 6px;border-radius:5px;margin-right:4px;">🌫 HIDDEN</span>` : ""}
    <button type="button" class="rms-admin-btn" data-rms-toggle-sec="${esc(sec.id)}" title="Hide/Show">${sec.visible === false ? "🌫" : "👁"}</button>
    <button type="button" class="rms-admin-btn" data-rms-edit-sec="${esc(sec.id)}" title="Edit Section">✏️</button>
    <button type="button" class="rms-admin-btn" data-rms-up-sec="${esc(sec.id)}" title="Move Up">⬆</button>
    <button type="button" class="rms-admin-btn" data-rms-down-sec="${esc(sec.id)}" title="Move Down">⬇</button>
    <button type="button" class="rms-admin-btn danger" data-rms-del-sec="${esc(sec.id)}" title="Delete Section">🗑</button>
  </div>
` : "";

      const cardsHtml = prods.map(p => {
        const vars = Array.isArray(p.variants) && p.variants.length ? p.variants : [{ label: "1 KG", price: 0, oldPrice: 0 }];
        const v0 = vars[0];
        const pct = calcPct(v0.price, v0.oldPrice);
        const vButtons = vars.map((v, i) => `
          <button type="button" class="rms-vbtn ${i === 0 ? "active" : ""}"
            data-rms-vlabel="${esc(v.label)}"
            data-rms-vprice="${Number(v.price || 0)}"
            data-rms-vold="${Number(v.oldPrice || 0)}">${esc(v.label)}</button>
        `).join("");

        const adminProdBtns = admin ? `
  <div class="rms-admin-row">
    <button type="button" class="rms-admin-btn" data-rms-toggle-prod="${esc(p.id)}" title="Hide/Show">${p.visible === false ? "🌫" : "👁"}</button>
    <button type="button" class="rms-admin-btn" data-rms-edit-prod="${esc(p.id)}" title="Edit Product">✏️</button>
    <button type="button" class="rms-admin-btn" data-rms-up-prod="${esc(p.id)}" title="Move Up">⬆</button>
    <button type="button" class="rms-admin-btn" data-rms-down-prod="${esc(p.id)}" title="Move Down">⬇</button>
    <button type="button" class="rms-admin-btn danger" data-rms-del-prod="${esc(p.id)}" title="Delete Product">🗑</button>
  </div>
` : "";

        return `
          <article class="rms-card" data-rms-product-id="${esc(p.id)}">
            ${adminProdBtns}
            <div class="rms-card-img" onclick="window.location.href='/store'" style="cursor:pointer;">
              ${pct > 0 ? `<span class="rms-sale">${pct}% OFF</span>` : ""}
              ${p.badge ? `<span class="rms-goldtag">${esc(p.badge)}</span>` : ""}
              ${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy" onerror="this.remove()">` : ""}
            </div>
               <div class="rms-card-body">
      <div class="rms-card-name">${esc(pickName(p))}</div>
      ${pickDesc(p) ? `<div class="rms-card-desc" dir="auto">${esc(pickDesc(p))}</div>` : ""}
      ${p.soldCount ? `<div class="rms-sold">🔥 <span dir="ltr">${esc(p.soldCount)}</span> ${uiT("Units Sold", "یونٹ فروخت", "已售")}</div>` : ""}
      <div class="rms-price-row">
        <span class="rms-price-now" data-rms-price-now>${money(v0.price)}</span>
        ${v0.oldPrice > v0.price ? `<span class="rms-price-old" data-rms-price-old>${money(v0.oldPrice)}</span>` : `<span class="rms-price-old" style="display:none;" data-rms-price-old></span>`}
      </div>
      <div class="rms-variants">${vButtons}</div>
      <button type="button" class="rms-order-btn" data-rms-order>${uiT("Order Now (COD)", "ابھی آرڈر کریں (COD)", "立即下单 (COD)")}</button>
    </div>
  </article>
`;
      }).join("");

      const createProdBox = admin ? `
        <div class="rms-create-box" data-rms-add-prod="${esc(sec.id)}">
          <div style="font-size:1.4rem;">➕</div>
          <b>${uiT("Add New Product to", "نیا پروڈکٹ شامل کریں:", "添加新产品到")} ${esc(pickName(sec))}</b>
        </div>
      ` : "";

      return `
        <div class="rms-block" data-rms-section-id="${esc(sec.id)}" style="${blockStyle}">
          ${adminSecBtns}
          <div class="rms-block-head">
            <h3 class="rms-block-title">${esc(pickName(sec))} ${sec.badge ? `<span class="rms-badge">${esc(sec.badge)}</span>` : ""}</h3>
          </div>
          <div class="rms-grid">${cardsHtml || (admin ? "" : `<p style="color:#999;font-size:.85rem;">${uiT("Products coming soon.", "پروڈکٹس جلد آ رہی ہیں۔", "产品即将上架。")}</p>`)}</div>
          ${createProdBox}
        </div>
      `;
    }).join("");

    const createSectionBox = admin ? `
  <div class="rms-create-box" id="rmsAddSectionBox">
    <div style="font-size:1.6rem;">➕</div>
    <b>${uiT("Create New Store Section", "نیا اسٹور سیکشن بنائیں", "新建商店分区")}</b>
    <div style="font-size:.78rem;opacity:.85;margin-top:4px;">${uiT("Chilgoza • Shilajit • Dry Fruits • Gift Boxes", "چلغوزہ • سلاجیت • خشک میوہ جات • گفٹ باکسز", "松子 • 喜来芝 • 干果 • 礼盒")}</div>
  </div>
` : "";

    container.innerHTML = `
      <div class="rms-head">
        <div class="rms-eyebrow">ROYAL DRY FRUITS &amp; NUTS STORE</div>
        <h2 class="rms-title">${esc(title)}</h2>
        <p class="rms-tagline">${esc(tagline)}</p>
        ${quickBar}
      </div>
      ${sectionsHtml}
      ${createSectionBox}
    `;

    bindEvents(container, admin);
  }

  function bindEvents(root, admin) {
    // Variant pills + Order button
    root.querySelectorAll(".rms-vbtn").forEach(btn => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".rms-card");
        if (!card) return;
        card.querySelectorAll(".rms-vbtn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const price = Number(btn.dataset.rmsVprice || 0);
        const oldPrice = Number(btn.dataset.rmsVold || 0);
        const nowEl = card.querySelector("[data-rms-price-now]");
        const oldEl = card.querySelector("[data-rms-price-old]");
        const saleEl = card.querySelector(".rms-sale");
        if (nowEl) nowEl.textContent = money(price);
        if (oldEl) {
          oldEl.textContent = money(oldPrice);
          oldEl.style.display = oldPrice > price ? "inline" : "none";
        }
        if (saleEl) {
          const pct = calcPct(price, oldPrice);
          saleEl.textContent = pct > 0 ? pct + "% OFF" : "";
          saleEl.style.display = pct > 0 ? "inline-block" : "none";
        }
      });
    });

    root.querySelectorAll("[data-rms-order]").forEach(btn => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".rms-card");
        const pid = card.dataset.rmsProductId;
        const prod = (data.products || []).find(p => p.id === pid);
        if (!prod) return;
        const activeV = card.querySelector(".rms-vbtn.active") || card.querySelector(".rms-vbtn");
        const variantLabel = activeV ? activeV.dataset.rmsVlabel : (prod.variants[0] ? prod.variants[0].label : "1 KG");
        const price = activeV ? Number(activeV.dataset.rmsVprice || 0) : 0;
        const oldPrice = activeV ? Number(activeV.dataset.rmsVold || 0) : 0;
        const payload = {
          id: prod.id,
          name: pickName(prod),
          image: prod.image || "",
          variantLabel,
          price,
          oldPrice,
            onlinePrice: activeV ? Number(activeV.onlinePrice || 0) : 0,
          qty: 1
        };
        if (typeof window.openRoyalCheckout === "function") {
          window.openRoyalCheckout(payload);
        } else if (typeof window.openCheckoutModal === "function") {
          window.openCheckoutModal(payload);
        } else {
          // Fallback: redirect to /store
          window.location.href = "/store";
        }
      });
    });
      
    if (!admin) return;
    const addSec = root.querySelector("#rmsAddSectionBox");
    if (addSec) addSec.onclick = () => openSectionModal(null);

    root.querySelectorAll("[data-rms-add-prod]").forEach(el => {
      el.onclick = () => openProductModal(null, el.dataset.rmsAddProd);
    });
    root.querySelectorAll("[data-rms-toggle-sec]").forEach(b => {
  b.onclick = async (e) => {
    e.stopPropagation();
    const id = b.dataset.rmsToggleSec;
    const sec = data.sections.find(x => x.id === id);
    if (!sec) return;
    sec.visible = (sec.visible === false) ? true : false;
    await kvSetSafe("store_sections", data.sections);
    render();
  };
});

root.querySelectorAll("[data-rms-toggle-prod]").forEach(b => {
  b.onclick = async (e) => {
    e.stopPropagation();
    const id = b.dataset.rmsToggleProd;
    const p = data.products.find(x => x.id === id);
    if (!p) return;
    p.visible = (p.visible === false) ? true : false;
    await kvSetSafe("store_products", data.products);
    render();
  };
});
    root.querySelectorAll("[data-rms-edit-sec]").forEach(b => {
      b.onclick = () => openSectionModal(b.dataset.rmsEditSec);
    });
    root.querySelectorAll("[data-rms-del-sec]").forEach(b => {
      b.onclick = async () => {
        const id = b.dataset.rmsDelSec;
        const secObj = data.sections.find(x => x.id === id);
        if (!confirm("Delete this store section and its banner from Cloudinary?")) return;
        if (secObj && secObj.banner) await window.destroyCloudinaryUrl(secObj.banner);
        data.sections = data.sections.filter(x => x.id !== id);
        await kvSetSafe("store_sections", data.sections);
        window.royalToast("🗑️ اسٹور سیکشن مستقل ڈیلیٹ ہو گیا!", "success");
        render();
      };
    });
    root.querySelectorAll("[data-rms-up-sec]").forEach(b => {
      b.onclick = async () => {
        const id = b.dataset.rmsUpSec;
        const arr = data.sections.filter(x => x.visible !== false).sort((a, c) => (a.order || 0) - (c.order || 0));
        const i = arr.findIndex(x => x.id === id);
        if (i <= 0) return;
        [arr[i - 1].order, arr[i].order] = [arr[i].order, arr[i - 1].order];
        data.sections.sort((a, c) => (a.order || 0) - (c.order || 0));
        await kvSetSafe("store_sections", data.sections);
        render();
      };
    });
    root.querySelectorAll("[data-rms-down-sec]").forEach(b => {
      b.onclick = async () => {
        const id = b.dataset.rmsDownSec;
        const arr = data.sections.filter(x => x.visible !== false).sort((a, c) => (a.order || 0) - (c.order || 0));
        const i = arr.findIndex(x => x.id === id);
        if (i < 0 || i >= arr.length - 1) return;
        [arr[i + 1].order, arr[i].order] = [arr[i].order, arr[i + 1].order];
        data.sections.sort((a, c) => (a.order || 0) - (c.order || 0));
        await kvSetSafe("store_sections", data.sections);
        render();
      };
    });

    root.querySelectorAll("[data-rms-edit-prod]").forEach(b => {
      b.onclick = () => openProductModal(b.dataset.rmsEditProd, null);
    });
    root.querySelectorAll("[data-rms-del-prod]").forEach(b => {
      b.onclick = async () => {
        const id = b.dataset.rmsDelProd;
        const prodObj = data.products.find(x => x.id === id);
        if (!confirm("Delete this product and its image from Cloudinary?")) return;
        if (prodObj && prodObj.image) await window.destroyCloudinaryUrl(prodObj.image);
        data.products = data.products.filter(x => x.id !== id);
        await kvSetSafe("store_products", data.products);
        window.royalToast("🗑️ پروڈکٹ اور تصویر کلاؤڈنری سے مستقل ڈیلیٹ ہو گئیں!", "success");
        render();
      };
    });
    root.querySelectorAll("[data-rms-up-prod]").forEach(b => {
      b.onclick = async () => {
        const id = b.dataset.rmsUpProd;
        const p = data.products.find(x => x.id === id);
        if (!p) return;
        const same = data.products.filter(x => x.sectionId === p.sectionId).sort((a, c) => (a.order || 0) - (c.order || 0));
        const i = same.findIndex(x => x.id === id);
        if (i <= 0) return;
        [same[i - 1].order, same[i].order] = [same[i].order, same[i - 1].order];
        await kvSetSafe("store_products", data.products);
        render();
      };
    });
    root.querySelectorAll("[data-rms-down-prod]").forEach(b => {
      b.onclick = async () => {
        const id = b.dataset.rmsDownProd;
        const p = data.products.find(x => x.id === id);
        if (!p) return;
        const same = data.products.filter(x => x.sectionId === p.sectionId).sort((a, c) => (a.order || 0) - (c.order || 0));
        const i = same.findIndex(x => x.id === id);
        if (i < 0 || i >= same.length - 1) return;
        [same[i + 1].order, same[i].order] = [same[i].order, same[i + 1].order];
        await kvSetSafe("store_products", data.products);
        render();
      };
    });

    const setBtn = root.querySelector("#rmsEditSettingsBtn");
if (setBtn) setBtn.onclick = openSettingsModal;
const adminBtn2 = root.querySelector("#rmsAdminPanelBtn2");
if (adminBtn2) adminBtn2.onclick = () => { if (typeof openAdminPanel === "function") openAdminPanel(); };
const ordersBtn2 = root.querySelector("#rmsOrdersPanelBtn2");
if (ordersBtn2) ordersBtn2.onclick = () => { if (typeof window.openOrdersPanel === "function") window.openOrdersPanel(); };
const myOrdBtn = root.querySelector("#rmsMyOrdersBtn");
if (myOrdBtn) myOrdBtn.onclick = (e) => { e.preventDefault(); if (typeof window.openMyOrdersModal === "function") window.openMyOrdersModal(); };
  }

  function openModal(html, onMount) {
    const old = document.getElementById("rmsModalBg");
    if (old) old.remove();
    const bg = document.createElement("div");
    bg.id = "rmsModalBg";
    bg.className = "rms-modal-bg";
    bg.innerHTML = `<div class="rms-modal">${html}</div>`;
    document.body.appendChild(bg);
    bg.addEventListener("click", e => { if (e.target === bg) bg.remove(); });
    if (onMount) onMount(bg);
    return bg;
  }

  function ensurePaymentAccountsList(s) {
    if (Array.isArray(s.paymentAccounts) && s.paymentAccounts.length > 0) return s.paymentAccounts;
    const pay = s.payments || {};
    const list = [
      {
        id: "acc_meezan",
        name: "Meezan Bank",
        badge: "Business Account",
        title: String(pay.bankTitle || "MARKHOR PINE NUTS TRADERS").trim(),
        account: "98480105697692",
        iban: String(pay.bankIban || "PK84MEZN0098480105697692").trim(),
        branch: "Chilas Branch",
        logo: "",
        qr: "",
        visible: true
      },
      {
        id: "acc_easypaisa",
        name: "EasyPaisa",
        badge: "Mobile Wallet",
        title: String(pay.walletTitle || "SYED AZEEM SHAH").trim(),
        account: String(pay.easypaisa || "03336665688").trim(),
        iban: "PK11TMFB0000000031479937",
        branch: "",
        logo: "",
        qr: String(pay.raastQrUrl || "").trim(),
        visible: true
      }
    ];
    if (pay.jazzcash) {
      list.push({
        id: "acc_jazzcash",
        name: "JazzCash",
        badge: "Mobile Wallet",
        title: String(pay.walletTitle || "SYED AZEEM SHAH").trim(),
        account: String(pay.jazzcash).trim(),
        iban: "",
        branch: "",
        logo: "",
        qr: "",
        visible: true
      });
    }
    if (pay.sadapay) {
      list.push({
        id: "acc_sadapay",
        name: "SadaPay",
        badge: "Digital Bank",
        title: String(pay.walletTitle || "SYED AZEEM SHAH").trim(),
        account: String(pay.sadapay).trim(),
        iban: "",
        branch: "",
        logo: "",
        qr: "",
        visible: true
      });
    }
    s.paymentAccounts = list;
    return list;
  }

  function openAccountEditorModal(s, idx) {
    const list = ensurePaymentAccountsList(s);
    const isNew = idx < 0 || idx >= list.length;
    const acc = isNew ? {
      id: "acc_" + Date.now().toString(36),
      name: "",
      badge: "Business Account",
      title: "",
      account: "",
      iban: "",
      branch: "",
      logo: "",
      qr: "",
      visible: true
    } : JSON.parse(JSON.stringify(list[idx]));

    openModal(`
      <h3 style="margin:0 0 8px;color:#d4af37;">${isNew ? "➕ Add New Bank / Wallet Account" : "✏️ Edit Payment Account"}</h3>
      <label>Bank / Wallet Name * (e.g. Meezan Bank, EasyPaisa, Royal Store)</label>
      <input id="paName" value="${esc(acc.name || "")}" placeholder="e.g. Meezan Bank / EasyPaisa">

      <label>Badge / Label (e.g. Business Account, Official Wallet)</label>
      <input id="paBadge" value="${esc(acc.badge || "")}" placeholder="e.g. Business Account">

      <label>Account Title / Holder Name *</label>
      <input id="paTitle" value="${esc(acc.title || "")}" placeholder="e.g. ROYAL CHILGHOZA / SYED AZEEM SHAH">

      <label>Account / Mobile Number *</label>
      <input id="paAccount" dir="ltr" value="${esc(acc.account || "")}" placeholder="03XXXXXXXXX or Bank Acc No">

      <label>IBAN / Raast ID (Optional)</label>
      <input id="paIban" dir="ltr" value="${esc(acc.iban || "")}" placeholder="PK00XXXX0000000000000000">

      <label>Branch / Short Note (Optional)</label>
      <input id="paBranch" value="${esc(acc.branch || "")}" placeholder="e.g. Chilas Branch">

      <label>🏦 Upload Bank / Wallet Logo (Cloudinary)</label>
      <input type="file" id="paLogoFile" accept="image/*">
      ${acc.logo ? `<img src="${esc(acc.logo)}" style="width:48px;height:48px;object-fit:contain;border-radius:8px;border:1px solid #d4af37;background:#fff;margin-top:6px;">` : ""}
      <label>OR Paste Logo URL (Optional)</label>
      <input id="paLogoUrl" dir="ltr" value="${esc(acc.logo || "")}" placeholder="https://...">

      <label>📲 Upload QR Code Image (Cloudinary)</label>
      <input type="file" id="paQrFile" accept="image/*">
      ${acc.qr ? `<img src="${esc(acc.qr)}" style="width:90px;height:90px;object-fit:contain;border-radius:8px;border:1px solid #d4af37;background:#fff;margin-top:6px;">` : ""}
      <label>OR Paste QR Image URL (Leave blank for Auto-QR)</label>
      <input id="paQrUrl" dir="ltr" value="${esc(acc.qr || "")}" placeholder="https://...">

      <div id="paMsg" style="font-size:.8rem;margin-top:8px;font-weight:700;"></div>
      <div class="rms-modal-actions">
        <button type="button" id="paSave" style="flex:1;background:#1e7d3a;color:#fff;border:none;padding:10px;border-radius:8px;font-weight:800;cursor:pointer;">Save Account</button>
        <button type="button" id="paBack" style="background:#444;color:#fff;border:none;padding:10px 14px;border-radius:8px;cursor:pointer;">Back</button>
      </div>
    `, bg => {
      bg.querySelector("#paBack").onclick = () => openPaymentAccountsModal(s);
      bg.querySelector("#paSave").onclick = async () => {
        const msg = bg.querySelector("#paMsg");
        const name = bg.querySelector("#paName").value.trim();
        const title = bg.querySelector("#paTitle").value.trim();
        const account = bg.querySelector("#paAccount").value.trim();
        const iban = bg.querySelector("#paIban").value.trim();

        if (!name || (!account && !iban)) {
          msg.style.color = "#f87171";
          msg.textContent = "❌ Account Name اور Account/IBAN نمبر لازمی ہیں۔";
          return;
        }

        let logo = bg.querySelector("#paLogoUrl").value.trim();
        const logoFile = bg.querySelector("#paLogoFile").files[0];
        if (logoFile) {
          msg.style.color = "#d4af37";
          msg.textContent = "⏳ Uploading Bank Logo to Cloudinary...";
          const logoUploaded = await uploadMediaFile(logoFile, "store_logos");
          if (!logoUploaded) {
            msg.style.color = "#f87171";
            msg.textContent = "❌ Logo upload failed!";
            return;
          }
          logo = logoUploaded;
        }

        let qr = bg.querySelector("#paQrUrl").value.trim();
        const file = bg.querySelector("#paQrFile").files[0];
        if (file) {
          msg.style.color = "#d4af37";
          msg.textContent = "⏳ Uploading QR to Cloudinary...";
          const url = await uploadMediaFile(file, "store_qr");
          if (!url) {
            msg.style.color = "#f87171";
            msg.textContent = "❌ QR upload failed!";
            return;
          }
          qr = url;
        }

        const oldAccLogo = !isNew ? (list[idx].logo || "") : "";
        const oldAccQr = !isNew ? (list[idx].qr || "") : "";
        acc.name = name;
        acc.badge = bg.querySelector("#paBadge").value.trim();
        acc.title = title;
        acc.account = account;
        acc.iban = iban;
        acc.branch = bg.querySelector("#paBranch").value.trim();
        acc.logo = logo;
        acc.qr = qr;

        if (isNew) list.push(acc);
        else list[idx] = acc;

        s.paymentAccounts = list;
        msg.style.color = "#d4af37";
        msg.textContent = "⏳ Saving...";
        await kvSetSafe("store_settings", s);
        if (oldAccLogo && oldAccLogo !== logo) window.destroyCloudinaryUrl(oldAccLogo);
        if (oldAccQr && oldAccQr !== qr) window.destroyCloudinaryUrl(oldAccQr);
        if (typeof window.__royalSyncStoreSettings === "function") window.__royalSyncStoreSettings(s);
        window.royalToast("✅ بینک اکاؤنٹ اور لوگو محفوظ ہو گئے!", "success");
        render();
        openPaymentAccountsModal(s);
      };
    });
  }

  function openPaymentAccountsModal(settingsObj) {
    const s = settingsObj || data.settings || DEFAULT_SETTINGS;
    const list = ensurePaymentAccountsList(s);

    const rowsHtml = list.length ? list.map((acc, i) => `
      <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(212,175,55,0.35);border-radius:12px;padding:10px;margin-bottom:8px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
          <div style="display:flex;gap:8px;align-items:flex-start;">
            ${acc.logo ? `<img src="${esc(acc.logo)}" style="width:36px;height:36px;border-radius:8px;background:#fff;object-fit:contain;border:1px solid #d4af37;flex-shrink:0;">` : `<div style="width:36px;height:36px;border-radius:8px;background:rgba(212,175,55,0.15);border:1px solid rgba(212,175,55,0.4);display:flex;align-items:center;justify-content:center;font-size:1.1rem;flex-shrink:0;">🏦</div>`}
            <div>
              <b style="color:#d4af37;font-size:.95rem;">${esc(acc.name)}</b>
              <span style="font-size:.66rem;padding:2px 6px;border-radius:6px;margin-left:6px;background:${acc.visible !== false ? "#166534" : "#555"};color:#fff;">
                ${acc.visible !== false ? "👁 LIVE" : "🌫 HIDDEN"}
              </span>
              <div style="font-size:.78rem;color:#ccc;margin-top:2px;">${esc(acc.title || "")}</div>
              <div style="font-size:.8rem;color:#fff;font-weight:700;margin-top:2px;" dir="ltr">${esc(acc.account || "")}</div>
              ${acc.iban ? `<div style="font-size:.72rem;color:#aaa;" dir="ltr">${esc(acc.iban)}</div>` : ""}
            </div>
          </div>
          ${acc.qr ? `<img src="${esc(acc.qr)}" style="width:46px;height:46px;border-radius:6px;background:#fff;object-fit:contain;flex-shrink:0;">` : `<span style="font-size:.68rem;color:#aaa;border:1px dashed #555;padding:4px 6px;border-radius:6px;flex-shrink:0;">Auto QR</span>`}
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">
          <button type="button" data-pa-edit="${i}" style="background:#d4af37;color:#111;border:none;padding:5px 9px;border-radius:6px;font-weight:800;font-size:.75rem;cursor:pointer;">✏️ Edit / Logo / QR</button>
          <button type="button" data-pa-vis="${i}" style="background:#2b313c;color:#fff;border:none;padding:5px 9px;border-radius:6px;font-weight:700;font-size:.75rem;cursor:pointer;">${acc.visible !== false ? "🌫 Hide" : "👁 Show"}</button>
          ${i > 0 ? `<button type="button" data-pa-up="${i}" style="background:#2b313c;color:#fff;border:none;padding:5px 9px;border-radius:6px;font-weight:700;font-size:.75rem;cursor:pointer;">⬆</button>` : ""}
          ${i < list.length - 1 ? `<button type="button" data-pa-down="${i}" style="background:#2b313c;color:#fff;border:none;padding:5px 9px;border-radius:6px;font-weight:700;font-size:.75rem;cursor:pointer;">⬇</button>` : ""}
          <button type="button" data-pa-del="${i}" style="background:#9b1b30;color:#fff;border:none;padding:5px 9px;border-radius:6px;font-weight:700;font-size:.75rem;cursor:pointer;">🗑 Delete</button>
        </div>
      </div>
    `).join("") : `<p style="color:#aaa;font-size:.85rem;">No accounts added yet.</p>`;

    openModal(`
      <h3 style="margin:0 0 8px;color:#d4af37;">💳 Manage Payment Accounts, Logos &amp; QR</h3>
      <p style="font-size:.76rem;color:#ccc;margin:0 0 10px;">Add unlimited Bank / EasyPaisa / JazzCash accounts, upload Bank Logos &amp; QR codes anytime without coding.</p>
      <button type="button" id="paAddNew" style="width:100%;background:#1e7d3a;color:#fff;border:none;padding:10px;border-radius:10px;font-weight:800;margin-bottom:10px;cursor:pointer;">➕ Add New Bank / Wallet Account</button>
      <div style="display:flex;flex-direction:column;gap:4px;">${rowsHtml}</div>
      <div class="rms-modal-actions">
        <button type="button" id="paBackSettings" style="flex:1;background:#333;color:#d4af37;border:1px solid #d4af37;padding:9px;border-radius:8px;font-weight:800;cursor:pointer;">← Back to Settings</button>
        <button type="button" onclick="document.getElementById('rmsModalBg').remove()" style="background:#444;color:#fff;border:none;padding:9px 14px;border-radius:8px;cursor:pointer;">Close</button>
      </div>
    `, bg => {
      bg.querySelector("#paAddNew").onclick = () => openAccountEditorModal(s, -1);
      bg.querySelector("#paBackSettings").onclick = openSettingsModal;

      bg.querySelectorAll("[data-pa-edit]").forEach(b => {
        b.onclick = () => openAccountEditorModal(s, +b.dataset.paEdit);
      });
      bg.querySelectorAll("[data-pa-vis]").forEach(b => {
        b.onclick = async () => {
          const i = +b.dataset.paVis;
          list[i].visible = (list[i].visible === false) ? true : false;
          s.paymentAccounts = list;
          await kvSetSafe("store_settings", s);
          if (typeof window.__royalSyncStoreSettings === "function") window.__royalSyncStoreSettings(s);
          openPaymentAccountsModal(s);
        };
      });
      bg.querySelectorAll("[data-pa-up]").forEach(b => {
        b.onclick = async () => {
          const i = +b.dataset.paUp;
          if (i <= 0) return;
          [list[i - 1], list[i]] = [list[i], list[i - 1]];
          s.paymentAccounts = list;
          await kvSetSafe("store_settings", s);
          if (typeof window.__royalSyncStoreSettings === "function") window.__royalSyncStoreSettings(s);
          openPaymentAccountsModal(s);
        };
      });
      bg.querySelectorAll("[data-pa-down]").forEach(b => {
        b.onclick = async () => {
          const i = +b.dataset.paDown;
          if (i >= list.length - 1) return;
          [list[i + 1], list[i]] = [list[i], list[i + 1]];
          s.paymentAccounts = list;
          await kvSetSafe("store_settings", s);
          if (typeof window.__royalSyncStoreSettings === "function") window.__royalSyncStoreSettings(s);
          openPaymentAccountsModal(s);
        };
      });
      bg.querySelectorAll("[data-pa-del]").forEach(b => {
        b.onclick = async () => {
          const i = +b.dataset.paDel;
          const delAcc = list[i];
          if (!confirm(`Delete "${delAcc.name}" and its Logo/QR?`)) return;
          if (delAcc.logo) await window.destroyCloudinaryUrl(delAcc.logo);
          if (delAcc.qr) await window.destroyCloudinaryUrl(delAcc.qr);
          list.splice(i, 1);
          s.paymentAccounts = list;
          await kvSetSafe("store_settings", s);
          if (typeof window.__royalSyncStoreSettings === "function") window.__royalSyncStoreSettings(s);
          window.royalToast("🗑️ اکاؤنٹ اور کلاؤڈنری فائلیں مستقل ڈیلیٹ ہو گئیں!", "success");
          openPaymentAccountsModal(s);
        };
      });
    });
  }

function ensureLuxuryModalCss() {
    if (document.getElementById("rmsLuxuryModalCss")) return;
    const st = document.createElement("style");
    st.id = "rmsLuxuryModalCss";
    st.textContent = `
      .rms-modal{background:linear-gradient(165deg,#062113 0%,#03120a 100%) !important;color:#f4f1e9 !important;border:1.5px solid rgba(212,175,55,0.65) !important;border-radius:20px !important;box-shadow:0 24px 60px rgba(0,0,0,0.88),0 0 30px rgba(212,175,55,0.14) !important;}
      .rms-modal input,.rms-modal textarea,.rms-modal select{background:rgba(2,14,8,0.88) !important;border:1px solid rgba(212,175,55,0.34) !important;color:#fff !important;border-radius:9px !important;padding:9px 11px !important;box-sizing:border-box !important;}
      .rms-modal input:focus,.rms-modal textarea:focus,.rms-modal select:focus{border-color:#d4af37 !important;outline:none !important;box-shadow:0 0 0 2px rgba(212,175,55,0.2) !important;}
      .rms-fcard{background:rgba(255,255,255,0.035);border:1px solid rgba(212,175,55,0.25);border-radius:14px;padding:12px;margin-bottom:10px;}
      .rms-fhead{font-size:.72rem;letter-spacing:1.2px;text-transform:uppercase;color:#f5df86;font-weight:800;margin-bottom:8px;padding-bottom:5px;border-bottom:1px dashed rgba(212,175,55,0.25);}
      .rms-fgrid2{display:grid;grid-template-columns:1fr 1fr;gap:8px;}
      @media(max-width:420px){.rms-fgrid2{grid-template-columns:1fr;}}
      .rms-color-item{display:flex;align-items:center;justify-content:space-between;gap:8px;background:rgba(2,14,8,0.85);border:1px solid rgba(212,175,55,0.28);border-radius:9px;padding:6px 10px;}
      .rms-color-item span{font-size:.76rem;color:#e5e1d5;font-weight:700;}
      .rms-color-item input[type="color"]{width:38px !important;height:28px !important;padding:2px !important;border-radius:6px !important;cursor:pointer !important;flex-shrink:0 !important;}
    `;
    document.head.appendChild(st);
  }

  function openSettingsModal() {
    ensureLuxuryModalCss();
    const s = data.settings || DEFAULT_SETTINGS;
    const th = s.theme || {};
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid rgba(212,175,55,.25);">
        <div>
          <div style="font-size:.64rem;letter-spacing:2px;color:#d4af37;font-weight:800;">ROYAL STORE ADMIN</div>
          <h3 style="margin:2px 0 0;color:#f5df86;font-size:1.12rem;">⚙ Store Theme &amp; Settings</h3>
        </div>
        <button type="button" onclick="document.getElementById('rmsModalBg').remove()" style="width:32px;height:32px;border-radius:50%;border:1px solid rgba(212,175,55,.45);background:rgba(212,175,55,.1);color:#d4af37;font-weight:800;cursor:pointer;">✕</button>
      </div>

      <button type="button" id="rmsOpenPayAccBtn" style="width:100%;background:linear-gradient(135deg,#e7c655,#c69626);color:#03120a;border:none;padding:11px;border-radius:11px;font-weight:900;margin-bottom:11px;cursor:pointer;box-shadow:0 6px 18px rgba(212,175,55,.25);">
        💳 Manage Bank / Wallet Accounts, Logos &amp; QR
      </button>

      <div class="rms-fcard">
        <div class="rms-fhead">🏪 Store Identity</div>
        <label>Store Name (EN)</label><input id="rmsSetName" value="${esc(s.storeName || "")}">
        <div class="rms-fgrid2">
          <div><label>Store Name (UR)</label><input id="rmsSetNameUr" value="${esc(s.storeNameUr || "")}"></div>
          <div><label>Store Name (ZH)</label><input id="rmsSetNameZh" value="${esc(s.storeNameZh || "")}"></div>
        </div>
        <label>Tagline (EN)</label><textarea id="rmsSetTag" rows="2">${esc(s.storeTagline || "")}</textarea>
        <label>WhatsApp Number</label><input id="rmsSetWa" dir="ltr" value="${esc(s.whatsapp || "923336665688")}">
      </div>

      <div class="rms-fcard">
        <div class="rms-fhead">🎨 Luxury Colors &amp; Typography</div>
        <div class="rms-fgrid2">
          <div class="rms-color-item"><span>Gold</span><input type="color" id="rmsSetGold" value="${esc(th.gold || "#d4af37")}"></div>
          <div class="rms-color-item"><span>Sale Badge</span><input type="color" id="rmsSetSale" value="${esc(th.sale || "#9b1b30")}"></div>
          <div class="rms-color-item"><span>Store BG</span><input type="color" id="rmsSetBg" value="${esc(th.bg || "#07140c")}"></div>
          <div class="rms-color-item"><span>Card BG</span><input type="color" id="rmsSetCard" value="${esc(th.card || "#f7f3ea")}"></div>
          <div class="rms-color-item"><span>Card Text</span><input type="color" id="rmsSetTextDark" value="${esc(th.textDark || "#1a1a1a")}"></div>
          <div class="rms-color-item"><span>Caption BG</span><input type="color" id="rmsSetCapBg" value="${esc(th.capBg || "#0b1410")}"></div>
        </div>
        <div class="rms-fgrid2" style="margin-top:6px;">
          <div>
            <label>Font Family</label>
            <select id="rmsSetFont">
              <option value="'Inter',Arial,sans-serif" ${(th.fontBody||"").includes("Inter")?"selected":""}>Inter (Modern)</option>
              <option value="'Playfair Display',serif" ${(th.fontBody||"").includes("Playfair")?"selected":""}>Playfair (Classic)</option>
              <option value="'Noto Nastaliq Urdu',serif" ${(th.fontBody||"").includes("Nastaliq")?"selected":""}>Urdu Nastaliq</option>
              <option value="'Noto Sans SC',sans-serif" ${(th.fontBody||"").includes("Noto Sans SC")?"selected":""}>Chinese Sans</option>
            </select>
          </div>
          <div>
            <label>Theme Mode</label>
            <select id="rmsSetMode">
              <option value="dark" ${(th.mode||"dark")==="dark"?"selected":""}>Royal Dark</option>
              <option value="forest" ${th.mode==="forest"?"selected":""}>Deep Forest</option>
              <option value="light" ${th.mode==="light"?"selected":""}>Light</option>
            </select>
          </div>
        </div>
        <label>Font Size Scale</label>
        <select id="rmsSetFontSize">
          <option value="0.9" ${th.fontScale=="0.9"?"selected":""}>Small</option>
          <option value="1" ${(!th.fontScale||th.fontScale=="1")?"selected":""}>Normal</option>
          <option value="1.15" ${th.fontScale=="1.15"?"selected":""}>Large</option>
        </select>
      </div>

      <div class="rms-fcard">
        <div class="rms-fhead">💰 Advance &amp; Discount Rules</div>
        <div class="rms-fgrid2">
          <div><label>COD Advance (PKR)</label><input type="number" id="rmsSetAdv" value="${Number(s.advanceAmount !== undefined ? s.advanceAmount : 500)}"></div>
          <div><label>Online Discount (PKR)</label><input type="number" id="rmsSetDisc" value="${Number(s.onlineDiscount !== undefined ? s.onlineDiscount : 200)}"></div>
        </div>
      </div>

      <div class="rms-modal-actions" style="flex-wrap:wrap;">
        <button type="button" id="rmsSetSave" style="flex:1;min-width:130px;background:linear-gradient(135deg,#22c55e,#15803d);color:#fff;border:none;padding:11px;border-radius:10px;font-weight:900;cursor:pointer;">💾 Save Settings</button>
        <button type="button" id="rmsSetResetTheme" style="background:rgba(212,175,55,0.14);color:#f5df86;border:1px solid #d4af37;padding:11px 12px;border-radius:10px;font-weight:800;cursor:pointer;">↺ Reset Theme</button>
        <button type="button" onclick="document.getElementById('rmsModalBg').remove()" style="background:#374151;color:#fff;border:none;padding:11px 14px;border-radius:10px;font-weight:700;cursor:pointer;">Close</button>
      </div>
    `, bg => {
      bg.querySelector("#rmsOpenPayAccBtn").onclick = () => openPaymentAccountsModal(s);
      const __modeSel = bg.querySelector("#rmsSetMode");
      if (__modeSel) {
        __modeSel.onchange = () => {
          const m = __modeSel.value;
          const md = m === "light"
            ? { bg: "#f6f3ea", card: "#ffffff", capBg: "#e8e2d0" }
            : m === "forest"
              ? { bg: "#0a2818", card: "#f7f3ea", capBg: "#0d3320" }
              : { bg: "#07140c", card: "#f7f3ea", capBg: "#0b1410" };
          bg.querySelector("#rmsSetBg").value = md.bg;
          bg.querySelector("#rmsSetCard").value = md.card;
          bg.querySelector("#rmsSetCapBg").value = md.capBg;
        };
      }
      bg.querySelector("#rmsSetResetTheme").onclick = async () => {
        if (!confirm("Reset Store Colors & Fonts back to Royal Dark Green & Gold?")) return;
        s.theme = JSON.parse(JSON.stringify(DEFAULT_SETTINGS.theme));
        s.theme.mode = "dark";
        s.theme.fontScale = "1";
        await kvSetSafe("store_settings", s);
        if (typeof window.__royalSyncStoreSettings === "function") window.__royalSyncStoreSettings(s);
        if (typeof window.royalToast === "function") window.royalToast("↺ اسٹور تھیم ڈیفالٹ پر ری سیٹ ہو گیا!", "success");
        bg.remove();
        render();
      };
      bg.querySelector("#rmsSetSave").onclick = async () => {
        const btn = bg.querySelector("#rmsSetSave");
        btn.disabled = true; btn.textContent = "⏳ Saving...";
        s.storeName = bg.querySelector("#rmsSetName").value.trim();
        s.storeNameUr = bg.querySelector("#rmsSetNameUr").value.trim();
        s.storeNameZh = bg.querySelector("#rmsSetNameZh").value.trim();
        s.storeTagline = bg.querySelector("#rmsSetTag").value.trim();
        s.whatsapp = bg.querySelector("#rmsSetWa").value.replace(/\D/g, "");
        s.advanceAmount = Number(bg.querySelector("#rmsSetAdv").value || 0);
        s.onlineDiscount = Number(bg.querySelector("#rmsSetDisc").value || 0);
        s.theme = Object.assign({}, th, {
          gold: bg.querySelector("#rmsSetGold").value,
          sale: bg.querySelector("#rmsSetSale").value,
          bg: bg.querySelector("#rmsSetBg").value,
          card: bg.querySelector("#rmsSetCard").value,
          textDark: bg.querySelector("#rmsSetTextDark").value,
          capBg: bg.querySelector("#rmsSetCapBg").value,
          fontBody: bg.querySelector("#rmsSetFont").value,
          fontScale: bg.querySelector("#rmsSetFontSize").value,
          mode: bg.querySelector("#rmsSetMode").value
        });
        await kvSetSafe("store_settings", s);
        if (typeof window.__royalSyncStoreSettings === "function") window.__royalSyncStoreSettings(s);
        if (typeof window.royalToast === "function") window.royalToast("✅ اسٹور سیٹنگز اور تھیم محفوظ ہو گئیں!", "success");
        bg.remove();
        render();
      };
    });
  }

  function openSectionModal(secId) {
    ensureLuxuryModalCss();
    const isNew = !secId;
    const sec = isNew ? { id: "sec_" + Date.now().toString(36), name: "", nameUr: "", nameZh: "", badge: "NEW", visible: true, order: (data.sections.length + 1), style: {} } : JSON.parse(JSON.stringify(data.sections.find(x => x.id === secId) || {}));
    const st = sec.style || {};
    const oldBanner = sec.banner || "";
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid rgba(212,175,55,.25);">
        <h3 style="margin:0;color:#f5df86;">${isNew ? "➕ Create New Store Section" : "✏️ Edit Store Section"}</h3>
        <button type="button" onclick="document.getElementById('rmsModalBg').remove()" style="width:32px;height:32px;border-radius:50%;border:1px solid rgba(212,175,55,.45);background:rgba(212,175,55,.1);color:#d4af37;font-weight:800;cursor:pointer;">✕</button>
      </div>
      <div class="rms-fcard">
        <div class="rms-fhead">📂 Section Details</div>
        <label>Section Name (EN) *</label><input id="rmsSecName" value="${esc(sec.name || "")}">
        <div class="rms-fgrid2">
          <div><label>Name (UR)</label><input id="rmsSecNameUr" value="${esc(sec.nameUr || "")}"></div>
          <div><label>Name (ZH)</label><input id="rmsSecNameZh" value="${esc(sec.nameZh || "")}"></div>
        </div>
        <label>Badge (BEST SELLING / PREMIUM)</label><input id="rmsSecBadge" value="${esc(sec.badge || "")}">
      </div>
      <div class="rms-fcard">
        <div class="rms-fhead">🖼️ Banner &amp; Colors</div>
        ${sec.banner ? `<img src="${esc(sec.banner)}" style="width:100%;max-height:110px;object-fit:cover;border-radius:10px;border:1px solid #d4af37;margin-bottom:6px;">` : ""}
        <label>Banner Image Upload (Cloudinary)</label><input type="file" id="rmsSecFile" accept="image/*">
        <label>OR Banner URL</label><input id="rmsSecBanner" dir="ltr" value="${esc(sec.banner || "")}">
        <label>Section Font</label><input id="rmsSecFont" value="${esc(st.font || "")}" placeholder="'Playfair Display', serif">
        <div class="rms-fgrid2" style="margin-top:8px;">
          <div class="rms-color-item"><span>Gold</span><input type="color" id="rmsSecGold" value="${esc(st.gold || "#d4af37")}"></div>
          <div class="rms-color-item"><span>Card BG</span><input type="color" id="rmsSecCardBg" value="${esc(st.cardBg || "#f7f3ea")}"></div>
        </div>
      </div>
      <div class="rms-modal-actions">
        <button type="button" id="rmsSecSave" style="flex:1;background:linear-gradient(135deg,#22c55e,#15803d);color:#fff;border:none;padding:11px;border-radius:10px;font-weight:900;cursor:pointer;">💾 Save Section</button>
        <button type="button" onclick="document.getElementById('rmsModalBg').remove()" style="background:#374151;color:#fff;border:none;padding:11px 14px;border-radius:10px;cursor:pointer;">Close</button>
      </div>
    `, bg => {
      bg.querySelector("#rmsSecSave").onclick = async () => {
        const name = bg.querySelector("#rmsSecName").value.trim();
        if (!name) { alert("Section name required"); return; }
        const btn = bg.querySelector("#rmsSecSave");
        btn.disabled = true; btn.textContent = "⏳ Saving...";
        let banner = bg.querySelector("#rmsSecBanner").value.trim();
        const file = bg.querySelector("#rmsSecFile").files[0];
        if (file) {
          btn.textContent = "⏳ Uploading banner...";
          const url = await uploadMediaFile(file, "store_sections");
          if (url) banner = url;
        }
        sec.name = name;
        sec.nameUr = bg.querySelector("#rmsSecNameUr").value.trim();
        sec.nameZh = bg.querySelector("#rmsSecNameZh").value.trim();
        sec.badge = bg.querySelector("#rmsSecBadge").value.trim();
        sec.banner = banner;
        sec.style = {
          font: bg.querySelector("#rmsSecFont").value.trim(),
          gold: bg.querySelector("#rmsSecGold").value,
          cardBg: bg.querySelector("#rmsSecCardBg").value
        };
        if (isNew) data.sections.push(sec);
        else {
          const i = data.sections.findIndex(x => x.id === sec.id);
          if (i >= 0) data.sections[i] = sec;
        }
        await kvSetSafe("store_sections", data.sections);
        if (oldBanner && oldBanner !== banner && typeof window.destroyCloudinaryUrl === "function") {
          window.destroyCloudinaryUrl(oldBanner);
        }
        if (typeof window.royalToast === "function") window.royalToast("✅ اسٹور سیکشن محفوظ ہو گیا!", "success");
        bg.remove();
        render();
      };
    });
  }

  function openProductModal(prodId, defaultSectionId) {
    ensureLuxuryModalCss();
    const isNew = !prodId;
    const p = isNew ? {
      id: "prod_" + Date.now().toString(36),
      sectionId: defaultSectionId || (data.sections[0] && data.sections[0].id) || "sec_chilgoza",
      name: "", nameUr: "", nameZh: "", desc: "", descUr: "", descZh: "", badge: "SALE", soldCount: "",
      image: "", pdfUrl: "",
      variants: [{ label: "1 KG", price: 7000, oldPrice: 8500 }],
      visible: true, order: 99
    } : JSON.parse(JSON.stringify(data.products.find(x => x.id === prodId) || {}));
    const oldImage = p.image || "";
    const varStr = (p.variants || []).map(v => `${v.label}|${v.price}|${v.oldPrice || 0}|${v.onlinePrice || ""}`).join("\n");

    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid rgba(212,175,55,.25);">
        <div>
          <div style="font-size:.64rem;letter-spacing:2px;color:#d4af37;font-weight:800;">ROYAL STORE PRODUCT</div>
          <h3 style="margin:2px 0 0;color:#f5df86;">${isNew ? "➕ Add New Product" : "✏️ Edit Product"}</h3>
        </div>
        <button type="button" onclick="document.getElementById('rmsModalBg').remove()" style="width:32px;height:32px;border-radius:50%;border:1px solid rgba(212,175,55,.45);background:rgba(212,175,55,.1);color:#d4af37;font-weight:800;cursor:pointer;">✕</button>
      </div>

      <div class="rms-fcard">
        <div class="rms-fhead">🌰 Names &amp; Category</div>
        <label>Product Name (EN) *</label><input id="rmsPName" value="${esc(p.name || "")}" placeholder="e.g. Premium Roasted Chilgoza">
        <div class="rms-fgrid2">
          <div><label>Name (UR)</label><input id="rmsPNameUr" value="${esc(p.nameUr || "")}"></div>
          <div><label>Name (ZH)</label><input id="rmsPNameZh" value="${esc(p.nameZh || "")}"></div>
        </div>
        <div class="rms-fgrid2">
          <div>
            <label>Section</label>
            <select id="rmsPSec">${(data.sections || []).map(s => `<option value="${esc(s.id)}" ${s.id === p.sectionId ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select>
          </div>
          <div><label>Badge (SALE / BEST)</label><input id="rmsPBadge" value="${esc(p.badge || "")}"></div>
        </div>
        <label>Sold Count (e.g. 1250+)</label><input id="rmsPSold" dir="ltr" value="${esc(p.soldCount || "")}">
      </div>

      <div class="rms-fcard">
        <div class="rms-fhead">📝 Descriptions</div>
        <label>English</label><textarea id="rmsPDesc" rows="2">${esc(p.desc || "")}</textarea>
        <label>اردو</label><textarea id="rmsPDescUr" dir="rtl" rows="2">${esc(p.descUr || "")}</textarea>
        <label>中文</label><textarea id="rmsPDescZh" rows="2">${esc(p.descZh || "")}</textarea>
      </div>

      <div class="rms-fcard">
        <div class="rms-fhead">📸 Product Photo &amp; Catalog</div>
        ${p.image ? `<img src="${esc(p.image)}" style="width:90px;height:90px;object-fit:cover;border-radius:10px;border:1.5px solid #d4af37;margin-bottom:6px;display:block;">` : ""}
        <label>Upload Photo (Cloudinary)</label><input type="file" id="rmsPFile" accept="image/*">
        <label>OR Image URL</label><input id="rmsPImage" dir="ltr" value="${esc(p.image || "")}">
        <label>PDF / Catalog URL (optional)</label><input id="rmsPPdf" dir="ltr" value="${esc(p.pdfUrl || "")}">
      </div>

      <div class="rms-fcard">
        <div class="rms-fhead">💵 Weights &amp; Pricing</div>
        <label>Format: Label|COD Price|Old Price|Online Price</label>
        <textarea id="rmsPVars" dir="ltr" rows="3" placeholder="1 KG|7000|8500|6800">${esc(varStr)}</textarea>
      </div>

      <div class="rms-modal-actions">
        <button type="button" id="rmsPSave" style="flex:1;background:linear-gradient(135deg,#22c55e,#15803d);color:#fff;border:none;padding:11px;border-radius:10px;font-weight:900;cursor:pointer;">💾 Save Product</button>
        <button type="button" onclick="document.getElementById('rmsModalBg').remove()" style="background:#374151;color:#fff;border:none;padding:11px 14px;border-radius:10px;cursor:pointer;">Close</button>
      </div>
    `, bg => {
      bg.querySelector("#rmsPSave").onclick = async () => {
        const name = bg.querySelector("#rmsPName").value.trim();
        if (!name) { alert("Product Name required"); return; }
        const btn = bg.querySelector("#rmsPSave");
        btn.disabled = true; btn.textContent = "⏳ Saving...";

        let image = bg.querySelector("#rmsPImage").value.trim();
        const file = bg.querySelector("#rmsPFile").files[0];
        if (file) {
          btn.textContent = "⏳ Uploading image...";
          const url = await uploadMediaFile(file, "store_products");
          if (url) image = url;
        }
        const vars = bg.querySelector("#rmsPVars").value.split("\n").map(line => {
          const parts = line.split("|").map(x => x.trim());
          return { label: parts[0] || "1 KG", price: Number(parts[1] || 0), oldPrice: Number(parts[2] || 0), onlinePrice: Number(parts[3] || 0) };
        }).filter(v => v.label);

        p.name = name;
        p.nameUr = bg.querySelector("#rmsPNameUr").value.trim();
        p.nameZh = bg.querySelector("#rmsPNameZh").value.trim();
        p.sectionId = bg.querySelector("#rmsPSec").value;
        p.desc = bg.querySelector("#rmsPDesc").value.trim();
        p.descUr = bg.querySelector("#rmsPDescUr").value.trim();
        p.descZh = bg.querySelector("#rmsPDescZh").value.trim();
        p.badge = bg.querySelector("#rmsPBadge").value.trim();
        p.soldCount = bg.querySelector("#rmsPSold").value.trim();
        p.image = image;
        p.pdfUrl = bg.querySelector("#rmsPPdf").value.trim();
        p.variants = vars.length ? vars : [{ label: "1 KG", price: 0, oldPrice: 0 }];

        if (isNew) data.products.push(p);
        else {
          const i = data.products.findIndex(x => x.id === p.id);
          if (i >= 0) data.products[i] = p;
        }
        await kvSetSafe("store_products", data.products);
        if (oldImage && oldImage !== image && typeof window.destroyCloudinaryUrl === "function") {
          window.destroyCloudinaryUrl(oldImage);
        }
        if (typeof window.royalToast === "function") window.royalToast("✅ پروڈکٹ کامیابی سے محفوظ ہو گئی!", "success");
        bg.remove();
        render();
      };
    });
  }
  async function bootMainStore() {
    if (!document.getElementById("mainPage")) return;
    await loadData();
    render();
  }
window.refreshRoyalMainStore = async function() {
  await loadData();
  render();
};
    window.syncMyOrdersByPhone = async function() {
  const inp = document.getElementById("myOrdersPhoneInput");
  const msg = document.getElementById("myOrdersSyncMsg");
  const box = document.getElementById("myOrdersRowsBox");
  if (!inp || !msg) return;
  let ph = String(inp.value || "").replace(/\D/g, "");
  if (ph.startsWith("92") && ph.length >= 12) ph = "0" + ph.slice(2);
  if (ph.length < 10) { msg.textContent = "❌ درست موبائل نمبر ڈالیں (مثلاً 03xxxxxxxxx)"; msg.style.color = "#f87171"; return; }
  msg.textContent = "⏳ سرور سے آرڈرز لوڈ ہو رہے ہیں...";
  msg.style.color = "#d4af37";
  try {
    const r = await fetch("/api/my-orders?phone=" + encodeURIComponent(ph));
    const d = await r.json();
    if (!d.ok || !Array.isArray(d.orders)) {
      msg.textContent = "❌ " + (d.error || "آرڈرز نہیں ملے");
      msg.style.color = "#f87171";
      return;
    }
    localStorage.setItem("royalCustomerPhone", ph);
    let localArr = [];
    try { localArr = JSON.parse(localStorage.getItem("royal_orders") || localStorage.getItem("royalMyOrders") || "[]"); } catch(e) { localArr = []; }
    if (!Array.isArray(localArr)) localArr = [];
    d.orders.forEach(so => {
      const idx = localArr.findIndex(x => (x.id || x.orderId) === so.id);
      if (idx === -1) localArr.unshift(so);
      else localArr[idx] = Object.assign({}, localArr[idx], so);
    });
    const str = JSON.stringify(localArr);
    localStorage.setItem("royal_orders", str);
    localStorage.setItem("royalMyOrders", str);
    localStorage.setItem("myOrders", str);
    msg.textContent = `✅ ${d.orders.length} آرڈرز مل گئے (${d.name || ph})`;
    msg.style.color = "#4ade80";
    if (box) {
      box.innerHTML = localArr.map(o => {
        const st = String(o.status || "New");
        const stL = st.toLowerCase();
        const stBg = (stL.includes("deliver") || stL.includes("paid")) ? "#166534" :
                     stL.includes("dispatch") ? "#1e40af" :
                     stL.includes("cancel") || stL.includes("return") ? "#991b1b" :
                     stL.includes("confirm") ? "#1E7D3A" : "#92400e";
        const dt = o.date || o.createdAt || o.at || "";
        const dtStr = dt ? new Date(dt).toLocaleDateString() : "";
        return `
          <div style="border:1px solid #d4af37;border-radius:10px;padding:12px;margin-bottom:10px;background:rgba(255,255,255,.03);">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <b style="color:#d4af37;">#${esc(o.id || o.orderId || "")}</b>
              <span style="font-size:.72rem;color:#9ca3af;">${esc(dtStr)}</span>
            </div>
            <div style="margin-top:4px;">
              <span style="font-size:.68rem;font-weight:800;padding:2px 8px;border-radius:99px;background:${stBg};color:#fff;">${esc(st.toUpperCase())}</span>
            </div>
            <div style="font-size:.82rem;margin-top:6px;color:#e5e7eb;">${esc(o.product || o.productName || "")}${o.variant ? " · " + esc(o.variant) : ""} × ${esc(o.qty || 1)}</div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">
              <span style="font-size:.9rem;font-weight:800;color:#d4af37;">${money(o.total || 0)}</span>
              ${o.portalUrl ? `<a href="${esc(o.portalUrl)}" target="_blank" style="font-size:.75rem;color:#25D366;font-weight:700;text-decoration:none;">Track / Portal →</a>` : ""}
            </div>
          </div>
        `;
      }).join("");
    }
  } catch (e) {
    msg.textContent = "❌ نیٹ ورک ایرر: " + e.message;
    msg.style.color = "#f87171";
  }
};
    
    window.openMyOrdersModal = function() {
  const arr = (() => { try { return JSON.parse(localStorage.getItem("royalMyOrders") || "[]"); } catch(e) { return []; } })();
  const lang = (typeof state !== "undefined" && state && state.lang) ? state.lang : "en";
  const tt = (en, ur, zh) => lang === "ur" ? ur : (lang === "zh" ? zh : en);
  const isUr = (lang === "ur" || lang === "ar");
  const old = document.getElementById("myOrdersModal");
  if (old) old.remove();

  const langBadge = document.getElementById("langOverlayBadge");
  if (langBadge) langBadge.style.display = "none";

  const modal = document.createElement("div");
  modal.id = "myOrdersModal";
  modal.style.cssText = "position:fixed;inset:0;background:rgba(1,10,5,0.88);backdrop-filter:blur(6px);z-index:1000001;display:flex;align-items:center;justify-content:center;padding:12px;overflow:auto;";

  function renderOrderRows(list) {
    if (!list || !list.length) {
      return `<p style="color:#c8c2b2;text-align:center;padding:14px 0;font-size:.84rem;">${tt("No orders saved on this browser yet. Enter your Mobile Number above to check your orders!", "اس موبائل پر کوئی آرڈر محفوظ نہیں۔ اپنا موبائل نمبر اوپر لکھ کر آرڈر چیک کریں!", "此设备暂无订单，请在上方输入手机号查询。")}</p>`;
    }
    return list.map(o => {
      const st = String(o.status || "Pending Verification");
      const stL = st.toLowerCase();
      const stBg = stL.includes("deliver") ? "#166534" :
                   stL.includes("dispatch") ? "#1d4ed8" :
                   stL.includes("cancel") || stL.includes("return") || stL.includes("issue") ? "#991b1b" :
                   stL.includes("confirm") ? "#15803d" : "#92400e";
      const dt = o.date || o.createdAt || o.at || "";
      const dtStr = dt ? new Date(dt).toLocaleDateString() : "";
      return `
        <div style="border:1px solid rgba(212,175,55,0.45);border-radius:12px;padding:12px;margin-bottom:10px;background:rgba(2,14,8,0.82);">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
            <b style="color:#f5df86;">#${esc(o.id || o.orderId || "")}</b>
            <span style="font-size:.72rem;color:#c8c2b2;">${esc(dtStr)}</span>
          </div>
          <div style="margin-top:5px;">
            <span style="font-size:.68rem;font-weight:800;padding:3px 9px;border-radius:99px;background:${stBg};color:#fff;">${esc(st.toUpperCase())}</span>
            ${o.tracking ? `<span style="font-size:.7rem;color:#4ade80;font-weight:700;margin-left:6px;" dir="ltr">Track: ${esc(o.tracking)}</span>` : ""}
          </div>
          <div style="font-size:.82rem;margin-top:6px;color:#f4f1e9;">${esc(o.product || o.productName || "")}${o.variant ? " · " + esc(o.variant) : ""} × ${esc(o.qty || 1)}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:7px;gap:8px;flex-wrap:wrap;">
            <span style="font-size:.9rem;font-weight:800;color:#d4af37;">${money(o.total || 0)}</span>
            ${o.portalUrl
              ? `<a href="${esc(o.portalUrl)}" target="_blank" rel="noopener" style="font-size:.76rem;color:#4ade80;font-weight:800;text-decoration:none;">Track / Portal →</a>`
              : `<span style="font-size:.7rem;color:#9ca3af;">${tt("Enter Order ID above to open Portal", "پورٹل کھولنے کے لیے اوپر آرڈر ID لکھیں", "输入订单号解锁门户")}</span>`}
          </div>
        </div>
      `;
    }).join("");
  }

  const savedPhone = localStorage.getItem("royalCustomerPhone") || "";
  modal.innerHTML = `
    <div dir="${isUr ? 'rtl' : 'ltr'}" style="background:linear-gradient(165deg,#062113,#03120a);color:#f4f1e9;width:100%;max-width:480px;border-radius:18px;padding:18px;border:1.5px solid rgba(212,175,55,0.65);max-height:92vh;overflow-y:auto;font-family:${isUr ? "'Noto Nastaliq Urdu',Arial,sans-serif" : "'Inter',Arial,sans-serif"};box-shadow:0 24px 60px rgba(0,0,0,.85);">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;padding-bottom:8px;border-bottom:1px solid rgba(212,175,55,0.22);">
        <h3 style="margin:0;color:#f5df86;font-size:1.1rem;">📋 ${tt("My Orders", "میرے آرڈرز", "我的订单")}</h3>
        <div style="display:flex;align-items:center;gap:6px;">
          <button type="button" id="moHelpBtn" style="border:1px solid rgba(212,175,55,.5);background:rgba(212,175,55,.12);color:#f5df86;border-radius:99px;padding:4px 10px;font-size:.72rem;font-weight:800;cursor:pointer;">🤖 ${tt("Help", "مدد", "帮助")}</button>
          <button type="button" id="myOrdersCloseBtn" style="width:32px;height:32px;border:1px solid rgba(212,175,55,.45);background:rgba(212,175,55,.1);border-radius:50%;font-weight:800;cursor:pointer;color:#d4af37;">✕</button>
        </div>
      </div>

      <div id="moHelpBox" style="display:none;margin-bottom:10px;padding:10px;border-radius:12px;background:rgba(2,14,8,.9);border:1px solid rgba(212,175,55,.45);">
        <div style="font-size:.74rem;color:#f5df86;font-weight:800;margin-bottom:6px;">🤖 ${tt("Royal Saver Help:", "رائل سیور ہیلپ:", "订单助手:")}</div>
        <div style="display:flex;gap:6px;">
          <input id="moHelpInp" style="flex:1;padding:7px 10px;border-radius:8px;border:1px solid rgba(212,175,55,.35);background:#03120a;color:#fff;font-size:.8rem;" placeholder="${tt("Ask about your order...", "اپنے آرڈر کے بارے میں پوچھیں...", "询问订单问题...")}">
          <button type="button" id="moHelpSend" style="border:none;background:#d4af37;color:#03120a;border-radius:8px;padding:0 12px;font-weight:800;font-size:.78rem;cursor:pointer;">${tt("Ask", "پوچھیں", "提问")}</button>
        </div>
        <div id="moHelpAns" style="margin-top:6px;font-size:.76rem;color:#bbf7d0;line-height:1.45;"></div>
      </div>

      <div style="background:rgba(255,255,255,.04);border:1px solid rgba(212,175,55,.3);border-radius:12px;padding:10px;margin-bottom:12px;">
        <div style="font-size:.74rem;color:#d4af37;font-weight:800;margin-bottom:6px;">🔍 ${tt("Find / Recover Orders (Even if cache cleared)", "موبائل نمبر سے پرانے آرڈرز تلاش کریں", "通过手机号找回订单")}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          <input id="moFindPhone" dir="ltr" value="${esc(savedPhone)}" placeholder="03XXXXXXXXX" style="padding:8px;border-radius:8px;border:1px solid rgba(212,175,55,.35);background:rgba(2,14,8,.9);color:#fff;font-size:.82rem;">
          <input id="moFindId" dir="ltr" placeholder="${tt("Order ID (optional)", "آرڈر ID (اختیاری)", "订单号(选填)")}" style="padding:8px;border-radius:8px;border:1px solid rgba(212,175,55,.35);background:rgba(2,14,8,.9);color:#fff;font-size:.82rem;">
        </div>
        <button type="button" id="moFindBtn" style="width:100%;margin-top:7px;padding:8px;border:none;border-radius:9px;background:linear-gradient(135deg,#e7c655,#c69626);color:#03120a;font-weight:900;font-size:.82rem;cursor:pointer;">
          🔍 ${tt("Find My Orders", "میرے آرڈرز تلاش کریں", "查询订单")}
        </button>
        <div id="moFindMsg" style="font-size:.75rem;margin-top:5px;font-weight:700;"></div>
      </div>

      <div id="myOrdersRowsBox">${renderOrderRows(arr)}</div>
    </div>
  `;
  document.body.appendChild(modal);

  function closeMyOrders() {
    modal.remove();
    if (langBadge) langBadge.style.display = "flex";
  }
  modal.querySelector("#myOrdersCloseBtn").onclick = closeMyOrders;
  modal.addEventListener("click", e => { if (e.target === modal) closeMyOrders(); });

  modal.querySelector("#moHelpBtn").onclick = () => {
    const hb = modal.querySelector("#moHelpBox");
    hb.style.display = hb.style.display === "block" ? "none" : "block";
  };
  modal.querySelector("#moHelpSend").onclick = async () => {
    const q = modal.querySelector("#moHelpInp").value.trim();
    const ans = modal.querySelector("#moHelpAns");
    if (!q) return;
    ans.textContent = "⏳...";
    try {
      const r = await fetch("/api/customer-help", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: q, lang }) });
      const d = await r.json();
      ans.textContent = "🤖 " + (d.reply || "WhatsApp: +92 333 6665688");
    } catch (e) { ans.textContent = "WhatsApp: +92 333 6665688"; }
  };

  modal.querySelector("#moFindBtn").onclick = async () => {
    const ph = modal.querySelector("#moFindPhone").value.trim();
    const oid = modal.querySelector("#moFindId").value.trim();
    const fMsg = modal.querySelector("#moFindMsg");
    const box = modal.querySelector("#myOrdersRowsBox");
    if (!ph || ph.replace(/\D/g, "").length < 10) {
      fMsg.style.color = "#f87171"; fMsg.textContent = "❌ " + tt("Enter valid mobile number", "درست موبائل نمبر لکھیں", "请输入有效手机号");
      return;
    }
    fMsg.style.color = "#f5df86"; fMsg.textContent = "⏳ " + tt("Searching...", "تلاش جاری ہے...", "查询中...");
    try {
      const r = await fetch(`/api/my-orders?phone=${encodeURIComponent(ph)}&orderId=${encodeURIComponent(oid)}`);
      const d = await r.json();
      if (!d.ok) { fMsg.style.color = "#f87171"; fMsg.textContent = "❌ " + (d.error || "Not found"); return; }
      localStorage.setItem("royalCustomerPhone", ph);
      fMsg.style.color = "#4ade80"; fMsg.textContent = `✅ ${d.count || 0} ${tt("orders found", "آرڈرز مل گئے", "个订单")}`;
      const merged = (d.orders || []).map(so => {
        const loc = arr.find(x => x.id === so.id);
        return Object.assign({}, so, { portalUrl: so.portalUrl || (loc && loc.portalUrl) || "" });
      });
      box.innerHTML = renderOrderRows(merged.length ? merged : arr);
    } catch (e) {
      fMsg.style.color = "#f87171"; fMsg.textContent = "❌ Network error";
    }
  };
};
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootMainStore);
  } else {
    bootMainStore();
  }
})();

/* =========================================================
   ROYAL CODSaver v3: EMERALD & GOLD + AI + LEOPARDS + ACCOUNTANT
========================================================= */
(function initRoyalAdminOrdersAndReviews() {
  if (window.__royalOrdersModuleLoaded) return;
  window.__royalOrdersModuleLoaded = true;

  const isAdminNow = () => (typeof state !== "undefined" && state && state.admin) || sessionStorage.getItem("royalAdmin") === "1";
  const getToken = () => (typeof state !== "undefined" && state && state.token) || sessionStorage.getItem("royalAdminToken") || "";
  const esc = (s) => (typeof escapeHtml === "function") ? escapeHtml(s) : String(s || "").replace(/[&<>'"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[c]));
  const money = (n) => "Rs. " + Math.round(Number(n || 0)).toLocaleString("en-PK");

  async function kvGetSafe(key, fallback) {
    try {
      const tk = (typeof state !== "undefined" && state && state.token) || sessionStorage.getItem("royalAdminToken") || "";
      const r = await fetch("/api/kv/get/" + encodeURIComponent(key), {
        headers: tk ? { "Authorization": "Bearer " + tk } : {}
      });
      const d = await r.json();
      return (d.ok && d.value !== null) ? d.value : fallback;
    } catch (e) { return fallback; }
  }

  async function kvSetSafe(key, value) {
    try {
      if (typeof saveToKV === "function") return await saveToKV(key, value);
      const r = await fetch("/api/kv/set", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + getToken() },
        body: JSON.stringify({ key, value })
      });
      const d = await r.json();
      return !!d.ok;
    } catch (e) { return false; }
  }

  function injectOrdersStyle() {
    if (document.getElementById("royalOrdersStyle")) return;
    const st = document.createElement("style");
    st.id = "royalOrdersStyle";
    st.textContent = `
      #royalOrdersFab{position:fixed;right:14px;bottom:76px;z-index:9998;background:linear-gradient(135deg,#072817,#03140a);color:#d4af37;border:2px solid #d4af37;padding:10px 14px;border-radius:999px;font-weight:900;font-size:.8rem;box-shadow:0 6px 20px rgba(0,0,0,.6);cursor:pointer;}
      .ro-bg{position:fixed;inset:0;background:rgba(1,10,5,.9);backdrop-filter:blur(6px);z-index:1000001;display:flex;align-items:center;justify-content:center;padding:10px;}
      .ro-box{background:linear-gradient(165deg,#062113,#03120a);color:#f4f1e9;width:100%;max-width:670px;max-height:94vh;overflow-y:auto;border-radius:20px;border:1.5px solid rgba(212,175,55,.65);padding:16px;font-family:'Inter',Arial,sans-serif;box-shadow:0 24px 60px rgba(0,0,0,.85);}
      .ro-box *{box-sizing:border-box;}
      .ro-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;}
      .ro-tab{border:1px solid rgba(212,175,55,.38);padding:7px 10px;border-radius:9px;font-weight:800;font-size:.75rem;cursor:pointer;background:rgba(255,255,255,.04);color:#d4af37;}
      .ro-tab.active{background:linear-gradient(135deg,#e7c655,#c69626);color:#03120a;border-color:#f5df86;}
      .ro-grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;}
      .ro-stat{background:rgba(255,255,255,.04);border:1px solid rgba(212,175,55,.28);border-radius:11px;padding:9px 8px;text-align:center;color:#f4f1e9;cursor:pointer;}
      .ro-stat.active{border:2px solid #d4af37;background:rgba(212,175,55,.14);}
      .ro-stat b{display:block;font-size:1rem;color:#f5df86;}
      .ro-stat span{display:block;font-size:.69rem;color:#c8c2b2;margin-top:2px;}
      .ro-card{background:rgba(2,14,8,.84);border:1px solid rgba(212,175,55,.38);border-radius:15px;padding:13px;margin-bottom:12px;}
      .ro-row{display:flex;justify-content:space-between;gap:10px;font-size:.8rem;padding:5px 0;border-bottom:1px dashed rgba(212,175,55,.18);}
      .ro-row span{color:#b8b2a2;flex-shrink:0;}
      .ro-row b{color:#fff;text-align:right;word-break:break-word;}
      .ro-badge{display:inline-block;padding:3px 9px;border-radius:99px;font-size:.67rem;font-weight:800;}
      .st-pend{background:rgba(245,158,11,.2);color:#fde68a;border:1px solid #f59e0b;}
      .st-conf{background:rgba(22,163,74,.25);color:#86efac;border:1px solid #22c55e;}
      .st-disp{background:rgba(59,130,246,.22);color:#93c5fd;border:1px solid #3b82f6;}
      .st-del{background:#166534;color:#fff;border:1px solid #4ade80;}
      .st-bad{background:rgba(220,38,38,.25);color:#fca5a5;border:1px solid #ef4444;}
      .ro-btn{border:1px solid rgba(212,175,55,.35);padding:7px 10px;border-radius:9px;font-weight:800;font-size:.74rem;cursor:pointer;margin:4px 4px 0 0;display:inline-block;text-decoration:none;background:rgba(255,255,255,.06);color:#f4f1e9;}
      .ro-btn-gold{background:linear-gradient(135deg,#e7c655,#c69626);color:#03120a;border-color:#f5df86;}
      .ro-btn-green{background:#166534;color:#fff;border-color:#4ade80;}
      .ro-btn-wa{background:linear-gradient(135deg,#25D366,#128C7E);color:#fff;border-color:#86efac;}
      .ro-btn-red{background:#7f1d1d;color:#fecaca;border-color:#ef4444;}
      .ro-inp{width:100%;padding:8px 10px;border-radius:9px;border:1px solid rgba(212,175,55,.35);background:rgba(2,14,8,.9);color:#fff;font-size:.82rem;margin-top:4px;}
      .ro-steps{display:flex;justify-content:space-between;gap:3px;padding:7px 4px;margin:8px 0;background:rgba(255,255,255,.03);border:1px solid rgba(212,175,55,.2);border-radius:10px;}
      .ro-alert{padding:8px 10px;border-radius:10px;font-size:.75rem;margin-top:8px;line-height:1.45;}
      .al-ok{background:rgba(22,163,74,.16);border:1px solid #22c55e;color:#bbf7d0;}
      .al-warn{background:rgba(245,158,11,.16);border:1px solid #f59e0b;color:#fde68a;}
      .al-red{background:rgba(220,38,38,.2);border:1px solid #ef4444;color:#fecaca;}
    `;
    document.head.appendChild(st);
  }

  function badgeClass(st) {
    const s = String(st || "").toLowerCase();
    if (s.includes("deliver")) return "st-del";
    if (s.includes("confirm") || s.includes("verif")) return "st-conf";
    if (s.includes("dispatch")) return "st-disp";
    if (s.includes("cancel") || s.includes("return") || s.includes("issue") || s.includes("hold")) return "st-bad";
    return "st-pend";
  }

  function waPhone(p) {
    const d = String(p || "").replace(/\D/g, "");
    return d.startsWith("92") ? d : (d.startsWith("0") ? "92" + d.slice(1) : d);
  }

  function addrPartsCheck(o) {
    const a = String(o.customer?.address || "");
    const c = String(o.customer?.city || "");
    return {
      city: c.trim().length >= 3,
      house: /(house|flat|shop|office|hotel|plot|room|floor|h\.?\s*no|#|\b\d{1,5}\b)/i.test(a),
      street: /(street|st\.?|gali|road|rd\.?|lane|sector|block|phase|chowk|main)/i.test(a),
      area: /(colony|town|mohalla|abad|nagar|pur|garden|bahria|dha|gulberg|model|johar|clifton|saddar|near|masjid|school|bazar|market|stop|village|city)/i.test(a)
    };
  }

  async function openOrdersPanel() {
    injectOrdersStyle();
    const old = document.getElementById("roModalBg");
    if (old) old.remove();

    const bg = document.createElement("div");
    bg.id = "roModalBg";
    bg.className = "ro-bg";
    bg.innerHTML = `<div class="ro-box" id="roInner"><p style="text-align:center;color:#d4af37;">⏳ Loading Royal CODSaver...</p></div>`;
    document.body.appendChild(bg);
    bg.addEventListener("click", e => { if (e.target === bg) bg.remove(); });

    let activeTab = "orders";
    let orders = [], blocked = [], storeReviews = [], mainReviews = [], abandoned = [], settings = {};
    try {
      const bRes = await fetch("/api/admin/codsaver-bundle", {
        headers: { "Authorization": "Bearer " + getToken() }
      });
      const bData = await bRes.json();
      if (bData && bData.ok) {
        orders = bData.orders; blocked = bData.blocked; storeReviews = bData.storeReviews;
        mainReviews = bData.mainReviews; abandoned = bData.abandoned; settings = bData.settings;
      } else {
        throw new Error("fallback");
      }
    } catch (e) {
      [orders, blocked, storeReviews, mainReviews, abandoned, settings] = await Promise.all([
        kvGetSafe("store_orders", []),
        kvGetSafe("blocked_numbers", []),
        kvGetSafe("store_reviews", []),
        kvGetSafe("reviews_data", []),
        kvGetSafe("store_abandoned", []),
        kvGetSafe("store_settings", {})
      ]);
    }

    if (!Array.isArray(orders)) orders = [];
    if (!Array.isArray(blocked)) blocked = [];
    if (!Array.isArray(storeReviews)) storeReviews = [];
    if (!Array.isArray(mainReviews)) mainReviews = [];
    if (!Array.isArray(abandoned)) abandoned = [];
    if (!settings || typeof settings !== "object") settings = {};

    async function saveOrders(arr) {
      orders = arr;
      return await kvSetSafe("store_orders", orders);
    }

    function exportCSV(listToExport) {
      const cols = ["OrderID", "Date", "Status", "IsTest", "Customer", "Phone", "City", "Address", "Product", "Variant", "Qty", "TotalPKR", "PaymentChannel", "TID", "Verified", "Courier", "Tracking", "CourierCharges", "RiskScore"];
      const rows = [cols.join(",")];
      listToExport.forEach(o => {
        const dt = o.createdAt ? new Date(o.createdAt).toISOString().slice(0, 10) : "";
        const vals = [
          o.id, dt, o.status || "Pending", o.isTest ? "TEST" : "REAL",
          o.customer?.name || "", o.customer?.phone || "", o.customer?.city || "", o.customer?.address || "",
          o.product?.name || "", o.variant?.label || "", o.qty || 1, o.total || 0,
          o.paymentChannel || o.paymentMode || "", o.paymentTid || "", o.paymentVerified ? "YES" : "NO",
          o.courierName || o.deliveryMethod || "", o.tracking || "", o.courierCharge || 0, o.risk?.score || 0
        ].map(v => `"${String(v).replace(/"/g, '""')}"`);
        rows.push(vals.join(","));
      });
      const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "royal-chilghoza-orders-" + new Date().toISOString().slice(0, 10) + ".csv";
      a.click();
    }

    async function syncGoogleSheet(order) {
      const url = String(settings.googleSheetWebhook || "").trim();
      if (!url) return;
      try {
        await fetch(url, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: order.id,
            date: new Date(order.createdAt || Date.now()).toISOString(),
            status: order.status,
            name: order.customer?.name || "",
            phone: order.customer?.phone || "",
            city: order.customer?.city || "",
            address: order.customer?.address || "",
            product: order.product?.name || "",
            variant: order.variant?.label || "",
            qty: order.qty || 1,
            total: order.total || 0,
            tid: order.paymentTid || "",
            courier: order.courierName || order.deliveryMethod || "",
            tracking: order.tracking || "",
            courierCharge: order.courierCharge || 0
          })
        });
      } catch (e) {}
    }

    function renderPanel() {
      const inner = bg.querySelector("#roInner");
      if (!inner) return;

      const activeOrdersAll = orders.filter(o => !o.deleted);
      const realOrders = activeOrdersAll.filter(o => !o.isTest);
      const trashCount = orders.filter(o => o.deleted).length;
      const pendCnt = realOrders.filter(o => { const s = String(o.status || "new").toLowerCase(); return s.includes("new") || s.includes("pending") || s.includes("quote") || s.includes("change"); }).length;

      inner.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
          <div>
            <div style="font-size:.64rem;letter-spacing:2px;color:#d4af37;font-weight:800;">ROYAL CHILGHOZA · AI CODSAVER</div>
            <h3 style="margin:2px 0 0;color:#f5df86;font-size:1.1rem;">📦 Orders, Couriers &amp; Accountant</h3>
          </div>
          <button type="button" id="roCloseBtn" style="width:34px;height:34px;border-radius:50%;border:1px solid #d4af37;background:rgba(212,175,55,.12);color:#d4af37;font-weight:900;cursor:pointer;">✕</button>
        </div>

        <div class="ro-tabs">
          <button type="button" class="ro-tab ${activeTab === "orders" ? "active" : ""}" data-ro-tab="orders">📦 Orders (${activeOrdersAll.length})${pendCnt ? ` · 🔔${pendCnt}` : ""}</button>
          <button type="button" class="ro-tab ${activeTab === "abandoned" ? "active" : ""}" data-ro-tab="abandoned">🛒 Incomplete (${abandoned.length})</button>
          <button type="button" class="ro-tab ${activeTab === "accountant" ? "active" : ""}" data-ro-tab="accountant">📊 Accountant</button>
          <button type="button" class="ro-tab ${activeTab === "reviews" ? "active" : ""}" data-ro-tab="reviews">⭐ Reviews (${storeReviews.length})</button>
          <button type="button" class="ro-tab ${activeTab === "tools" ? "active" : ""}" data-ro-tab="tools">⚙ Leopards / Sheets</button>
          <button type="button" class="ro-tab ${activeTab === "blocked" ? "active" : ""}" data-ro-tab="blocked">🚫 (${blocked.length})</button>
          <button type="button" class="ro-tab ${activeTab === "trash" ? "active" : ""}" data-ro-tab="trash">🗑 (${trashCount})</button>
        </div>

        <div id="roTabBody"></div>
      `;

      inner.querySelector("#roCloseBtn").onclick = () => bg.remove();
      inner.querySelectorAll("[data-ro-tab]").forEach(b => {
        b.onclick = () => { activeTab = b.dataset.roTab; renderPanel(); };
      });

      const body = inner.querySelector("#roTabBody");

      /* ========== TAB 1: ORDERS ========== */
      if (activeTab === "orders") {
        const curF = localStorage.getItem("roOrderFilter") || "all";
        const qStr = (localStorage.getItem("roOrderSearch") || "").trim().toLowerCase();

        const isPend = o => { const s = String(o.status || "new").toLowerCase(); return s.includes("new") || s.includes("pending") || s.includes("quote") || s.includes("change"); };
        const isConf = o => { const s = String(o.status || "").toLowerCase(); return (s.includes("confirm") || s.includes("verif")) && !s.includes("dispatch") && !s.includes("deliver"); };
        const isDisp = o => String(o.status || "").toLowerCase().includes("dispatch");
        const isDel = o => String(o.status || "").toLowerCase().includes("deliver");
        const isProb = o => { const s = String(o.status || "").toLowerCase(); return s.includes("issue") || s.includes("return") || s.includes("cancel") || s.includes("hold"); };

        const filterCards = [
          ["all", "All Active Orders", activeOrdersAll.length, `${realOrders.filter(o => !isProb(o)).length} Real`],
          ["pending", "⏳ Pending Verify", realOrders.filter(isPend).length, "Check Bank/TID"],
          ["confirmed", "✅ Confirmed", realOrders.filter(isConf).length, "Ready to Pack"],
          ["dispatched", "🚚 In Transit", realOrders.filter(isDisp).length, "On the way"],
          ["delivered", "📦 Delivered", realOrders.filter(isDel).length, money(realOrders.filter(isDel).reduce((a, b) => a + Number(b.total || 0), 0))],
          ["problem", "⚠️ Issue / Returned", realOrders.filter(isProb).length, "Courier/Cancel"]
        ];

        const filtered = activeOrdersAll.filter(o => {
          if (curF === "pending" && !isPend(o)) return false;
          if (curF === "confirmed" && !isConf(o)) return false;
          if (curF === "dispatched" && !isDisp(o)) return false;
          if (curF === "delivered" && !isDel(o)) return false;
          if (curF === "problem" && !isProb(o)) return false;
          if (qStr) {
            const hay = `${o.id} ${o.customer?.name || ""} ${o.customer?.phone || ""} ${o.tracking || ""}`.toLowerCase();
            if (!hay.includes(qStr)) return false;
          }
          return true;
        });

        body.innerHTML = `
          <div class="ro-grid2">
            ${filterCards.map(([k, lbl, n, sub]) => `
              <div class="ro-stat ${curF === k ? "active" : ""}" data-ro-f="${k}">
                <b>${k === "delivered" ? sub : n}</b>
                <span>${lbl}${k === "delivered" ? ` (${n})` : (sub ? ` · ${sub}` : "")}</span>
              </div>
            `).join("")}
          </div>
          <div style="display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap;">
            <input id="roQ" class="ro-inp" style="flex:1;margin:0;min-width:160px;" placeholder="🔍 Order ID, Phone, Name, Tracking..." value="${esc(localStorage.getItem("roOrderSearch") || "")}">
            <button type="button" id="roQBtn" class="ro-btn ro-btn-gold" style="margin:0;">Search</button>
            <button type="button" id="roClearTestsBtn" class="ro-btn ro-btn-red" style="margin:0;">🧪 Delete All Test</button>
          </div>
          <div id="roList"></div>
        `;

        body.querySelectorAll("[data-ro-f]").forEach(c => {
          c.onclick = () => { localStorage.setItem("roOrderFilter", c.dataset.roF); renderPanel(); };
        });
        body.querySelector("#roQBtn").onclick = () => {
          localStorage.setItem("roOrderSearch", body.querySelector("#roQ").value.trim());
          renderPanel();
        };
        body.querySelector("#roClearTestsBtn").onclick = async () => {
          const testCnt = orders.filter(o => o.isTest).length;
          if (!testCnt) return alert("No orders marked as 🧪 Test yet. Tap 🧪 Test on any test order first.");
          if (!confirm(`Permanently delete ${testCnt} Test orders?`)) return;
          await fetch("/api/admin/orders-manage", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": "Bearer " + getToken() },
            body: JSON.stringify({ action: "delete_all_test" })
          });
          orders = orders.filter(o => !o.isTest);
          renderPanel();
        };

        const listEl = body.querySelector("#roList");
        if (!filtered.length) {
          listEl.innerHTML = `<p style="text-align:center;color:#9ca3af;padding:18px;">No orders in this filter.</p>`;
          return;
        }

        listEl.innerHTML = filtered.map(o => {
          const idx = orders.indexOf(o);
          const st = o.status || "Pending Verification";
          const ph = o.customer?.phone || "";
          const wa = waPhone(ph);
          const ap = addrPartsCheck(o);
          const stL = st.toLowerCase();
          const cOk = ap.house && ap.area;
          const isConfSt = stL.includes("confirm") || stL.includes("verif") || stL.includes("dispatch") || stL.includes("deliver");
          const isDispSt = stL.includes("dispatch") || stL.includes("deliver");
          const isDelSt = stL.includes("deliver");

          const steps = [
            ["ORDER", true],
            ["ADDR", cOk],
            ["VERIFY", isConfSt],
            ["DISP", isDispSt],
            ["TRACK", isDispSt && !!o.tracking],
            ["DELIV", isDelSt]
          ];

          const missingList = [!ap.house ? "House/Shop No" : "", !ap.street ? "Street/Road" : "", !ap.area ? "Area/Landmark" : ""].filter(Boolean);
          const askAddrWa = encodeURIComponent(
            `Assalam o Alaikum ${o.customer?.name || ""}, aap ke Royal Chilghoza Order #${o.id} ke liye mukammal address (${missingList.join(", ") || "nearest landmark"}) darkar hai taa-ke parcel sahih pahanch sake. Shukriya!`
          );
          const portalUrl = `${window.location.origin}/order/${encodeURIComponent(o.id)}?token=${encodeURIComponent(o.token || "")}`;
          const waConfirmMsg = encodeURIComponent(`Assalam o Alaikum ${o.customer?.name || ""}, aap ka Order #${o.id} (${o.product?.name || ""} x${o.qty || 1}) verify aur confirm ho gaya hai! Track link: ${portalUrl}`);
          const waDispMsg = encodeURIComponent(`Assalam o Alaikum ${o.customer?.name || ""}, aap ka Order #${o.id} (${o.courierName || "Courier"}) par dispatch ho gaya hai.${o.tracking ? " Tracking: " + o.tracking : ""}\nLive Status: ${portalUrl}`);
          const waDelMsg = encodeURIComponent(`Assalam o Alaikum ${o.customer?.name || ""}, aap ka Order #${o.id} deliver ho gaya hai! Royal Chilghoza ka shukriya. Apna 5-Star review zaroor dein:\n${portalUrl}`);

          let slipAiHtml = "";
          if (o.paymentSlip || (o.slipAi && o.slipAi.checked)) {
            const sa = o.slipAi || {};
            if (sa.verdict === "FAKE_OR_UNRELATED") {
              slipAiHtml = `<div class="ro-alert al-red">🚨 <b>AI FAKE/INVALID SLIP (${esc(sa.imageType)}):</b> ${esc(sa.summary)}</div>`;
            } else if (sa.isReceipt) {
              slipAiHtml = `<div class="ro-alert al-ok">🤖 <b>AI Slip OK:</b> ${esc(sa.bankOrApp || "Bank")} · Rs.${esc(sa.amountPkr || "?")} · TID: ${esc(sa.tid || o.paymentTid || "-")}${sa.dateTime ? " · 🕒 " + esc(sa.dateTime) : ""}${sa.senderName ? " · From: " + esc(sa.senderName) : ""}</div>`;
            } else if (o.paymentSlip) {
              slipAiHtml = `<div class="ro-alert al-warn">⚠ Slip attached (click 🤖 Re-Audit Slip to inspect with AI)</div>`;
            }
          }

          const rk = o.risk || { score: 0, level: "GREEN", label: "🟢 Safe", reasons: [] };
          const rkCls = rk.level === "RED" ? "al-red" : (rk.level === "YELLOW" ? "al-warn" : "al-ok");

          return `
            <div class="ro-card" style="${o.isTest ? "border-color:#a855f7;opacity:.88;" : ""}">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
                <div>
                  <b style="color:#f5df86;font-size:.95rem;">#${esc(o.id)}</b>
                  ${o.isTest ? `<span class="ro-badge" style="background:#581c87;color:#e9d5ff;margin-left:4px;">🧪 TEST</span>` : ""}
                  ${o.isOverseas ? `<span class="ro-badge st-pend" style="margin-left:4px;">✈️ OVERSEAS</span>` : ""}
                </div>
                <span class="ro-badge ${badgeClass(st)}">${esc(st)}</span>
              </div>

              <div class="ro-steps">
                ${steps.map(([k, ok]) => `<div style="flex:1;text-align:center;font-size:.62rem;font-weight:800;color:${ok ? "#4ade80" : "#6b7280"};">${ok ? "✓" : "○"} ${k}</div>`).join("")}
              </div>

              <div class="ro-row"><span>Product</span><b>${esc(o.product?.name || "")} (${esc(o.variant?.label || "")}) × ${esc(o.qty || 1)}</b></div>
              <div class="ro-row"><span>Amount</span><b>${money(o.total)}${o.paymentVerified ? " ✅ PAID" : ""} (${esc(o.paymentChannel || o.paymentMode || "")})</b></div>
              <div class="ro-row"><span>Customer</span><b>${esc(o.customer?.name || "")} · <span dir="ltr">${esc(ph)}</span></b></div>
              <div class="ro-row"><span>City &amp; Address</span><b>${esc(o.customer?.city ? o.customer.city + " — " : "")}${esc(o.customer?.address || "")}</b></div>
              <div class="ro-row"><span>Delivery / Courier</span><b>${esc(o.courierName || o.deliveryMethod || "COD")}${o.courierCharge ? ` (Fee: ${money(o.courierCharge)})` : ""}</b></div>
              ${(o.paymentTid && o.paymentTid !== "SHIPPING_TBD") ? `<div class="ro-row"><span>TID</span><b dir="ltr">${esc(o.paymentTid)}</b></div>` : ""}
              ${o.paymentSlip ? `<div class="ro-row"><span>Slip</span><span><a href="${esc(o.paymentSlip)}" target="_blank" style="color:#d4af37;text-decoration:underline;font-weight:800;">View Receipt</a> · <button type="button" data-ro-delslip="${idx}" style="background:#7f1d1d;color:#fff;border:none;border-radius:6px;padding:2px 7px;font-size:.7rem;cursor:pointer;">🧹 Delete Slip</button></span></div>` : (o.slipDeleted ? `<div class="ro-row"><span>Slip</span><b style="color:#9ca3af;">Cleaned from Cloudinary ✓</b></div>` : "")}
              ${o.tracking ? `<div class="ro-row"><span>Tracking</span><b dir="ltr" style="color:#4ade80;">${esc(o.tracking)}</b></div>` : ""}
              ${o.courierNote ? `<div class="ro-row"><span>Courier Issue</span><b style="color:#fca5a5;">${esc(o.courierNote)}</b></div>` : ""}

              <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px;font-size:.68rem;font-weight:700;">
                <span style="padding:2px 7px;border-radius:99px;background:${ap.city ? "rgba(22,163,74,.2)" : "rgba(220,38,38,.2)"};color:${ap.city ? "#86efac" : "#fca5a5"};">${ap.city ? "✓" : "❌"} City</span>
                <span style="padding:2px 7px;border-radius:99px;background:${ap.house ? "rgba(22,163,74,.2)" : "rgba(245,158,11,.2)"};color:${ap.house ? "#86efac" : "#fde68a"};">${ap.house ? "✓" : "⚠"} House/No</span>
                <span style="padding:2px 7px;border-radius:99px;background:${ap.street ? "rgba(22,163,74,.2)" : "rgba(245,158,11,.2)"};color:${ap.street ? "#86efac" : "#fde68a"};">${ap.street ? "✓" : "⚠"} Street</span>
                <span style="padding:2px 7px;border-radius:99px;background:${ap.area ? "rgba(22,163,74,.2)" : "rgba(245,158,11,.2)"};color:${ap.area ? "#86efac" : "#fde68a"};">${ap.area ? "✓" : "⚠"} Area</span>
              </div>

              ${slipAiHtml}
              <div class="ro-alert ${rkCls}"><b>${esc(rk.label)} (${rk.score || 0}/100):</b> ${esc((rk.reasons || []).join(" · ") || "No flags")}</div>

              <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:8px;">
                <select class="ro-inp" data-ro-courier="${idx}" style="margin:0;">
                  ${["Leopards", "Pakistan Post", "TCS", "By-Hand", "Overseas"].map(c => `<option value="${c}" ${(o.courierName || "").includes(c) ? "selected" : ""}>${c}</option>`).join("")}
                </select>
                <input class="ro-inp" data-ro-track="${idx}" style="margin:0;" placeholder="Tracking #" value="${esc(o.tracking || "")}">
                <input class="ro-inp" data-ro-cfee="${idx}" type="number" style="margin:0;" placeholder="Courier Rs." value="${o.courierCharge || ""}">
              </div>

              <div style="margin-top:6px;">
                <button type="button" class="ro-btn ro-btn-gold" data-ro-save-trk="${idx}">💾 Save Courier/Fee</button>
                <button type="button" class="ro-btn" data-ro-leo-book="${idx}">🐆 Leopards Book</button>
                <button type="button" class="ro-btn" data-ro-leo-trk="${idx}">🐆 Leopards Track</button>
              </div>

              <div style="margin-top:4px;">
                <button type="button" class="ro-btn ro-btn-green" data-ro-verify="${idx}">${o.paymentVerified ? "✅ Payment Verified" : "💰 Verify Balance"}</button>
                <button type="button" class="ro-btn ro-btn-gold" data-ro-st="WhatsApp Confirmed" data-idx="${idx}">✅ Admin Confirm</button>
                <button type="button" class="ro-btn" data-ro-st="Dispatched" data-idx="${idx}">🚚 Dispatched</button>
                <button type="button" class="ro-btn ro-btn-green" data-ro-st="Delivered" data-idx="${idx}">📦 Delivered</button>
                <button type="button" class="ro-btn ro-btn-red" data-ro-issue="${idx}">⚠️ Courier Issue</button>
                <button type="button" class="ro-btn ro-btn-red" data-ro-st="Returned" data-idx="${idx}">↩ Returned</button>
              </div>

              <div style="margin-top:4px;">
                ${missingList.length ? `<a class="ro-btn ro-btn-wa" href="https://wa.me/${esc(wa)}?text=${askAddrWa}" target="_blank">📲 Ask Address</a>` : ""}
                <a class="ro-btn ro-btn-wa" href="https://wa.me/${esc(wa)}?text=${isDelSt ? waDelMsg : (isDispSt ? waDispMsg : waConfirmMsg)}" target="_blank">${isDelSt ? "⭐ WA Delivered+Review" : (isDispSt ? "🚚 WA Dispatch" : "📲 WA Confirm")}</a>
                ${o.paymentSlip ? `<button type="button" class="ro-btn" data-ro-audit="${idx}">🤖 Re-Audit Slip</button>` : ""}
                <button type="button" class="ro-btn" data-ro-test="${idx}">${o.isTest ? "✓ Real Order" : "🧪 Mark Test"}</button>
                <button type="button" class="ro-btn" data-ro-copy="${esc(portalUrl)}">🔗 Portal</button>
                <button type="button" class="ro-btn ro-btn-red" data-ro-blk="${esc(wa)}">🚫 Block</button>
                <button type="button" class="ro-btn ro-btn-red" data-ro-del="${idx}">🗑 Trash</button>
              </div>
            </div>
          `;
        }).join("");

        // Bind order actions
        listEl.querySelectorAll("[data-ro-save-trk]").forEach(b => {
          b.onclick = async () => {
            const i = +b.dataset.roSaveTrk;
            orders[i].courierName = listEl.querySelector(`[data-ro-courier="${i}"]`).value;
            orders[i].tracking = listEl.querySelector(`[data-ro-track="${i}"]`).value.trim();
            orders[i].courierCharge = Number(listEl.querySelector(`[data-ro-cfee="${i}"]`).value || 0);
            await saveOrders(orders);
            renderPanel();
          };
        });
        listEl.querySelectorAll("[data-ro-verify]").forEach(b => {
          b.onclick = async () => {
            const i = +b.dataset.roVerify;
            orders[i].paymentVerified = !orders[i].paymentVerified;
            if (orders[i].paymentVerified && /new|pending/i.test(orders[i].status || "")) orders[i].status = "WhatsApp Confirmed";
            await saveOrders(orders);
            syncGoogleSheet(orders[i]);
            renderPanel();
          };
        });
        listEl.querySelectorAll("[data-ro-st]").forEach(b => {
          b.onclick = async () => {
            const i = +b.dataset.idx;
            orders[i].status = b.dataset.roSt;
            await saveOrders(orders);
            syncGoogleSheet(orders[i]);
            renderPanel();
          };
        });
        listEl.querySelectorAll("[data-ro-issue]").forEach(b => {
          b.onclick = async () => {
            const i = +b.dataset.roIssue;
            const note = prompt("Courier Issue / Delay reason (e.g. Consignee not answering, Post Office hold):", orders[i].courierNote || "");
            if (note === null) return;
            orders[i].status = "Courier Issue";
            orders[i].courierNote = note.trim();
            await saveOrders(orders);
            renderPanel();
          };
        });
        listEl.querySelectorAll("[data-ro-test]").forEach(b => {
          b.onclick = async () => {
            const i = +b.dataset.roTest;
            orders[i].isTest = !orders[i].isTest;
            await saveOrders(orders);
            renderPanel();
          };
        });
        listEl.querySelectorAll("[data-ro-delslip]").forEach(b => {
          b.onclick = async () => {
            const i = +b.dataset.roDelslip;
            if (!confirm("Delete this receipt image from Cloudinary (25GB storage)? Order & Accountant data stays safe.")) return;
            b.textContent = "⏳...";
            const r = await fetch("/api/admin/delete-slip", {
              method: "POST",
              headers: { "Content-Type": "application/json", "Authorization": "Bearer " + getToken() },
              body: JSON.stringify({ orderId: orders[i].id })
            });
            const d = await r.json();
            if (d.ok) { orders[i].paymentSlip = ""; orders[i].slipDeleted = true; renderPanel(); }
            else alert("❌ " + (d.error || "Worker update needed for delete-slip"));
          };
        });
        listEl.querySelectorAll("[data-ro-audit]").forEach(b => {
          b.onclick = async () => {
            const i = +b.dataset.roAudit;
            b.textContent = "⏳ AI...";
            const r = await fetch("/api/codsaver-ai", {
              method: "POST",
              headers: { "Content-Type": "application/json", "Authorization": "Bearer " + getToken() },
              body: JSON.stringify({ task: "audit_slip", order: orders[i] })
            });
            const d = await r.json();
            if (d.ok && d.slipAi) {
              orders[i].slipAi = d.slipAi;
              await saveOrders(orders);
              renderPanel();
            } else alert("❌ " + (d.error || "AI busy"));
          };
        });
        listEl.querySelectorAll("[data-ro-leo-book], [data-ro-leo-trk]").forEach(b => {
          b.onclick = async () => {
            const isBook = b.hasAttribute("data-ro-leo-book");
            const i = +(isBook ? b.dataset.roLeoBook : b.dataset.roLeoTrk);
            b.textContent = "⏳...";
            try {
              const r = await fetch("/api/courier/leopards", {
                method: "POST",
                headers: { "Content-Type": "application/json", "Authorization": "Bearer " + getToken() },
                body: JSON.stringify({ action: isBook ? "book" : "track", orderId: orders[i].id, tracking: orders[i].tracking || "" })
              });
              const d = await r.json();
              if (d.ok) {
                if (d.tracking) orders[i].tracking = d.tracking;
                if (d.status) orders[i].status = d.status;
                orders[i].courierName = "Leopards";
                await saveOrders(orders);
                alert("✅ Leopards: " + (d.message || d.status || "Synced!"));
                renderPanel();
              } else alert("⚠️ " + (d.error || "Add Leopards API keys in Tools tab & update worker.js"));
            } catch (e) { alert("❌ Network error"); }
            b.textContent = isBook ? "🐆 Leopards Book" : "🐆 Leopards Track";
          };
        });
        listEl.querySelectorAll("[data-ro-copy]").forEach(b => {
          b.onclick = () => { navigator.clipboard?.writeText(b.dataset.roCopy); alert("Portal link copied!"); };
        });
        listEl.querySelectorAll("[data-ro-blk]").forEach(b => {
          b.onclick = async () => {
            const ph = b.dataset.roBlk;
            if (!ph || !confirm("Block " + ph + "?")) return;
            if (!blocked.some(x => (x.phone || x) === ph)) {
              blocked.push({ phone: ph, at: Date.now() });
              await kvSetSafe("blocked_numbers", blocked);
            }
            renderPanel();
          };
        });
        listEl.querySelectorAll("[data-ro-del]").forEach(b => {
          b.onclick = async () => {
            const i = +b.dataset.roDel;
            if (!confirm("Move #" + orders[i].id + " to Trash?")) return;
            orders[i].deleted = true;
            orders[i].deletedAt = Date.now();
            await saveOrders(orders);
            renderPanel();
          };
        });
      }

      /* ========== TAB 2: ABANDONED CHECKOUTS ========== */
      if (activeTab === "abandoned") {
        body.innerHTML = `
          <div class="ro-alert al-warn" style="margin-top:0;margin-bottom:10px;">
            🛒 Customers who entered Name &amp; Phone in Checkout but closed without placing the order. Tap WhatsApp to recover the sale!
          </div>
          ${abandoned.length ? abandoned.map((a, i) => {
            const waMsg = encodeURIComponent(`Assalam o Alaikum ${a.name || ""}! Aap ne Royal Chilghoza par ${a.product || "Chilgoza"} (${a.variant || ""}) ka order shuru kiya tha. Kya hum aap ki koi madad kar sakte hain?`);
            return `
              <div class="ro-card">
                <div style="display:flex;justify-content:space-between;"><b style="color:#f5df86;">${esc(a.name || "Visitor")}</b><span style="font-size:.72rem;color:#9ca3af;">${a.at ? new Date(a.at).toLocaleString() : ""}</span></div>
                <div class="ro-row"><span>Phone</span><b dir="ltr">${esc(a.phone || "")}</b></div>
                <div class="ro-row"><span>Product</span><b>${esc(a.product || "")} (${esc(a.variant || "")}) × ${esc(a.qty || 1)} · ${money(a.total || 0)}</b></div>
                ${a.address ? `<div class="ro-row"><span>Address</span><b>${esc(a.city || "")} ${esc(a.address || "")}</b></div>` : ""}
                <div style="margin-top:6px;">
                  <a class="ro-btn ro-btn-wa" href="https://wa.me/${esc(waPhone(a.phone))}?text=${waMsg}" target="_blank">💬 Recover on WhatsApp</a>
                  <button type="button" class="ro-btn ro-btn-red" data-ab-del="${i}">🗑 Remove</button>
                </div>
              </div>
            `;
          }).join("") : `<p style="text-align:center;color:#9ca3af;padding:20px;">No incomplete checkouts yet.</p>`}
        `;
        body.querySelectorAll("[data-ab-del]").forEach(b => {
          b.onclick = async () => {
            abandoned.splice(+b.dataset.abDel, 1);
            await kvSetSafe("store_abandoned", abandoned);
            renderPanel();
          };
        });
      }

      /* ========== TAB 3: TRUE ACCOUNTANT ========== */
      if (activeTab === "accountant") {
        const curF = localStorage.getItem("roAccFilter") || "all";
        const now = new Date();
        const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        const startWeek = startToday - (now.getDay() * 86400000);
        const startMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

        const list = realOrders.filter(o => {
          if (curF === "all") return true;
          const ts = o.createdAt || o.at || 0;
          if (curF === "today") return ts >= startToday;
          if (curF === "week") return ts >= startWeek;
          return ts >= startMonth;
        });

        let delCnt = 0, delAmt = 0, transitCnt = 0, transitAmt = 0, pendCntA = 0, pendAmt = 0, retCnt = 0, retAmt = 0;
        let verifiedCash = 0, soldKg = 0, courierFees = 0;

        list.forEach(o => {
          const amt = Number(o.total || 0);
          const st = String(o.status || "new").toLowerCase();
          const kgM = String(o.variant?.label || "").match(/(\d+(?:\.\d+)?)\s*(kg|g)/i);
          let unitKg = 1;
          if (kgM) unitKg = kgM[2].toLowerCase() === "g" ? parseFloat(kgM[1]) / 1000 : parseFloat(kgM[1]);
          const orderKg = unitKg * Number(o.qty || 1);

          if (st.includes("deliver")) {
            delCnt++; delAmt += amt;
            soldKg += orderKg;
            courierFees += Number(o.courierCharge || 0);
            verifiedCash += amt;
          } else if (st.includes("return") || st.includes("cancel")) {
            retCnt++; retAmt += amt;
            courierFees += Number(o.courierCharge || 0);
          } else if (st.includes("dispatch") || st.includes("confirm")) {
            transitCnt++; transitAmt += amt;
            soldKg += orderKg;
            courierFees += Number(o.courierCharge || 0);
            if (o.paymentVerified) verifiedCash += (Number(o.advanceDue || 0) || amt);
          } else {
            pendCntA++; pendAmt += amt;
          }
        });

        const stockInKg = Number(localStorage.getItem("roAccStockIn") || 0);
        const costPerKg = Number(localStorage.getItem("roAccCost") || 0);
        const otherExp = Number(localStorage.getItem("roAccExp") || 0);
        const closingKg = stockInKg - soldKg;
        const delKg = list.filter(o => String(o.status || "").toLowerCase().includes("deliver")).reduce((sum, o) => {
          const m = String(o.variant?.label || "").match(/(\d+(?:\.\d+)?)\s*(kg|g)/i);
          const u = m ? (m[2].toLowerCase() === "g" ? parseFloat(m[1]) / 1000 : parseFloat(m[1])) : 1;
          return sum + u * Number(o.qty || 1);
        }, 0);
        const realizedCost = delKg * costPerKg;
        const realizedProfit = delAmt - realizedCost - courierFees - otherExp;

        body.innerHTML = `
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
            ${[["today","Today"], ["week","This Week"], ["month","This Month"], ["all","All Real"]].map(([k, l]) =>
              `<button type="button" class="ro-btn ${curF === k ? "ro-btn-gold" : ""}" data-acc-f="${k}">${l}</button>`
            ).join("")}
          </div>

          <div class="ro-alert al-ok" style="margin-bottom:10px;">
            ✅ <b>True Accounting Rule:</b> Pending &amp; Unverified slips NEVER add fake profit. Real Net Profit counts ONLY <b>Delivered</b> orders (excluding 🧪 Test orders).
          </div>

          <div class="ro-grid2">
            <div class="ro-stat"><b>${money(delAmt)}</b><span>📦 Delivered Revenue (${delCnt})</span></div>
            <div class="ro-stat"><b>${money(verifiedCash)}</b><span>💰 Verified Cash Received</span></div>
            <div class="ro-stat"><b>${money(transitAmt)}</b><span>🚚 In Transit / Conf (${transitCnt})</span></div>
            <div class="ro-stat"><b>${money(pendAmt)}</b><span>⏳ Pending Verify (${pendCntA})</span></div>
            <div class="ro-stat"><b>${money(retAmt)}</b><span>↩ Returned / Cancel (${retCnt})</span></div>
            <div class="ro-stat"><b dir="ltr">${soldKg.toFixed(2)} KG</b><span>📤 Stock Out (Conf+Del)</span></div>
          </div>

          <div class="ro-card">
            <div style="font-size:.84rem;font-weight:800;color:#f5df86;margin-bottom:6px;">📦 1-Ton Stock, Cost, Courier &amp; Expenses Ledger</div>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;">
              <div><label style="font-size:.68rem;color:#c8c2b2;">Stock In (KG)</label><input id="accIn" type="number" class="ro-inp" value="${stockInKg || ""}" placeholder="1000"></div>
              <div><label style="font-size:.68rem;color:#c8c2b2;">Cost / KG (Rs.)</label><input id="accCost" type="number" class="ro-inp" value="${costPerKg || ""}" placeholder="5000"></div>
              <div><label style="font-size:.68rem;color:#c8c2b2;">Other Exp (Rs.)</label><input id="accExp" type="number" class="ro-inp" value="${otherExp || ""}" placeholder="0"></div>
            </div>
            <div style="margin-top:8px;">
              <button type="button" id="accSave" class="ro-btn ro-btn-gold">💾 Save Ledger</button>
              <button type="button" id="accReset" class="ro-btn ro-btn-red">↺ Reset Inputs</button>
            </div>
            <div style="margin-top:10px;font-size:.82rem;line-height:1.7;">
              <div class="ro-row"><span>Stock In / Out / Closing</span><b dir="ltr">${stockInKg.toFixed(1)} - ${soldKg.toFixed(1)} = <span style="color:${closingKg >= 0 ? "#4ade80" : "#f87171"};">${closingKg.toFixed(1)} KG</span></b></div>
              <div class="ro-row"><span>Delivered Goods Cost (${delKg.toFixed(1)} KG)</span><b>${money(realizedCost)}</b></div>
              <div class="ro-row"><span>Courier Charges Total</span><b>${money(courierFees)}</b></div>
              <div class="ro-row"><span>Other Expenses</span><b>${money(otherExp)}</b></div>
              <div class="ro-row" style="border:none;font-size:.95rem;"><span><b>Realized Net Profit</b></span><b style="color:${realizedProfit >= 0 ? "#4ade80" : "#f87171"};">${money(realizedProfit)}</b></div>
            </div>
          </div>

          <div>
            <button type="button" id="accCsv" class="ro-btn ro-btn-green">📥 Export Google Sheets / Excel (.csv)</button>
            <button type="button" id="accCopy" class="ro-btn">📋 Copy Summary</button>
          </div>
        `;

        body.querySelectorAll("[data-acc-f]").forEach(b => {
          b.onclick = () => { localStorage.setItem("roAccFilter", b.dataset.accF); renderPanel(); };
        });
        body.querySelector("#accSave").onclick = () => {
          localStorage.setItem("roAccStockIn", body.querySelector("#accIn").value || "0");
          localStorage.setItem("roAccCost", body.querySelector("#accCost").value || "0");
          localStorage.setItem("roAccExp", body.querySelector("#accExp").value || "0");
          renderPanel();
        };
        body.querySelector("#accReset").onclick = () => {
          if (!confirm("Reset Stock In, Cost/KG and Other Expenses to 0?")) return;
          localStorage.removeItem("roAccStockIn"); localStorage.removeItem("roAccCost"); localStorage.removeItem("roAccExp");
          renderPanel();
        };
        body.querySelector("#accCsv").onclick = () => exportCSV(realOrders);
        body.querySelector("#accCopy").onclick = () => {
          navigator.clipboard?.writeText(`Royal CODSaver (${curF})\nDelivered: ${delCnt} (${money(delAmt)})\nIn Transit: ${transitCnt} (${money(transitAmt)})\nPending: ${pendCntA} (${money(pendAmt)})\nCourier Fees: ${money(courierFees)}\nStock Closing: ${closingKg.toFixed(1)} KG\nReal Net Profit: ${money(realizedProfit)}`);
          alert("Copied!");
        };
      }

      /* ========== TAB 4: REVIEWS (STORE + MAIN) ========== */
      if (activeTab === "reviews") {
        body.innerHTML = `
          <div class="ro-alert al-ok" style="margin-top:0;margin-bottom:10px;">⭐ Moderate Store Buyer Reviews. You can Publish to Store or also Feature on Main Website.</div>
          ${storeReviews.length ? storeReviews.map((r, i) => `
            <div class="ro-card">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <b style="color:#f5df86;">${esc(r.name || "Buyer")} · ${"★".repeat(r.rating || 5)}</b>
                <span class="ro-badge ${r.published ? "st-conf" : "st-pend"}">${r.published ? "Published" : "Pending"}</span>
              </div>
              <div style="font-size:.74rem;color:#9ca3af;margin-top:2px;">${esc(r.country || "")} ${r.orderId ? "· #" + esc(r.orderId) : ""}</div>
              <p style="font-size:.82rem;margin:6px 0;">${esc(r.text || "")}</p>
              <button type="button" class="ro-btn ro-btn-gold" data-sr-tog="${i}">${r.published ? "🌫 Hide" : "👁 Publish to Store"}</button>
              <button type="button" class="ro-btn" data-sr-main="${i}">🌐 Also Feature on Main Site</button>
              <button type="button" class="ro-btn ro-btn-red" data-sr-del="${i}">🗑 Delete</button>
            </div>
          `).join("") : `<p style="text-align:center;color:#9ca3af;padding:16px;">No store reviews yet. Reviews submitted after delivery appear here.</p>`}
        `;
        body.querySelectorAll("[data-sr-tog]").forEach(b => {
          b.onclick = async () => {
            const i = +b.dataset.srTog;
            storeReviews[i].published = !storeReviews[i].published;
            await kvSetSafe("store_reviews", storeReviews);
            renderPanel();
          };
        });
        body.querySelectorAll("[data-sr-main]").forEach(b => {
          b.onclick = async () => {
            const r = storeReviews[+b.dataset.srMain];
            mainReviews.unshift({ name: r.name, country: r.country || "Pakistan", role: "Verified Buyer", rating: r.rating || 5, text: r.text, published: true });
            await kvSetSafe("reviews_data", mainReviews);
            alert("✅ Featured on Main Website 'What Our Clients Say'!");
          };
        });
        body.querySelectorAll("[data-sr-del]").forEach(b => {
          b.onclick = async () => {
            if (!confirm("Delete review?")) return;
            storeReviews.splice(+b.dataset.srDel, 1);
            await kvSetSafe("store_reviews", storeReviews);
            renderPanel();
          };
        });
      }

      /* ========== TAB 5: LEOPARDS API + GOOGLE SHEETS + CLOUDINARY CLEANUP ========== */
      if (activeTab === "tools") {
        body.innerHTML = `
          <div class="ro-card">
            <h4 style="margin:0 0 8px;color:#f5df86;">🐆 Leopards Courier COD API</h4>
            <label style="font-size:.74rem;color:#c8c2b2;">Leopards API Key (from Merchant Portal)</label>
            <input id="tlLeoKey" class="ro-inp" dir="ltr" value="${esc(settings.leopardsApiKey || "")}" placeholder="API Key">
            <label style="font-size:.74rem;color:#c8c2b2;display:block;margin-top:8px;">Leopards API Password</label>
            <input id="tlLeoPass" class="ro-inp" type="password" dir="ltr" value="${esc(settings.leopardsApiPass || "")}" placeholder="API Password">
            <label style="font-size:.74rem;color:#c8c2b2;display:block;margin-top:8px;">📊 Google Sheets Webhook URL (Optional Free Auto-Backup)</label>
            <input id="tlSheet" class="ro-inp" dir="ltr" value="${esc(settings.googleSheetWebhook || "")}" placeholder="https://script.google.com/macros/s/.../exec">
            <button type="button" id="tlSave" class="ro-btn ro-btn-gold" style="margin-top:10px;">💾 Save Integrations</button>
          </div>

          <div class="ro-card">
            <h4 style="margin:0 0 6px;color:#f5df86;">🧹 Cloudinary 25GB Free Storage Cleanup</h4>
            <p style="font-size:.76rem;color:#c8c2b2;margin:0 0 8px;">Delete payment receipt images of Delivered orders from Cloudinary while keeping all Order &amp; Accountant records intact.</p>
            <button type="button" id="tlClean30" class="ro-btn ro-btn-red">🧹 Delete Delivered Slips Older Than 30 Days</button>
            <button type="button" id="tlCleanAllDel" class="ro-btn ro-btn-red">🧹 Delete ALL Delivered Slips Now</button>
          </div>
        `;
        body.querySelector("#tlSave").onclick = async () => {
          settings.leopardsApiKey = body.querySelector("#tlLeoKey").value.trim();
          settings.leopardsApiPass = body.querySelector("#tlLeoPass").value.trim();
          settings.googleSheetWebhook = body.querySelector("#tlSheet").value.trim();
          await kvSetSafe("store_settings", settings);
          alert("✅ Leopards & Google Sheets settings saved!");
        };
        const runBulkClean = async (days) => {
          if (!confirm(`Delete Cloudinary slip images for Delivered orders${days ? " older than " + days + " days" : ""}?`)) return;
          const r = await fetch("/api/admin/delete-slip", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": "Bearer " + getToken() },
            body: JSON.stringify({ bulkDays: days })
          });
          const d = await r.json();
          if (d.ok) {
            alert(`✅ Cleaned ${d.cleaned || 0} receipt images from Cloudinary!`);
            orders = await kvGetSafe("store_orders", []);
            renderPanel();
          } else alert("❌ " + (d.error || "Update worker.js first"));
        };
        body.querySelector("#tlClean30").onclick = () => runBulkClean(30);
        body.querySelector("#tlCleanAllDel").onclick = () => runBulkClean(0);
      }

      /* ========== TAB 6: BLACKLIST ========== */
      if (activeTab === "blocked") {
        body.innerHTML = blocked.length ? blocked.map((x, i) => `
          <div class="ro-card" style="display:flex;justify-content:space-between;align-items:center;">
            <b dir="ltr">${esc(x.phone || x)}</b>
            <button type="button" class="ro-btn ro-btn-gold" data-ub="${i}">Unblock</button>
          </div>
        `).join("") : `<p style="text-align:center;color:#9ca3af;padding:18px;">Blacklist is empty.</p>`;
        body.querySelectorAll("[data-ub]").forEach(b => {
          b.onclick = async () => {
            blocked.splice(+b.dataset.ub, 1);
            await kvSetSafe("blocked_numbers", blocked);
            renderPanel();
          };
        });
      }

      /* ========== TAB 7: TRASH ========== */
      if (activeTab === "trash") {
        const trashed = orders.filter(o => o.deleted);
        body.innerHTML = `
          <div style="margin-bottom:10px;">
            <button type="button" id="roEmptyTrash" class="ro-btn ro-btn-red">🧹 Empty Trash Forever (${trashed.length})</button>
          </div>
          ${trashed.length ? trashed.map(o => {
            const i = orders.indexOf(o);
            return `
              <div class="ro-card">
                <div style="display:flex;justify-content:space-between;"><b style="color:#fca5a5;">#${esc(o.id)}</b><span>${money(o.total || 0)}</span></div>
                <div style="font-size:.78rem;color:#ccc;margin:4px 0;">${esc(o.customer?.name || "")} · ${esc(o.customer?.phone || "")}</div>
                <button type="button" class="ro-btn ro-btn-gold" data-tr-res="${i}">♻️ Restore</button>
                <button type="button" class="ro-btn ro-btn-red" data-tr-kill="${i}">❌ Delete Forever</button>
              </div>
            `;
          }).join("") : `<p style="text-align:center;color:#9ca3af;padding:18px;">Trash is empty.</p>`}
        `;
        body.querySelector("#roEmptyTrash").onclick = async () => {
          if (!trashed.length || !confirm("Permanently delete all trashed orders?")) return;
          orders = orders.filter(o => !o.deleted);
          await saveOrders(orders);
          renderPanel();
        };
        body.querySelectorAll("[data-tr-res]").forEach(b => {
          b.onclick = async () => {
            const i = +b.dataset.trRes;
            delete orders[i].deleted; delete orders[i].deletedAt;
            await saveOrders(orders);
            renderPanel();
          };
        });
        body.querySelectorAll("[data-tr-kill]").forEach(b => {
          b.onclick = async () => {
            const i = +b.dataset.trKill;
            if (!confirm("Delete permanently?")) return;
            orders.splice(i, 1);
            await saveOrders(orders);
            renderPanel();
          };
        });
      }
    }

    renderPanel();
  }
    window.openOrdersPanel = openOrdersPanel;

  function ensureOrdersFab() {
  // Floating button disabled - Orders panel now accessible via quickbar
}

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ensureOrdersFab);
  } else {
    ensureOrdersFab();
  }
  setTimeout(ensureOrdersFab, 1500);
})();
