# 🏗️ ARCHITECTURE DES APIs IMPLÉMENTÉES

## 📐 Vue d'Ensemble

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (Angular)                    │
│  - Invitations Service                                   │
│  - Groups Service (Enhanced)                             │
│  - Profile Service                                       │
│  - Analytics Service                                     │
└────────────────────┬────────────────────────────────────┘
                     │ (HTTP Requests)
                     ▼
┌─────────────────────────────────────────────────────────┐
│              BACKEND (Next.js API Routes)                │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │  Authentication & Authorization Middleware       │   │
│  │  - JWT Verification                              │   │
│  │  - Role-based Access Control                      │   │
│  │  - User Context Injection                         │   │
│  └──────────────┬──────────────────────────────────┘   │
│                 ▼                                        │
│  ┌─────────────────────────────────────────────────┐   │
│  │            API Endpoint Handlers                 │   │
│  │  - GET, POST, PUT, DELETE                        │   │
│  │  - Error Handling                                │   │
│  │  - Response Formatting                           │   │
│  └──────────────┬──────────────────────────────────┘   │
│                 ▼                                        │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Business Logic & Database Ops            │   │
│  │  - Data Validation                               │   │
│  │  - MongoDB Operations                            │   │
│  │  - Transaction Management                        │   │
│  └──────────────┬──────────────────────────────────┘   │
└────────────────┬────────────────────────────────────────┘
                 ▼
       ┌─────────────────────┐
       │  MongoDB Database   │
       │  - users            │
       │  - groups           │
       │  - invitations      │
       │  - sessions         │
       │  - subjects         │
       │  - availability     │
       └─────────────────────┘
```

---

## 🔀 Flux de Données

### Exemple: Accepter une Invitation

```
┌──────────────────┐
│ User Interface   │
│  (Angular UI)    │
└────────┬─────────┘
         │ click "Accepter"
         ▼
┌─────────────────────────────────────────┐
│ InvitationsService.acceptInvitation()   │
│ PUT /api/invitations/[id]                │
│ { action: "accept" }                    │
└────────┬────────────────────────────────┘
         │ HTTP Request + JWT Token
         ▼
┌──────────────────────────────────────────────────────────┐
│ Backend: PUT /api/invitations/[id]                       │
│ 1. Middleware validates JWT token                        │
│ 2. Verify user is recipient                              │
│ 3. Check invitation status (pending)                      │
│ 4. Find associated group                                  │
│ 5. Add user to group.members array                        │
│ 6. Update invitation status to "accepted"                │
│ 7. Update timestamps                                      │
│ 8. Return updated invitation                              │
└────────┬──────────────────────────────────────────────────┘
         │ Response with new invitation data
         ▼
┌──────────────────────────────────────────┐
│ Frontend Components                      │
│ - Update invitation list                 │
│ - Show success message                   │
│ - Optionally redirect to group           │
└──────────────────────────────────────────┘
```

---

## 📊 Domain Model

```
┌─────────────────────────────────────────────────────────────┐
│                        USER                                  │
├─────────────────────────────────────────────────────────────┤
│ _id: ObjectId                                               │
│ nom: String                                                 │
│ prenom: String                                              │
│ email: String (unique)                                      │
│ bio: String                                                 │
│ avatarUrl: String                                           │
│ createdAt: Date                                             │
└─────────────┬───────────────────────────────────────────────┘
              │ owns/participates
              ├──────────────────────────┬──────────────────┐
              ▼                          ▼                  ▼
    ┌─────────────────┐      ┌──────────────────┐  ┌──────────────┐
    │  SUBJECT        │      │  GROUP           │  │ INVITATION   │
    ├─────────────────┤      ├──────────────────┤  ├──────────────┤
    │ _id             │      │ _id              │  │ _id          │
    │ userId          │      │ nom              │  │ senderId     │
    │ name            │      │ matiere          │  │ recipientId  │
    │ color           │      │ description      │  │ groupId      │
    │ priority        │      │ maxMembres       │  │ status       │
    │ weeklyGoal      │      │ members[]        │  │ message      │
    │ createdAt       │      │ createdAt        │  │ createdAt    │
    └─────────────────┘      └────────┬─────────┘  │ expiresAt    │
                                      │            └──────────────┘
                                      │ contains
                                      ▼
                             ┌──────────────────┐
                             │ MEMBER           │
                             ├──────────────────┤
                             │ userId           │
                             │ role (owner/mem) │
                             │ joinedAt         │
                             └──────────────────┘
                                      │
                                      ├────────────┐
                                      │            │ participates in
                                      ▼            ▼
                             ┌──────────────────────────┐
                             │ SESSION                  │
                             ├──────────────────────────┤
                             │ _id                      │
                             │ userId                   │
                             │ subjectId                │
                             │ duration (minutes)       │
                             │ isShared (boolean)       │
                             │ createdAt                │
                             └──────────────────────────┘

AVAILABILITY
├─ userId: ObjectId
├─ jourSemaine: String (lun-dim)
├─ heureDebut: String (HH:mm)
├─ heureFin: String (HH:mm)
└─ recurrente: Boolean
```

---

## 🔄 API Endpoints Map

```
ROOT: /api

├── /profile
│   ├── GET      - Récupérer le profil
│   ├── PUT      - Modifier le profil
│   │
│   ├── /subjects
│   │   ├── GET  - Lister les matières
│   │   ├── POST - Créer une matière
│   │   └── /[id]
│   │       ├── PUT    - Modifier
│   │       └── DELETE - Supprimer
│   │
│   └── /availability
│       ├── GET - Récupérer créneaux
│       └── PUT - Mettre à jour créneaux
│
├── /groups
│   ├── GET      - Lister groupes de l'utilisateur
│   ├── POST     - Créer un groupe
│   │
│   ├── /[id]
│   │   ├── GET    - Détails du groupe
│   │   ├── PUT    - Modifier groupe
│   │   ├── DELETE - Supprimer groupe
│   │   │
│   │   ├── /members
│   │   │   ├── GET    - Lister membres
│   │   │   └── DELETE - Quitter groupe
│   │   │
│   │   └── /sessions
│   │       └── GET - Sessions partagées
│   │
│   └── /invite
│       └── POST - Envoyer invitation
│
├── /invitations
│   ├── GET      - Lister invitations
│   ├── POST     - Envoyer invitation
│   │
│   └── /[id]
│       ├── PUT    - Accepter/Refuser
│       └── DELETE - Supprimer
│
└── /analytics
    ├── GET              - Stats globales
    ├── /weekly
    │   └── GET - Stats hebdomadaires
    └── /subjects
        └── GET - Stats par matière
```

---

## 🔐 Security Layers

```
HTTP Request
    │
    ▼
┌─────────────────────────────┐
│ 1. CORS Validation          │
│    - Check origin           │
│    - Validate headers       │
└────────────┬────────────────┘
             │
             ▼
┌─────────────────────────────┐
│ 2. Authentication           │
│    - Extract JWT token      │
│    - Verify signature       │
│    - Check expiration       │
└────────────┬────────────────┘
             │
             ▼
┌─────────────────────────────┐
│ 3. Authorization            │
│    - Extract userId         │
│    - Check permissions      │
│    - Validate access        │
└────────────┬────────────────┘
             │
             ▼
┌─────────────────────────────┐
│ 4. Input Validation         │
│    - Validate parameters    │
│    - Check required fields  │
│    - Type validation        │
└────────────┬────────────────┘
             │
             ▼
┌─────────────────────────────┐
│ 5. Business Logic           │
│    - Database operations    │
│    - State management       │
│    - Response formatting    │
└────────────┬────────────────┘
             │
             ▼
       HTTP Response
```

---

## 📈 State Management Flow

### Creating an Invitation

```
USER ACTION
   │
   ├─ sendGroupInvite(groupId, email)
   │
   ▼
POST /api/groups/invite
   │
   ├─ Validate parameters
   ├─ Find recipient user
   ├─ Verify sender is group member
   ├─ Check if already member
   ├─ Create invitation document
   │
   ▼
InvitationCreated {
  _id: ObjectId
  status: "pending"
  expiresAt: Date(+7 days)
}
   │
   ├─ UI shows "Invitation sent"
   │
   └─ Recipient gets notification
```

### Accepting an Invitation

```
RECIPIENT ACTION
   │
   ├─ acceptInvitation(invitationId)
   │
   ▼
PUT /api/invitations/[id]
   │
   ├─ Verify recipient ownership
   ├─ Check status (pending)
   ├─ Add user to group.members
   ├─ Update invitation.status → "accepted"
   │
   ▼
Updated Invitation {
  status: "accepted"
  respondedAt: Date.now()
}
   │
   ├─ UI removes from pending list
   ├─ Add group to user's groups list
   └─ Optional: Navigate to group
```

---

## 🎯 Feature Coverage Matrix

| Feature | Profile | Groups | Invitations | Analytics |
|---------|---------|--------|-------------|-----------|
| Create  | ✅ (PUT) | ✅ POST | ✅ POST | ❌ N/A |
| Read    | ✅ GET | ✅ GET | ✅ GET | ✅ GET |
| Update  | ✅ PUT | ✅ PUT | ✅ PUT | ❌ N/A |
| Delete  | ❌ N/A | ✅ DELETE | ✅ DELETE | ❌ N/A |
| Members | ❌ N/A | ✅ GET/DEL | ✅ Implied | ❌ N/A |
| Sessions| ❌ N/A | ✅ GET | ❌ N/A | ✅ GET |
| Stats   | ❌ N/A | ❌ N/A | ❌ N/A | ✅ GET |

---

## 🚀 Deployment Considerations

### Environment Variables Required
```
MONGODB_URI         - Database connection string
JWT_SECRET          - Secret for token signing
JWT_EXPIRY          - Token expiry time
CORS_ORIGIN         - Allowed origins (default: localhost:4200)
NODE_ENV            - Environment (development/production)
```

### Database Indexes Recommended
```javascript
users:
  - { email: 1 } (unique)
  
groups:
  - { 'members.userId': 1 }
  
invitations:
  - { recipientId: 1, status: 1 }
  - { groupId: 1 }
  - { expiresAt: 1 } (TTL index)
  
sessions:
  - { userId: 1, createdAt: -1 }
  - { groupId: 1 }
```

### Performance Optimization
- ✅ Indexed queries
- ✅ Select projections to limit data
- ✅ Limit on shared sessions query (50)
- ✅ Populate only necessary fields
- ✅ Async/await for non-blocking operations

---

## 🔄 Integration Points

### Frontend → Backend
```
Angular HttpClient
    ↓
JwtInterceptor (adds Authorization header)
    ↓
HTTP Request to /api/* endpoints
    ↓
Response interceptor handles errors
```

### Backend → Database
```
Next.js API Route
    ↓
MongoDB Connection (getDb())
    ↓
Collection operations
    ↓
Response formatting
```

---

## 📋 Checklist de Déploiement

### Before Going Live:
- [ ] Test all endpoints with real data
- [ ] Verify CORS configuration
- [ ] Check database indexes created
- [ ] Validate JWT secret security
- [ ] Test error scenarios
- [ ] Review error messages
- [ ] Load test API endpoints
- [ ] Test invitation expiration (TTL)
- [ ] Verify permission system
- [ ] Monitor API logs

### After Deployment:
- [ ] Monitor API response times
- [ ] Track error rates
- [ ] Validate user feedback
- [ ] Check database performance
- [ ] Review security logs

---

## ✨ Key Features Implemented

### ✅ Invitations System
- Automatic expiration (7 days)
- Double-sided tracking (sent/received)
- Auto-add to group on acceptance
- Conflict detection (already member)

### ✅ Groups Management
- Role-based access (owner/member)
- Member tracking with join dates
- Shared sessions visibility
- Prevent owner from leaving alone

### ✅ Analytics Engine
- Global metrics calculation
- Weekly breakdown
- Per-subject performance
- Completion rate tracking

### ✅ Security
- JWT token validation
- Role-based authorization
- Input validation
- CORS protection
- No data exposure

---

**Architecture Diagram Summary: Clean, Modular, Secure & Scalable** ✨
