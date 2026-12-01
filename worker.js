const MASTER_TOKEN = "8836862379:AAFom2IkQsD9mNsGCO8xJwd3HoAe9TTy8-A";
const MONETAG_ZONE_ID = "12393101";

// Add all bots/Mini Apps you own here so every visitor discovers them
const FEATURED_BOTS = [
  {
    name: "Spin & Earn — Daily Rewards",
    username: "Spinoearnbot",
    category: "Rewards & Games",
    desc: "Daily check-in streaks, spin wheel & instant rewards.",
  },
  {
    name: "Free Telegram Bot Maker",
    username: "MyFreeBotMakerbot",
    category: "Developer Tools",
    desc: "Launch your own real @username Telegram bot in 60 seconds.",
  },
];

const MINI_APP_HTML = `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Bot Maker & Marketplace</title>
  <script src="https://telegram.org/js/telegram-web-app.js"></script>
  <style>
    body { font-family: Arial, sans-serif; padding: 14px; background: #f4f4f9; margin: 0; color: #222; }
    #loader { text-align: center; padding-top: 40vh; color: #666; font-size: 16px; }
    .tabs { display: flex; gap: 8px; margin-bottom: 12px; }
    .tab-btn { flex: 1; padding: 11px; border-radius: 10px; border: none; font-weight: bold; font-size: 14px; cursor: pointer; background: #e2e8f0; color: #334155; }
    .tab-btn.active { background: #0088cc; color: #fff; }
    .box { background: #fff; padding: 18px; border-radius: 14px; box-shadow: 0 2px 10px rgba(0,0,0,0.08); text-align: center; margin-bottom: 12px; }
    .left { text-align: left; }
    h2 { margin: 0 0 10px 0; font-size: 19px; }
    h3 { margin: 14px 0 8px 0; font-size: 15px; color: #006699; }
    .steps { background: #f0f8ff; border-left: 4px solid #0088cc; padding: 12px; border-radius: 8px; font-size: 13.5px; line-height: 1.5; margin-bottom: 12px; }
    .steps ol { margin: 6px 0 0 18px; padding: 0; }
    .steps li { margin-bottom: 5px; }
    code { background: #e2eef7; padding: 2px 5px; border-radius: 4px; font-weight: bold; }
    input, textarea, select, button.action { width: 100%; box-sizing: border-box; margin-top: 8px; padding: 12px; border-radius: 10px; border: 1px solid #ccc; font-size: 14.5px; }
    button.action { background: #0088cc; color: #fff; border: none; font-weight: bold; font-size: 15.5px; cursor: pointer; margin-top: 12px; }
    .bf-btn { background: #24a1de !important; margin-top: 6px !important; }
    .secondary { background: #eef2f5 !important; color: #222 !important; }
    .hidden { display: none; }
    .link-box { background: #eef7fc; padding: 12px; border-radius: 8px; word-break: break-all; font-weight: bold; color: #006699; margin-top: 10px; }
    .dir-card { border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; margin-bottom: 10px; text-align: left; background: #fafcff; }
    .dir-top { display: flex; justify-content: space-between; align-items: center; }
    .dir-title { font-weight: bold; font-size: 15px; color: #111; }
    .badge { background: #e0f2fe; color: #0369a1; font-size: 11px; padding: 3px 8px; border-radius: 20px; font-weight: bold; }
    .dir-desc { font-size: 13px; color: #555; margin: 6px 0 8px 0; }
    .open-mini { background: #0088cc; color: #fff; border: none; padding: 7px 12px; border-radius: 8px; font-size: 13px; font-weight: bold; cursor: pointer; }
    .check-row { display: flex; align-items: center; gap: 8px; margin-top: 10px; font-size: 13.5px; }
    .check-row input { width: auto; margin: 0; }
  </style>
</head>
<body>
  <div id="loader">Loading...</div>

  <div id="app" class="hidden">
    <div class="tabs">
      <button id="tab-create" class="tab-btn active">Create Bot</button>
      <button id="tab-market" class="tab-btn">Bot Marketplace</button>
    </div>

    <!-- TAB 1: BOT BUILDER -->
    <div id="builder-step" class="box left">
      <h2>Create Your Real Bot</h2>
      <div class="steps">
        <b>Step 1: Get Your Bot Token from @BotFather</b>
        <ol>
          <li>Tap <b>Open @BotFather</b> below & send <code>/newbot</code>.</li>
          <li>Pick a <b>Name</b> and a <b>Username</b> ending in <code>bot</code>.</li>
          <li>Copy the <b>HTTP API Token</b> and paste it below.</li>
        </ol>
        <button id="open-bf-btn" class="action bf-btn">Open @BotFather</button>
      </div>

      <label><b>Step 2: Paste Your Bot Token</b></label>
      <input id="botToken" placeholder="1234567890:AAFxxxxxxxxxxxxxxxxxxxxxxxxxxx" />

      <label style="display:block; margin-top:10px;"><b>Step 3: Bot Welcome Message</b></label>
      <textarea id="welcomeMsg" rows="3" placeholder="Welcome! Here are our latest updates..."></textarea>

      <label style="display:block; margin-top:10px;"><b>Step 4: Category & Public Listing</b></label>
      <select id="category">
        <option value="Tools & Utilities">Tools & Utilities</option>
        <option value="Deals & Shopping">Deals & Shopping</option>
        <option value="Community & Channels">Community & Channels</option>
        <option value="Games & Entertainment">Games & Entertainment</option>
      </select>

      <label class="check-row">
        <input type="checkbox" id="listPublic" checked />
        <span>List my bot in the public Bot Marketplace</span>
      </label>

      <button id="activate-btn" class="action">Activate Real Bot</button>
    </div>

    <!-- CONFIRMATION VIEW -->
    <div id="done-step" class="box hidden">
      <h2>Your Real Bot is LIVE!</h2>
      <p>Your bot is active on Telegram with viral sharing enabled:</p>
      <div id="bot-link" class="link-box"></div>
      <button id="open-bot-btn" class="action">Open My New Bot</button>
      <button id="copy-btn" class="action secondary">Copy Bot Link</button>
      <button id="another-btn" class="action secondary">Create Another Bot</button>
    </div>

    <!-- TAB 2: CENTRAL BOT DIRECTORY / MARKETPLACE -->
    <div id="market-step" class="box left hidden">
      <h2>Bot Directory & Marketplace</h2>
      <p style="font-size:13px; color:#555; margin-top:0;">Discover official tools and live bots built by our community.</p>
      <h3>Official Featured Bots</h3>
      <div id="featured-list"></div>
      <h3>Community Created Bots</h3>
      <div id="community-list">Loading directory...</div>
    </div>
  </div>

  <script>
    const tg = window.Telegram.WebApp;
    tg.ready();
    tg.expand();
    const userId = tg.initDataUnsafe?.user?.id || "";
    let adPlayed = false;

    function unlockApp() {
      document.getElementById("loader").classList.add("hidden");
      document.getElementById("app").classList.remove("hidden");
      fetch("/api/track-open", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId })
      }).catch(() => {});
    }

    async function runAdImmediately() {
      if (adPlayed) return;
      adPlayed = true;
      try {
        if (typeof window["show_${MONETAG_ZONE_ID}"] === "function") {
          await window["show_${MONETAG_ZONE_ID}"]();
        }
      } catch (e) {}
      unlockApp();
    }

    const sdk = document.createElement("script");
    sdk.src = "//libtl.com/sdk.js";
    sdk.setAttribute("data-zone", "${MONETAG_ZONE_ID}");
    sdk.setAttribute("data-sdk", "show_${MONETAG_ZONE_ID}");
    sdk.onload = runAdImmediately;
    sdk.onerror = unlockApp;
    document.head.appendChild(sdk);

    setTimeout(() => { if (!adPlayed) unlockApp(); }, 4000);

    // Tab Navigation
    const tabCreate = document.getElementById("tab-create");
    const tabMarket = document.getElementById("tab-market");
    const builderStep = document.getElementById("builder-step");
    const doneStep = document.getElementById("done-step");
    const marketStep = document.getElementById("market-step");

    tabCreate.onclick = () => {
      tabCreate.classList.add("active");
      tabMarket.classList.remove("active");
      marketStep.classList.add("hidden");
      builderStep.classList.remove("hidden");
    };

    tabMarket.onclick = async () => {
      tabMarket.classList.add("active");
      tabCreate.classList.remove("active");
      builderStep.classList.add("hidden");
      doneStep.classList.add("hidden");
      marketStep.classList.remove("hidden");
      loadDirectory();
    };

    function renderCard(b) {
      return \`<div class="dir-card">
        <div class="dir-top">
          <span class="dir-title">\${b.name}</span>
          <span class="badge">\${b.category || "Bot"}</span>
        </div>
        <div class="dir-desc">\${b.desc || "Built with @MyFreeBotMakerbot"}</div>
        <button class="open-mini" onclick="tg.openTelegramLink('https://t.me/\${b.username}')">Open @\${b.username}</button>
      </div>\`;
    }

    async function loadDirectory() {
      const res = await fetch("/api/directory");
      const data = await res.json();
      document.getElementById("featured-list").innerHTML = data.featured.map(renderCard).join("");
      document.getElementById("community-list").innerHTML = data.community.length
        ? data.community.map(renderCard).join("")
        : "<p style='font-size:13px;color:#666;'>Be the first to list your bot here!</p>";
    }

    document.getElementById("open-bf-btn").onclick = () => {
      tg.openTelegramLink("https://t.me/BotFather?start=newbot");
    };

    document.getElementById("activate-btn").onclick = async () => {
      const botToken = document.getElementById("botToken").value.trim();
      const welcomeMsg = document.getElementById("welcomeMsg").value.trim();
      const category = document.getElementById("category").value;
      const listPublic = document.getElementById("listPublic").checked;

      if (!botToken || !botToken.includes(":")) {
        return tg.showAlert("Please paste a valid Bot Token from @BotFather.");
      }
      if (!welcomeMsg) {
        return tg.showAlert("Please enter a Welcome Message for your bot.");
      }

      const btn = document.getElementById("activate-btn");
      btn.disabled = true;
      btn.innerText = "Connecting to Telegram...";

      const res = await fetch("/api/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, botToken, welcomeMsg, category, listPublic })
      });
      const data = await res.json();

      btn.disabled = false;
      btn.innerText = "Activate Real Bot";

      if (data.ok) {
        builderStep.classList.add("hidden");
        doneStep.classList.remove("hidden");
        document.getElementById("bot-link").innerText = data.botLink;
      } else {
        tg.showAlert(data.error || "Invalid token. Please check and try again.");
      }
    };

    document.getElementById("open-bot-btn").onclick = () => {
      tg.openTelegramLink(document.getElementById("bot-link").innerText);
    };

    document.getElementById("copy-btn").onclick = () => {
      navigator.clipboard?.writeText(document.getElementById("bot-link").innerText);
      tg.showAlert("Bot link copied!");
    };

    document.getElementById("another-btn").onclick = () => {
      document.getElementById("botToken").value = "";
      document.getElementById("welcomeMsg").value = "";
      doneStep.classList.add("hidden");
      document.getElementById("app").classList.add("hidden");
      document.getElementById("loader").classList.remove("hidden");
      adPlayed = false;
      runAdImmediately();
    };
  </script>
</body>
</html>`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/" && request.method === "GET") {
      return new Response(MINI_APP_HTML, {
        headers: { "Content-Type": "text/html; charset=UTF-8", "Cache-Control": "no-store" },
      });
    }

    // Master Bot Webhook (@MyFreeBotMakerbot)
    if (url.pathname === `/webhook/${MASTER_TOKEN}` && request.method === "POST") {
      const update = await request.json();
      const chatId = update.message?.chat?.id;
      const text = update.message?.text || "";
      if (!chatId) return new Response("OK");

      if (text === "/stats") {
        const opens = (await env.BOTS.get("stats:opens")) || "0";
        const bots = (await env.BOTS.get("stats:bots")) || "0";
        await tg(MASTER_TOKEN, "sendMessage", {
          chat_id: chatId,
          text: `📊 Platform Stats (For LTV Tracking):\n• Mini App Sessions: ${opens}\n• Active Real Bots Created: ${bots}`,
        });
        return new Response("OK");
      }

      await tg(MASTER_TOKEN, "sendMessage", {
        chat_id: chatId,
        text: "Build your own real Telegram bot in 60 seconds or explore top bots in our Marketplace:",
        reply_markup: {
          inline_keyboard: [[{ text: "Open Bot Maker & Marketplace", web_app: { url: `${url.origin}/?v=5` } }]],
        },
      });
      return new Response("OK");
    }

    // Child Bot Webhook (Keeps viral "Create Your Own Bot" footer on every free bot)
    if (url.pathname.startsWith("/subbot/") && request.method === "POST") {
      const childToken = url.pathname.replace("/subbot/", "");
      const update = await request.json();
      const chatId = update.message?.chat?.id;
      if (!chatId) return new Response("OK");

      const raw = await env.BOTS.get(`realbot:${childToken}`);
      if (!raw) return new Response("OK");

      const bot = JSON.parse(raw);
      await tg(childToken, "sendMessage", {
        chat_id: chatId,
        text: bot.welcomeMsg,
        reply_markup: {
          inline_keyboard: [[{ text: "⚡ Powered by / Create Your Own Bot", url: "https://t.me/MyFreeBotMakerbot" }]],
        },
      });
      return new Response("OK");
    }

    // Track Ad Sessions for LTV Calculation
    if (url.pathname === "/api/track-open" && request.method === "POST") {
      const current = Number((await env.BOTS.get("stats:opens")) || "0");
      await env.BOTS.put("stats:opens", String(current + 1));
      return Response.json({ ok: true });
    }

    // Directory / Marketplace Feed
    if (url.pathname === "/api/directory" && request.method === "GET") {
      const rawDir = await env.BOTS.get("directory:public");
      const community = rawDir ? JSON.parse(rawDir) : [];
      return Response.json({ featured: FEATURED_BOTS, community });
    }

    // Activate User's Real Bot + Optionally Add to Public Directory
    if (url.pathname === "/api/activate" && request.method === "POST") {
      const { userId, botToken, welcomeMsg, category, listPublic } = await request.json();

      const me = await tg(botToken, "getMe", {});
      if (!me.ok) {
        return Response.json({ ok: false, error: "Invalid Bot Token. Copy the exact token from @BotFather." });
      }

      const botUsername = me.result.username;
      const botName = me.result.first_name || botUsername;
      const botLink = `https://t.me/${botUsername}`;

      await env.BOTS.put(
        `realbot:${botToken}`,
        JSON.stringify({ ownerId: userId, botUsername, welcomeMsg, category, createdAt: Date.now() })
      );

      const botCount = Number((await env.BOTS.get("stats:bots")) || "0");
      await env.BOTS.put("stats:bots", String(botCount + 1));

      if (listPublic) {
        const rawDir = await env.BOTS.get("directory:public");
        const dir = rawDir ? JSON.parse(rawDir) : [];
        const filtered = dir.filter((b) => b.username !== botUsername);
        filtered.unshift({
          name: botName,
          username: botUsername,
          category,
          desc: welcomeMsg.slice(0, 90),
        });
        await env.BOTS.put("directory:public", JSON.stringify(filtered.slice(0, 50)));
      }

      await tg(botToken, "setWebhook", { url: `${url.origin}/subbot/${botToken}` });

      if (userId) {
        await tg(MASTER_TOKEN, "sendMessage", {
          chat_id: userId,
          text: `🎉 Your real bot @${botUsername} is LIVE!\n\nOpen it here: ${botLink}`,
        });
      }

      return Response.json({ ok: true, botLink });
    }

    return new Response("Not Found", { status: 404 });
  },
};

async function tg(token, method, body) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json();
    }
