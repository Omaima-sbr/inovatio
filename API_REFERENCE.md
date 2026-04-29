# 🔌 Référence Complète des APIs

Tous les endpoints implémentés sont documentés ici avec des exemples d'utilisation.

---

## 📍 BASE URL
```
http://localhost:3000/api
```

## 🔐 Headers Requis
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

Le token JWT est automatiquement ajouté par l'intercepteur Angular.

---

## 👤 PROFIL UTILISATEUR

### GET /api/profile
**Description:** Récupérer le profil de l'utilisateur authentifié

**Requête:**
```bash
GET /api/profile
Authorization: Bearer <token>
```

**Réponse (200):**
```json
{
  "profile": {
    "_id": "123abc",
    "nom": "Dupont",
    "prenom": "Jean",
    "email": "jean@example.com",
    "bio": "Étudiant en informatique",
    "avatarUrl": "https://...",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-04-29T10:00:00Z"
  }
}
```

### PUT /api/profile
**Description:** Mettre à jour le profil

**Requête:**
```json
{
  "nom": "Dubois",
  "prenom": "Marie",
  "bio": "Nouvelle bio",
  "avatarUrl": "https://new-avatar.jpg"
}
```

**Réponse (200):**
```json
{
  "profile": { ... profil mis à jour ... }
}
```

---

## 📚 MATIÈRES (SUBJECTS)

### GET /api/profile/subjects
**Description:** Récupérer toutes les matières de l'utilisateur

**Réponse (200):**
```json
{
  "subjects": [
    {
      "_id": "sub123",
      "userId": "user123",
      "name": "Mathématiques",
      "color": "#6366f1",
      "weeklyGoalHours": 10,
      "priority": "high",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-04-29T10:00:00Z"
    },
    {
      "_id": "sub124",
      "userId": "user123",
      "name": "Physique",
      "color": "#3b82f6",
      "weeklyGoalHours": 8,
      "priority": "medium",
      "createdAt": "2024-01-02T00:00:00Z",
      "updatedAt": "2024-04-29T10:00:00Z"
    }
  ]
}
```

### POST /api/profile/subjects
**Description:** Créer une nouvelle matière

**Requête:**
```json
{
  "name": "Chimie",
  "color": "#ec4899",
  "weeklyGoalHours": 5,
  "priority": "low"
}
```

**Réponse (201):**
```json
{
  "subject": {
    "_id": "sub125",
    "userId": "user123",
    "name": "Chimie",
    "color": "#ec4899",
    "weeklyGoalHours": 5,
    "priority": "low",
    "createdAt": "2024-04-29T10:00:00Z",
    "updatedAt": "2024-04-29T10:00:00Z"
  }
}
```

### PUT /api/profile/subjects/[id]
**Description:** Mettre à jour une matière

**Requête:**
```json
{
  "name": "Chimie Organique",
  "weeklyGoalHours": 6
}
```

**Réponse (200):**
```json
{
  "message": "Matière mise à jour"
}
```

### DELETE /api/profile/subjects/[id]
**Description:** Supprimer une matière

**Réponse (200):**
```json
{
  "message": "Matière supprimée"
}
```

---

## 📅 DISPONIBILITÉS (AVAILABILITY)

### GET /api/profile/availability
**Description:** Récupérer les créneaux de disponibilité

**Réponse (200):**
```json
{
  "availability": [
    {
      "jourSemaine": "lun",
      "heureDebut": "09:00",
      "heureFin": "12:00",
      "recurrente": true
    },
    {
      "jourSemaine": "ven",
      "heureDebut": "14:00",
      "heureFin": "18:00",
      "recurrente": true
    }
  ]
}
```

### PUT /api/profile/availability
**Description:** Mettre à jour les créneaux

**Requête:**
```json
{
  "slots": [
    {
      "jourSemaine": "lun",
      "heureDebut": "09:00",
      "heureFin": "12:00",
      "recurrente": true
    },
    {
      "jourSemaine": "mar",
      "heureDebut": "10:00",
      "heureFin": "13:00",
      "recurrente": true
    }
  ]
}
```

**Réponse (200):**
```json
{
  "message": "Créneaux mis à jour",
  "slots": [ ... slots mis à jour ... ]
}
```

---

## 👥 GROUPES D'ÉTUDE (GROUPS)

### GET /api/groups
**Description:** Lister tous les groupes de l'utilisateur

**Réponse (200):**
```json
{
  "groups": [
    {
      "_id": "grp123",
      "nom": "Groupe Maths L2",
      "description": "Préparation examen final",
      "matiere": "Mathématiques",
      "maxMembres": 10,
      "members": [
        {
          "userId": "user123",
          "joinedAt": "2024-01-01T00:00:00Z",
          "role": "owner"
        },
        {
          "userId": "user124",
          "joinedAt": "2024-01-15T00:00:00Z",
          "role": "member"
        }
      ],
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-04-29T10:00:00Z"
    }
  ]
}
```

### POST /api/groups
**Description:** Créer un nouveau groupe

**Requête:**
```json
{
  "nom": "Groupe Physique L3",
  "description": "Étude collective pour le semestre",
  "matiere": "Physique",
  "maxMembres": 8
}
```

**Réponse (201):**
```json
{
  "group": {
    "_id": "grp124",
    "nom": "Groupe Physique L3",
    "description": "Étude collective pour le semestre",
    "matiere": "Physique",
    "maxMembres": 8,
    "members": [
      {
        "userId": "user123",
        "joinedAt": "2024-04-29T10:00:00Z",
        "role": "owner"
      }
    ],
    "createdAt": "2024-04-29T10:00:00Z",
    "updatedAt": "2024-04-29T10:00:00Z"
  }
}
```

### GET /api/groups/[id]
**Description:** Récupérer les détails d'un groupe

**Réponse (200):**
```json
{
  "group": { ... détails complets du groupe ... }
}
```

### PUT /api/groups/[id]
**Description:** Mettre à jour un groupe (owner only)

**Requête:**
```json
{
  "nom": "Groupe Physique L3 - Avancé",
  "description": "Étude avancée",
  "maxMembres": 12
}
```

### DELETE /api/groups/[id]
**Description:** Supprimer un groupe (owner only)

**Réponse (200):**
```json
{
  "message": "Groupe supprimé"
}
```

---

## 👤 MEMBRES DU GROUPE

### GET /api/groups/[id]/members
**Description:** Lister les membres avec détails

**Réponse (200):**
```json
{
  "members": [
    {
      "userId": "user123",
      "joinedAt": "2024-01-01T00:00:00Z",
      "role": "owner",
      "user": {
        "_id": "user123",
        "nom": "Dupont",
        "prenom": "Jean",
        "email": "jean@example.com",
        "avatarUrl": "https://..."
      }
    },
    {
      "userId": "user124",
      "joinedAt": "2024-01-15T00:00:00Z",
      "role": "member",
      "user": {
        "_id": "user124",
        "nom": "Martin",
        "prenom": "Sophie",
        "email": "sophie@example.com",
        "avatarUrl": "https://..."
      }
    }
  ]
}
```

### DELETE /api/groups/[id]/members
**Description:** Quitter le groupe

**Réponse (200):**
```json
{
  "message": "Vous avez quitté le groupe"
}
```

---

## 📮 INVITATIONS

### GET /api/invitations
**Description:** Lister toutes les invitations reçues et envoyées

**Réponse (200):**
```json
{
  "invitations": [
    {
      "_id": "inv123",
      "senderId": "user124",
      "recipientId": "user123",
      "groupId": "grp123",
      "status": "pending",
      "message": "Rejoins notre groupe!",
      "createdAt": "2024-04-28T10:00:00Z",
      "expiresAt": "2024-05-05T10:00:00Z",
      "respondedAt": null,
      "sender": {
        "_id": "user124",
        "nom": "Martin",
        "prenom": "Sophie",
        "email": "sophie@example.com",
        "avatarUrl": "https://..."
      },
      "group": {
        "_id": "grp123",
        "nom": "Groupe Maths L2",
        "matiere": "Mathématiques",
        "description": "..."
      }
    }
  ]
}
```

### POST /api/invitations
**Description:** Envoyer une invitation

**Requête:**
```json
{
  "recipientEmail": "jean@example.com",
  "groupId": "grp123",
  "message": "Rejoins notre groupe d'étude!"
}
```

**Erreurs Possibles:**
- 404: Utilisateur non trouvé
- 403: Groupe non trouvé ou accès refusé
- 409: Invitation déjà envoyée
- 400: Paramètres manquants

### PUT /api/invitations/[id]
**Description:** Accepter ou refuser une invitation

**Requête:**
```json
{
  "action": "accept"  // ou "reject"
}
```

**Réponse (200):**
```json
{
  "invitation": { ... invitation mise à jour ... },
  "message": "Invitation acceptée"
}
```

**Comportement:**
- Si action = "accept": l'utilisateur est automatiquement ajouté au groupe
- Si action = "reject": l'invitation est marquée comme refusée

### DELETE /api/invitations/[id]
**Description:** Supprimer une invitation

**Réponse (200):**
```json
{
  "message": "Invitation supprimée"
}
```

---

## 🎓 SESSIONS PARTAGÉES

### GET /api/groups/[id]/sessions
**Description:** Récupérer les sessions partagées du groupe

**Réponse (200):**
```json
{
  "sessions": [
    {
      "_id": "sess123",
      "userId": "user124",
      "subjectId": "sub123",
      "duration": 120,
      "isShared": true,
      "createdAt": "2024-04-29T09:00:00Z",
      "user": {
        "_id": "user124",
        "nom": "Martin",
        "prenom": "Sophie",
        "avatarUrl": "https://..."
      }
    }
  ]
}
```

---

## 📊 STATISTIQUES (ANALYTICS)

### GET /api/analytics
**Description:** Statistiques globales de l'utilisateur

**Réponse (200):**
```json
{
  "stats": {
    "totalStudyTime": 1440,
    "totalSessions": 12,
    "averageSessionTime": 120,
    "completionRate": 75.5,
    "totalSubjects": 4,
    "lastStudySession": "2024-04-29T10:00:00Z"
  }
}
```

### GET /api/analytics/weekly
**Description:** Données d'étude par jour de la semaine

**Réponse (200):**
```json
{
  "stats": {
    "weeklyData": [
      {
        "date": "2024-04-22",
        "day": "Lun",
        "minutes": 180,
        "sessions": 2
      },
      {
        "date": "2024-04-23",
        "day": "Mar",
        "minutes": 240,
        "sessions": 3
      },
      // ... jours de la semaine
    ],
    "totalMinutes": 1440,
    "totalSessions": 12,
    "averagePerDay": 205.7
  }
}
```

### GET /api/analytics/subjects
**Description:** Statistiques par matière

**Réponse (200):**
```json
{
  "stats": [
    {
      "subjectId": "sub123",
      "subjectName": "Mathématiques",
      "color": "#6366f1",
      "totalTime": 480,
      "sessionCount": 4,
      "completionRate": 85.5,
      "weeklyGoal": 10,
      "priority": "high"
    },
    {
      "subjectId": "sub124",
      "subjectName": "Physique",
      "color": "#3b82f6",
      "totalTime": 360,
      "sessionCount": 3,
      "completionRate": 70.0,
      "weeklyGoal": 8,
      "priority": "medium"
    }
  ]
}
```

---

## 🔗 ENDPOINT POUR INVITER AU GROUPE

### POST /api/groups/invite
**Description:** Envoyer une invitation de groupe (alternative courte)

**Requête:**
```json
{
  "groupId": "grp123",
  "recipientEmail": "jean@example.com",
  "message": "Rejoins notre groupe!"
}
```

**Réponse (201):**
```json
{
  "invitation": { ... invitation créée ... }
}
```

---

## 🚨 CODES D'ERREUR

| Code | Message | Cause |
|------|---------|-------|
| 400 | Paramètres invalides | Champ requis manquant |
| 401 | Unauthorized | Token JWT invalide ou manquant |
| 403 | Forbidden | Accès refusé (rôle insuffisant) |
| 404 | Not Found | Ressource n'existe pas |
| 409 | Conflict | Ressource déjà existe |
| 500 | Server Error | Erreur serveur |

---

## 💡 NOTES D'IMPLÉMENTATION

1. **Tous les endpoints retournent du JSON**
2. **Toutes les dates sont en ISO 8601**
3. **Les IDs ObjectId sont retournés comme string**
4. **CORS activé pour localhost:4200**
5. **Tous les endpoints (sauf auth) requièrent l'authentification**
6. **Pagination possible par requête (limit, skip) - à ajouter si nécessaire**

---

## 📱 Exemple d'Utilisation Angular

```typescript
// Dans un composant
export class MyComponent {
  private http = inject(HttpClient)
  
  acceptInvitation(invitationId: string) {
    this.http.put(`/api/invitations/${invitationId}`, {
      action: 'accept'
    }).subscribe({
      next: (response: any) => {
        console.log('Invitation acceptée!')
        // Rediriger vers le groupe
      },
      error: (err) => {
        console.error('Erreur:', err.error.error)
      }
    })
  }
  
  getGroupMembers(groupId: string) {
    this.http.get(`/api/groups/${groupId}/members`).subscribe({
      next: (response: any) => {
        console.log('Membres:', response.members)
      }
    })
  }
}
```

---

**Toutes les APIs sont maintenant prêtes à être consommées par le frontend!**
