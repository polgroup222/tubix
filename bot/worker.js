// TUBIX — заявки з сайту в Telegram (Cloudflare Worker)
//
// Змінні в Cloudflare (Settings → Variables and Secrets):
//   BOT_TOKEN  (Secret)  — токен бота від @BotFather
//   CHAT_ID    (Text)    — куди слати заявки; кілька чатів через кому
//
// Адреси:
//   POST /order  — сайт надсилає сюди заявку {phone, email, name, product}
//   GET  /setup  — один раз відкрити в браузері: підключає бота до цього Worker
//   POST /tg     — сюди Telegram надсилає натискання кнопок і повідомлення

const ALLOWED_ORIGINS = ['https://polgroup222.github.io'];

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const origin = req.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });

    if (!env.BOT_TOKEN) return text('BOT_TOKEN не задано у змінних Worker', 500);

    if (url.pathname === '/setup') {
      const r = await tg(env, 'setWebhook', {
        url: `${url.origin}/tg`,
        secret_token: await hookSecret(env),
        allowed_updates: ['message', 'callback_query'],
      });
      const me = await tg(env, 'getMe', {});
      return text(r.ok
        ? `Готово! Бот @${me.result?.username} підключено.\n\nТепер напишіть боту /start у Telegram — він відповість вашим CHAT_ID.`
        : `Помилка: ${r.description}`);
    }

    if (url.pathname === '/tg' && req.method === 'POST') {
      if (req.headers.get('X-Telegram-Bot-Api-Secret-Token') !== await hookSecret(env)) return text('forbidden', 403);
      const u = await req.json();
      if (u.message?.text?.startsWith('/start')) {
        const id = u.message.chat.id;
        const known = chatIds(env).includes(String(id));
        await tg(env, 'sendMessage', {
          chat_id: id,
          text: known
            ? 'Цей чат уже отримує заявки TUBIX ✅'
            : `Ваш CHAT_ID: ${id}\n\nДодайте його у змінну CHAT_ID у Cloudflare, і заявки з сайту почнуть приходити сюди.`,
        });
      }
      const cq = u.callback_query;
      if (cq && cq.data === 'take' && chatIds(env).includes(String(cq.message.chat.id))) {
        const who = [cq.from.first_name, cq.from.last_name].filter(Boolean).join(' ') || cq.from.username || 'менеджер';
        const time = new Date().toLocaleString('uk-UA', { timeZone: 'Europe/Kyiv', hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });
        const body = (cq.message.text || '').replace(/\n*⚪.*$/s, '');
        await tg(env, 'editMessageText', {
          chat_id: cq.message.chat.id,
          message_id: cq.message.message_id,
          text: `${body}\n\n✅ Взято в роботу: ${who}, ${time}`,
        });
        await tg(env, 'answerCallbackQuery', { callback_query_id: cq.id, text: 'Взято в роботу ✅' });
      } else if (cq) {
        await tg(env, 'answerCallbackQuery', { callback_query_id: cq.id });
      }
      return text('ok');
    }

    if (url.pathname === '/order' && req.method === 'POST') {
      let d;
      try { d = await req.json(); } catch { return json({ ok: false, error: 'bad json' }, 400, cors); }
      if (d.website) return json({ ok: true }, 200, cors); // honeypot від спам-ботів
      const phone = clean(d.phone, 30), email = clean(d.email, 80), name = clean(d.name, 60), product = clean(d.product, 120);
      const qty = Math.max(1, Math.min(99, parseInt(d.qty, 10) || 1));
      if (phone.replace(/\D/g, '').length < 10 || !name) return json({ ok: false, error: 'invalid' }, 400, cors);
      const ids = chatIds(env);
      if (!ids.length) return json({ ok: false, error: 'CHAT_ID не задано' }, 500, cors);

      const msg =
        `🛷 Нова заявка TUBIX\n\n` +
        `📞 Номер: ${phone}\n` +
        `✉️ Пошта: ${email || '—'}\n` +
        `👤 Ім'я: ${name}` +
        (product ? `\n🛒 Товар: ${product}` : '') +
        `\n🔢 Кількість: ${qty} шт` +
        `\n\n⚪ Статус: не взято в роботу`;
      let sent = 0;
      for (const id of ids) {
        const r = await tg(env, 'sendMessage', {
          chat_id: id,
          text: msg,
          reply_markup: { inline_keyboard: [[{ text: '✅ Взяв в роботу', callback_data: 'take' }]] },
        });
        if (r.ok) sent++;
      }
      return json({ ok: sent > 0 }, sent ? 200 : 502, cors);
    }

    return text('TUBIX bot працює');
  },
};

function chatIds(env) { return String(env.CHAT_ID || '').split(',').map(s => s.trim()).filter(Boolean); }
function clean(v, n) { return String(v || '').replace(/[<>]/g, '').trim().slice(0, n); }
function text(s, status = 200) { return new Response(s, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }); }
function json(o, status, h) { return new Response(JSON.stringify(o), { status, headers: { ...h, 'Content-Type': 'application/json' } }); }
async function tg(env, method, body) {
  const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  return r.json();
}
async function hookSecret(env) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('tubix-hook:' + env.BOT_TOKEN));
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 48);
}
