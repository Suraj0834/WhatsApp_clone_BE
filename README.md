# 🚀 WhatsApp Clone - Backend (Node.js)

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-404D59?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.io-black?style=for-the-badge&logo=socket.io&badgeColor=010101)

A production-grade RESTful API and WebSocket server for real-time messaging, built with **Node.js**, **Express**, **MongoDB**, and **Socket.IO**.

[Features](#-features) • [Architecture](#-architecture) • [API Documentation](#-api-documentation) • [Installation](#-installation)

</div>

---

## 🌟 Features

### 🔐 Authentication & Authorization
- **JWT-based Authentication** - Access & refresh tokens with rotation
- **Secure Password Hashing** - bcryptjs with salt rounds
- **Token Refresh** - Automatic token renewal
- **Session Management** - User session tracking

### 💬 Real-time Messaging
- **Socket.IO Integration** - Instant message delivery
- **Typing Indicators** - Real-time typing status
- **Read Receipts** - Message delivery and read status
- **Online Presence** - User online/offline/last seen tracking
- **Message Reactions** - Emoji reactions on messages
- **Message Forwarding** - Forward messages to multiple users

### 📞 WebRTC Signaling
- **Call Signaling** - Peer-to-peer connection setup
- **ICE Candidate Exchange** - Network traversal support
- **TURN Server Integration** - Coturn for NAT traversal
- **Call History** - Complete call log with duration

### 📁 File Management
- **Media Upload** - Images, videos, audio, documents
- **File Storage** - Local filesystem or cloud storage
- **Static File Serving** - Direct file access via URLs
- **Media Compression** - Optimize image/video size

### 🔔 Push Notifications
- **Expo Push Notifications** - Native mobile notifications
- **Message Notifications** - New message alerts
- **Call Notifications** - Incoming call alerts
- **Custom Sounds** - Per-chat notification sounds

### 🏢 Business Features
- **Business Profiles** - Enhanced business accounts
- **Product Catalog** - Showcase products in chat
- **Quick Replies** - Saved message templates
- **Auto-Reply** - Automated responses
- **Payment Integration** - In-app payments
- **Broadcast Lists** - Send to multiple contacts
- **Labels & Organization** - Categorize conversations

### 🛡️ Security & Privacy
- **Rate Limiting** - Prevent abuse
- **CORS Protection** - Cross-origin security
- **Helmet.js** - Security headers
- **Input Validation** - Request sanitization
- **Error Handling** - Centralized error management

---

## 🏗️ Architecture

### **Tech Stack**

| Technology | Purpose | Version |
|-----------|---------|---------|
| **Node.js** | Runtime environment | 18+ |
| **Express** | Web framework | 4.x |
| **TypeScript** | Type safety | 5.3.x |
| **MongoDB** | Database | 6.x |
| **Mongoose** | ODM | 8.x |
| **Socket.IO** | Real-time communication | 4.x |
| **JWT** | Authentication | jsonwebtoken |
| **bcryptjs** | Password hashing | 2.x |
| **Winston** | Logging | 3.x |
| **Helmet** | Security | 7.x |
| **Express Rate Limit** | Rate limiting | 7.x |

### **Folder Structure**

```
server/
├── src/
│   ├── app.ts                  # Express app configuration
│   ├── server.ts               # Server entry point
│   │
│   ├── config/                 # Configuration Files
│   │   ├── database.ts        # MongoDB connection
│   │   └── env.ts             # Environment variables
│   │
│   ├── models/                 # Mongoose Models
│   │   ├── User.ts            # User schema
│   │   ├── Conversation.ts    # Conversation schema
│   │   ├── Message.ts         # Message schema
│   │   ├── CallLog.ts         # Call history schema
│   │   ├── BusinessProfile.ts # Business account schema
│   │   ├── Product.ts         # Product catalog schema
│   │   ├── Payment.ts         # Payment transaction schema
│   │   ├── Label.ts           # Chat label schema
│   │   └── BroadcastList.ts   # Broadcast list schema
│   │
│   ├── controllers/            # Request Handlers
│   │   ├── authController.ts         # Authentication logic
│   │   ├── userController.ts         # User management
│   │   ├── conversationController.ts # Conversation CRUD
│   │   ├── messageController.ts      # Message handling
│   │   ├── mediaController.ts        # File uploads
│   │   ├── callController.ts         # Call logs
│   │   ├── groupController.ts        # Group management
│   │   ├── settingsController.ts     # User settings
│   │   ├── businessController.ts     # Business features
│   │   ├── paymentController.ts      # Payment processing
│   │   └── locationController.ts     # Location sharing
│   │
│   ├── routes/                 # API Routes
│   │   ├── index.ts           # Route aggregator
│   │   ├── authRoutes.ts      # /api/auth
│   │   ├── userRoutes.ts      # /api/users
│   │   ├── conversationRoutes.ts # /api/conversations
│   │   ├── messageRoutes.ts   # /api/messages
│   │   ├── mediaRoutes.ts     # /api/media
│   │   ├── callRoutes.ts      # /api/calls
│   │   ├── groupRoutes.ts     # /api/groups
│   │   ├── settingsRoutes.ts  # /api/settings
│   │   ├── businessEnhancedRoutes.ts # /api/business
│   │   ├── paymentRoutes.ts   # /api/payments
│   │   ├── broadcastRoutes.ts # /api/broadcasts
│   │   ├── labelRoutes.ts     # /api/labels
│   │   ├── locationRoutes.ts  # /api/locations
│   │   ├── notificationRoutes.ts # /api/notifications
│   │   ├── linkPreviewRoutes.ts  # /api/link-preview
│   │   └── webrtcRoutes.ts    # /api/webrtc
│   │
│   ├── services/               # Business Logic
│   │   ├── jwtService.ts      # Token generation/validation
│   │   ├── socketService.ts   # Socket.IO management
│   │   ├── storageService.ts  # File storage
│   │   ├── linkPreviewService.ts # URL metadata extraction
│   │   └── notificationService.ts # Push notifications
│   │
│   ├── socket/                 # Socket.IO Handlers
│   │   ├── index.ts           # Socket server setup
│   │   ├── handlers/
│   │   │   ├── connectionHandler.ts # Connection management
│   │   │   ├── messageHandler.ts    # Message events
│   │   │   ├── typingHandler.ts     # Typing indicators
│   │   │   ├── presenceHandler.ts   # Online status
│   │   │   ├── callHandler.ts       # WebRTC signaling
│   │   │   └── notificationHandler.ts # Real-time alerts
│   │   └── middleware/
│   │       └── authMiddleware.ts # Socket authentication
│   │
│   ├── middleware/             # Express Middleware
│   │   ├── authMiddleware.ts  # JWT verification
│   │   ├── errorHandler.ts    # Error handling
│   │   ├── rateLimiter.ts     # Rate limiting
│   │   └── uploadMiddleware.ts # File upload (multer)
│   │
│   ├── types/                  # TypeScript Types
│   │   ├── express.d.ts       # Extended Express types
│   │   └── socket.d.ts        # Socket.IO types
│   │
│   └── utils/                  # Utilities
│       ├── logger.ts          # Winston logger
│       ├── validators.ts      # Input validation
│       └── helpers.ts         # Helper functions
│
├── uploads/                    # Uploaded Files
│   ├── images/
│   ├── videos/
│   ├── audio/
│   └── files/
│
├── __tests__/                  # Test Files
│   ├── unit/
│   └── integration/
│
├── Dockerfile                  # Docker configuration
├── docker-compose.yml          # Docker Compose setup
├── package.json                # Dependencies
├── tsconfig.json               # TypeScript config
└── .env                        # Environment variables
```

---

## 📡 API Documentation

### **Base URL**

```
http://localhost:3000/api
```

### **Authentication**

All protected endpoints require JWT token in the Authorization header:

```
Authorization: Bearer <access_token>
```

---

## 🔐 Authentication API

### **1. Register User**

```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "phoneNumber": "+1234567890"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "64f3a2b1c9e8f1234567890a",
      "name": "John Doe",
      "email": "john@example.com",
      "phoneNumber": "+1234567890",
      "avatar": null,
      "about": "Hey there! I'm using WhatsApp Clone"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### **2. Login User**

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": { /* user object */ },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### **3. Refresh Access Token**

```http
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### **4. Logout User**

```http
POST /api/auth/logout
Authorization: Bearer <access_token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## 👤 User API

### **5. Get All Users**

```http
GET /api/users
Authorization: Bearer <access_token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "64f3a2b1c9e8f1234567890a",
      "name": "John Doe",
      "email": "john@example.com",
      "phoneNumber": "+1234567890",
      "avatar": "http://localhost:3000/uploads/images/avatar.jpg",
      "about": "Hey there!",
      "isOnline": true,
      "lastSeen": "2024-12-09T10:30:00Z"
    }
  ]
}
```

### **6. Search Users**

```http
GET /api/users/search?query=john
Authorization: Bearer <access_token>
```

### **7. Get User Profile**

```http
GET /api/users/profile
Authorization: Bearer <access_token>
```

---

## 💬 Conversation API

### **8. Create Conversation**

```http
POST /api/conversations
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "participants": ["64f3a2b1c9e8f1234567890b"],
  "type": "private",
  "title": "Chat with Jane" // optional, for groups
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "conversation": {
      "id": "64f3a2b1c9e8f1234567890c",
      "type": "private",
      "participants": [
        { "id": "64f3a2b1c9e8f1234567890a", "name": "John Doe" },
        { "id": "64f3a2b1c9e8f1234567890b", "name": "Jane Smith" }
      ],
      "lastMessage": null,
      "createdAt": "2024-12-09T10:30:00Z"
    }
  }
}
```

### **9. Get All Conversations**

```http
GET /api/conversations
Authorization: Bearer <access_token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "64f3a2b1c9e8f1234567890c",
      "type": "private",
      "participants": [ /* participants */ ],
      "lastMessage": {
        "content": "Hello!",
        "senderId": "64f3a2b1c9e8f1234567890b",
        "createdAt": "2024-12-09T10:35:00Z"
      },
      "unreadCount": 2,
      "isPinned": false,
      "isMuted": false
    }
  ]
}
```

### **10. Get Single Conversation**

```http
GET /api/conversations/:id
Authorization: Bearer <access_token>
```

### **11. Update Conversation**

```http
PATCH /api/conversations/:id
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "New Group Name",
  "avatar": "new-avatar-url"
}
```

### **12. Delete Conversation**

```http
DELETE /api/conversations/:id
Authorization: Bearer <access_token>
```

### **13. Pin Conversation**

```http
POST /api/conversations/:id/pin
Authorization: Bearer <access_token>
```

### **14. Unpin Conversation**

```http
POST /api/conversations/:id/unpin
Authorization: Bearer <access_token>
```

### **15. Mute Conversation**

```http
POST /api/conversations/:id/mute
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "mutedUntil": "2024-12-10T10:30:00Z" // null for forever
}
```

### **16. Unmute Conversation**

```http
POST /api/conversations/:id/unmute
Authorization: Bearer <access_token>
```

---

## 📨 Message API

### **17. Send Message**

```http
POST /api/messages
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "conversationId": "64f3a2b1c9e8f1234567890c",
  "content": "Hello, how are you?",
  "type": "text",
  "replyTo": "64f3a2b1c9e8f1234567890d" // optional
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "message": {
      "id": "64f3a2b1c9e8f1234567890e",
      "conversationId": "64f3a2b1c9e8f1234567890c",
      "senderId": "64f3a2b1c9e8f1234567890a",
      "content": "Hello, how are you?",
      "type": "text",
      "status": "sent",
      "reactions": [],
      "createdAt": "2024-12-09T10:40:00Z"
    }
  }
}
```

### **18. Get Messages (Conversation)**

```http
GET /api/messages/conversation/:conversationId?page=1&limit=50
Authorization: Bearer <access_token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "messages": [
      {
        "id": "64f3a2b1c9e8f1234567890e",
        "senderId": {
          "id": "64f3a2b1c9e8f1234567890a",
          "name": "John Doe",
          "avatar": "avatar-url"
        },
        "content": "Hello!",
        "type": "text",
        "status": "read",
        "reactions": [
          { "emoji": "👍", "userId": "64f3a2b1c9e8f1234567890b" }
        ],
        "replyTo": null,
        "createdAt": "2024-12-09T10:40:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 150,
      "pages": 3
    }
  }
}
```

### **19. Get Single Message**

```http
GET /api/messages/:id
Authorization: Bearer <access_token>
```

### **20. Update Message**

```http
PATCH /api/messages/:id
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "content": "Updated message",
  "status": "read" // or "delivered"
}
```

### **21. Delete Message**

```http
DELETE /api/messages/:id
Authorization: Bearer <access_token>
```

### **22. Add Reaction**

```http
POST /api/messages/:id/reactions
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "emoji": "👍"
}
```

### **23. Remove Reaction**

```http
DELETE /api/messages/:id/reactions
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "emoji": "👍"
}
```

---

## 📁 Media API

### **24. Upload File**

```http
POST /api/media/upload
Authorization: Bearer <access_token>
Content-Type: multipart/form-data

file: <binary_file>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "url": "http://localhost:3000/uploads/images/1234567890.jpg",
    "filename": "1234567890.jpg",
    "mimetype": "image/jpeg",
    "size": 524288
  }
}
```

---

## 📞 Call API

### **25. Create Call Log**

```http
POST /api/calls
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "callerId": "64f3a2b1c9e8f1234567890a",
  "calleeId": "64f3a2b1c9e8f1234567890b",
  "type": "audio", // or "video"
  "status": "answered" // "missed", "declined", "ended"
}
```

### **26. Get Call History**

```http
GET /api/calls?page=1&limit=20
Authorization: Bearer <access_token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "calls": [
      {
        "id": "64f3a2b1c9e8f1234567890f",
        "caller": {
          "id": "64f3a2b1c9e8f1234567890a",
          "name": "John Doe",
          "avatar": "avatar-url"
        },
        "callee": {
          "id": "64f3a2b1c9e8f1234567890b",
          "name": "Jane Smith"
        },
        "type": "audio",
        "status": "answered",
        "duration": 180, // seconds
        "startedAt": "2024-12-09T10:00:00Z",
        "endedAt": "2024-12-09T10:03:00Z"
      }
    ],
    "pagination": { /* pagination info */ }
  }
}
```

### **27. Get Single Call Log**

```http
GET /api/calls/:id
Authorization: Bearer <access_token>
```

### **28. Update Call Log**

```http
PATCH /api/calls/:id
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "status": "ended",
  "duration": 180
}
```

### **29. Delete Call Log**

```http
DELETE /api/calls/:id
Authorization: Bearer <access_token>
```

---

## 👥 Group API

### **30. Create Group**

```http
POST /api/groups
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "My Group",
  "description": "This is a test group",
  "participants": [
    "64f3a2b1c9e8f1234567890b",
    "64f3a2b1c9e8f1234567890c"
  ]
}
```

### **31. Add Participants**

```http
POST /api/groups/:id/participants
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "participants": ["64f3a2b1c9e8f1234567890d"]
}
```

### **32. Remove Participant**

```http
DELETE /api/groups/:id/participants/:userId
Authorization: Bearer <access_token>
```

### **33. Update Group Info**

```http
PUT /api/groups/:id
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "Updated Group Name",
  "description": "Updated description",
  "avatar": "avatar-url"
}
```

### **34. Make Admin**

```http
POST /api/groups/:id/admins/:userId
Authorization: Bearer <access_token>
```

### **35. Remove Admin**

```http
DELETE /api/groups/:id/admins/:userId
Authorization: Bearer <access_token>
```

### **36. Update Permissions**

```http
PUT /api/groups/:id/permissions
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "sendMessages": "all", // "admins" or "all"
  "editGroupInfo": "admins"
}
```

### **37. Generate Invite Link**

```http
POST /api/groups/:id/invite-link
Authorization: Bearer <access_token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "inviteLink": "https://chat.app/join/abc123xyz",
    "inviteCode": "abc123xyz",
    "expiresAt": "2024-12-16T10:30:00Z"
  }
}
```

### **38. Revoke Invite Link**

```http
DELETE /api/groups/:id/invite-link
Authorization: Bearer <access_token>
```

### **39. Join via Invite**

```http
POST /api/groups/join/:inviteCode
Authorization: Bearer <access_token>
```

### **40. Leave Group**

```http
POST /api/groups/:id/leave
Authorization: Bearer <access_token>
```

---

## ⚙️ Settings API

### **41. Update Profile**

```http
PUT /api/settings/profile
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "John Updated",
  "about": "New status",
  "avatar": "avatar-url"
}
```

### **42. Get Notification Settings**

```http
GET /api/settings/notifications
Authorization: Bearer <access_token>
```

### **43. Update Notification Settings**

```http
PUT /api/settings/notifications
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "messageSound": true,
  "callSound": true,
  "vibration": true,
  "showPreview": true
}
```

### **44. Get Chat Settings**

```http
GET /api/settings/chat
Authorization: Bearer <access_token>
```

### **45. Update Chat Settings**

```http
PUT /api/settings/chat
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "theme": "dark", // "light", "auto"
  "wallpaper": "default",
  "fontSize": "medium", // "small", "large", "extra-large"
  "enterToSend": true
}
```

### **46. Get Storage Usage**

```http
GET /api/settings/storage
Authorization: Bearer <access_token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "totalUsage": 524288000, // bytes
    "breakdown": {
      "images": 314572800,
      "videos": 157286400,
      "audio": 31457280,
      "documents": 20971520
    }
  }
}
```

### **47. Clear Cache**

```http
DELETE /api/settings/cache
Authorization: Bearer <access_token>
```

### **48. Get Data Usage**

```http
GET /api/settings/data-usage
Authorization: Bearer <access_token>
```

### **49. Update Language**

```http
PUT /api/settings/language
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "language": "en" // "es", "fr", etc.
}
```

---

## 🏢 Business API

### **50. Setup Business Profile**

```http
POST /api/business/setup
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "businessName": "My Business",
  "category": "retail",
  "description": "We sell products",
  "address": "123 Main St",
  "email": "business@example.com",
  "website": "https://mybusiness.com"
}
```

### **51. Get Business Profile**

```http
GET /api/business/profile
Authorization: Bearer <access_token>
```

### **52. Update Business Profile**

```http
PUT /api/business/profile
Authorization: Bearer <access_token>
```

### **53. Get Statistics**

```http
GET /api/business/statistics
Authorization: Bearer <access_token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "totalMessages": 1250,
    "totalCustomers": 85,
    "responseTime": 120, // seconds
    "activeChats": 12,
    "messagesByDay": [ /* daily stats */ ]
  }
}
```

### **54. Get Quick Replies**

```http
GET /api/business/quick-replies
Authorization: Bearer <access_token>
```

### **55. Create Quick Reply**

```http
POST /api/business/quick-replies
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "shortcut": "/hello",
  "message": "Hello! How can I help you today?"
}
```

### **56. Update Quick Reply**

```http
PUT /api/business/quick-replies/:id
Authorization: Bearer <access_token>
```

### **57. Delete Quick Reply**

```http
DELETE /api/business/quick-replies/:id
Authorization: Bearer <access_token>
```

### **58. Set Auto-Reply**

```http
POST /api/business/auto-reply
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "enabled": true,
  "message": "Thanks for contacting us. We'll reply soon!",
  "schedule": {
    "startTime": "09:00",
    "endTime": "18:00",
    "timezone": "America/New_York"
  }
}
```

### **59. Get Product Catalog**

```http
GET /api/business/catalog
Authorization: Bearer <access_token>
```

### **60. Add Product**

```http
POST /api/business/catalog
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "Product Name",
  "description": "Product description",
  "price": 29.99,
  "currency": "USD",
  "images": ["image-url-1", "image-url-2"],
  "category": "electronics",
  "inStock": true
}
```

### **61. Update Product**

```http
PUT /api/business/catalog/:id
Authorization: Bearer <access_token>
```

### **62. Delete Product**

```http
DELETE /api/business/catalog/:id
Authorization: Bearer <access_token>
```

---

## 💳 Payment API

### **63. Create Payment**

```http
POST /api/payments
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "recipientId": "64f3a2b1c9e8f1234567890b",
  "amount": 50.00,
  "currency": "USD",
  "description": "Payment for services"
}
```

### **64. Get Payment Statistics**

```http
GET /api/payments/statistics
Authorization: Bearer <access_token>
```

### **65. Get User Payments**

```http
GET /api/payments/user
Authorization: Bearer <access_token>
```

### **66. Get Single Payment**

```http
GET /api/payments/:paymentId
Authorization: Bearer <access_token>
```

### **67. Update Payment Status**

```http
PUT /api/payments/:paymentId/status
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "status": "completed" // "pending", "failed"
}
```

### **68. Cancel Payment**

```http
POST /api/payments/:paymentId/cancel
Authorization: Bearer <access_token>
```

---

## 📢 Broadcast API

### **69. Create Broadcast List**

```http
POST /api/broadcasts
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "Important Updates",
  "recipients": [
    "64f3a2b1c9e8f1234567890b",
    "64f3a2b1c9e8f1234567890c"
  ]
}
```

### **70. Get Broadcast Lists**

```http
GET /api/broadcasts
Authorization: Bearer <access_token>
```

### **71. Get Single Broadcast List**

```http
GET /api/broadcasts/:listId
Authorization: Bearer <access_token>
```

### **72. Update Broadcast List**

```http
PUT /api/broadcasts/:listId
Authorization: Bearer <access_token>
```

### **73. Delete Broadcast List**

```http
DELETE /api/broadcasts/:listId
Authorization: Bearer <access_token>
```

### **74. Add Recipients**

```http
POST /api/broadcasts/:listId/recipients
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "recipients": ["64f3a2b1c9e8f1234567890d"]
}
```

### **75. Remove Recipient**

```http
DELETE /api/broadcasts/:listId/recipients/:recipientId
Authorization: Bearer <access_token>
```

### **76. Send Broadcast Message**

```http
POST /api/broadcasts/:listId/send
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "content": "Important announcement!",
  "type": "text"
}
```

---

## 🏷️ Label API

### **77. Create Label**

```http
POST /api/labels
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "Work",
  "color": "#FF5722"
}
```

### **78. Get Labels**

```http
GET /api/labels
Authorization: Bearer <access_token>
```

### **79. Update Label**

```http
PUT /api/labels/:labelId
Authorization: Bearer <access_token>
```

### **80. Delete Label**

```http
DELETE /api/labels/:labelId
Authorization: Bearer <access_token>
```

### **81. Add Conversation to Label**

```http
POST /api/labels/:labelId/conversations
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "conversationId": "64f3a2b1c9e8f1234567890c"
}
```

### **82. Remove Conversation from Label**

```http
DELETE /api/labels/:labelId/conversations/:conversationId
Authorization: Bearer <access_token>
```

---

## 📍 Location API

### **83. Share Location**

```http
POST /api/locations/share
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "conversationId": "64f3a2b1c9e8f1234567890c",
  "latitude": 40.7128,
  "longitude": -74.0060,
  "address": "New York, NY" // optional
}
```

### **84. Start Live Location**

```http
POST /api/locations/live/start
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "conversationId": "64f3a2b1c9e8f1234567890c",
  "duration": 3600, // seconds (1 hour)
  "latitude": 40.7128,
  "longitude": -74.0060
}
```

### **85. Update Live Location**

```http
PUT /api/locations/live/:sessionId
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "latitude": 40.7138,
  "longitude": -74.0070
}
```

### **86. Stop Live Location**

```http
POST /api/locations/live/:sessionId/stop
Authorization: Bearer <access_token>
```

### **87. Get Live Location**

```http
GET /api/locations/live/:userId
Authorization: Bearer <access_token>
```

---

## 🔔 Notification API

### **88. Register Push Token**

```http
POST /api/notifications/token
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "token": "ExponentPushToken[xxx]",
  "deviceType": "ios" // or "android"
}
```

### **89. Unregister Push Token**

```http
DELETE /api/notifications/token
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "token": "ExponentPushToken[xxx]"
}
```

---

## 🔗 Link Preview API

### **90. Extract Link Preview**

```http
POST /api/link-preview/extract
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "url": "https://example.com/article"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "url": "https://example.com/article",
    "title": "Article Title",
    "description": "Article description",
    "image": "https://example.com/image.jpg",
    "siteName": "Example Site",
    "favicon": "https://example.com/favicon.ico"
  }
}
```

### **91. Validate URL**

```http
POST /api/link-preview/validate
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "url": "https://example.com"
}
```

---

## 🌐 WebRTC API

### **92. Get WebRTC Config**

```http
GET /api/webrtc/config
Authorization: Bearer <access_token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "iceServers": [
      {
        "urls": "stun:stun.l.google.com:19302"
      },
      {
        "urls": "turn:your-turn-server.com:3478",
        "username": "user",
        "credential": "pass"
      }
    ]
  }
}
```

---

## 🔌 Socket.IO Events

### **Client → Server Events**

| Event | Payload | Description |
|-------|---------|-------------|
| `connection` | `{ token: string }` | Authenticate socket connection |
| `send_message` | `{ conversationId, content, type }` | Send a message |
| `typing` | `{ conversationId, isTyping: boolean }` | Typing indicator |
| `read_messages` | `{ conversationId, messageIds }` | Mark messages as read |
| `presence:update` | `{ status: 'online' \| 'offline' }` | Update online status |
| `call:offer` | `{ calleeId, offer, type }` | Initiate WebRTC call |
| `call:answer` | `{ callerId, answer }` | Accept WebRTC call |
| `call:ice-candidate` | `{ peerId, candidate }` | Exchange ICE candidates |
| `call:end` | `{ peerId }` | End call |

### **Server → Client Events**

| Event | Payload | Description |
|-------|---------|-------------|
| `message:new` | `{ message }` | New message received |
| `message:update` | `{ messageId, status }` | Message status updated |
| `typing:update` | `{ conversationId, userId, isTyping }` | User typing status |
| `presence:update` | `{ userId, status, lastSeen }` | User presence changed |
| `call:incoming` | `{ caller, offer, type }` | Incoming call |
| `call:accepted` | `{ answer }` | Call accepted |
| `call:ice-candidate` | `{ candidate }` | ICE candidate received |
| `call:ended` | `{ reason }` | Call ended |
| `notification` | `{ type, data }` | Push notification |

---

## 🗄️ Database Schema

### **User Model**

```typescript
{
  _id: ObjectId,
  name: string,
  email: string (unique),
  phoneNumber: string (unique),
  password: string (hashed),
  avatar?: string,
  about: string,
  status: string, // "online" | "offline" | "away"
  lastSeen: Date,
  pushTokens: string[],
  settings: {
    theme: string,
    notifications: boolean,
    // ... other settings
  },
  createdAt: Date,
  updatedAt: Date
}
```

### **Conversation Model**

```typescript
{
  _id: ObjectId,
  type: string, // "private" | "group"
  title?: string, // for groups
  description?: string,
  avatar?: string,
  participants: ObjectId[], // User IDs
  admins: ObjectId[], // for groups
  lastMessage: {
    content: string,
    senderId: ObjectId,
    timestamp: Date
  },
  createdBy: ObjectId,
  createdAt: Date,
  updatedAt: Date
}
```

### **Message Model**

```typescript
{
  _id: ObjectId,
  conversationId: ObjectId,
  senderId: ObjectId,
  content: string,
  type: string, // "text" | "image" | "video" | "audio" | "file"
  mediaUrl?: string,
  status: string, // "sent" | "delivered" | "read"
  reactions: [{
    userId: ObjectId,
    emoji: string
  }],
  replyTo?: ObjectId, // Message ID
  isForwarded: boolean,
  isStarred: boolean,
  deletedFor: ObjectId[], // Users who deleted
  createdAt: Date,
  updatedAt: Date
}
```

### **CallLog Model**

```typescript
{
  _id: ObjectId,
  callerId: ObjectId,
  calleeId: ObjectId,
  type: string, // "audio" | "video"
  status: string, // "answered" | "missed" | "declined" | "ended"
  duration: number, // seconds
  startedAt: Date,
  endedAt?: Date
}
```

---

## 🚀 Installation

### **Prerequisites**

- **Node.js** 18+ and npm
- **MongoDB** 6+ (local or Atlas)
- **Coturn** (optional, for TURN server)

### **Step 1: Install Dependencies**

```bash
cd server
npm install
```

### **Step 2: Configure Environment**

Create `.env` file:

```env
# Server
NODE_ENV=development
PORT=3000

# Database
MONGODB_URI=mongodb://localhost:27017/whatsapp-clone

# JWT Secrets
JWT_ACCESS_SECRET=your-super-secret-access-key-change-this-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production
JWT_ACCESS_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d

# File Upload
UPLOAD_DIR=uploads
MAX_FILE_SIZE=10485760
STATIC_URL=http://localhost:3000/uploads

# TURN Server (optional)
TURN_SERVER_URL=turn:your-turn-server.com:3478
TURN_USERNAME=username
TURN_CREDENTIAL=password
```

### **Step 3: Start MongoDB**

```bash
# Local MongoDB
mongod

# Or use Docker
docker run -d -p 27017:27017 --name mongodb mongo:6
```

### **Step 4: Run Server**

```bash
# Development mode (with hot reload)
npm run dev

# Production mode
npm run build
npm start
```

Server will run on `http://localhost:3000`

---

## 🐳 Docker Deployment

### **Docker Compose**

```bash
# Start all services (MongoDB, server)
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### **Build Docker Image**

```bash
docker build -t whatsapp-clone-server .
docker run -p 3000:3000 --env-file .env whatsapp-clone-server
```

---

## 🧪 Testing

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage

# Run specific test
npm test -- authController.test.ts
```

**Test Coverage:**

- ✅ Authentication (register, login, refresh, logout)
- ✅ Message handling
- ✅ Link preview extraction
- ✅ Notification service
- ✅ Call API
- ⏳ Group management (pending)
- ⏳ File upload (pending)

---

## 📊 Performance & Monitoring

### **Logging**

Winston logger configured for:
- **Console** - Development logs
- **File** - Production logs (`logs/error.log`, `logs/combined.log`)
- **Error tracking** - Separate error log file

### **Rate Limiting**

- **Auth endpoints**: 5 requests per 15 minutes
- **API endpoints**: 100 requests per 15 minutes
- **File uploads**: 10 uploads per 15 minutes

### **Database Indexing**

```javascript
// User indexes
User.index({ email: 1 }, { unique: true });
User.index({ phoneNumber: 1 }, { unique: true });

// Message indexes
Message.index({ conversationId: 1, createdAt: -1 });
Message.index({ senderId: 1 });

// Conversation indexes
Conversation.index({ participants: 1 });
Conversation.index({ 'lastMessage.timestamp': -1 });
```

---

## 🔒 Security

### **Implemented Security Measures**

- ✅ **JWT Authentication** - Access & refresh tokens
- ✅ **Password Hashing** - bcryptjs with 10 salt rounds
- ✅ **CORS** - Configured origin whitelist
- ✅ **Helmet** - Security headers
- ✅ **Rate Limiting** - Prevent brute force
- ✅ **Input Validation** - Express-validator
- ✅ **XSS Protection** - Sanitize user input
- ✅ **Error Handling** - No sensitive data leakage

### **Best Practices**

```typescript
// Never log sensitive data
logger.info('User logged in', { userId, email }); // ❌ Don't log password

// Always validate input
const { error } = validateRegisterInput(req.body);
if (error) return res.status(400).json({ error: error.details[0].message });

// Use environment variables
const secret = process.env.JWT_ACCESS_SECRET; // ✅ Good
const secret = 'hardcoded-secret'; // ❌ Bad

// Hash passwords
const hashedPassword = await bcrypt.hash(password, 10);
```

---

## 🐛 Troubleshooting

### **Common Issues**

**1. MongoDB connection failed**
```bash
# Check if MongoDB is running
ps aux | grep mongod

# Start MongoDB
mongod --dbpath /path/to/data
```

**2. Port 3000 already in use**
```bash
# Find process using port
lsof -i :3000

# Kill process
kill -9 <PID>

# Or use different port
PORT=3001 npm run dev
```

**3. Socket.IO connection fails**
- Check CORS configuration in `app.ts`
- Verify client URL is whitelisted
- Check firewall settings

**4. File uploads fail**
- Ensure `uploads/` directory exists and is writable
- Check `MAX_FILE_SIZE` in `.env`
- Verify multer configuration

---

## 📚 Additional Resources

- [Express Documentation](https://expressjs.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [Socket.IO Documentation](https://socket.io/docs/v4/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [WebRTC Documentation](https://webrtc.org/)

---

## 📄 License

MIT License - See [LICENSE](../LICENSE) for details

---

## 👨‍💻 Author

Built with ❤️ by **Suraj**

**Frontend Documentation**: [../expo-app/README.md](../expo-app/README.md)
