# Movie Finder · React

[![Сборка и тесты](https://github.com/s1ick/theMovieDatabase/actions/workflows/build.yml/badge.svg)](https://github.com/s1ick/theMovieDatabase/actions/workflows/build.yml)

Поиск фильмов, карточки с описаниями, избранное, рекомендации и выгрузка CSV. В деморежиме доступны четыре примера, в том числе Dune и Arrival. Список избранного в этом режиме живёт до перезагрузки. Вход не требуется.

## Подключение OMDb и Firebase

Скопируйте `.env.example` в `.env.local` и заполните переменные. В Firebase включите Email/Password и Google, создайте Firestore и ограничьте доступ к личным данным по UID. Перезапустите приложение или пересоберите его. Появятся экран входа, поиск в OMDb, сохранение избранного и оценки.

Клиентские переменные видны в собранном JavaScript. Используйте ограничения API и правила доступа Firestore. Секретные ключи размещайте только на сервере.

## Запуск

Используйте Node.js 24. Vite запускает приложение на порту 3000.

```sh
npm ci
npm start
```

Команда `npm run build` проверяет типы и создаёт production-сборку в каталоге `build`. Для размещения в подкаталоге задайте `PUBLIC_URL` перед сборкой.

## Проверка в Chromium

Для проверки деморежима оставьте ключи Firebase и OMDb пустыми. После `npm ci` выполните

```sh
npx playwright install chromium
npm test
```

Команда собирает приложение и проверяет основные сценарии в Chromium. Путь к установленному браузеру можно передать через `CHROMIUM_PATH`.
