# 📚 API Documentation

## 🌐 Overview
This documentation provides details about the Student Management System (SMS) API endpoints.
It covers the following features:
🔐 **Admin Authentication**, 👨‍💼 **Admin Management**, 🔑 **Student Authentication**, 👨‍🎓 **Student Management**

Built with Express.js, TypeScript, and MongoDB with JWT authentication and role-based access control.

**Version:** 1.0.0

---

## 🔒 Authentication & Security

### JWT Authentication
Include the JWT token in requests:
```
Authorization: Bearer <access_token>
```

### API Keys Required
| Header | Usage | Rate Limit |
|--------|-------|------------|
| `x-admin-api-key` | Admin operations | 100 req/min |
| `x-student-api-key` | Student operations | 50 req/min |
| `x-refresh-token-api-key` | Token refresh | 20 req/min |

### Error Responses
```json
{
  "success": false,
  "message": "Error description",
  "errorCode": "ERROR_CODE",
}
```

---

## 🚀 Endpoints

### 🔐 Admin Authentication

**[POST]** `/api/admin/auth/register` – Register a new admin account  
**[POST]** `/api/admin/auth/login` – Admin login to get access tokens  
**[POST]** `/api/admin/auth/logout` – Logout and invalidate session  
**[PUT]** `/api/admin/auth/password/reset` – Reset password for logged-in admin  
**[POST]** `/api/admin/auth/password/forgot` – Send OTP to email for password recovery  
**[POST]** `/api/admin/auth/password/verify-otp` – Verify OTP sent to email  
**[PUT]** `/api/admin/auth/password/change` – Change password after OTP verification  
**[POST]** `/api/admin/auth/token/refresh` – Refresh access token using refresh token  
**[GET]** `/api/admin/auth/me` – Get current admin profile

---

### 👨‍💼 Admin Management
🔑 **Required:** `x-admin-api-key` + `Authorization: Bearer <token>` + Admin Role

**[POST]** `/api/admin/students` – Register a new student  
**[PUT]** `/api/admin/students/{id}/reset-password` – Reset student password  
**[DELETE]** `/api/admin/students/{id}` – Delete a student account

---

### 🔑 Student Authentication

**[POST]** `/api/students/auth/login` – Student login with student code  
**[POST]** `/api/students/auth/logout` – Student logout  
**[PUT]** `/api/students/auth/password/reset` – Reset password for logged-in student  
**[GET]** `/api/students/auth/me` – Get current student profile  
**[POST]** `/api/students/auth/token/refresh` – Refresh student access token

---

### 👨‍🎓 Student Management
🔑 **Required:** `x-admin-api-key` + `Authorization: Bearer <token>` + Admin Role

**[GET]** `/api/students` – Get all students (with pagination & filters)  
**[GET]** `/api/students/{id}` – Get student details by ID  
**[PATCH]** `/api/students/{id}` – Update student information

---

## Environment Variables

```env
# Node Environment
NODE_ENV=development               # Node.js environment (development, production)

# Application Origin
APP_ORIGIN=   # The app’s public URL (used for CORS)

# Server Port
PORT=                          # Port number where the application runs

# MongoDB Database
MONGO_URI=mongodb://<USERNAME>:<PASSWORD>@mongo:<PORT>/<DATABASE>?authSource=admin   # MongoDB connection string
MONGO_INITDB_ROOT_USERNAME=       # MongoDB root username
MONGO_INITDB_ROOT_PASSWORD=       # MongoDB root password

# JWT Configuration
JWT_SECRET=                            # JWT token secret key (for access tokens)
JWT_EXPIRES_IN=15m                     # Access token expiration (e.g. 15 minutes)
JWT_REFRESH_SECRET=                    # JWT refresh token secret
JWT_REFRESH_EXPIRES_IN=30d             # Refresh token expiration (e.g. 30 days)

# Email Configuration
MAILER_SENDER=             # Email sender address (for outgoing emails)
SENDING_EMAIL_ADDRESS=     # Email account used for SMTP
SENDING_EMAIL_PASSWORD=    # SMTP account password

# Basic Auth for Mongo Express Admin Panel 
BASICAUTH_USERNAME=        # Basic Auth username
BASICAUTH_PASSWORD=        # Basic Auth password

# API Keys (for guarding endpoints or services)
ADMIN_API_KEY=             # API key for admin access
STUDENT_API_KEY=           # API key for student access
REFRESH_TOKEN_API_KEY=     # API key for issuing refresh tokens
```
