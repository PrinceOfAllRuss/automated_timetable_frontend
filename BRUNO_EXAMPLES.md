# Bruno Collection Examples - Timetable Back API

## Base URL
```
http://localhost:8080
```

---

## 🔐 Authentication

### 1. Login (получение токена)
**POST** `/auth/login`

**Request:**
```json
{
  "email": "i@gmail.com",
  "password": "1234"
}
```

**Response (200):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tokenType": "Bearer",
  "expiresIn": 3600000
}
```

> ⚠️ **Скопируйте `accessToken` и используйте для авторизации в Bruno!**

---

### 2. Refresh Token
**POST** `/auth/refresh`

**Request:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tokenType": "Bearer",
  "expiresIn": 3600000
}
```

---

### 3. Logout
**POST** `/auth/logout`

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200):**
```
(No content)
```

---

## 👤 User Management

### 1. Create User
**POST** `/admin/create-user`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Request:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "password": "password123",
  "role": "TEACHER",
  "phone": "+7-999-123-45-67"
}
```

**Response (201):**
```json
{
  "id": 3,
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "role": "TEACHER",
  "phone": "+7-999-123-45-67",
  "createdAt": "2026-03-11T14:00:00Z",
  "updatedAt": "2026-03-11T14:00:00Z"
}
```

---

### 2. Update User
**PUT** `/admin/update-user/{userId}`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Path Variable:**
```
userId: 3
```

**Request:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe.updated@example.com",
  "password": "newpassword456",
  "role": "TEACHER",
  "phone": "+7-999-987-65-43"
}
```

**Response (200):**
```json
{
  "id": 3,
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe.updated@example.com",
  "role": "TEACHER",
  "phone": "+7-999-987-65-43",
  "createdAt": "2026-03-11T14:00:00Z",
  "updatedAt": "2026-03-11T15:00:00Z"
}
```

---

### 3. Get User by ID
**GET** `/admin/user/{userId}`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Path Variable:**
```
userId: 1
```

**Response (200):**
```json
{
  "id": 1,
  "firstName": "Ivan",
  "lastName": "Ivanov",
  "email": "i@gmail.com",
  "role": "ADMIN",
  "phone": "+7-921-111-11-11",
  "createdAt": "2026-03-11T00:00:00Z",
  "updatedAt": "2026-03-11T00:00:00Z"
}
```

---

### 4. Get All Users
**GET** `/admin/users`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Response (200):**
```json
[
  {
    "id": 1,
    "firstName": "Ivan",
    "lastName": "Ivanov",
    "email": "i@gmail.com",
    "role": "ADMIN",
    "phone": "+7-921-111-11-11"
  },
  {
    "id": 2,
    "firstName": "Pyotr",
    "lastName": "Petrov",
    "email": "p@gmail.com",
    "role": "TEACHER",
    "phone": "+7-921-222-22-22"
  }
]
```

---

### 5. Delete User
**DELETE** `/admin/delete-user/{userId}`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Path Variable:**
```
userId: 3
```

**Response (204):**
```
(No content)
```

---

## 🎓 Group Management

### 1. Create Group
**POST** `/admin/create-group`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Request:**
```json
{
  "name": "ИВТ-11",
  "courseYear": 1,
  "studentCount": 25
}
```

**Response (201):**
```json
{
  "id": 1,
  "name": "ИВТ-11",
  "courseYear": 1,
  "studentCount": 25,
  "createdAt": "2026-03-11T14:00:00Z",
  "updatedAt": "2026-03-11T14:00:00Z"
}
```

---

### 2. Update Group
**PUT** `/admin/update-group/{groupId}`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Path Variable:**
```
groupId: 1
```

**Request:**
```json
{
  "name": "ИВТ-11",
  "courseYear": 2,
  "studentCount": 24
}
```

**Response (200):**
```json
{
  "id": 1,
  "name": "ИВТ-11",
  "courseYear": 2,
  "studentCount": 24,
  "createdAt": "2026-03-11T14:00:00Z",
  "updatedAt": "2026-03-11T15:00:00Z"
}
```

---

### 3. Get Group by ID
**GET** `/admin/group/{groupId}`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Path Variable:**
```
groupId: 1
```

**Response (200):**
```json
{
  "id": 1,
  "name": "ИВТ-11",
  "courseYear": 1,
  "studentCount": 25,
  "createdAt": "2026-03-11T14:00:00Z",
  "updatedAt": "2026-03-11T14:00:00Z"
}
```

---

### 4. Get All Groups
**GET** `/admin/groups`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Response (200):**
```json
[
  {
    "id": 1,
    "name": "ИВТ-11",
    "courseYear": 1,
    "studentCount": 25,
    "createdAt": "2026-03-11T14:00:00Z",
    "updatedAt": "2026-03-11T14:00:00Z"
  },
  {
    "id": 2,
    "name": "ИВТ-21",
    "courseYear": 2,
    "studentCount": 23,
    "createdAt": "2026-03-11T14:00:00Z",
    "updatedAt": "2026-03-11T14:00:00Z"
  }
]
```

---

### 5. Delete Group
**DELETE** `/admin/delete-group/{groupId}`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Path Variable:**
```
groupId: 1
```

**Response (204):**
```
(No content)
```

---

## 📚 Subject Management

### 1. Create Subject
**POST** `/admin/create-subject`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Request:**
```json
{
  "name": "Высшая математика",
  "code": "MATH-101",
  "faculty": "Факультет математики",
  "description": "Курс высшей математики для 1 курса"
}
```

**Response (201):**
```json
{
  "id": 1,
  "name": "Высшая математика",
  "code": "MATH-101",
  "faculty": "Факультет математики",
  "description": "Курс высшей математики для 1 курса",
  "createdAt": "2026-03-11T14:00:00Z",
  "updatedAt": "2026-03-11T14:00:00Z"
}
```

---

### 2. Update Subject
**PUT** `/admin/update-subject/{subjectId}`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Path Variable:**
```
subjectId: 1
```

**Request:**
```json
{
  "name": "Высшая математика",
  "code": "MATH-101",
  "faculty": "Факультет математики и ИТ",
  "description": "Обновлённый курс высшей математики"
}
```

**Response (200):**
```json
{
  "id": 1,
  "name": "Высшая математика",
  "code": "MATH-101",
  "faculty": "Факультет математики и ИТ",
  "description": "Обновлённый курс высшей математики",
  "createdAt": "2026-03-11T14:00:00Z",
  "updatedAt": "2026-03-11T15:00:00Z"
}
```

---

### 3. Get Subject by ID
**GET** `/admin/subject/{subjectId}`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Path Variable:**
```
subjectId: 1
```

**Response (200):**
```json
{
  "id": 1,
  "name": "Высшая математика",
  "code": "MATH-101",
  "faculty": "Факультет математики",
  "description": "Курс высшей математики для 1 курса",
  "createdAt": "2026-03-11T14:00:00Z",
  "updatedAt": "2026-03-11T14:00:00Z"
}
```

---

### 4. Get All Subjects
**GET** `/admin/subjects`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Response (200):**
```json
[
  {
    "id": 1,
    "name": "Высшая математика",
    "code": "MATH-101",
    "faculty": "Факультет математики",
    "description": "Курс высшей математики для 1 курса",
    "createdAt": "2026-03-11T14:00:00Z",
    "updatedAt": "2026-03-11T14:00:00Z"
  },
  {
    "id": 2,
    "name": "Программирование",
    "code": "CS-101",
    "faculty": "Факультет компьютерных наук",
    "description": "Вводный курс по программированию",
    "createdAt": "2026-03-11T14:00:00Z",
    "updatedAt": "2026-03-11T14:00:00Z"
  }
]
```

---

### 5. Delete Subject
**DELETE** `/admin/delete-subject/{subjectId}`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Path Variable:**
```
subjectId: 1
```

**Response (204):**
```
(No content)
```

---

## 🏫 Room Management

### 1. Create Room
**POST** `/admin/create-room`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Request:**
```json
{
  "roomNumber": "101",
  "building": "Главный корпус",
  "capacity": 100
}
```

**Response (201):**
```json
{
  "id": 1,
  "roomNumber": "101",
  "building": "Главный корпус",
  "capacity": 100,
  "createdAt": "2026-03-11T14:00:00Z",
  "updatedAt": "2026-03-11T14:00:00Z"
}
```

---

### 2. Update Room
**PUT** `/admin/update-room/{roomId}`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Path Variable:**
```
roomId: 1
```

**Request:**
```json
{
  "roomNumber": "101",
  "building": "Главный корпус",
  "capacity": 105
}
```

**Response (200):**
```json
{
  "id": 1,
  "roomNumber": "101",
  "building": "Главный корпус",
  "capacity": 105,
  "createdAt": "2026-03-11T14:00:00Z",
  "updatedAt": "2026-03-11T15:00:00Z"
}
```

---

### 3. Get Room by ID
**GET** `/admin/room/{roomId}`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Path Variable:**
```
roomId: 1
```

**Response (200):**
```json
{
  "id": 1,
  "roomNumber": "101",
  "building": "Главный корпус",
  "capacity": 30,
  "createdAt": "2026-03-11T14:00:00Z",
  "updatedAt": "2026-03-11T14:00:00Z"
}
```

---

### 4. Get All Rooms
**GET** `/admin/rooms`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Response (200):**
```json
[
  {
    "id": 1,
    "roomNumber": "101",
    "building": "Главный корпус",
    "capacity": 30,
    "createdAt": "2026-03-11T14:00:00Z",
    "updatedAt": "2026-03-11T14:00:00Z"
  },
  {
    "id": 2,
    "roomNumber": "205",
    "building": "Главный корпус",
    "capacity": 25,
    "createdAt": "2026-03-11T14:00:00Z",
    "updatedAt": "2026-03-11T14:00:00Z"
  }
]
```

---

### 5. Delete Room
**DELETE** `/admin/delete-room/{roomId}`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Path Variable:**
```
roomId: 1
```

**Response (204):**
```
(No content)
```

---

## 📝 Day Comment Management

### 1. Create Day Comment
**POST** `/admin/create-day-comment`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Request:**
```json
{
  "date": "2026-03-15",
  "userId": 1,
  "commentText": "Технический перерыв в связи с проведением мероприятия"
}
```

**Response (201):**
```json
{
  "id": 1,
  "date": "2026-03-15",
  "user": {
    "id": 1,
    "firstName": "Ivan",
    "lastName": "Ivanov",
    "email": "i@gmail.com"
  },
  "commentText": "Технический перерыв в связи с проведением мероприятия",
  "isDeleted": false,
  "createdAt": "2026-03-11T14:00:00Z"
}
```

---

### 2. Update Day Comment
**PUT** `/admin/update-day-comment/{commentId}`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Path Variable:**
```
commentId: 1
```

**Request:**
```json
{
  "date": "2026-03-15",
  "userId": 1,
  "commentText": "Обновлённый комментарий: аудитория не работает"
}
```

**Response (200):**
```json
{
  "id": 1,
  "date": "2026-03-15",
  "user": {
    "id": 1,
    "firstName": "Ivan",
    "lastName": "Ivanov",
    "email": "i@gmail.com"
  },
  "commentText": "Обновлённый комментарий: аудитория не работает",
  "isDeleted": false,
  "createdAt": "2026-03-11T14:00:00Z"
}
```

---

### 3. Get Day Comment by ID
**GET** `/admin/day-comment/{commentId}`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Path Variable:**
```
commentId: 1
```

**Response (200):**
```json
{
  "id": 1,
  "date": "2026-03-15",
  "user": {
    "id": 1,
    "firstName": "Ivan",
    "lastName": "Ivanov",
    "email": "i@gmail.com"
  },
  "commentText": "Технический перерыв",
  "isDeleted": false,
  "createdAt": "2026-03-11T14:00:00Z"
}
```

---

### 4. Get All Day Comments
**GET** `/admin/day-comments`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Response (200):**
```json
[
  {
    "id": 1,
    "date": "2026-03-15",
    "user": {
      "id": 1,
      "firstName": "Ivan",
      "lastName": "Ivanov",
      "email": "i@gmail.com"
    },
    "commentText": "Технический перерыв",
    "isDeleted": false,
    "createdAt": "2026-03-11T14:00:00Z"
  }
]
```

---

### 5. Delete Day Comment
**DELETE** `/admin/delete-day-comment/{commentId}`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Path Variable:**
```
commentId: 1
```

**Response (204):**
```
(No content)
```

---

## 📖 Lesson Management

### 1. Create Lesson
**POST** `/admin/create-lesson`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Request:**
```json
{
  "startAt": "2026-03-15T10:00:00",
  "endAt": "2026-03-15T11:30:00",
  "roomId": 1,
  "subjectId": 1,
  "teacherId": 2,
  "ruleType": "WEEKLY",
  "isOverride": false,
  "isCancelled": false,
  "groupIds": [1, 2]
}
```

**Response (201):**
```json
{
  "id": 1,
  "startAt": "2026-03-15T10:00:00",
  "endAt": "2026-03-15T11:30:00",
  "ruleType": "WEEKLY",
  "room": {
    "id": 1,
    "roomNumber": "101",
    "building": "Главный корпус"
  },
  "subject": {
    "id": 1,
    "name": "Высшая математика",
    "code": "MATH-101"
  },
  "teacher": {
    "id": 2,
    "firstName": "Pyotr",
    "lastName": "Petrov",
    "email": "p@gmail.com"
  },
  "isOverride": false,
  "isCancelled": false,
  "groupIds": [1, 2],
  "createdAt": "2026-03-11T14:00:00Z",
  "updatedAt": "2026-03-11T14:00:00Z"
}
```

> **Примечание:** `ruleType` может принимать значения: `WEEKLY`, `BIWEEKLY_EVEN`, `BIWEEKLY_ODD`

---

### 2. Update Lesson
**PUT** `/admin/update-lesson/{lessonId}`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Path Variable:**
```
lessonId: 1
```

**Request:**
```json
{
  "startAt": "2026-03-15T12:00:00",
  "endAt": "2026-03-15T13:30:00",
  "roomId": 2,
  "subjectId": 1,
  "teacherId": 2,
  "ruleType": "BIWEEKLY_EVEN",
  "isOverride": false,
  "isCancelled": true,
  "groupIds": [1]
}
```

**Response (200):**
```json
{
  "id": 1,
  "startAt": "2026-03-15T12:00:00",
  "endAt": "2026-03-15T13:30:00",
  "ruleType": "BIWEEKLY_EVEN",
  "room": {
    "id": 2,
    "roomNumber": "205",
    "building": "Главный корпус"
  },
  "subject": {
    "id": 1,
    "name": "Высшая математика"
  },
  "teacher": {
    "id": 2,
    "firstName": "Pyotr",
    "lastName": "Petrov"
  },
  "isOverride": false,
  "isCancelled": true,
  "groupIds": [1]
}
```

---

### 3. Get Lesson by ID
**GET** `/admin/lesson/{lessonId}`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Path Variable:**
```
lessonId: 1
```

**Response (200):**
```json
{
  "id": 1,
  "startAt": "2026-03-15T10:00:00",
  "endAt": "2026-03-15T11:30:00",
  "ruleType": "WEEKLY",
  "room": {
    "id": 1,
    "roomNumber": "101"
  },
  "subject": {
    "id": 1,
    "name": "Высшая математика"
  },
  "teacher": {
    "id": 2,
    "firstName": "Pyotr",
    "lastName": "Petrov"
  },
  "isOverride": false,
  "isCancelled": false,
  "groupIds": [1, 2]
}
```

---

### 4. Get All Lessons
**GET** `/admin/lessons`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Response (200):**
```json
[
  {
    "id": 1,
    "startAt": "2026-03-15T10:00:00",
    "endAt": "2026-03-15T11:30:00",
    "ruleType": "WEEKLY",
    "room": {
      "id": 1,
      "roomNumber": "101"
    },
    "subject": {
      "id": 1,
      "name": "Высшая математика"
    },
    "teacher": {
      "id": 2,
      "firstName": "Pyotr",
      "lastName": "Petrov"
    },
    "isOverride": false,
    "isCancelled": false,
    "groupIds": [1, 2]
  }
]
```

---

### 5. Delete Lesson
**DELETE** `/admin/delete-lesson/{lessonId}`

**Headers:**
```
Authorization: Bearer <your_access_token>
```

**Path Variable:**
```
lessonId: 1
```

**Response (204):**
```
(No content)
```

---

## 📋 Возможные коды ошибок

| Код | Описание |
|-----|----------|
| `200` | Успешный запрос (GET, PUT) |
| `201` | Ресурс создан (POST) |
| `204` | Ресурс удалён (DELETE) |
| `400` | Неверные данные запроса |
| `401` | Неавторизован (нет токена или истёк) |
| `403` | Доступ запрещён (нет прав ADMIN) |
| `404` | Ресурс не найден |
| `500` | Внутренняя ошибка сервера |

---

## 💡 Советы по использованию в Bruno

1. **Создайте Environment переменные:**
   ```
   baseUrl = http://localhost:8080
   bearerToken = <ваш_токен_после_login>
   ```

2. **Используйте переменные в запросах:**
   ```
   URL: {{baseUrl}}/admin/create-user
   Header: Authorization: Bearer {{bearerToken}}
   ```

3. **Сохраните коллекцию в Git:**
   - Bruno хранит коллекции в файлах `.bru`
   - Можно закоммитить в репозиторий
   - Удобно для команды

4. **Для автоматического получения токена:**
   - Создайте pre-request script в Bruno
   - Выполните login и сохраните токен в переменную
