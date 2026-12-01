const MASTER_TOKEN = "8836862379:AAFom2IkQsD9mNsGCO8xJwd3HoAe9TTy8-A";
const MASTER_USERNAME = "MyFreeBotMakerbot";
const MONETAG_ZONE_ID = "12393101";

const MINI_APP_HTML = `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Free Bot Maker</title>
  <script src="https://telegram.org/js/telegram-web-app.js"></script>
  <script src="//libtl.com/sdk.js" data-zone="${MONETAG_ZONE_ID}" data-sdk="show_${MONETAG_ZONE_ID}"></script>
  <style>
    body { font-family: Arial, sans-serif; padding: 20px; background: #f4f4f9; margin: 0; }
    .box { background: #fff; padding: 22px; border-radius: 14px; box-shadow: 0 2px 10px rgba(0,0,0,0.08); text-align: center; }
    input, textarea, button { width: 100%; box-sizing: border-box; margin-top: 12px; padding: 13px; border-radius: 10px; border: 1px solid #ddd; font-size: 15px; }
    button { background: #0088cc; color: #fff; border: none; font-weight: bold; font-size: 16px; cursor: pointer; }
    button:disabled { opacity: 0.6; }
    .hidden { display: none; }
    .left { text-align: left; }
    .link-box { background: #eef7fc; padding: 12px; border-radius: 8px; word-break: break-all; font-weight: bold; color: #006699; margin-top: 12px; }
  </style>
</head>
<body>
  <!-- STEP 1: AD GATE FIRST -->
  <div id="ad-step" class="box">
    <h2>Free Telegram Bot Maker</h2>
    <p>Watch a quick ad first to unlock instant bot creation (no @BotFather needed).</p>
    <button id="watch-btn">Watch Ad & Start</button>
  </div>

  <!-- STEP 2: BOT BUILDER FORM (UNLOCKED AFTER AD) -->
  <div id="builder-step" class="box left hidden">
    <h2>Create Your Bot</h2>
    <label><b>1. Bot Name</b></label>
    <input id="botName" placeholder="e.g. Deals & Offers Bot" />
    <label style="display:block; margin-top:14px;"><b>2. Welcome Message</b></label>
    <textarea id="welcomeMsg" rows="4" placeholder="Welcome! Here are today's updates..."></textarea>
    <button id="create-btn">Create Live Bot</button>
  </div>

  <!-- STEP 3: LIVE BOT LINK -->
  <div id="done-step" class="box hidden">
    <h2>Your Bot is LIVE!</h2>
    <p>Share your new bot link anywhere:</p>
    <div id="bot-link" class="link-box"></div>
    <button id="copy-btn">Copy Bot Link</button>
    <button id="another-btn" style="background:#555;">Create Another Bot</button>
  </div>

  <script>
    const tg = window.Telegram.WebApp;
    tg.ready();
    tg.expand();

    const userId = tg.initDataUnsafe?.user?.id || "";

    async function triggerAd() {
      const btn = document.getElementById("watch-btn");
      btn.disabled = true;
      btn.innerText = "Loading Ad...";

      try {
        if (typeof window["show_${MONETAG_ZONE_ID}"] === "function") {
          await window["show_${MONETAG_ZONE_ID}"]();
        }
      } catch (e) {
        console.log("Ad skipped or no fill:", e);
      }

      document.getElementById("ad-step").classList.add("hidden");
      document.getElementById("builder-step").classList.remove("hidden");
    }

    // Automatically attempt ad shortly after SDK loads, plus manual button fallback
    window.addEventListener("load", () => {
      setTimeout(() => {
        if (typeof window["show_${MONETAG_ZONE_ID}"] === "function") {
          triggerAd();
        }
      }, 800);
    });

    document.getElementById("watch-btn").onclick = triggerAd;

    document.getElementById("create-btn").onclick = async () => {
      const botName = document.getElementById("botName").value.trim();
      const welcomeMsg = document.getElementById("welcomeMsg").value.trim();
      if (!botName || !welcomeMsg) return tg.showAlert("Please enter both a Bot Name and Welcome Message!");

      const btn = document.getElementById("create-btn");
      btn.disabled = true;
      btn.innerText = "Creating Bot...";

      const res = await fetch("/api/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, botName, welcomeMsg })
      });
      const data = await res.json();

      btn.disabled = false;
      btn.innerText = "Create Live Bot";

      if (data.ok) {
        document.getElementById("builder-step").classList.add("hidden");
        document.getElementById("done-step").classList.remove("hidden");
        document.getElementById("bot-link").innerText = data.botLink;
      } else {
        tg.showAlert("Error: " + data.error);
      }
    };

    document.getElementById("copy-btn").onclick = () => {
      const link = document.getElementById("bot-link").innerText;
      navigator.clipboard?.writeText(link);
      tg.showAlert("Link copied!");
    };

    document.getElementById("another-btn").onclick = () => {
      document.getElementById("botName").value = "";
      document.getElementById("welcomeMsg").value = "";
      document.getElementById("done-step").classList.add("hidden");
      document.getElementById("ad-step").classList.remove("hidden");
      const watchBtn = document.getElementById("watch-btn");
      watchBtn.disabled = false;
      watchBtn.innerText = "Watch Ad & Start";
    };
  </script>
</body>
</html>`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. Serve Ad-First Mini App on BOTH "/" and "/activate"
    if ((url.pathname === "/" || url.pathname === "/activate") && request.method === "GET") {
      return new Response(MINI_APP_HTML, {
        headers: { "Content-Type": "text/html; charset=UTF-8" },
      });
    }

    // 2. Main Bot Webhook (@MyFreeBotMakerbot)
    if (url.pathname === `/webhook/${MASTER_TOKEN}` && request.method === "POST") {
      const update = await request.json();
      const msg = update.message;
      const chatId = msg?.chat?.id;
      const text = msg?.text?.trim();
      if (!chatId || !text) return new Response("OK");

      // Visitor opening a created bot link: /start bot_XXXXXX
      if (text.startsWith("/start bot_")) {
        const botId = text.replace("/start ", "").trim();
        const rawBot = await env.BOTS.get(`subbot:${botId}`);
        if (!rawBot) {
          await tg(MASTER_TOKEN, "sendMessage", {
            chat_id: chatId,
            text: "This bot link does not exist or has expired.",
            reply_markup: {
              inline_keyboard: [[{ text: "Create Your Own Free Bot", web_app: { url: url.origin } }]],
            },
          });
          return new Response("OK");
        }

        const bot = JSON.parse(rawBot);
        await tg(MASTER_TOKEN, "sendMessage", {
          chat_id: chatId,
          text: `🤖 ${bot.botName}\n\n${bot.welcomeMsg}`,
          reply_markup: {
            inline_keyboard: [[{ text: "Create Your Own Free Bot", web_app: { url: url.origin } }]],
          },
        });
        return new Response("OK");
      }

      // View user's created bots
      if (text === "/mybots") {
        const listRaw = await env.BOTS.get(`userbots:${chatId}`);
        const bots = listRaw ? JSON.parse(listRaw) : [];
        if (bots.length === 0) {
          await tg(MASTER_TOKEN, "sendMessage", {
            chat_id: chatId,
            text: "You haven't created any bots yet! Tap below to create one in 10 seconds:",
            reply_markup: {
              inline_keyboard: [[{ text: "Create Free Bot", web_app: { url: url.origin } }]],
            },
          });
        } else {
          const lines = bots.map((b, i) => `${i + 1}. ${b.botName}\nhttps://t.me/${MASTER_USERNAME}?start=${b.botId}`);
          await tg(MASTER_TOKEN, "sendMessage", {
            chat_id: chatId,
            text: `Your Bots:\n\n${lines.join("\n\n")}`,
          });
        }
        return new Response("OK");
      }

      // Default /start or /newbot -> Opens the Ad-First Bot Builder immediately
      await tg(MASTER_TOKEN, "sendMessage", {
        chat_id: chatId,
        text: "Welcome to @MyFreeBotMakerbot!\n\nCreate your own Telegram bot in 10 seconds—no @BotFather needed. Tap below to begin:",
        reply_markup: {
          inline_keyboard: [[{ text: "Create Free Bot", web_app: { url: url.origin } }]],
        },
      });
      return new Response("OK");
    }

    // 3. Create & Save Bot Immediately
    if (url.pathname === "/api/create" && request.method === "POST") {
      const { userId, botName, welcomeMsg } = await request.json();
      if (!botName || !welcomeMsg) {
        return Response.json({ ok: false, error: "Bot name and welcome message are required." });
      }

      const botId = "bot_" + Math.random().toString(36).substring(2, 9);
      const botLink = `https://t.me/${MASTER_USERNAME}?start=${botId}`;

      await env.BOTS.put(`subbot:${botId}`, JSON.stringify({ ownerId: userId, botName, welcomeMsg }));

      if (userId) {
        const listRaw = await env.BOTS.get(`userbots:${userId}`);
        const bots = listRaw ? JSON.parse(listRaw) : [];
        bots.push({ botId, botName });
        await env.BOTS.put(`userbots:${userId}`, JSON.stringify(bots));

        await tg(MASTER_TOKEN, "sendMessage", {
          chat_id: userId,
          text: `🎉 Your bot "${botName}" is LIVE!\n\nShare this link with anyone:\n${botLink}`,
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
