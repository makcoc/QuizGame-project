# Викторина по Dota 2

10 вопросов, один правильный ответ. В конце — результат, имя и общая таблица.

## Сайт на GitHub Pages (бесплатно)

1. В репозитории: **Settings → Pages**.
2. **Build and deployment → Deploy from a branch**.
3. Branch: `main`, folder: `/ (root)`, Save.
4. Через минуту сайт откроется по адресу: https://makcoc.github.io/quizgame-project/

Стили лежат в `css/style.css`, логика — в `js/script.js`.

## Таблица результатов (Google Sheets)

Таблица: https://docs.google.com/spreadsheets/d/1P9KuIBFv2PNVz4TXkLHAqk5F0AdTnECyvYMOYtvdw4o/edit

Сайт не может писать в таблицу напрямую. Нужен веб-апп Google Apps Script:

1. Открой таблицу → **Расширения → Apps Script**.
2. Вставь код из [`google-apps-script/Code.gs`](google-apps-script/Code.gs).
3. **Deploy → New deployment → Web app**.
4. Execute as: **Me**. Who has access: **Anyone**.
5. Скопируй URL, который заканчивается на `/exec`.
6. Вставь его в `GOOGLE_SCRIPT_URL` в `js/script.js` и запушь.

Старый URL скрипта в репозитории сейчас отвечает 404 — его нужно опубликовать заново.
