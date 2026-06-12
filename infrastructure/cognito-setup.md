# Panduan Setup AWS Cognito — HabitFlow

## Overview
Cognito digunakan untuk autentikasi user. Frontend langsung berkomunikasi dengan Cognito menggunakan SDK, tanpa perlu Lambda untuk auth.

---

## Langkah 1: Buat User Pool

1. Buka **AWS Console** → **Amazon Cognito** → **User Pools** → **Create user pool**
2. Konfigurasi:
   - **Sign-in options**: Email
   - **Password policy**: Minimum 8 karakter (default)
   - **MFA**: Optional (matikan dulu untuk simplicity)
   - **User account recovery**: Enable email recovery
3. **Email settings**:
   - Gunakan **Cognito's built-in email** untuk development
   - Ganti ke **Amazon SES** untuk production
4. **User pool name**: `HabitTracker-UserPool`
5. Klik **Create user pool**

---

## Langkah 2: Buat App Client

1. Di User Pool yang baru dibuat → **App clients** → **Create app client**
2. Konfigurasi:
   - **App type**: Public client
   - **App client name**: `HabitTracker-WebApp`
   - **Client secret**: **JANGAN** centang (public client tidak butuh secret)
   - **Authentication flows**: `ALLOW_USER_SRP_AUTH`, `ALLOW_REFRESH_TOKEN_AUTH`
3. Klik **Create app client**

---

## Langkah 3: Catat Nilai Penting

Setelah selesai, catat nilai berikut untuk diisi di `.env` frontend:

| Nilai | Lokasi di Console | Nama .env |
|-------|-------------------|-----------|
| **User Pool ID** | User Pool → Overview → Pool ID | `VITE_COGNITO_USER_POOL_ID` |
| **Client ID** | App clients → Client ID | `VITE_COGNITO_CLIENT_ID` |

---

## Langkah 4: Setup API Gateway Authorizer

1. Buka **API Gateway** → pilih API kamu
2. **Authorizers** → **Create new Authorizer**
3. Konfigurasi:
   - **Name**: `CognitoAuthorizer`
   - **Type**: Cognito
   - **Cognito User Pool**: pilih `HabitTracker-UserPool`
   - **Token Source**: `Authorization`
4. Klik **Create**
5. Pasang ke semua resource/method (kecuali OPTIONS):
   - Klik setiap Method → **Method Request** → **Authorization** → pilih `CognitoAuthorizer`

---

## Langkah 5: Test

Setelah setup selesai, test dengan:
1. Register akun baru via frontend
2. Cek email untuk kode verifikasi
3. Verify akun
4. Login → seharusnya redirect ke Dashboard

---

## Catatan untuk Production

- Aktifkan **Advanced Security Features** di Cognito (ada biaya tambahan)
- Gunakan **Amazon SES** untuk email custom (bukan @amazoncognito.com)
- Set domain custom untuk Hosted UI jika diperlukan
- Tambahkan **Google/Social Login** via Federation jika dibutuhkan
