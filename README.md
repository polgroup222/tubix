# TUBIX

Сайт магазину тюбінгів (плюшок) та санок. Статичний сайт для GitHub Pages.

- `config.js` — телефон, Telegram, пошта для заявок
- `script.js` — список товарів і ціни (масив `products`)
- `img/` — картинки (замініть на свої фото з тими ж назвами або змініть шляхи)

## Заявки в Telegram

Форма надсилає заявку на Cloudflare Worker (`bot/worker.js`), а він пересилає її в Telegram з кнопкою «✅ Взяв в роботу».
Токен бота зберігається тільки в Cloudflare як секрет `BOT_TOKEN`, у репозиторії його немає.
Адресу Worker вписати в `config.js` → `orderUrl`.

Сайт публікується з гілки `gh-pages`: зміни треба пушити і в `main`, і в `gh-pages`.

## Граф проєкту
`graphify-out/graph.html` (сіра тема з темними крапками), звіт `graphify-out/GRAPH_REPORT.md`.
Оновлення: `tools/update-graph.sh` (потрібен `pip install graphifyy`).
