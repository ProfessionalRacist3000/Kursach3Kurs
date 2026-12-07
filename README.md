# AshVein Store

Курсовая работа «Разработка REST API для интернет-магазина мерча музыкальной группы AshVein» по ПМ4 «Разработка браузерных приложений». Приложение позволяет просматривать мерч, оформлять заказы и управлять каталогом и остатками.

Стек: JavaScript ES Modules, Node.js 24, Express 5, Prisma 7, PostgreSQL 18. Витрина написана на React и Vite; на главной есть 3D-винил на Three.js. Сервер хранит данные в PostgreSQL и возвращает JSON.

В этой поставке выполнена программная часть, документация и подготовка демонстрации. Публикация GitHub и пояснительная записка исключены по запросу заказчика. Итоговую оценку выставляет преподаватель, в том числе по ответам на защите. Подробная сверка: [критерии ТЗ](docs/CRITERIA.md).

## Первый запуск в Windows

Установите [Node.js 24](https://nodejs.org/en/download), распакуйте проект в отдельную папку и запустите **START.cmd**. Скрипт установит зависимости, подготовит локальный PostgreSQL, применит миграцию, добавит каталог и соберёт витрину. Для первого запуска нужен интернет; последующие запуски используют скачанные файлы. Не открывайте client/index.html через Live Server.

Ручной запуск из PowerShell, по одной команде:

```powershell
npm.cmd ci
npm.cmd run setup
npm.cmd run db:local
npm.cmd run db:init
npm.cmd run db:check
npm.cmd run db:generate
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd run build
npm.cmd start
```

- Магазин: http://localhost:4000/shop
- API: http://localhost:4000/api/products
- Проверка БД: http://localhost:4000/api/health
- Администратор: http://localhost:4000/admin/login

Email и пароль администратора находятся в локальном `.env`, поля `SEED_ADMIN_EMAIL` и `SEED_ADMIN_PASSWORD`. `setup` создаёт случайные пароли, не выводит их в журнал и не перезаписывает существующий `.env`. `seed` сохраняет существующие пароли, товары и остатки. Изменение SEED_ADMIN_PASSWORD после создания аккаунта не меняет его пароль.

`db:local` скачивает [официальные бинарные файлы PostgreSQL от EDB](https://www.enterprisedb.com/download-postgresql-binaries), сверяет SHA256 и запускает сервер на `127.0.0.1:54329`. Он работает из `.local-db`, не требует Docker, WSL, службы Windows или прав администратора. Для соединений включён SCRAM-SHA-256. `db:init` создаёт отдельную роль `ashvein` без административных привилегий и базы `ashvein` / `ashvein_test`. Рабочая и тестовая базы разделены.

Повторный запуск: START.cmd либо `npm.cmd run db:local`, затем `npm.cmd start`. Остановка API — Ctrl+C; остановка локальной БД — `npm.cmd run db:stop`. Файлы БД остаются на диске. Не удаляйте `.local-db`, если в ней нужны заказы.

Интерфейс: IBM Plex Sans для текста и Oswald для заголовков, основной текст 18 px. Пластинку на главной можно вращать перетаскиванием; доступны инерция, пауза, автоматическое вращение и управление стрелками с клавиатуры. На телефоне пластинка расположена под текстом. Хиро и красная бегущая строка помещаются в первый экран; компоновка адаптируется к высоте окна. Эффекты появления и бегущая строка учитывают prefers-reduced-motion.

Для разработки после подготовки базы: `npm.cmd run dev`. Витрина откроется на http://localhost:5173, запросы `/api` Vite направляет на порт 4000. В development разрешены оба локальных origin.

### SMS владельцу магазина

Чтобы включить SMS о новых заказах, добавьте в локальный `.env` настройки SMSC.KZ из `.env.example`. В `SMSC_API_KEY` укажите ключ API из кабинета SMSC.KZ, в `ORDER_SMS_TO` — номер владельца в международном формате с `+`. Если SMSC.KZ требует согласованное имя отправителя, укажите его в `SMSC_SENDER`. Затем перезапустите проект через `START.cmd`.

Сервер проверяет очередь SMS каждые 30 секунд. Сообщение содержит короткий номер заказа и сумму. Заказы, оформленные до включения SMS, в очередь не попадают. Команда `npm.cmd run sms:check` отправляет одно проверочное SMS без оформления заказа. [Документация SMSC.KZ](https://smsc.kz/api/)

## Подключение своего PostgreSQL

Вместо `db:local` можно установить [PostgreSQL для Windows](https://www.postgresql.org/download/windows/) и запустить его службу. В `.env` укажите реальные DATABASE_URL и TEST_DATABASE_URL с отдельными базами. Порт обычной установки — 5432; пароль в URL должен быть URL-кодирован.

```dotenv
DATABASE_URL=postgresql://ashvein:YOUR_ENCODED_PASSWORD@127.0.0.1:5432/ashvein
TEST_DATABASE_URL=postgresql://ashvein:YOUR_ENCODED_PASSWORD@127.0.0.1:5432/ashvein_test
```

Запустите `npm.cmd run db:init` в терминале: он спросит пароль роли `postgres`, скроет ввод и подготовит базы. Для другого администратора можно задать переменную окружения `PG_ADMIN_URL`. Она не должна попадать в репозиторий или журнал. Если роль приложения уже существует, скрипт не меняет её пароль: DATABASE_URL должен соответствовать действующим реквизитам.

Для кириллического поиска без учёта регистра используйте базу с Unicode locale. `db:init` создаёт базы с ICU locale `und`; PostgreSQL должен быть собран с ICU. Проверенный комплект EDB его содержит. Пример SQL для ручной настройки администратором:

```sql
CREATE ROLE ashvein LOGIN PASSWORD 'REPLACE_WITH_RANDOM_PASSWORD';
CREATE DATABASE ashvein OWNER ashvein ENCODING 'UTF8' LOCALE_PROVIDER icu ICU_LOCALE 'und' TEMPLATE template0;
CREATE DATABASE ashvein_test OWNER ashvein ENCODING 'UTF8' LOCALE_PROVIDER icu ICU_LOCALE 'und' TEMPLATE template0;
```

После этого выполните `db:check`, `db:generate`, `db:migrate`, `db:seed`, `build`, `start`. Проверенная версия сервера — PostgreSQL 18.7.

## Docker как альтернативный вариант

Если Docker уже установлен, вместо `db:local` выполните `docker compose up -d`. Используются образ `postgres:18.7`, постоянный volume и порт 54329. Переменные POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB создаёт `setup`. Для тестовой базы один раз выполните:

```powershell
docker compose exec db createdb -U ashvein -O ashvein -T template0 --locale-provider=icu --icu-locale=und ashvein_test
```

В этом варианте `db:init` пропускается: рабочую БД создаёт образ при первом старте. Затем применяются те же команды Prisma, seed и сборки. Локальный PostgreSQL и Docker не должны занимать один порт. Изменение пароля в `.env` не меняет пароль существующего volume. Docker-вариант подготовлен, но в текущей среде проверен запуск без Docker.

## Назначение и сценарии

Гость видит каталог, ищет товары по названию и описанию, фильтрует по категории и сортирует по цене. Покупатель регистрируется, входит, выбирает размер и количество, оформляет заказ и видит только свои заказы. Администратор создаёт, редактирует и удаляет товары и категории, просматривает все заказы и меняет их статусы.

Seed добавляет 4 категории и 4 демонстрационных товара: винил, футболку, худи и костюм для лабрадора. Цены заданы в целых тенге. Остаток общий для товара, а не отдельный для каждого размера. Оформление сохраняет заявку с оплатой при получении; эквайринг и расчёт доставки не подключены.

Сумму сервер вычисляет по ценам Product. OrderItem сохраняет снимок названия и цены. Владелец берётся из подтверждённого req.user.id; переданные клиентом userId, total и price отвергаются. Создание заказа и списание остатков происходят в одной транзакции. Условное обновление `stock >= quantity` защищает от продажи последней единицы двум покупателям.

Для заказа обязателен `Idempotency-Key` — UUID. Повтор одинакового запроса с тем же ключом возвращает существующий заказ (200); другой запрос с тем же ключом — 409. Новый заказ возвращает 201. Допустимые переходы: new → confirmed → shipped → completed; new/confirmed → cancelled. Отмена возвращает остатки один раз.

## Архитектура

Поток запроса: Route → Controller → Service → Prisma → PostgreSQL. Маршрут подключает проверки доступа, контроллер проверяет входные поля и формирует HTTP-ответ, сервис выполняет операции с данными и бизнес-правила.

| Каталог | Назначение |
| --- | --- |
| server/routes | HTTP-маршруты и подключение middleware |
| server/controllers | Валидация и JSON-ответы |
| server/services | Каталог, заказы, аутентификация, почтовая очередь |
| server/middleware | JWT, роли, Zod, CSRF, централизованные ошибки |
| server/config | Проверка окружения и PrismaPg |
| prisma | Schema, SQL-миграция и seed |
| client | React-витрина, корзина, кабинет и админка |
| scripts | Подготовка БД, генерация клиента, запуск тестов |
| tests | Проверки API на отдельной PostgreSQL |
| docs | API, схема данных, критерии и сценарий защиты |

Prisma 7 генерирует служебный TypeScript; `db:generate` компилирует его в JS ESM через esbuild. Код приложения написан на JavaScript. `.env`, `.local-db`, node_modules, dist и generated исключены из Git и архива исходников. Секреты создаются заново при установке.

## Модель данных и ER-диаграмма

Пять сущностей: User, Category, Product, Order, OrderItem. PK — первичный ключ, FK — внешний ключ, UK — уникальное поле. В диаграмме показаны поля и кратности связей.

![ER-диаграмма AshVein с PK и FK](docs/er-diagram.svg)

```mermaid
erDiagram
  User ||--o{ Order : places
  Category ||--o{ Product : contains
  Order ||--|{ OrderItem : consists_of
  Product ||--o{ OrderItem : referenced_by
  User {
    uuid id PK
    string email UK
    string name
    Role role
    string passwordHash
    int tokenVersion
    datetime createdAt
  }
  Category {
    uuid id PK
    string name UK
    string slug UK
  }
  Product {
    uuid id PK
    uuid categoryId FK
    string slug UK
    string name
    string description
    int price
    int stock
    json sizes
    string image
    boolean featured
    datetime createdAt
    datetime updatedAt
  }
  Order {
    uuid id PK
    uuid userId FK
    uuid idempotencyKey
    string requestHash
    OrderStatus status
    int total
    string customerName
    string email
    string phone
    string address
    string note
    EmailStatus emailStatus
    int emailAttempts
    datetime emailNextAttempt
    datetime emailLockedAt
    datetime emailSentAt
    datetime createdAt
    datetime updatedAt
  }
  OrderItem {
    uuid id PK
    uuid orderId FK
    uuid productId FK
    string name
    string size
    int quantity
    int price
  }
```

UUID хранятся в PostgreSQL uuid, размеры — в JSONB, даты — TIMESTAMP(3). Составные уникальные ключи: Order(userId, idempotencyKey) и OrderItem(orderId, productId, size). Связи Category → Product, User → Order, Product → OrderItem используют Restrict; Order → OrderItem — Cascade. Миграция закрепляет FK, индексы, положительные цены и количества, неотрицательный остаток.

Связанный запрос в server/services/catalog.js:

```javascript
await db.product.findMany({ include: { category: true } });
```

Заказы читаются с items.product через include; пользователь — через безопасный select без passwordHash. Анализ предметной области и обоснование решений: [docs/DESIGN.md](docs/DESIGN.md).

## Матрица прав

| Операция | guest | user | admin |
| --- | --- | --- | --- |
| Читать каталог и категории | Да | Да | Да |
| Регистрация / вход | Да | Да | Да |
| Создать, изменить, удалить товар или категорию | 401 | 403 | Да |
| Создать заказ | 401 | Да | Да |
| Список заказов | 401 | Только свои | Все |
| Прочитать свой заказ | 401 | Да | Да |
| Прочитать чужой заказ | 401 | 404 | Да |
| Менять статус / повторять письмо | 401 | 403 | Да |
| Прочитать свой профиль / выйти | 401 | Да | Да |

Публичная регистрация всегда назначает user. Пароли хешируются bcrypt с cost 12; длина от 12 символов, до 72 байт UTF-8. JWT подписан HS256, действует 2 часа, проверяются issuer, audience, срок, sub и версия сессии. requireAuth читает текущую роль из БД; requireRole защищает административные маршруты. Logout увеличивает tokenVersion и отзывает прежние JWT аккаунта.

Витрина использует HttpOnly cookie, SameSite=Lax и X-Requested-With: AshVein. Для API-клиента используется `Authorization: Bearer <accessToken>`. Указанный Origin проверяется; production требует HTTPS и правильный APP_ORIGIN для Secure cookie. В localStorage хранится корзина. Действуют Helmet, лимит JSON 64 KiB и ограничение частоты запросов.

Ошибки имеют форму `{ "error": { "code": "...", "message": "...", "fields": [] } }`. Сервер возвращает 400, 401, 403, 404, 409, 413, 429 или 500 по причине ошибки. Неожиданные ошибки возвращают общее сообщение без стека, SQL и секретов. DELETE успешно возвращает 204 без тела.

## Проверка проекта

```powershell
npm.cmd run db:validate
npm.cmd test
npm.cmd run lint
npm.cmd run build
npm.cmd audit --omit=dev
```

Тесты применяют миграции к TEST_DATABASE_URL, имя базы должно оканчиваться `_test` и отличаться от рабочей базы. Они создают собственные записи со случайными идентификаторами и удаляют их после выполнения. Проверяются CRUD, сохранение в PostgreSQL, FK/include, JWT/роли, валидация, конфликты, изоляция заказов, транзакции и SMTP через локальный приёмник. Во внешние почтовые ящики тесты не отправляют письма.

Фактический результат и ограничения: [docs/VERIFICATION.md](docs/VERIFICATION.md). Демонстрация на 5–7 минут и вопросы: [docs/DEFENSE.md](docs/DEFENSE.md). Готовые HTTP-запросы: [docs/requests.http](docs/requests.http). OpenAPI для импорта: [docs/openapi.json](docs/openapi.json).

## Уведомления о заказах

Заказ сохраняется и без SMTP. По умолчанию SMTP_HOST пуст: письмо остаётся в очереди, оформление продолжает работать. Для отправки задайте SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, SMTP_FROM и ORDER_EMAIL_TO в `.env`, затем перезапустите API. Получатель уведомлений — **ashveinofficial@gmail.com**. Для Gmail запустите **MAIL_SETUP.cmd**: он примет пароль приложения со скрытым вводом, проверит SMTP и отправит проверочное письмо. После настройки перезапустите API. Пошаговая инструкция: [docs/EMAIL.md](docs/EMAIL.md).

Очередь обрабатывается каждые 30 секунд, делает до 5 попыток с задержкой. Администратор может повторить письмо со статусом pending/failed. SMTP выполняется после транзакции заказа. Возможна повторная доставка при аварии между отправкой и записью результата; постоянный Message-ID не гарантирует ровно одно письмо. Ручной прогон: `npm.cmd run mail:retry`.

## Если запуск не удался

- ECONNREFUSED: выполните `npm.cmd run db:local`, проверьте порт в DATABASE_URL и `.local-db/postgres.log`.
- Ошибка пароля БД: проверьте DATABASE_URL и пользователя. Пароль администратора сайта отличается от пароля PostgreSQL.
- База отсутствует: выполните db:init. Таблицы отсутствуют: db:migrate. Каталог пуст: db:seed.
- EADDRINUSE: порт 4000 занят. Остановите предыдущий экземпляр API либо измените PORT и APP_ORIGIN.
- Ошибка generated/client.js: выполните db:generate. После изменения schema повторите генерацию.
- 403 в браузере: APP_ORIGIN должен совпадать с адресом сайта; после изменения `.env` перезапустите API.
- В production cookie не сохраняется по HTTP: используйте HTTPS. Для локального запуска оставьте NODE_ENV=development.
- Ошибка скачивания PostgreSQL: проверьте интернет и доступность EDB; можно установить PostgreSQL вручную по разделу выше.

## Полный справочник HTTP API

Ниже описаны все 20 реализованных endpoint: методы, URL, доступ, заголовки, параметры, тела и статусы. Примеры UUID условные, замените их реальными значениями из GET. Примеры токенов и паролей не являются действующими реквизитами.

#### Общие правила

СУБД: PostgreSQL 18, Prisma provider postgresql. Размеры хранятся в JSONB и возвращаются массивом строк. Поиск использует Prisma mode: insensitive (ILIKE). UUID — нативный тип uuid.

Базовый адрес: `http://localhost:4000`. Все запросы и ответы используют JSON. DELETE 204 не имеет тела. Примеры UUID условные: замените их значениями из собственной БД. Цены в целых KZT; предельная сумма заказа — 2147483647 KZT, превышение возвращает 400 TOTAL_LIMIT.

**Доступ:** guest — публично; user — JWT пользователя или admin; admin — только роль admin. `Authorization: Bearer <JWT>` либо cookie `ashvein_session`. При cookie для POST/PATCH/DELETE нужен `X-Requested-With: AshVein`. Неуказанный Origin разрешён API-клиентам; указанный должен совпадать с APP_ORIGIN (в development также localhost:5173/4000).

**Коды ошибок:** 400 — JSON, типы, UUID, валидация; 401 — нет/неверный JWT; 403 — роль, Origin, CSRF; 404 — нет записи или скрыт чужой заказ; 409 — уникальность, FK, остатки, идемпотентность, переход статуса; 413 — тело >64 KiB; 429 — rate limit; 500 — неожиданная серверная ошибка. На всех /api действует 300 запросов/мин с одного IP, на вход/регистрацию — 30/15 мин; в тестах лимит отключён. Неправильная конфигурация отклоняется до запуска.

Формат ошибки:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Проверьте поля запроса",
    "fields": [
      {
        "path": "price",
        "message": "Invalid input"
      }
    ]
  }
}
```

Схема OpenAPI: [openapi.json](docs/openapi.json).

### GET /api/health

Проверка соединения с БД.

**Доступ:** guest. **Успех:** 200.

**Заголовки:** дополнительные заголовки не требуются.

**Query:** отсутствуют.

**Request Body:**
Отсутствует; тело не используется.

**Response Body:**
```json
{
  "data": {
    "status": "ok"
  }
}
```



**Типичные ошибки:** 500 Внутренняя ошибка.

### POST /api/auth/register

Регистрация покупателя.

**Доступ:** guest. **Успех:** 201.

**Заголовки:** Content-Type: application/json для тела; X-Requested-With: AshVein при cookie-сессии.

**Query:** отсутствуют.

**Request Body:**
```json
{
  "name": "Покупатель",
  "email": "buyer@example.com",
  "password": "Choose-A-Unique-Password"
}
```

**Response Body:**
```json
{
  "data": {
    "user": {
      "id": "11111111-1111-4111-8111-111111111111",
      "name": "Покупатель",
      "email": "buyer@example.com",
      "role": "user",
      "createdAt": "2026-11-30T10:00:00.000Z"
    },
    "token": "JWT_VALUE",
    "expiresIn": 7200
  }
}
```

Имя 2–80, email до 254 символов, пароль 12–72 символа и не более 72 байт UTF-8. Роль user задаёт сервер. Неизвестные поля запрещены.

**Типичные ошибки:** 400 Невалидные данные, 403 Нет прав или отклонены Origin/CSRF, 409 Конфликт, 429 Превышен лимит, 500 Внутренняя ошибка.

### POST /api/auth/login

Вход пользователя или администратора.

**Доступ:** guest. **Успех:** 200.

**Заголовки:** Content-Type: application/json для тела; X-Requested-With: AshVein при cookie-сессии.

**Query:** отсутствуют.

**Request Body:**
```json
{
  "email": "buyer@example.com",
  "password": "Choose-A-Unique-Password"
}
```

**Response Body:**
```json
{
  "data": {
    "user": {
      "id": "11111111-1111-4111-8111-111111111111",
      "name": "Покупатель",
      "email": "buyer@example.com",
      "role": "user",
      "createdAt": "2026-11-30T10:00:00.000Z"
    },
    "token": "JWT_VALUE",
    "expiresIn": 7200
  }
}
```

Возвращает JWT и устанавливает HttpOnly session cookie на 2 часа. Email приводится к нижнему регистру.

**Типичные ошибки:** 400 Невалидные данные, 401 Требуется JWT, 403 Нет прав или отклонены Origin/CSRF, 429 Превышен лимит, 500 Внутренняя ошибка.

### GET /api/auth/me

Текущая учётная запись.

**Доступ:** user. **Успех:** 200.

**Заголовки:** Authorization: Bearer <accessToken> (или cookie); дополнительные заголовки не требуются.

**Query:** отсутствуют.

**Request Body:**
Отсутствует; тело не используется.

**Response Body:**
```json
{
  "data": {
    "id": "11111111-1111-4111-8111-111111111111",
    "name": "Покупатель",
    "email": "buyer@example.com",
    "role": "user",
    "createdAt": "2026-11-30T10:00:00.000Z"
  }
}
```



**Типичные ошибки:** 401 Требуется JWT, 500 Внутренняя ошибка.

### POST /api/auth/logout

Отзыв сессий и очистка cookie.

**Доступ:** user. **Успех:** 200.

**Заголовки:** Authorization: Bearer <accessToken> (или cookie); X-Requested-With: AshVein при cookie-сессии.

**Query:** отсутствуют.

**Request Body:**
Отсутствует; тело не используется.

**Response Body:**
```json
{
  "data": {
    "message": "Вы вышли из аккаунта"
  }
}
```

Увеличивает tokenVersion, отзывая все прежние JWT пользователя.

**Типичные ошибки:** 401 Требуется JWT, 403 Нет прав или отклонены Origin/CSRF, 500 Внутренняя ошибка.

### GET /api/products

Каталог и связанные категории.

**Доступ:** guest. **Успех:** 200.

**Заголовки:** дополнительные заголовки не требуются.

| Query | Тип | Ограничения |
| --- | --- | --- |
| page | integer | 1–10000, по умолчанию 1 |
| limit | integer | 1–100, по умолчанию 12 |
| q | string | Поиск по имени/описанию, до 120 символов |
| category | string | Slug категории, до 80 символов |
| sort | string | new, price-asc, price-desc; по умолчанию new |

**Request Body:**
Отсутствует; тело не используется.

**Response Body:**
```json
{
  "data": [
    {
      "id": "33333333-3333-4333-8333-333333333333",
      "name": "Thorns Tee",
      "slug": "thorns-tee",
      "description": "Футболка AshVein свободного кроя",
      "price": 12000,
      "stock": 20,
      "sizes": [
        "S",
        "M",
        "L",
        "XL"
      ],
      "image": "/media/tee.svg",
      "featured": true,
      "categoryId": "22222222-2222-4222-8222-222222222222",
      "createdAt": "2026-11-30T10:00:00.000Z",
      "updatedAt": "2026-11-30T10:00:00.000Z",
      "category": {
        "id": "22222222-2222-4222-8222-222222222222",
        "name": "Футболки",
        "slug": "t-shirts"
      }
    }
  ],
  "meta": {
    "page": 1,
    "limit": 12,
    "total": 1,
    "pages": 1
  }
}
```

Стабильная сортировка с id вторым ключом. include: category.

**Типичные ошибки:** 400 Невалидные данные, 500 Внутренняя ошибка.

### GET /api/products/{id}

Товар по UUID.

**Доступ:** guest. **Успех:** 200.

**Заголовки:** дополнительные заголовки не требуются.

**Path:** `id` — UUID записи.

**Query:** отсутствуют.

**Request Body:**
Отсутствует; тело не используется.

**Response Body:**
```json
{
  "data": {
    "id": "33333333-3333-4333-8333-333333333333",
    "name": "Thorns Tee",
    "slug": "thorns-tee",
    "description": "Футболка AshVein свободного кроя",
    "price": 12000,
    "stock": 20,
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "image": "/media/tee.svg",
    "featured": true,
    "categoryId": "22222222-2222-4222-8222-222222222222",
    "createdAt": "2026-11-30T10:00:00.000Z",
    "updatedAt": "2026-11-30T10:00:00.000Z",
    "category": {
      "id": "22222222-2222-4222-8222-222222222222",
      "name": "Футболки",
      "slug": "t-shirts"
    }
  }
}
```



**Типичные ошибки:** 400 Невалидные данные, 404 Не найдено, 500 Внутренняя ошибка.

### POST /api/products

Создание товара.

**Доступ:** admin. **Успех:** 201.

**Заголовки:** Content-Type: application/json для тела; Authorization: Bearer <accessToken> (или cookie); X-Requested-With: AshVein при cookie-сессии.

**Query:** отсутствуют.

**Request Body:**
```json
{
  "name": "Thorns Tee",
  "slug": "thorns-tee",
  "description": "Футболка AshVein свободного кроя",
  "price": 12000,
  "stock": 20,
  "sizes": [
    "S",
    "M",
    "L",
    "XL"
  ],
  "image": "/media/tee.svg",
  "featured": true,
  "categoryId": "22222222-2222-4222-8222-222222222222"
}
```

**Response Body:**
```json
{
  "data": {
    "id": "33333333-3333-4333-8333-333333333333",
    "name": "Thorns Tee",
    "slug": "thorns-tee",
    "description": "Футболка AshVein свободного кроя",
    "price": 12000,
    "stock": 20,
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "image": "/media/tee.svg",
    "featured": true,
    "categoryId": "22222222-2222-4222-8222-222222222222",
    "createdAt": "2026-11-30T10:00:00.000Z",
    "updatedAt": "2026-11-30T10:00:00.000Z",
    "category": {
      "id": "22222222-2222-4222-8222-222222222222",
      "name": "Футболки",
      "slug": "t-shirts"
    }
  }
}
```

Обязательны все поля, кроме featured. Цена: 1–10000000 целых KZT; остаток 0–100000; размеры 1–10 уникальных строк (буквы/цифры/дефис). image — локальный путь /media/filename. Slug — латиница в нижнем регистре, цифры и дефисы. Категория должна существовать.

**Типичные ошибки:** 400 Невалидные данные, 401 Требуется JWT, 403 Нет прав или отклонены Origin/CSRF, 404 Не найдено, 409 Конфликт, 500 Внутренняя ошибка.

### PATCH /api/products/{id}

Частичное изменение товара.

**Доступ:** admin. **Успех:** 200.

**Заголовки:** Content-Type: application/json для тела; Authorization: Bearer <accessToken> (или cookie); X-Requested-With: AshVein при cookie-сессии.

**Path:** `id` — UUID записи.

**Query:** отсутствуют.

**Request Body:**
```json
{
  "price": 14000
}
```

**Response Body:**
```json
{
  "data": {
    "id": "33333333-3333-4333-8333-333333333333",
    "name": "Thorns Tee",
    "slug": "thorns-tee",
    "description": "Футболка AshVein свободного кроя",
    "price": 14000,
    "stock": 20,
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "image": "/media/tee.svg",
    "featured": true,
    "categoryId": "22222222-2222-4222-8222-222222222222",
    "createdAt": "2026-11-30T10:00:00.000Z",
    "updatedAt": "2026-11-30T10:00:00.000Z",
    "category": {
      "id": "22222222-2222-4222-8222-222222222222",
      "name": "Футболки",
      "slug": "t-shirts"
    }
  }
}
```

Непустое подмножество полей POST. Остальные значения не меняются.

**Типичные ошибки:** 400 Невалидные данные, 401 Требуется JWT, 403 Нет прав или отклонены Origin/CSRF, 404 Не найдено, 409 Конфликт, 500 Внутренняя ошибка.

### DELETE /api/products/{id}

Удаление товара.

**Доступ:** admin. **Успех:** 204.

**Заголовки:** Authorization: Bearer <accessToken> (или cookie); X-Requested-With: AshVein при cookie-сессии.

**Path:** `id` — UUID записи.

**Query:** отсутствуют.

**Request Body:**
Отсутствует; тело не используется.

**Response Body:**
Отсутствует (204).

Если товар уже включён в заказ, Restrict возвращает 409. Для снятия с продажи используйте stock: 0.

**Типичные ошибки:** 400 Невалидные данные, 401 Требуется JWT, 403 Нет прав или отклонены Origin/CSRF, 404 Не найдено, 409 Конфликт, 500 Внутренняя ошибка.

### GET /api/categories

Категории и количество товаров.

**Доступ:** guest. **Успех:** 200.

**Заголовки:** дополнительные заголовки не требуются.

**Query:** отсутствуют.

**Request Body:**
Отсутствует; тело не используется.

**Response Body:**
```json
{
  "data": [
    {
      "id": "22222222-2222-4222-8222-222222222222",
      "name": "Футболки",
      "slug": "t-shirts",
      "_count": {
        "products": 1
      }
    }
  ]
}
```

Все категории, сортировка по name. Список не пагинируется.

**Типичные ошибки:** 500 Внутренняя ошибка.

### GET /api/categories/{id}

Категория со связанными товарами.

**Доступ:** guest. **Успех:** 200.

**Заголовки:** дополнительные заголовки не требуются.

**Path:** `id` — UUID записи.

**Query:** отсутствуют.

**Request Body:**
Отсутствует; тело не используется.

**Response Body:**
```json
{
  "data": {
    "id": "22222222-2222-4222-8222-222222222222",
    "name": "Футболки",
    "slug": "t-shirts",
    "products": [
      {
        "id": "33333333-3333-4333-8333-333333333333",
        "name": "Thorns Tee",
        "slug": "thorns-tee",
        "description": "Футболка AshVein свободного кроя",
        "price": 12000,
        "stock": 20,
        "sizes": [
          "S",
          "M",
          "L",
          "XL"
        ],
        "image": "/media/tee.svg",
        "featured": true,
        "categoryId": "22222222-2222-4222-8222-222222222222",
        "createdAt": "2026-11-30T10:00:00.000Z",
        "updatedAt": "2026-11-30T10:00:00.000Z"
      }
    ]
  }
}
```

include: products. Возвращает до 100 товаров, сортировка по name; полный список фильтруйте через /products?category=slug.

**Типичные ошибки:** 400 Невалидные данные, 404 Не найдено, 500 Внутренняя ошибка.

### POST /api/categories

Создание категории.

**Доступ:** admin. **Успех:** 201.

**Заголовки:** Content-Type: application/json для тела; Authorization: Bearer <accessToken> (или cookie); X-Requested-With: AshVein при cookie-сессии.

**Query:** отсутствуют.

**Request Body:**
```json
{
  "name": "Футболки",
  "slug": "t-shirts"
}
```

**Response Body:**
```json
{
  "data": {
    "id": "22222222-2222-4222-8222-222222222222",
    "name": "Футболки",
    "slug": "t-shirts"
  }
}
```

name 2–80 символов; slug 2–80, латинские строчные буквы, цифры и дефис. Оба значения уникальны.

**Типичные ошибки:** 400 Невалидные данные, 401 Требуется JWT, 403 Нет прав или отклонены Origin/CSRF, 404 Не найдено, 409 Конфликт, 500 Внутренняя ошибка.

### PATCH /api/categories/{id}

Изменение категории.

**Доступ:** admin. **Успех:** 200.

**Заголовки:** Content-Type: application/json для тела; Authorization: Bearer <accessToken> (или cookie); X-Requested-With: AshVein при cookie-сессии.

**Path:** `id` — UUID записи.

**Query:** отсутствуют.

**Request Body:**
```json
{
  "name": "Футболки и лонгсливы"
}
```

**Response Body:**
```json
{
  "data": {
    "id": "22222222-2222-4222-8222-222222222222",
    "name": "Футболки и лонгсливы",
    "slug": "t-shirts"
  }
}
```

Непустое подмножество name/slug. Уникальность сохраняется.

**Типичные ошибки:** 400 Невалидные данные, 401 Требуется JWT, 403 Нет прав или отклонены Origin/CSRF, 404 Не найдено, 409 Конфликт, 500 Внутренняя ошибка.

### DELETE /api/categories/{id}

Удаление пустой категории.

**Доступ:** admin. **Успех:** 204.

**Заголовки:** Authorization: Bearer <accessToken> (или cookie); X-Requested-With: AshVein при cookie-сессии.

**Path:** `id` — UUID записи.

**Query:** отсутствуют.

**Request Body:**
Отсутствует; тело не используется.

**Response Body:**
Отсутствует (204).

Непустая категория защищена внешним ключом, ответ 409.

**Типичные ошибки:** 400 Невалидные данные, 401 Требуется JWT, 403 Нет прав или отклонены Origin/CSRF, 404 Не найдено, 409 Конфликт, 500 Внутренняя ошибка.

### POST /api/orders

Создание заявки на мерч.

**Доступ:** user. **Успех:** 201 или 200 при повторе.

**Заголовки:** Content-Type: application/json для тела; Authorization: Bearer <accessToken> (или cookie); Idempotency-Key: UUID; X-Requested-With: AshVein при cookie-сессии.

**Query:** отсутствуют.

**Request Body:**
```json
{
  "customerName": "Покупатель",
  "email": "buyer@example.com",
  "phone": "+7 777 123 45 67",
  "address": "Алматы, улица Примерная, 12",
  "note": "Позвонить перед доставкой",
  "items": [
    {
      "productId": "33333333-3333-4333-8333-333333333333",
      "size": "M",
      "quantity": 1
    }
  ]
}
```

**Response Body:**
```json
{
  "data": {
    "id": "44444444-4444-4444-8444-444444444444",
    "userId": "11111111-1111-4111-8111-111111111111",
    "status": "new",
    "total": 12000,
    "customerName": "Покупатель",
    "email": "buyer@example.com",
    "phone": "+7 777 123 45 67",
    "address": "Алматы, улица Примерная, 12",
    "note": "Позвонить перед доставкой",
    "emailStatus": "pending",
    "emailAttempts": 0,
    "emailSentAt": null,
    "createdAt": "2026-11-30T10:00:00.000Z",
    "updatedAt": "2026-11-30T10:00:00.000Z",
    "items": [
      {
        "id": "55555555-5555-4555-8555-555555555555",
        "orderId": "44444444-4444-4444-8444-444444444444",
        "productId": "33333333-3333-4333-8333-333333333333",
        "name": "Thorns Tee",
        "size": "M",
        "quantity": 1,
        "price": 12000,
        "product": {
          "image": "/media/tee.svg",
          "slug": "thorns-tee"
        }
      }
    ]
  },
  "meta": {
    "replayed": false
  }
}
```

Требуется Idempotency-Key UUID. Идентичный повтор возвращает 200 с meta.replayed: true. При другом теле и том же ключе — 409. От 1 до 30 строк; количество 1–10 на товар/размер. Имя 2–80, адрес 8–500, note до 1000, email до 254, телефон 9–30 допустимых символов. userId/price/total от клиента запрещены. Размер проверяется по Product.sizes. Цена и владелец определяются сервером. Заказ, позиции и остаток изменяются одной транзакцией; письмо ставится в очередь. Оплата при получении, без эквайринга.

**Типичные ошибки:** 400 Невалидные данные, 401 Требуется JWT, 403 Нет прав или отклонены Origin/CSRF, 404 Не найдено, 409 Конфликт, 500 Внутренняя ошибка.

### GET /api/orders

Заказы текущего покупателя или все для admin.

**Доступ:** user. **Успех:** 200.

**Заголовки:** Authorization: Bearer <accessToken> (или cookie); дополнительные заголовки не требуются.

| Query | Тип | Ограничения |
| --- | --- | --- |
| page | integer | 1–10000, по умолчанию 1 |
| limit | integer | 1–100, по умолчанию 12 |

**Request Body:**
Отсутствует; тело не используется.

**Response Body:**
```json
{
  "data": [
    {
      "id": "44444444-4444-4444-8444-444444444444",
      "userId": "11111111-1111-4111-8111-111111111111",
      "status": "new",
      "total": 12000,
      "customerName": "Покупатель",
      "email": "buyer@example.com",
      "phone": "+7 777 123 45 67",
      "address": "Алматы, улица Примерная, 12",
      "note": "Позвонить перед доставкой",
      "emailStatus": "pending",
      "emailAttempts": 0,
      "emailSentAt": null,
      "createdAt": "2026-11-30T10:00:00.000Z",
      "updatedAt": "2026-11-30T10:00:00.000Z",
      "items": [
        {
          "id": "55555555-5555-4555-8555-555555555555",
          "orderId": "44444444-4444-4444-8444-444444444444",
          "productId": "33333333-3333-4333-8333-333333333333",
          "name": "Thorns Tee",
          "size": "M",
          "quantity": 1,
          "price": 12000,
          "product": {
            "image": "/media/tee.svg",
            "slug": "thorns-tee"
          }
        }
      ]
    }
  ],
  "meta": {
    "page": 1,
    "limit": 12,
    "total": 1,
    "pages": 1
  }
}
```

user видит только свои записи; admin — все. include: items.product. Сортировка createdAt desc, id asc.

**Типичные ошибки:** 400 Невалидные данные, 401 Требуется JWT, 500 Внутренняя ошибка.

### GET /api/orders/{id}

Заказ и его позиции.

**Доступ:** user. **Успех:** 200.

**Заголовки:** Authorization: Bearer <accessToken> (или cookie); дополнительные заголовки не требуются.

**Path:** `id` — UUID записи.

**Query:** отсутствуют.

**Request Body:**
Отсутствует; тело не используется.

**Response Body:**
```json
{
  "data": {
    "id": "44444444-4444-4444-8444-444444444444",
    "userId": "11111111-1111-4111-8111-111111111111",
    "status": "new",
    "total": 12000,
    "customerName": "Покупатель",
    "email": "buyer@example.com",
    "phone": "+7 777 123 45 67",
    "address": "Алматы, улица Примерная, 12",
    "note": "Позвонить перед доставкой",
    "emailStatus": "pending",
    "emailAttempts": 0,
    "emailSentAt": null,
    "createdAt": "2026-11-30T10:00:00.000Z",
    "updatedAt": "2026-11-30T10:00:00.000Z",
    "items": [
      {
        "id": "55555555-5555-4555-8555-555555555555",
        "orderId": "44444444-4444-4444-8444-444444444444",
        "productId": "33333333-3333-4333-8333-333333333333",
        "name": "Thorns Tee",
        "size": "M",
        "quantity": 1,
        "price": 12000,
        "product": {
          "image": "/media/tee.svg",
          "slug": "thorns-tee"
        }
      }
    ]
  }
}
```

Чужой заказ для user возвращает 404; admin имеет доступ ко всем.

**Типичные ошибки:** 400 Невалидные данные, 401 Требуется JWT, 404 Не найдено, 500 Внутренняя ошибка.

### PATCH /api/orders/{id}/status

Смена статуса обработки заявки.

**Доступ:** admin. **Успех:** 200.

**Заголовки:** Content-Type: application/json для тела; Authorization: Bearer <accessToken> (или cookie); X-Requested-With: AshVein при cookie-сессии.

**Path:** `id` — UUID записи.

**Query:** отсутствуют.

**Request Body:**
```json
{
  "status": "confirmed"
}
```

**Response Body:**
```json
{
  "data": {
    "id": "44444444-4444-4444-8444-444444444444",
    "userId": "11111111-1111-4111-8111-111111111111",
    "status": "confirmed",
    "total": 12000,
    "customerName": "Покупатель",
    "email": "buyer@example.com",
    "phone": "+7 777 123 45 67",
    "address": "Алматы, улица Примерная, 12",
    "note": "Позвонить перед доставкой",
    "emailStatus": "pending",
    "emailAttempts": 0,
    "emailSentAt": null,
    "createdAt": "2026-11-30T10:00:00.000Z",
    "updatedAt": "2026-11-30T10:00:00.000Z",
    "items": [
      {
        "id": "55555555-5555-4555-8555-555555555555",
        "orderId": "44444444-4444-4444-8444-444444444444",
        "productId": "33333333-3333-4333-8333-333333333333",
        "name": "Thorns Tee",
        "size": "M",
        "quantity": 1,
        "price": 12000,
        "product": {
          "image": "/media/tee.svg",
          "slug": "thorns-tee"
        }
      }
    ]
  }
}
```

new → confirmed → shipped → completed; new/confirmed → cancelled. Остальные переходы — 409. Отмена возвращает stock ровно один раз. Enum запроса также допускает new, но возврат к нему запрещён машиной состояний.

**Типичные ошибки:** 400 Невалидные данные, 401 Требуется JWT, 403 Нет прав или отклонены Origin/CSRF, 404 Не найдено, 409 Конфликт, 500 Внутренняя ошибка.

### POST /api/orders/{id}/retry-email

Повтор уведомления команде.

**Доступ:** admin. **Успех:** 200.

**Заголовки:** Authorization: Bearer <accessToken> (или cookie); X-Requested-With: AshVein при cookie-сессии.

**Path:** `id` — UUID записи.

**Query:** отсутствуют.

**Request Body:**
Отсутствует; тело не используется.

**Response Body:**
```json
{
  "data": {
    "message": "Письмо поставлено в очередь"
  }
}
```

Для pending/failed сбрасывает попытки и время ожидания. sent/sending возвращают 409. Не является подтверждением реальной доставки.

**Типичные ошибки:** 400 Невалидные данные, 401 Требуется JWT, 403 Нет прав или отклонены Origin/CSRF, 404 Не найдено, 409 Конфликт, 500 Внутренняя ошибка.


## Использованные источники

[Node.js](https://nodejs.org/docs/latest-v24.x/api/), [Express](https://expressjs.com/), [Prisma](https://www.prisma.io/docs/orm), [PostgreSQL](https://www.postgresql.org/docs/18/), [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken), [bcryptjs](https://github.com/dcodeIO/bcrypt.js), [Supertest](https://github.com/ladjs/supertest), [Nodemailer](https://nodemailer.com/).




