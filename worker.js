const MASTER_TOKEN = "8836862379:AAFom2IkQsD9mNsGCO8xJwd3HoAe9TTy8-A";
const MASTER_USERNAME = "MyFreeBotMakerbot";
const MONETAG_ZONE_ID = "12393101";

const AD_ACTIVATE_HTML = `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Activate Your Bot</title>
  <script src="https://telegram.org/js/telegram-web-app.js"></script>
  <script src="//libtl.com/sdk.js" data-zone="${MONETAG_ZONE_ID}" data-sdk="show_${MONETAG_ZONE_ID}"></script>
  <style>
    body { font-family: Arial, sans-serif; padding: 24px; background: #f4f4f9; text-align: center; }
    .box { background: #fff; padding: 24px; border-radius: 14px; box-shadow: 0 2px 10px rgba(0,0,0,0.08); }
    button { width: 100%; padding: 14px; border-radius: 10px; border: none; background: #0088cc; color: #fff; font-size: 16px; font-weight: bold; margin-top: 16px; }
  </style>
</head>
<body>
  <div class="box">
    <h2>Launch Your Bot</h2>
    <p>Watch a short ad to activate your custom bot link for free.</p>
    <button id="btn">Watch Ad & Activate Bot</button>
  </div>

  <script>
    const tg = window.Telegram.WebApp;
    tg.ready();
    const params = new URLSearchParams(window.location.search);
    const chatId = params.get("cid");

    document.getElementById("btn").onclick = async () => {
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

      btn.innerText = "Activating Bot...";
      const res = await fetch("/api/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId })
      });
      const data = await res.json();

      if (data.ok) {
        tg.showAlert("Your bot is LIVE! Check your chat for your shareable link.", () => tg.close());
      } else {
        btn.disabled = false;
        btn.innerText = "Watch Ad & Activate Bot";
        tg.showAlert("Error: " + data.error);
      }
    };
  </script>
</body>
</html>`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. Mini App Ad Activation Screen
    if (url.pathname === "/activate" && request.method === "GET") {
      return new Response(AD_ACTIVATE_HTML, {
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

      // Handle visitors opening a user-created bot deep link: /start bot_XXXXXX
      if (text.startsWith("/start bot_")) {
        const botId = text.replace("/start ", "").trim();
        const rawBot = await env.BOTS.get(`subbot:${botId}`);
        if (!rawBot) {
          await tg(MASTER_TOKEN, "sendMessage", {
            chat_id: chatId,
            text: "This bot link does not exist or has expired.\n\nSend /newbot to create your own free bot!",
          });
          return new Response("OK");
        }

        const bot = JSON.parse(rawBot);
        await tg(MASTER_TOKEN, "sendMessage", {
          chat_id: chatId,
          text: `🤖 ${bot.botName}\n\n${bot.welcomeMsg}`,
          reply_markup: {
            inline_keyboard: [
              [{ text: "Create Your Own Free Bot", url: `https://t.me/${MASTER_USERNAME}?start=create` }],
            ],
          },
        });
        return new Response("OK");
      }

      const stateKey = `draft:${chatId}`;
      const rawDraft = await env.BOTS.get(stateKey);
      const draft = rawDraft ? JSON.parse(rawDraft) : null;

      // Start creating a new bot
      if (text === "/start" || text === "/start create" || text === "/newbot") {
        await env.BOTS.put(stateKey, JSON.stringify({ step: "WAIT_NAME" }));
        await tg(MASTER_TOKEN, "sendMessage", {
          chat_id: chatId,
          text: "Welcome to @MyFreeBotMakerbot! Create your own bot in 10 seconds—no @BotFather needed.\n\nStep 1: Send the Name of your new bot:",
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
            text: "You haven't created any bots yet. Send /newbot to create one!",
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

      // Step 1: Save Bot Name and ask for Welcome Message
      if (draft?.step === "WAIT_NAME") {
        await env.BOTS.put(stateKey, JSON.stringify({ step: "WAIT_MSG", botName: text }));
        await tg(MASTER_TOKEN, "sendMessage", {
          chat_id: chatId,
          text: `Bot Name set to "${text}"!\n\nStep 2: Now send the Welcome Message visitors will see when they open your bot:`,
        });
        return new Response("OK");
      }

      // Step 2: Save Welcome Message and show Watch Ad button
      if (draft?.step === "WAIT_MSG") {
        await env.BOTS.put(stateKey, JSON.stringify({ ...draft, step: "READY", welcomeMsg: text }));
        await tg(MASTER_TOKEN, "sendMessage", {
          chat_id: chatId,
          text: `Your bot "${draft.botName}" is ready!\n\nTap below to watch a short ad and get your live shareable bot link:`,
          reply_markup: {
            inline_keyboard: [
              [{ text: "Watch Ad & Activate Bot", web_app: { url: `${url.origin}/activate?cid=${chatId}` } }],
            ],
          },
        });
        return new Response("OK");
      }

      await tg(MASTER_TOKEN, "sendMessage", {
        chat_id: chatId,
        text: "Commands:\n/newbot - Create a new bot\n/mybots - View your created bots",
      });
      return new Response("OK");
    }

    // 3. Finalize & Issue Instant Bot Link After Ad
    if (url.pathname === "/api/activate" && request.method === "POST") {
      const { chatId } = await request.json();
      const stateKey = `draft:${chatId}`;
      const rawDraft = await env.BOTS.get(stateKey);
      if (!rawDraft) return Response.json({ ok: false, error: "Session expired. Send /newbot in chat." });

      const { botName, welcomeMsg } = JSON.parse(rawDraft);
      const botId = "bot_" + Math.random().toString(36).substring(2, 9);
      const botLink = `https://t.me/${MASTER_USERNAME}?start=${botId}`;

      await env.BOTS.put(`subbot:${botId}`, JSON.stringify({ ownerId: chatId, botName, welcomeMsg }));

      const listRaw = await env.BOTS.get(`userbots:${chatId}`);
      const bots = listRaw ? JSON.parse(listRaw) : [];
      bots.push({ botId, botName });
      await env.BOTS.put(`userbots:${chatId}`, JSON.stringify(bots));
      await env.BOTS.delete(stateKey);

      await tg(MASTER_TOKEN, "sendMessage", {
        chat_id: chatId,
        text: `🎉 Your bot "${botName}" is LIVE!\n\nShare this link with anyone:\n${botLink}\n\nSend /mybots anytime to see all your bots.`,
      });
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
