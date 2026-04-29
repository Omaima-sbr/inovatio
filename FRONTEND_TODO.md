# 🎨 Frontend - Tâches Restantes

Les APIs backend sont maintenant **100% complètes**. Voici les composants frontend à implémenter/améliorer:

---

## 📋 Composants Prioritaires

### 1. **Invitations Component** (A créer)
**Localisation:** `front/src/app/pages/Omaima/invitations/`

**Fonctionnalité:**
- Afficher la liste des invitations reçues
- Boutons d'acceptation/refus
- Afficher le groupe et l'expéditeur
- Notification d'expiration

**Services à Utiliser:**
```typescript
import { InvitationsService } from '@shared/services'

this.invitationsSvc.getInvitations().subscribe(...)
this.invitationsSvc.acceptInvitation(id).subscribe(...)
this.invitationsSvc.rejectInvitation(id).subscribe(...)
```

**Exemple de Structure:**
```html
<div *ngFor="let invitation of invitations">
  <span>{{ invitation.sender.nom }} te invite à {{ invitation.group.nom }}</span>
  <button (click)="acceptInvitation(invitation._id)">Accepter</button>
  <button (click)="rejectInvitation(invitation._id)">Refuser</button>
</div>
```

---

### 2. **Group Detail Component** (A améliorer)
**Localisation:** `front/src/app/pages/Omaima/groups/group-detail/`

**Ajouter:**
- Section "Membres" avec liste complète
- Section "Sessions Partagées" du groupe
- Bouton "Quitter le groupe"
- Affichage des rôles (owner, member)
- Statistiques du groupe

**Services à Utiliser:**
```typescript
this.groupsSvc.getGroupById(id).subscribe(...)
this.groupsSvc.getGroupMembers(id).subscribe(...)
this.groupsSvc.getGroupSessions(id).subscribe(...)
this.groupsSvc.leaveGroup(id).subscribe(...)
```

**Données à Afficher:**
```typescript
interface GroupDetail {
  _id: string
  nom: string
  matiere: string
  members: [
    {
      userId: string
      user: { nom, prenom, avatarUrl, email }
      role: 'owner' | 'member'
      joinedAt: Date
    }
  ]
  sessions: [
    {
      userId: string
      user: { nom, prenom }
      duration: number
      subject: string
      isShared: boolean
    }
  ]
}
```

---

### 3. **Group Invite Component** (A améliorer)
**Localisation:** `front/src/app/pages/Omaima/groups/group-invite/`

**Ajouter:**
- Champ email (autocomplete possible)
- Message optionnel
- Gestion d'erreur (utilisateur déjà membre, inexistant)
- Confirmation d'envoi

**Services à Utiliser:**
```typescript
this.groupsSvc.sendGroupInvite(groupId, email, message).subscribe(...)
```

---

### 4. **Analytics Dashboard** (A améliorer)
**Localisation:** `front/src/app/pages/Omaima/analytics/analytics-dashboard/`

**Ajouter:**
- Appel à `AnalyticsService.getStats()`
- Affichage: Temps total, sessions, taux complétion
- Graphique hebdomadaire
- Tableau matières avec stats

**Services à Utiliser:**
```typescript
this.analyticsSvc.getStats().subscribe(...)
this.analyticsSvc.getWeeklyStats().subscribe(...)
this.analyticsSvc.getStatsBySubject().subscribe(...)
```

**Données à Afficher:**
```typescript
Stats Global:
├─ totalStudyTime: number (minutes)
├─ totalSessions: number
├─ averageSessionTime: number
├─ completionRate: number (%)
├─ lastStudySession: Date

Weekly Data:
├─ date: string (YYYY-MM-DD)
├─ day: string (Lun, Mar, ...)
├─ minutes: number
└─ sessions: number

Subject Stats:
├─ subjectId: string
├─ subjectName: string
├─ totalTime: number
├─ sessionCount: number
├─ completionRate: number (%)
├─ weeklyGoal: number
└─ priority: string
```

---

### 5. **Profile Edit Component** (A améliorer)
**Localisation:** `front/src/app/pages/Omaima/profile/profile-edit/`

**Déjà partiellement implémenté, vérifier:**
- Les noms de champs correspondent bien au backend
- Les réponses du backend utilisent les bons champs

**Vérification Champs:**
```typescript
// Backend retourne:
{
  name: string          // Backend: "name"
  color: string         // Backend: "color"
  weeklyGoalHours: number // Backend: "weeklyGoalHours"
  priority: string      // Backend: "priority" ('low'|'medium'|'high')
}

// Frontend utilise (À vérifier):
{
  nom: string
  couleur: string
  priorite: string
  totalHeuresEtudiees: number
}
```

**À Corriger:**
- Mapper les champs correctement
- Utiliser les priorités: "low", "medium", "high" (pas "haute", "moyenne", "faible")
- Vérifier la couleur par défaut

---

## 🔧 Points Techniques Importants

### 1. **Injection de Services**
```typescript
import { InvitationsService, GroupsService, AnalyticsService } from '@shared/services'

export class MyComponent {
  private invitationsSvc = inject(InvitationsService)
  private groupsSvc = inject(GroupsService)
  private analyticsSvc = inject(AnalyticsService)
}
```

### 2. **Gestion des Erreurs**
```typescript
this.service.method().subscribe({
  next: (response) => {
    // Succès
  },
  error: (error) => {
    this.error = error.message || 'Erreur serveur'
  }
})
```

### 3. **Typage des Réponses**
```typescript
// Interface basée sur le backend
interface ApiResponse {
  invitations?: Invitation[]
  invitation?: Invitation
  groups?: Group[]
  group?: Group
  members?: Member[]
  sessions?: Session[]
  stats?: Stats
  message?: string
  error?: string
}
```

### 4. **Validation des Requêtes**
```typescript
// Avant d'appeler le service
if (!email || !groupId) {
  this.error = 'Les champs obligatoires sont manquants'
  return
}

// Appeler le service
this.groupsSvc.sendGroupInvite(groupId, email).subscribe(...)
```

---

## 📊 Flow d'Utilisation

### Scénario 1: Créer un Groupe et Inviter
```
1. L'utilisateur clique "Créer Groupe"
2. groupe-create.component affiche un formulaire
3. POST /api/groups avec { nom, matiere, description }
4. Redirection vers group-detail
5. L'utilisateur clique "Inviter"
6. Formulaire d'invitation: email, message
7. POST /api/groups/invite avec { groupId, email, message }
8. Confirmation d'envoi
```

### Scénario 2: Accepter une Invitation
```
1. Utilisateur reçoit une notification/visite la page invitations
2. Affiche la liste des invitations en attente
3. Clique "Accepter"
4. PUT /api/invitations/[id] avec { action: 'accept' }
5. Auto-ajout au groupe
6. Redirection vers le groupe
7. L'utilisateur est maintenant membre
```

### Scénario 3: Consulter les Statistiques
```
1. Utilisateur navigue vers Analytics
2. Composant charge:
   a. GET /api/analytics → stats globales
   b. GET /api/analytics/weekly → graphique hebdo
   c. GET /api/analytics/subjects → stats par matière
3. Affichage des données dans les composants
```

---

## ✅ Checklist Frontend

- [ ] Créer composant Invitations
- [ ] Améliorer Group Detail (membres + sessions)
- [ ] Améliorer Group Invite (validation + feedback)
- [ ] Compléter Analytics Dashboard
- [ ] Ajouter graphiques (si pas déjà là)
- [ ] Corriger les noms de champs Profile Edit
- [ ] Ajouter validation côté frontend
- [ ] Tester les flux utilisateur complets
- [ ] Ajouter messages d'erreur/succès
- [ ] Responsive design (mobile)
- [ ] Accessibilité (ARIA labels)

---

## 🎯 API Consumption Pattern

Pour chaque composant utilisant une API:

```typescript
export class MyComponent implements OnInit {
  private service = inject(MyService)
  
  data: any[] = []
  loading = true
  error = ''
  
  ngOnInit() {
    this.loadData()
  }
  
  private loadData() {
    this.loading = true
    this.service.getData().subscribe({
      next: (response) => {
        this.data = response.data
        this.loading = false
      },
      error: (err) => {
        this.error = 'Erreur de chargement'
        this.loading = false
      }
    })
  }
  
  onAction(item: any) {
    this.service.action(item.id).subscribe({
      next: () => {
        this.loadData() // Refresh
      },
      error: (err) => {
        this.error = 'Erreur lors de l\'action'
      }
    })
  }
}
```

---

## 📚 Ressources Backend Disponibles

Tous les endpoints sont prêts à être consommés:

### Profile
- `ProfileService.getProfile()` ✅
- `ProfileService.updateProfile(data)` ✅
- `ProfileService.getSubjects()` ✅
- `ProfileService.addSubject(data)` ✅
- `ProfileService.updateSubject(id, data)` ✅
- `ProfileService.deleteSubject(id)` ✅
- `ProfileService.getAvailability()` ✅
- `ProfileService.updateAvailability(slots)` ✅

### Groups
- `GroupsService.getGroups()` ✅
- `GroupsService.getGroupById(id)` ✅
- `GroupsService.createGroup(data)` ✅
- `GroupsService.inviteMember(groupId, email)` ✅ (remplacé par sendGroupInvite)
- `GroupsService.getGroupMembers(id)` ✅ (NOUVEAU)
- `GroupsService.sendGroupInvite(id, email, message)` ✅ (NOUVEAU)
- `GroupsService.getGroupSessions(id)` ✅ (NOUVEAU)
- `GroupsService.leaveGroup(id)` ✅

### Invitations
- `InvitationsService.getInvitations()` ✅ (NOUVEAU)
- `InvitationsService.acceptInvitation(id)` ✅ (NOUVEAU)
- `InvitationsService.rejectInvitation(id)` ✅ (NOUVEAU)
- `InvitationsService.cancelInvitation(id)` ✅ (NOUVEAU)

### Analytics
- `AnalyticsService.getStats()` ✅
- `AnalyticsService.getWeeklyStats()` ✅
- `AnalyticsService.getStatsBySubject()` ✅

---

## 💡 Conseils d'Implémentation

1. **Commencer par les composants simples** (Invitations)
2. **Réutiliser les composants existants** (StatsCard, Charts)
3. **Tester chaque API individuellement** avant d'intégrer
4. **Ajouter des loading states** pour meilleure UX
5. **Gérer les erreurs gracieusement**
6. **Utiliser les models TypeScript** pour la sécurité des types

---

## 🚀 Prochaines Étapes

1. Implémenter les composants frontend listés
2. Tester l'intégration avec les APIs
3. Ajouter les tests unitaires
4. Valider les flux utilisateur complets
5. Déployer et monitorer
