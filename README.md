# Расписание занятий

Веб-приложение для управления академическим расписанием. Фронтенд работает с backend API, поддерживает авторизацию, просмотр расписания, экспорт, CRUD каталога данных и административное управление занятиями.

## Что используется и зачем

### Vue 3
Проект написан на `Vue 3`.

Почему он здесь уместен:
- удобно разбивать интерфейс на независимые компоненты;
- легко держать реактивное состояние расписания, каталогов, авторизации и UI;
- хорошо подходит для SPA с большим количеством форм, таблиц, модалок и условного рендера.

### Vite
Сборка и dev-сервер работают через `Vite`.

Зачем он используется:
- быстрый запуск dev-сервера;
- быстрый HMR во время разработки;
- простая production-сборка через `vite build`;
- минимальная конфигурация для Vue-проекта.

### Vue Router
Маршрутизация реализована на `vue-router`.

Он нужен для:
- маршрута логина `/login`;
- главного экрана `/`;
- каталога `/catalog`;
- вложенных страниц каталога `/catalog/:entity`;
- route guards на основе наличия access token;
- анимаций переходов и breadcrumbs.

### Options API
Проект в текущем состоянии написан в основном на `Options API`, а не на `Composition API`.

Это видно по структуре компонентов:
- `data()`
- `computed`
- `methods`
- `watch`
- `mounted / beforeUnmount`

Почему это важно:
- код в проекте последовательно выдержан в одном стиле;
- состояние и бизнес-логика в компонентах описаны декларативно;
- поддержка проекта проще, если продолжать использовать тот же подход.

### Нативный fetch
Отдельные HTTP-библиотеки вроде `axios` не используются.

API-слой построен на:
- `fetch`
- собственном обработчике ошибок
- собственном refresh-механизме токена
- обертках над JSON и blob-запросами

### CSS без UI-библиотек
В проекте нет стороннего UI-kit.

Используется:
- единый файл стилей [`src/style.css`](./src/style.css)
- собственные компоненты интерфейса
- Material Symbols Rounded для иконок

Это дает полный контроль над внешним видом без зависимости от сторонней дизайн-системы.

### Библиотека иконок
Для иконок используется библиотека `Material Symbols Rounded`.

Где она подключена:
- [`index.html`](./index.html)

Как подключена:

```html
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,500,0,0"
/>
```

Почему выбрана именно она:
- иконки уже хорошо подходят под административный интерфейс и расписание;
- легко управлять размером и насыщенностью через CSS;
- иконки вставляются как текстовые glyph-имена без отдельного npm-пакета;
- одна библиотека используется во всем проекте, поэтому интерфейс выглядит цельно.

Как иконки используются в компонентах:

```html
<span class="material-symbols-rounded">add</span>
```

Общий базовый стиль для них задан в [`src/style.css`](./src/style.css), а в компонентах иконки уже получают локальные модификаторы по месту.

Примеры иконок, которые используются в проекте:
- `add`
- `edit`
- `delete`
- `close`
- `logout`
- `calendar_month`
- `chevron_left`
- `chevron_right`
- `expand_more`
- `download`
- `comment`
- `groups`
- `person`
- `school`
- `meeting_room`
- `menu_book`
- `dataset`
- `report`
- `warning`
- `repeat`
- `schedule`

Где они особенно активно применяются:
- [`src/components/TimetablePanel.vue`](./src/components/TimetablePanel.vue)
- [`src/components/AddSessionModal.vue`](./src/components/AddSessionModal.vue)
- [`src/components/TopBar.vue`](./src/components/TopBar.vue)
- [`src/components/DatePicker.vue`](./src/components/DatePicker.vue)
- [`src/components/CustomSelect.vue`](./src/components/CustomSelect.vue)
- [`src/components/catalog/CatalogOverview.vue`](./src/components/catalog/CatalogOverview.vue)
- [`src/components/catalog/CatalogEntityPage.vue`](./src/components/catalog/CatalogEntityPage.vue)

## Технологический стек

- `Vue 3`
- `Vite`
- `Vue Router 4`
- `Options API`
- `fetch`
- `Material Symbols Rounded`
- `CSS`

## Скрипты

Файл: [`package.json`](./package.json)

Доступные команды:

```bash
npm install
npm run dev
npm run build
npm run preview
```

### `npm run dev`
Запускает dev-сервер Vite.

Что происходит:
- поднимается локальный сервер разработки;
- приложение собирается в памяти;
- изменения в файлах подтягиваются через HMR.

### `npm run build`
Собирает production-версию.

Что происходит:
- Vite компилирует Vue-компоненты;
- собирает JS/CSS-ассеты;
- кладет результат в `dist/`.

### `npm run preview`
Локально поднимает сервер для проверки production-сборки из `dist/`.

## Быстрый старт

```bash
npm install
npm run dev
```

## Конфигурация окружения

Базовый URL backend задается в [`src/api/client.js`](./src/api/client.js):

```js
const API_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) ||
  'https://вайба.net'
```

То есть:
- если задан `VITE_API_BASE_URL`, используется он;
- иначе используется backend по умолчанию.

Пример `.env`:

```env
VITE_API_BASE_URL=https://вайба.net
```

## Архитектура приложения

Приложение построено как SPA.

Верхнеуровневая схема:

1. `main.js` создает Vue-приложение.
2. К приложению подключается роутер.
3. `App.vue` выступает главным stateful-контейнером.
4. Внутри `RouterView` рендерятся route-компоненты.
5. Route-компоненты получают данные и callbacks из `App.vue`.

## Как устроен вход в приложение

Точка входа: [`src/main.js`](./src/main.js)

```js
createApp(App).use(router).mount('#app')
```

Что это значит:
- `App.vue` является корневым компонентом;
- `router` подключается глобально;
- стили подключаются один раз на старте.

## Как устроен роутинг

Файл: [`src/router/index.js`](./src/router/index.js)

### Маршруты

- `/login` — экран входа
- `/` — дашборд с расписанием
- `/catalog` — обзор каталога
- `/catalog/:entity` — конкретная категория каталога

Поддерживаемые `entity`:
- `groups`
- `teachers`
- `rooms`
- `disciplines`

### Route guards

Роутер использует `beforeEach`.

Что он делает:
- если маршрут требует авторизацию, но токена нет, пользователь уходит на `/login`;
- если токен есть и пользователь пытается открыть `/login`, он уходит на `/`.

Проверка сессии завязана на `getStoredAuth()` из API-клиента.

## Как устроен `App.vue`

Файл: [`src/App.vue`](./src/App.vue)

Это главный orchestration-компонент приложения.

Он отвечает за:
- тему приложения;
- текущего пользователя;
- хранение токенов через API-слой;
- расписание;
- группы, преподавателей, аудитории, дисциплины;
- day comments;
- загрузку данных с backend;
- создание/обновление/удаление сущностей;
- создание занятий;
- экспорт расписания;
- breadcrumbs;
- route transitions;
- обработку ошибок API.

### Что хранится в `data()`

Основные реактивные блоки:
- `currentUser`
- `groups`
- `teachers`
- `rooms`
- `disciplines`
- `schedule`
- `dayComments`
- `selectedDay`
- `weekStartDate`
- `isCreatingLesson`
- `isCatalogSaving`
- `deletingCatalogEntityId`
- `catalogSaveVersion`

Ниже подробнее, что именно означает каждый блок.

#### `today`
Текущая дата на момент инициализации приложения.

Используется как базовая точка для:
- стартовой недели;
- стартового дня;
- вычисления текущего года.

#### `isDarkTheme`
Флаг текущей темы.

Зависит от:
- сохраненного значения в `localStorage`;
- системной темы пользователя, если локальный выбор не задан.

#### `themeMedia`
Ссылка на `window.matchMedia('(prefers-color-scheme: dark)')`.

Нужна, чтобы:
- подписаться на смену системной темы;
- синхронизировать тему приложения, если пользователь вручную ее не фиксировал.

#### `currentYear`
Используется в футере.

#### `monthNames`
Справочник названий месяцев для шапки календаря.

#### `weekDays`
Массив рабочих дней:
- `Пн`
- `Вт`
- `Ср`
- `Чт`
- `Пт`

#### `selectedDay`
Текущий выбранный день в day-view расписания.

Используется:
- в `TimetablePanel`;
- при добавлении пары;
- при навигации по дням;
- при автоматическом выборе ближайшего дня с занятиями.

#### `weekStartDate`
Дата понедельника активной недели в формате `YYYY-MM-DD`.

Это один из главных реактивных параметров приложения.

От него зависят:
- табы дней недели;
- подписи в таблице;
- экспорт расписания;
- вычисление диапазона недели;
- day/week навигация.

#### `timeSlots`
UI-представление временных слотов.

Формируется из `SLOT_DEFINITIONS` и используется в таблице расписания и форме создания занятия.

#### `currentUser`
Текущий пользователь фронта.

Обычно содержит:
- `email`
- `role`
- иногда backend profile-поля, если они были загружены

#### `authError`
Ошибка логина, которая отображается на странице входа.

#### `isAuthenticating`
Флаг загрузки во время отправки логина.

#### `groups`
Нормализованный список учебных групп в UI-формате.

#### `teachers`
Нормализованный список преподавателей в UI-формате.

#### `rooms`
Нормализованный список аудиторий в UI-формате.

#### `disciplines`
Нормализованный список дисциплин в UI-формате.

#### `schedule`
Главный массив занятий, уже преобразованный из backend lesson DTO в формат, удобный для таблицы расписания.

Каждый элемент содержит, например:
- `id`
- `day`
- `date`
- `slot`
- `group`
- `groupIds`
- `discipline`
- `teacher`
- `room`
- `ruleType`

#### `dayComments`
Комментарии к дням расписания.

Используются для:
- отображения состояния комментария в карточке занятия;
- создания и удаления комментария на день.

#### `isCreatingLesson`
Флаг сохранения занятия.

Нужен, чтобы:
- блокировать повторную отправку формы;
- не отправлять дублирующиеся запросы;
- правильно дизейблить кнопки.

#### `isCatalogSaving`
Флаг операций каталога.

Используется при:
- создании записи;
- редактировании записи;
- удалении записи.

#### `deletingCatalogEntityId`
ID сущности каталога, которая удаляется прямо сейчас.

Используется для локального loading-состояния конкретной строки таблицы.

#### `catalogSaveVersion`
Счетчик успешных операций сохранения каталога.

Нужен как сигнал дочерним route-компонентам:
- закрыть форму после успешного create/update/delete;
- сбросить локальное состояние формы.

### Что считается в `computed`

Например:
- `isLoginRoute`
- `breadcrumbs`
- `metrics`
- `conflictChecks`
- `monthYearLabel`
- `weekDayTabs`

Ниже подробнее.

#### `isLoginRoute`
Возвращает `true`, если текущий route — это `/login`.

Используется для:
- условного рендера `LoginPage`;
- скрытия основного интерфейса приложения.

#### `breadcrumbs`
Строит breadcrumb-модель для текущего route.

Примеры:
- `/login` -> `Вход`
- `/` -> `Расписание`
- `/catalog` -> `Расписание / Каталоги`
- `/catalog/teachers` -> `Расписание / Каталоги / Преподаватели`

#### `currentDate`
Текущая дата в человекочитаемом виде для шапки дашборда.

#### `canEdit`
Проверяет, может ли текущий пользователь редактировать данные.

Сейчас редактирование разрешено только для:
- `ADMIN`

#### `conflictChecks`
Вычисляет клиентские конфликты в расписании.

Как работает:
- группирует занятия по ключу `day-slot`;
- отбрасывает занятия вне текущей недели;
- учитывает фактическое попадание пары в дату с учетом `ruleType`;
- ищет пересечения по аудитории, преподавателю и группе;
- возвращает список конфликтов для sidebar и счетчика метрик.

#### `metrics`
Строит объект агрегированных метрик для UI.

Содержит:
- количество групп;
- количество преподавателей;
- количество аудиторий;
- количество дисциплин;
- количество найденных конфликтов.

#### `monthYearLabel`
Строит заголовок месяца и года на основе `weekStartDate`.

Пример:
- `Апрель 2026`

#### `weekDayTabs`
Строит массив табов для текущей недели.

Каждый элемент содержит:
- `key` — короткий день недели;
- `label` — подпись с датой, например `Пн 13 апр`

### Что важно в `methods`

Ключевые методы:
- `handleLogin`
- `handleLogout`
- `loadDashboard`
- `addScheduleEntry`
- `deleteScheduleEntry`
- `toggleComment`
- `createCatalogEntity`
- `updateCatalogEntity`
- `deleteCatalogEntity`
- `exportSchedule`
- `handleApiError`

Ниже детали по основным методам.

#### `bootstrapSession()`
Стартовая инициализация приложения после входа.

Что делает:
- читает сохраненную сессию;
- определяет роль пользователя;
- либо сразу переводит преподавателя в restricted-state;
- либо запускает загрузку данных через `loadDashboard()`.

#### `handleLogin(credentials)`
Обрабатывает логин пользователя.

Что происходит по шагам:

1. сбрасывает `authError`;
2. включает `isAuthenticating`;
3. вызывает `authApi.login(credentials)`;
4. сохраняет пользователя в `currentUser`;
5. сохраняет auth в `localStorage` через `setStoredAuth()`;
6. переводит пользователя на `/`;
7. для `ADMIN` вызывает `loadDashboard()`;
8. для `TEACHER` включает ограниченный режим;
9. показывает success toast.

#### `handleLogout()`
Разлогинивает пользователя.

Что делает:
- пытается вызвать backend logout;
- очищает local auth;
- сбрасывает локальное состояние приложения;
- переводит на `/login`.

#### `toggleTheme()`
Переключает тему приложения и сохраняет выбор в `localStorage`.

#### `handleThemeChange(event)`
Реагирует на изменение системной темы, если пользователь не зафиксировал тему вручную.

#### `setWeekByDate(dateStr)`
Принимает произвольную дату и переводит приложение на неделю, в которую эта дата входит.

То есть:
- находит понедельник недели;
- обновляет `weekStartDate`;
- синхронизирует выбранный день через `syncSelectedDayWithSchedule()`.

#### `setDayByDate(dateStr)`
Используется для day-view навигации.

Что делает:
- вычисляет понедельник недели по выбранной дате;
- обновляет `weekStartDate`;
- вычисляет `selectedDay`.

#### `handleNavigatePeriod(payload)`
Универсальный обработчик стрелочной навигации из `TimetablePanel`.

В зависимости от режима:
- переключает день;
- либо переключает неделю.

#### `handlePickPeriod(payload)`
Универсальный обработчик выбора даты из `DatePicker`.

Работает аналогично `handleNavigatePeriod`, но для ручного выбора даты.

#### `loadDashboard(explicitEmail)`
Главный метод загрузки данных из backend.

Как работает:

1. определяет email пользователя;
2. для teacher сейчас уходит в restricted-state;
3. для admin запускает параллельные чтения:
   - `getUsers`
   - `getGroups`
   - `getSubjects`
   - `getRooms`
   - `getLessons`
   - `getDayComments`
4. нормализует каждую сущность в UI-формат;
5. преобразует lessons в `schedule`;
6. синхронизирует текущий день;
7. обновляет `currentUser`;
8. сохраняет обновленного пользователя в stored auth.

#### `applyTeacherRestrictedState(email, notify = false)`
Вводит приложение в режим ограниченного teacher-доступа.

Что делает:
- выставляет `currentUser.role = 'TEACHER'`;
- очищает каталоги и расписание;
- сохраняет пользователя в stored auth;
- при необходимости показывает warning toast.

#### `syncSelectedDayWithSchedule()`
Нужен, чтобы фронт не показывал пустой день, если на текущей неделе есть занятия в другой вкладке.

Что делает:
- ищет дни недели, где есть занятия;
- если текущий `selectedDay` пуст, переключает его на ближайший день с парами.

#### `mapGroupToForm()`, `mapTeacherToForm()`, `mapRoomToForm()`, `mapSubjectToForm()`
Нормализуют backend DTO в формат, удобный для UI-компонентов и форм.

#### `mapLessonsToSchedule(lessons)`
Преобразует backend lesson DTO в front-ready расписание.

Что делает:
- извлекает дату и время;
- матчится к slot index;
- собирает отображаемые поля `group / teacher / room / discipline`;
- учитывает `ruleType`, `isOverride`, `isCancelled`, `hasComment`.

#### `buildLessonPayload(entry)`
Преобразует UI-запись формы занятия обратно в DTO для backend.

То есть:
- берет дату;
- берет слот;
- переводит слот в `startAt/endAt`;
- собирает `roomId`, `subjectId`, `teacherId`, `groupIds`.

#### `validateLessonConflicts(entry, payload)`
Проводит клиентскую проверку конфликтов перед отправкой новой пары на backend.

Проверяет:
- аудиторию;
- преподавателя;
- группы;
- временное пересечение;
- совместимость по `ruleType`.

#### `toggleComment(entryId)`
Создает или удаляет day comment для дня выбранного занятия.

Логика:
- ищет день по занятию;
- если комментарий уже есть, удаляет;
- если нет, создает новый.

#### `buildCatalogEntityPayload(category, rawPayload)`
Унифицирует payload для каталога.

Зачем нужен:
- у разных сущностей разные поля;
- форма дает общий объект;
- backend ждет разные DTO.

#### `validateCatalogEntityPayload(category, payload)`
Проверяет обязательные поля перед create/update каталога.

Примеры:
- у группы должно быть имя;
- у преподавателя нужны имя, фамилия и email;
- у аудитории нужен номер;
- у дисциплины нужно название.

#### `createCatalogEntity({ category, payload })`
Создает новую сущность каталога.

Алгоритм:
- нормализует payload;
- валидирует;
- дергает нужный `adminApi.create*`;
- обновляет данные;
- увеличивает `catalogSaveVersion`;
- показывает toast.

#### `updateCatalogEntity({ category, id, payload })`
Редактирует существующую сущность каталога.

Работает как `createCatalogEntity`, но вызывает `adminApi.update*`.

#### `deleteCatalogEntity({ category, id })`
Удаляет сущность каталога.

Дополнительно:
- хранит `deletingCatalogEntityId`;
- дает локальный loading конкретной строке таблицы.

#### `syncGroups()`, `syncTeachers()`, `syncRooms()`, `syncSubjects()`
Это старый bulk-режим синхронизации каталога.

Они:
- создают новые сущности;
- обновляют существующие;
- удаляют отсутствующие.

Сейчас каталог уже работает через route CRUD поштучно, но эти методы остаются полезны как инфраструктура и резервный путь массовой синхронизации.

#### `deleteScheduleEntry(entryId)`
Удаляет занятие и после этого перечитывает дашборд.

#### `exportSchedule()`
Экспортирует текущую неделю в Excel.

Что делает:
- вычисляет диапазон недели;
- вызывает `exportApi.exportSchedule()`;
- получает blob;
- скачивает файл на клиенте.

#### `persistCurrentUser()`
Сохраняет обновленный `currentUser` обратно в stored auth, не теряя access/refresh token.

#### `handleApiError(error)`
Единая точка обработки ошибок API.

Что делает:
- если пришел `401`, очищает auth и переводит на `/login`;
- показывает toast с нормализованным сообщением ошибки.

## Как устроена связка с backend

Связка фронта и бэка разделена на два слоя:

1. Низкоуровневый клиент
2. Предметные API-методы

Полный путь вызова обычно такой:

1. UI-компонент эмитит событие.
2. `App.vue` принимает это событие.
3. `App.vue` подготавливает payload и выбирает нужный API-метод.
4. `src/api/index.js` предоставляет доменный метод.
5. `src/api/client.js` выполняет реальный HTTP-запрос.
6. Backend отвечает JSON или blob.
7. `App.vue` обновляет реактивные данные.
8. Изменения автоматически попадают в UI.

### 1. Низкоуровневый API-клиент

Файл: [`src/api/client.js`](./src/api/client.js)

Это инфраструктурный слой.

Он отвечает за:
- базовый URL API;
- хранение auth-данных в `localStorage`;
- подстановку `Authorization: Bearer ...`;
- сериализацию query-параметров;
- парсинг JSON и text-ответов;
- refresh access token при `401`;
- blob-запросы для скачивания Excel;
- унифицированную ошибку `ApiError`.

#### Что здесь важно

##### `AUTH_STORAGE_KEY`
Под этим ключом сохраняется auth-объект:

- `accessToken`
- `refreshToken`
- `role`
- `email`
- `user`

##### `buildHeaders()`
Если есть токен, добавляет:

```http
Authorization: Bearer <accessToken>
```

##### `apiRequest()`
Базовый JSON-запрос.

Что делает:
- вызывает `fetch`;
- добавляет body и headers;
- при `401` пробует refresh;
- если refresh успешен, повторяет исходный запрос;
- если ответ неуспешный, бросает `ApiError`.

##### `apiRequestBlob()`
Аналог `apiRequest()`, но для бинарных файлов.

Используется для Excel-экспорта.

##### `refreshAccessToken()`
Автоматически вызывает `/auth/refresh` и обновляет сохраненную сессию.

#### Важные exported-функции `client.js`

##### `getApiBaseUrl()`
Возвращает текущий базовый URL backend.

##### `getStoredAuth()`
Читает auth-объект из `localStorage`.

##### `setStoredAuth(auth)`
Сохраняет auth-объект в `localStorage`.

##### `clearStoredAuth()`
Полностью удаляет локальную сессию.

##### `buildQueryPath(path, query)`
Собирает URL с query-параметрами.

Используется для list-эндпойнтов и export-запросов.

### 2. Предметный слой API

Файл: [`src/api/index.js`](./src/api/index.js)

Здесь низкоуровневый клиент превращается в понятные доменные методы.

Если `client.js` отвечает на вопрос "как послать запрос", то `index.js` отвечает на вопрос "какой именно доменный вызов мы делаем".

#### `authApi`

- `login`
- `refresh`
- `logout`

Как используется:
- `handleLogin()` вызывает `authApi.login()`;
- `handleLogout()` вызывает `authApi.logout()`;
- refresh обычно запускается автоматически из `client.js`.

#### `adminApi`

Пользователи:
- `getUsers`
- `getUsersList`
- `getUser`
- `createUser`
- `updateUser`
- `deleteUser`

Группы:
- `getGroups`
- `getGroupsList`
- `createGroup`
- `updateGroup`
- `deleteGroup`

Дисциплины:
- `getSubjects`
- `getSubjectsList`
- `createSubject`
- `updateSubject`
- `deleteSubject`

Аудитории:
- `getRooms`
- `getRoomsList`
- `createRoom`
- `updateRoom`
- `deleteRoom`

Комментарии:
- `getDayComments`
- `getDayCommentsList`
- `createDayComment`
- `updateDayComment`
- `deleteDayComment`

Занятия:
- `getLessons`
- `getLessonsList`
- `createLesson`
- `updateLesson`
- `deleteLesson`

Как используется:
- каталог route-компонентов работает через create/update/delete сущностей;
- дашборд загружает справочники и lessons через методы чтения;
- расписание создает и удаляет пары через `createLesson` и `deleteLesson`.

#### `exportApi`

- `exportSchedule`

Используется только в `App.vue -> exportSchedule()`.

### DTO и константы

Файл: [`src/api/dto.js`](./src/api/dto.js)

Там лежат:
- константы ролей;
- константы правил повторения;
- значения по умолчанию;
- JSDoc-описания DTO.

Это не TypeScript, но DTO все равно задокументированы и используются как единый контракт.

### Что находится в папке `src/api`

Папка [`src/api`](./src/api) состоит из трех файлов.

#### [`src/api/client.js`](./src/api/client.js)
Инфраструктурный HTTP-клиент.

Это слой, который:
- знает про `fetch`;
- знает про `Authorization`;
- знает про refresh token;
- знает про `localStorage`;
- не знает бизнес-смысла сущностей.

#### [`src/api/index.js`](./src/api/index.js)
Доменная обертка над HTTP-клиентом.

Это слой, который:
- знает про `users`, `groups`, `subjects`, `rooms`, `lessons`, `day-comments`;
- знает конкретные backend-эндпойнты;
- не занимается UI.

#### [`src/api/dto.js`](./src/api/dto.js)
Слой описания контрактов и констант.

Это файл, где:
- фиксируются роли;
- фиксируются `ruleType`;
- хранятся default values;
- документируются request/response DTO через JSDoc.

### Типовой сценарий запроса через `src/api`

Пример: создание аудитории.

1. Пользователь нажимает кнопку в UI.
2. Компонент эмитит событие.
3. `App.vue -> createCatalogEntity()` собирает payload.
4. `App.vue` вызывает `adminApi.createRoom(payload)`.
5. `adminApi.createRoom()` из [`src/api/index.js`](./src/api/index.js) вызывает `apiRequest('/admin/create-room', ...)`.
6. `apiRequest()` из [`src/api/client.js`](./src/api/client.js):
   - подставляет base URL;
   - берет access token;
   - ставит `Authorization: Bearer ...`;
   - сериализует body;
   - делает `fetch`.
7. После ответа `App.vue` вызывает `loadDashboard()`.
8. Обновленные `rooms` попадают обратно в UI.

## Как работает авторизация

### Логин

Экран: [`src/components/LoginPage.vue`](./src/components/LoginPage.vue)

Поток:

1. Пользователь вводит email и пароль.
2. `App.vue -> handleLogin()` вызывает `authApi.login()`.
3. Backend возвращает токены.
4. Токены и пользователь сохраняются через `setStoredAuth()`.
5. Роутер переводит пользователя на `/`.
6. После этого грузятся данные дашборда.

### Logout

1. Вызывается `authApi.logout()`
2. Локальные auth-данные очищаются
3. Пользователь переводится на `/login`

### Refresh token

Если запрос вернул `401`, API-клиент:

1. берет `refreshToken`;
2. вызывает `/auth/refresh`;
3. обновляет stored auth;
4. повторяет исходный запрос.

## Как работает загрузка данных

Главный метод: `loadDashboard()` в [`src/App.vue`](./src/App.vue)

Что он делает для администратора:

1. Загружает пользователей, группы, дисциплины, аудитории, занятия и day comments.
2. Преобразует backend DTO в UI-формат:
   - `mapGroupToForm`
   - `mapTeacherToForm`
   - `mapRoomToForm`
   - `mapSubjectToForm`
3. Собирает расписание через `mapLessonsToSchedule()`.
4. Обновляет `currentUser`.

### Важная деталь про TEACHER

Сейчас backend отдает `403` на `admin/*`-эндпойнты для преподавателя.

Из-за этого:
- teacher не может читать `/admin/lessons`;
- teacher не может читать справочники через `/admin/groups`, `/admin/subjects`, `/admin/rooms` и т.д.

То есть ограничение сейчас на стороне backend-контракта, а не фронта.

## Как формируется расписание на фронте

### Слоты времени

В `App.vue` есть `SLOT_DEFINITIONS`:

- `08:30–10:00`
- `10:15–11:45`
- `12:15–13:45`
- `14:00–15:30`
- `15:45–17:15`

### Преобразование backend lessons

Метод: `mapLessonsToSchedule()`

Он:
- берет `startAt` и `endAt`;
- находит соответствующий слот;
- определяет день недели;
- подтягивает teacher, room, subject, groups;
- добавляет `ruleType`, `isCancelled`, `isOverride`, `hasComment`.

### Конфликты

Метод: `conflictChecks`

Фронт анализирует:
- пересечение аудиторий;
- пересечение преподавателей;
- пересечение групп.

При этом учитывается:
- день;
- слот;
- дата недели;
- правило повторения.

### Создание занятия

Метод: `addScheduleEntry()`

Что происходит:

1. Из UI-формы собирается payload.
2. Проверяется валидность времени.
3. Выполняется клиентская проверка конфликтов.
4. Вызывается `adminApi.createLesson()`.
5. После успешного ответа данные перечитываются с backend.

## Как работает каталог данных

Каталог разделен на overview и конкретные сущности.

### Конфигурация категорий

Файл: [`src/catalog/config.js`](./src/catalog/config.js)

Здесь описано:
- какие категории существуют;
- как они называются;
- какие колонки есть в таблице;
- какие поля есть в create/edit форме;
- какие значения по умолчанию использовать.

Это главный источник правды для каталога.

### Route-компоненты каталога

#### [`src/views/CatalogView.vue`](./src/views/CatalogView.vue)
Контейнер каталога.

Он:
- показывает заголовок страницы;
- рендерит actions;
- внутри `RouterView` переключает overview и entity page;
- анимирует переходы между вложенными маршрутами.

#### [`src/components/catalog/CatalogOverview.vue`](./src/components/catalog/CatalogOverview.vue)
Показывает карточки категорий:
- группы
- преподаватели
- аудитории
- дисциплины

#### [`src/components/catalog/CatalogEntityPage.vue`](./src/components/catalog/CatalogEntityPage.vue)
Показывает:
- форму создания / редактирования;
- таблицу сущностей;
- кнопки `Изменить` и `Удалить`.

### Как работает create/update/delete каталога

#### Создание

Метод в `App.vue`: `createCatalogEntity()`

Поток:

1. Route-компонент отправляет событие `create-entity`
2. `App.vue` нормализует payload через `buildCatalogEntityPayload()`
3. Выполняется валидация через `validateCatalogEntityPayload()`
4. Вызывается нужный `adminApi.create*`
5. После успеха вызывается `loadDashboard()`

#### Обновление

Метод в `App.vue`: `updateCatalogEntity()`

Работает аналогично, но вызывает `adminApi.update*`.

#### Удаление

Метод в `App.vue`: `deleteCatalogEntity()`

Вызывает нужный `adminApi.delete*`, затем перечитывает данные.

## Как работает экспорт

Метод: `exportSchedule()` в [`src/App.vue`](./src/App.vue)

Поток:

1. Берется текущая учебная неделя.
2. Формируются `startDate` и `endDate`.
3. Вызывается `exportApi.exportSchedule()`.
4. Возвращается blob.
5. На клиенте создается временная ссылка и скачивается `.xlsx`.

## Как устроены компоненты

### Верхний уровень

- [`src/App.vue`](./src/App.vue) — корневой контейнер состояния
- [`src/views/DashboardView.vue`](./src/views/DashboardView.vue) — дашборд
- [`src/views/CatalogView.vue`](./src/views/CatalogView.vue) — каталог

### Базовые UI-компоненты

- [`src/components/TopBar.vue`](./src/components/TopBar.vue)
- [`src/components/AppBreadcrumbs.vue`](./src/components/AppBreadcrumbs.vue)
- [`src/components/HeroSection.vue`](./src/components/HeroSection.vue)
- [`src/components/MetricsRow.vue`](./src/components/MetricsRow.vue)
- [`src/components/SidebarPanels.vue`](./src/components/SidebarPanels.vue)
- [`src/components/ToastProvider.vue`](./src/components/ToastProvider.vue)

### Расписание

- [`src/components/TimetablePanel.vue`](./src/components/TimetablePanel.vue)
- [`src/components/AddSessionModal.vue`](./src/components/AddSessionModal.vue)
- [`src/components/SessionDetailsModal.vue`](./src/components/SessionDetailsModal.vue)
- [`src/components/ConfirmDeleteModal.vue`](./src/components/ConfirmDeleteModal.vue)
- [`src/components/DatePicker.vue`](./src/components/DatePicker.vue)
- [`src/components/CustomSelect.vue`](./src/components/CustomSelect.vue)

### Каталог

- [`src/components/catalog/CatalogOverview.vue`](./src/components/catalog/CatalogOverview.vue)
- [`src/components/catalog/CatalogEntityPage.vue`](./src/components/catalog/CatalogEntityPage.vue)
- [`src/catalog/config.js`](./src/catalog/config.js)

### Авторизация

- [`src/components/LoginPage.vue`](./src/components/LoginPage.vue)

## Как работает сервис тостов

Файл: [`src/services/toast.js`](./src/services/toast.js)

`toastService` — очень простой event-bus.

Как он работает:

1. Компонент или `App.vue` вызывает `toastService.show(...)`
2. `ToastProvider.vue` подписан на сервис
3. Он получает payload и рендерит toast

Поддерживаемые типы:
- `success`
- `danger`
- `warning`
- `info`

## Стили

Файл: [`src/style.css`](./src/style.css)

Это единая глобальная таблица стилей проекта.

Внутри лежат:
- CSS variables для тем;
- layout;
- таблица расписания;
- стили каталога;
- стили форм;
- breadcrumbs;
- route transitions;
- модалки;
- тосты.

Тема переключается и сохраняется в `localStorage`.

## Структура проекта

```text
src/
  api/
    client.js
    dto.js
    index.js
  catalog/
    config.js
  components/
    catalog/
      CatalogEntityPage.vue
      CatalogOverview.vue
    AddSessionModal.vue
    AppBreadcrumbs.vue
    ConfirmDeleteModal.vue
    CustomSelect.vue
    DatePicker.vue
    HeroSection.vue
    LoginPage.vue
    MetricsRow.vue
    SessionDetailsModal.vue
    SidebarPanels.vue
    TimetablePanel.vue
    ToastProvider.vue
    TopBar.vue
  router/
    index.js
  services/
    toast.js
  views/
    CatalogView.vue
    DashboardView.vue
  App.vue
  main.js
  style.css
```

## Как продолжать разработку

Если добавляется новая сущность каталога, обычно нужно обновить:

1. [`src/catalog/config.js`](./src/catalog/config.js)
2. [`src/api/index.js`](./src/api/index.js)
3. Методы `create/update/delete` в [`src/App.vue`](./src/App.vue)
4. Если нужны новые DTO-константы — [`src/api/dto.js`](./src/api/dto.js)

Если добавляется новый экран:

1. создать `view` или route-компонент;
2. зарегистрировать маршрут в [`src/router/index.js`](./src/router/index.js);
3. при необходимости передать данные и callbacks из [`src/App.vue`](./src/App.vue).

## Ограничения на текущий момент

- backend ограничивает teacher-доступ к `admin/*`-эндпойнтам;
- поэтому `TEACHER` сейчас не видит расписание, если backend не предоставит отдельный read-only endpoint;
- проект написан на `Options API`, так что новые компоненты лучше держать в том же стиле для консистентности;
- типизация основана на JSDoc и DTO-константах, а не на TypeScript.

## Полезные файлы для чтения в первую очередь

- [`src/App.vue`](./src/App.vue)
- [`src/api/client.js`](./src/api/client.js)
- [`src/api/index.js`](./src/api/index.js)
- [`src/router/index.js`](./src/router/index.js)
- [`src/views/DashboardView.vue`](./src/views/DashboardView.vue)
- [`src/views/CatalogView.vue`](./src/views/CatalogView.vue)
- [`src/catalog/config.js`](./src/catalog/config.js)
