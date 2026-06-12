# API Endpoints — Habit Tracker

> Base URL: `https://{api-id}.execute-api.us-east-1.amazonaws.com/prod`
> Semua endpoint (kecuali auth) membutuhkan header: `Authorization: Bearer {CognitoJWTToken}`

---

## AUTH (Cognito SDK — tidak perlu API Gateway)

| Method | Action | SDK Call |
|--------|--------|----------|
| -      | Register | `CognitoUser.signUp()` |
| -      | Login    | `CognitoUser.authenticateUser()` |
| -      | Logout   | `CognitoUser.signOut()` |

> Auth dilakukan langsung dari frontend menggunakan `amazon-cognito-identity-js`.
> Token JWT didapat dari Cognito lalu dikirim ke setiap API request.

---

## HABITS

| Method | Endpoint | Lambda Function | DynamoDB Table |
|--------|----------|-----------------|----------------|
| GET    | `/habits` | `getHabits` | `HabitTracker-Habits` |
| POST   | `/habits` | `createHabit` | `HabitTracker-Habits` |
| DELETE | `/habits/{habitId}` | `deleteHabit` | `HabitTracker-Habits` |
| POST   | `/habits/{habitId}/checkin` | `checkInHabit` | `HabitTracker-CheckIns` |
| GET    | `/habits/{habitId}/history` | `getHabitHistory` | `HabitTracker-CheckIns` |

### POST /habits — Request Body
```json
{
  "name": "Olahraga 30 menit",
  "description": "Lari pagi",
  "color": "#7c3aed",
  "iconUrl": "https://s3.amazonaws.com/bucket/icon.png"
}
```

### POST /habits/{habitId}/checkin — Response
```json
{
  "habitId": "abc-123",
  "date": "2026-06-12",
  "streak": 7,
  "message": "Check-in berhasil! Streak: 7 hari 🔥"
}
```

### GET /habits/{habitId}/history — Response
```json
{
  "habitId": "abc-123",
  "checkIns": [
    { "date": "2026-06-12", "streak": 7 },
    { "date": "2026-06-11", "streak": 6 }
  ]
}
```

---

## TASKS

| Method | Endpoint | Lambda Function | DynamoDB Table |
|--------|----------|-----------------|----------------|
| GET    | `/tasks` | `getTasks` | `HabitTracker-Tasks` |
| POST   | `/tasks` | `createTask` | `HabitTracker-Tasks` |
| PUT    | `/tasks/{taskId}` | `updateTask` | `HabitTracker-Tasks` |
| DELETE | `/tasks/{taskId}` | `deleteTask` | `HabitTracker-Tasks` |

### POST /tasks — Request Body
```json
{
  "title": "Belajar AWS",
  "description": "Setup DynamoDB dan Lambda",
  "dueDate": "2026-06-15",
  "attachmentUrl": "https://s3.amazonaws.com/bucket/file.jpg"
}
```

### PUT /tasks/{taskId} — Request Body
```json
{
  "title": "Belajar AWS (updated)",
  "status": "done",
  "dueDate": "2026-06-15"
}
```

---

## UPLOAD

| Method | Endpoint | Lambda Function | AWS Service |
|--------|----------|-----------------|-------------|
| POST   | `/upload/presigned-url` | `getUploadUrl` | S3 |

### POST /upload/presigned-url — Request Body
```json
{
  "fileName": "photo.jpg",
  "fileType": "image/jpeg",
  "context": "task"
}
```

### POST /upload/presigned-url — Response
```json
{
  "uploadUrl": "https://s3.amazonaws.com/bucket/...",
  "fileUrl": "https://s3.amazonaws.com/bucket/userId/uuid-photo.jpg"
}
```

> Frontend akan melakukan `PUT` langsung ke `uploadUrl` dengan file binary,
> lalu menyimpan `fileUrl` ke task/habit.

---

## Error Response Format (semua endpoint)

```json
{
  "error": "Pesan error",
  "code": "ERROR_CODE"
}
```

| HTTP Status | Keterangan |
|-------------|------------|
| 200 | OK |
| 201 | Created |
| 400 | Bad Request (input tidak valid) |
| 401 | Unauthorized (token tidak valid) |
| 403 | Forbidden (bukan milik user ini) |
| 404 | Not Found |
| 500 | Internal Server Error |

---

## API Gateway Configuration

- **Type**: REST API (not HTTP API, karena perlu Cognito Authorizer)
- **Authorizer**: Cognito User Pool Authorizer
  - Token source: `Authorization` header
  - User Pool: `HabitTracker-UserPool`
- **Stage**: `prod`
- **CORS**: Enable untuk semua origins (atau domain S3 spesifik)
