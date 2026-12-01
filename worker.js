const MASTER_TOKEN = "8836862379:AAFom2IkQsD9mNsGCO8xJwd3HoAe9TTy8-A";
const MONETAG_ZONE_ID = "12393101";

const MINI_APP_HTML = `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Free Telegram Bot Maker</title>
  <script src="https://telegram.org/js/telegram-web-app.js"></script>
  <script src="//libtl.com/sdk.js" data-zone="${MONETAG_ZONE_ID}" data-sdk="show_${MONETAG_ZONE_ID}"></script>
  <style>
    body { font-family: Arial, sans-serif; padding: 18px; background: #f4f4f9; margin: 0; color: #222; }
    .box { background: #fff; padding: 20px; border-radius: 14px; box-shadow: 0 2px 10px rgba(0,0,0,0.08); text-align: center; margin-bottom: 14px; }
    .left { text-align: left; }
    h2 { margin-top: 0; font-size: 20px; }
    .steps { background: #f0f8ff; border-left: 4px solid #0088cc; padding: 12px 14px; border-radius: 8px; font-size: 14px; line-height: 1.55; margin: 12px 0; }
    .steps ol { margin: 6px 0 0 18px; padding: 0; }
    .steps li { margin-bottom: 6px; }
    code { background: #e2eef7; padding: 2px 6px; border-radius: 4px; font-weight: bold; }
    input, textarea, button { width: 100%; box-sizing: border-box; margin-top: 8px; padding: 12px; border-radius: 10px; border: 1px solid #ccc; font-size: 15px; }
    button { background: #0088cc; color: #fff; border: none; font-weight: bold; font-size: 16px; cursor: pointer; margin-top: 12px; }
    .bf-btn { background: #24a1de; margin-top: 6px; }
    .secondary { background: #eef2f5; color: #222; }
    button:disabled { opacity: 0.6; }
    .hidden { display: none; }
    .link-box { background: #eef7fc; padding: 12px; border-radius: 8px; word-break: break-all; font-weight: bold; color: #006699; margin-top: 10px; }
  </style>
</head>
<body>
  <!-- STEP 1: Ad Gate -->
  <div id="ad-step" class="box">
    <h2>Free Telegram Bot Maker</h2>
    <p>Please watch a quick ad to unlock your real Telegram Bot Builder.</p>
    <button id="watch-btn">Watch Ad & Start</button>
  </div>

  <!-- STEP 2: BotFather Instructions + Token Activation -->
  <div id="builder-step" class="box left hidden">
    <h2>Create Your Real Bot</h2>
    <div class="steps">
      <b>Step 1: Get Your Bot Token from @BotFather</b>
      <ol>
        <li>Tap <b>Open @BotFather</b> below.</li>
        <li>Send <code>/newbot</code> to @BotFather.</li>
        <li>Enter a <b>Name</b> for your bot (e.g. <i>My Store Bot</i>).</li>
        <li>Enter a <b>Username</b> ending in <code>bot</code> (e.g. <i>mystore_2026_bot</i>).</li>
        <li>Copy the <b>HTTP API Token</b> @BotFather sends you and come back here.</li>
      </ol>
      <button id="open-bf-btn" class="bf-btn">Open @BotFather</button>
    </div>

    <label><b>Step 2: Paste Your Bot Token</b></label>
    <input id="botToken" placeholder="1234567890:AAFxxxxxxxxxxxxxxxxxxxxxxxxxxx" />

    <label style="display:block; margin-top:12px;"><b>Step 3: Bot Welcome Message</b></label>
    <textarea id="welcomeMsg" rows="4" placeholder="Hello! Welcome to my bot..."></textarea>

    <button id="activate-btn">Activate Real Bot</button>
  </div>

  <!-- STEP 3: Live Bot Confirmation -->
  <div id="done-step" class="box hidden">
    <h2>Your Real Bot is LIVE!</h2>
    <p>Your bot is now active on Telegram. Open or share it below:</p>
    <div id="bot-link" class="link-box"></div>
    <button id="open-bot-btn">Open My New Bot</button>
    <button id="copy-btn" class="secondary">Copy Bot Link</button>
    <button id="another-btn" class="secondary">Create Another Bot</button>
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
      } catch (e) {}
      document.getElementById("ad-step").classList.add("hidden");
      document.getElementById("builder-step").classList.remove("hidden");
    }

    window.addEventListener("load", () => {
      setTimeout(() => {
        if (typeof window["show_${MONETAG_ZONE_ID}"] === "function") {
          triggerAd();
        }
      }, 800);
    });

    document.getElementById("watch-btn").onclick = triggerAd;

    document.getElementById("open-bf-btn").onclick = () => {
      tg.openTelegramLink("https://t.me/BotFather?start=newbot");
    };

    document.getElementById("activate-btn").onclick = async () => {
      const botToken = document.getElementById("botToken").value.trim();
      const welcomeMsg = document.getElementById("welcomeMsg").value.trim();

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
        body: JSON.stringify({ userId, botToken, welcomeMsg })
      });
      const data = await res.json();

      btn.disabled = false;
      btn.innerText = "Activate Real Bot";

      if (data.ok) {
        document.getElementById("builder-step").classList.add("hidden");
        document.getElementById("done-step").classList.remove("hidden");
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
      document.getElementById("done-step").classList.add("hidden");
      document.getElementById("ad-step").classList.remove("hidden");
      triggerAd();
    };
  </script>
</body>
</html>`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. Serve Mini App
    if (url.pathname === "/" && request.method === "GET") {
      return new Response(MINI_APP_HTML, {
        headers: {
          "Content-Type": "text/html; charset=UTF-8",
          "Cache-Control": "no-store",
        },
      });
    }

    // 2. Master Bot Webhook (@MyFreeBotMakerbot)
    if (url.pathname === `/webhook/${MASTER_TOKEN}` && request.method === "POST") {
      const update = await request.json();
      const chatId = update.message?.chat?.id;
      if (!chatId) return new Response("OK");

      await tg(MASTER_TOKEN, "sendMessage", {
        chat_id: chatId,
        text: "Welcome! Build your own real Telegram bot with its own @username in 1 minute.\n\nTap below to start:",
        reply_markup: {
          inline_keyboard: [[{ text: "Create Real Bot", web_app: { url: `${url.origin}/?v=3` } }]],
        },
      });
      return new Response("OK");
    }

    // 3. Dynamic Webhook for Every User's Real Bot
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
          inline_keyboard: [[{ text: "Create Your Own Bot", url: "https://t.me/MyFreeBotMakerbot" }]],
        },
      });
      return new Response("OK");
    }

    // 4. API Endpoint to Verify Token, Save Config & Set Webhook
    if (url.pathname === "/api/activate" && request.method === "POST") {
      const { userId, botToken, welcomeMsg } = await request.json();

      const me = await tg(botToken, "getMe", {});
      if (!me.ok) {
        return Response.json({ ok: false, error: "Invalid Bot Token. Copy the exact token from @BotFather." });
      }

      const botUsername = me.result.username;
      const botLink = `https://t.me/${botUsername}`;

      await env.BOTS.put(
        `realbot:${botToken}`,
        JSON.stringify({
          ownerId: userId,
          botUsername,
          welcomeMsg,
          createdAt: Date.now(),
        })
      );

      await tg(botToken, "setWebhook", {
        url: `${url.origin}/subbot/${botToken}`,
      });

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
