# Mesto

Одностраничное приложение с профилем, карточками мест и работой с API Яндекс Практикума.

## Запуск локально

```sh
npm ci
npm run dev
```

Создайте локальный файл `.env.local` со значениями `VITE_MESTO_COHORT_ID` и `VITE_MESTO_TOKEN`, полученными из формы «Токен для проектной работы». Файл не публикуйте.

## Сборка

```sh
npm run build
```

## Публикация

После настройки секретов `MESTO_COHORT_ID`, `MESTO_TOKEN` и `PUBLIC_PAGES_TOKEN` в приватном репозитории каждый push в `main` запускает GitHub Actions. Публикуется только папка `dist` в [Artos-os/mesto-production](https://github.com/Artos-os/mesto-production).

Сайт: https://artos-os.github.io/mesto-production/
