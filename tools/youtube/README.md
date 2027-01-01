# Автопостинг на YouTube (без Buffer)

Как работает: GitHub Actions (`.github/workflows/youtube-upload.yml`) раз в час запускает `tools/youtube/upload.py`.
Скрипт берёт первый ролик из `youtube/queue.json`, у которого наступило время `notBefore` (или оно не задано), и загружает его
через YouTube Data API. Загруженные ролики переносятся в `youtube/log.json` вместе со ссылкой. Не чаще 1 ролика за 23 ч.
Пока секреты не заданы, скрипт ничего не делает и не падает.

## Настройка (один раз, ~15 минут)
1. https://console.cloud.google.com → создать проект → «APIs & Services» → «Enable APIs» → **YouTube Data API v3** → Enable.
2. «OAuth consent screen» → External → заполнить название и почту → Scopes можно пропустить → Test users: добавить свой Gmail.
   Потом нажать **«Publish app»** (статус «In production»). Иначе ключ умрёт через 7 дней.
3. «Credentials» → «Create credentials» → «OAuth client ID» → тип **Web application** →
   Authorized redirect URIs: `https://developers.google.com/oauthplayground` → Create. Скопировать Client ID и Client secret.
4. https://developers.google.com/oauthplayground → шестерёнка справа вверху → «Use your own OAuth credentials» → вставить ID и secret.
   Слева в поле «Input your own scopes»: `https://www.googleapis.com/auth/youtube.upload` → «Authorize APIs» →
   войти аккаунтом канала (выбрать канал Backrooms) → «Google hasn't verified this app» → «Advanced» → «Go to…» → Allow.
   → «Exchange authorization code for tokens» → скопировать **Refresh token**.
5. GitHub → репозиторий backrooms-media → Settings → Secrets and variables → Actions → «New repository secret», три штуки:
   `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN`.
6. Вкладка Actions → «YouTube autopost» → «Run workflow» — первый ролик из очереди уйдёт сразу.

## ⚠ Ограничение Google
Ролики, загруженные через API из непроверенного проекта, YouTube делает **приватными** (блокировка снимается только аудитом).
Аудит бесплатный: форма https://support.google.com/youtube/contact/yt_api_form
(цель: загрузка своих роликов на свой канал, 1 ролик в день). Пока аудита нет — ролики загружаются, но видны только вам.

## Добавить ролик в очередь
Закоммитить mp4 в `videos/` и дописать объект в `youtube/queue.json`:
```json
{"file": "videos/имя.mp4", "title": "Заголовок #shorts", "description": "…", "tags": ["backrooms","roblox"],
 "categoryId": "20", "madeForKids": false, "privacy": "public", "notBefore": "2027-01-02T19:00:00+01:00"}
```
