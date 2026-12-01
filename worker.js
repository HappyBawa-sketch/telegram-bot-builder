const MASTER_TOKEN = "8836862379:AAFom2IkQsD9mNsGCO8xJwd3HoAe9TTy8-A";
const MASTER_USERNAME = "MyFreeBotMakerbot";
const MONETAG_ZONE_ID = "12393101";

const MINI_APP_HTML = `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Bot Builder</title>
  <script src="https://telegram.org/js/telegram-web-app.js"></script>
  <script src="//libtl.com/sdk.js" data-zone="${MONETAG_ZONE_ID}" data-sdk="show_${MONETAG_ZONE_ID}"></script>
  <style>
    body { font-family: Arial, sans-serif; padding: 20px; background: #f4f4f9; }
    .box { background: #fff; padding: 20px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    input, textarea, button { width: 100%; box-sizing: border-box; margin-top: 12px; padding: 12px; border-radius: 8px; border: 1px solid #ddd; font-size: 15px; }
    button { background: #0088cc; color: white; border: none; font-weight: bold; }
  </style>
</head>
<body>
  <div class="box">
    <h2>Create Your Bot</h2>
    <p>1. Go to <b>@BotFather</b>, create a bot, and paste the token below:</p>
    <input id="token" placeholder="123456789:ABCdefGHI..." />
    <p>2. What should your bot reply when someone sends <b>/start</b>?</p>
    <textarea id="msg" rows="3" placeholder="Welcome to my bot!"></textarea>
    <button id="btn">Watch Ad & Create Bot</button>
  </div>

  <script>
    const tg = window.Telegram.WebApp;
    tg.ready();

    document.getElementById("btn").onclick = async () => {
      const botToken = document.getElementById("token").value.trim();
      const welcomeMsg = document.getElementById("msg").value.trim();
      if (!botToken || !welcomeMsg) return tg.showAlert("Please fill both fields!");
      if (botToken === "${MASTER_TOKEN}") return tg.showAlert("Use a NEW bot token from @BotFather, not the Master Bot token!");

      const btn = document.getElementById("btn");
      btn.disabled = true;
      btn.innerText = "Loading Ad...";

      try {
        if (typeof window["show_${MONETAG_ZONE_ID}"] === "function") {
          await window["show_${MONETAG_ZONE_ID}"]();
        }
      } catch (e) {
        console.log("Ad skipped or no fill:", e);
      }

      btn.innerText = "Creating Bot...";
      const res = await fetch("/api/deploy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ botToken, welcomeMsg })
      });
      const data = await res.json();

      btn.disabled = false;
      btn.innerText = "Watch Ad & Create Bot";

      if (data.ok) tg.showAlert("Done! Open @" + data.username + " and send /start!");
      else tg.showAlert("Error: " + data.error);
    };
  </script>
</body>
</html>`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/" && request.method === "GET") {
      return new Response(MINI_APP_HTML, {
        headers: { "Content-Type": "text/html; charset=UTF-8" },
      });
    }

    if (url.pathname === `/webhook/${MASTER_TOKEN}` && request.method === "POST") {
      const update = await request.json();
      const chatId = update.message?.chat?.id;
      if (chatId) {
        await tg(MASTER_TOKEN, "sendMessage", {
          chat_id: chatId,
          text: "Tap below to create your own Telegram bot:",
          reply_markup: {
            inline_keyboard: [[{ text: "Create a Bot", web_app: { url: url.origin } }]],
          },
        });
      }
      return new Response("OK");
    }

    if (url.pathname === "/api/deploy" && request.method === "POST") {
      const { botToken, welcomeMsg } = await request.json();
      const workerUrl = `${url.origin}/child/${botToken}`;

      const me = await tg(botToken, "getMe", {});
      if (!me.ok) return Response.json({ ok: false, error: "Invalid BotFather token!" });

      const hook = await tg(botToken, "setWebhook", { url: workerUrl });
      if (!hook.ok) return Response.json({ ok: false, error: "Could not activate bot." });

      await env.BOTS.put(botToken, JSON.stringify({ welcomeMsg }));
      return Response.json({ ok: true, username: me.result.username });
    }

    if (url.pathname.startsWith("/child/") && request.method === "POST") {
      const botToken = url.pathname.replace("/child/", "");
      const raw = await env.BOTS.get(botToken);
      if (!raw) return new Response("OK");

      const { welcomeMsg } = JSON.parse(raw);
      const update = await request.json();
      const chatId = update.message?.chat?.id;

      if (chatId && update.message?.text === "/start") {
        await tg(botToken, "sendMessage", {
          chat_id: chatId,
          text: welcomeMsg,
          reply_markup: {
            inline_keyboard: [[{ text: `Make your own bot (@${MASTER_USERNAME})`, url: `https://t.me/${MASTER_USERNAME}` }]],
          },
        });
      }
      return new Response("OK");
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
