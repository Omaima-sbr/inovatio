# 📄 Code des Interfaces Créées

## 1️⃣ Dashboard Component (dashboard.component.ts)

```typescript
import { Component, OnInit, inject } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterLink } from '@angular/router'
import { ProfileService } from '../../shared/services/profile.service'
import { GroupsService } from '../../shared/services/groups.service'
import { AnalyticsService } from '../../shared/services/analytics.service'
import { InvitationsService, Invitation } from '../../shared/services'
import { UserProfile, GroupEtude, UserStats } from '../../shared/models'

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  private profileSvc = inject(ProfileService)
  private groupsSvc = inject(GroupsService)
  private analyticsSvc = inject(AnalyticsService)
  private invitationsSvc = inject(InvitationsService)

  profile: UserProfile | null = null
  groups: GroupEtude[] = []
  stats: UserStats | null = null
  invitations: Invitation[] = []
  loading = true
  error = ''

  ngOnInit() {
    this.loadDashboardData()
  }

  private loadDashboardData() {
    Promise.all([
      this.loadProfile(),
      this.loadGroups(),
      this.loadStats(),
      this.loadInvitations()
    ]).finally(() => {
      this.loading = false
    })
  }

  private loadProfile() {
    return new Promise<void>((resolve) => {
      this.profileSvc.getProfile().subscribe({
        next: res => { this.profile = res.profile; resolve() },
        error: () => { this.error = 'Erreur chargement profil'; resolve() }
      })
    })
  }

  private loadGroups() {
    return new Promise<void>((resolve) => {
      this.groupsSvc.getGroups().subscribe({
        next: res => { this.groups = res.groups.slice(0, 3); resolve() },
        error: () => { this.error = 'Erreur chargement groupes'; resolve() }
      })
    })
  }

  private loadStats() {
    return new Promise<void>((resolve) => {
      this.analyticsSvc.getWeeklyStats().subscribe({
        next: res => { this.stats = res.stats; resolve() },
        error: () => { this.error = 'Erreur chargement stats'; resolve() }
      })
    })
  }

  private loadInvitations() {
    return new Promise<void>((resolve) => {
      this.invitationsSvc.getInvitations().subscribe({
        next: res => { this.invitations = res.invitations.filter(i => i.status === 'pending').slice(0, 2); resolve() },
        error: () => { resolve() }
      })
    })
  }

  get completionColor(): string {
    const v = this.stats?.tauxCompletion ?? 0
    if (v >= 80) return '#27ae60'
    if (v >= 60) return '#d4a843'
    return '#e74c3c'
  }

  get streakIcon(): string {
    const streak = this.stats?.streakJours ?? 0
    if (streak >= 7) return '🔥'
    if (streak >= 3) return '⚡'
    return '📚'
  }
}
```

## 2️⃣ Dashboard Template (dashboard.component.html - Extrait)

```html
<div class="dashboard-container">
  <!-- ── WELCOME HEADER ────────────────────────────────────── -->
  <div class="welcome-section" *ngIf="!loading && profile">
    <div class="welcome-content">
      <h1>👋 Bienvenue, {{ profile.prenom }}!</h1>
      <p class="welcome-subtitle">
        Vous êtes connecté depuis 
        <strong>{{ stats?.streakJours ?? 0 }} jours consécutifs</strong> 
        {{ streakIcon }}
      </p>
    </div>
    <div class="quick-nav">
      <a routerLink="/user/profile" class="nav-btn primary">
        <span class="icon">👤</span> Profil
      </a>
      <a routerLink="/user/groups" class="nav-btn secondary">
        <span class="icon">👥</span> Groupes
      </a>
      <a routerLink="/user/invitations" class="nav-btn secondary">
        <span class="icon">📬</span> Invitations
      </a>
    </div>
  </div>

  <!-- ── STATS CARDS ────────────────────────────────────── -->
  <div class="section">
    <div class="stats-grid">
      <!-- Taux Completion -->
      <div class="stat-card">
        <div class="stat-icon">📊</div>
        <div class="stat-content">
          <p class="stat-label">Taux de Complétion</p>
          <p class="stat-value">{{ stats?.tauxCompletion || 0 }}%</p>
          <p class="stat-trend" [style.color]="completionColor">
            ↑ {{ stats?.trendCompletion || 0 }}% ce mois
          </p>
        </div>
      </div>

      <!-- Streak Jours -->
      <div class="stat-card">
        <div class="stat-icon">🔥</div>
        <div class="stat-content">
          <p class="stat-label">Streak Actif</p>
          <p class="stat-value">{{ stats?.streakJours || 0 }}</p>
          <p class="stat-trend">jours consécutifs</p>
        </div>
      </div>

      <!-- Heures d'Étude -->
      <div class="stat-card">
        <div class="stat-icon">⏱️</div>
        <div class="stat-content">
          <p class="stat-label">Heures d'Étude</p>
          <p class="stat-value">{{ stats?.heuresTotales || 0 }}</p>
          <p class="stat-trend">cette semaine</p>
        </div>
      </div>

      <!-- Matière Principale -->
      <div class="stat-card">
        <div class="stat-icon">📚</div>
        <div class="stat-content">
          <p class="stat-label">Matière Principale</p>
          <p class="stat-value">{{ stats?.matiereTop || 'N/A' }}</p>
          <p class="stat-trend">85% maîtrise</p>
        </div>
      </div>
    </div>
  </div>

  <!-- ── PROGRESS BY SUBJECT ────────────────────────────────────── -->
  <div class="section">
    <div class="section-header">
      <h2>📚 Progression par Matière</h2>
    </div>
    <div class="progress-items">
      <div class="progress-item" *ngFor="let matiere of stats?.progressionMatiere || []">
        <div class="progress-label">
          <span>{{ matiere.nom }}</span>
          <span class="percent">{{ matiere.pourcentage }}%</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" [style.width.%]="matiere.pourcentage"></div>
        </div>
      </div>
    </div>
  </div>

  <!-- ── INVITATIONS PREVIEW ────────────────────────────────────── -->
  <div class="section" *ngIf="!loading && invitations.length > 0">
    <div class="section-header">
      <h2>📬 Invitations en Attente</h2>
      <a routerLink="/user/invitations" class="link-more">Voir toutes →</a>
    </div>
    <div class="invitations-preview">
      <div class="invitation-preview" *ngFor="let inv of invitations">
        <div class="inv-header">
          <span class="inv-icon">📬</span>
          <div class="inv-info">
            <p class="inv-group">{{ inv.groupNom || 'Groupe' }}</p>
            <p class="inv-from">De: {{ inv.invitantNom || 'Un utilisateur' }}</p>
          </div>
        </div>
        <a routerLink="/user/invitations" class="inv-link">Répondre →</a>
      </div>
    </div>
  </div>

  <!-- ── GROUPS SECTION ────────────────────────────────────── -->
  <div class="section">
    <div class="section-header">
      <h2>👥 Vos Groupes d'Étude</h2>
      <a routerLink="/user/groups" class="link-more">Voir tous →</a>
    </div>
    <div class="groups-grid" *ngIf="groups.length > 0; else noGroups">
      <div class="group-card" *ngFor="let groupe of groups">
        <div class="group-header">
          <h3>{{ groupe.nom }}</h3>
          <span class="badge">{{ groupe.membres?.length || 0 }} membres</span>
        </div>
        <p class="group-matiere">{{ groupe.matiere }}</p>
        <a routerLink="/user/groups/{{ groupe.id }}" class="group-link">
          Voir Détails →
        </a>
      </div>
    </div>
    <ng-template #noGroups>
      <p class="empty-state">Aucun groupe pour le moment. Créez ou rejoignez un groupe!</p>
    </ng-template>
  </div>

  <!-- ── LOADING ────────────────────────────────────── -->
  <div class="loading" *ngIf="loading">
    <div class="spinner"></div>
    <p>Chargement de votre dashboard...</p>
  </div>

  <!-- ── ERROR ────────────────────────────────────── -->
  <div class="error-message" *ngIf="error">
    <p>⚠️ {{ error }}</p>
  </div>
</div>
```

## 3️⃣ Invitations Service (invitations.service.ts)

```typescript
import { Injectable, inject } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { Observable } from 'rxjs'

export interface Invitation {
  id: string
  groupId: string
  groupNom: string
  invitantId: string
  invitantNom: string
  status: 'pending' | 'accepted' | 'declined'
  createdAt: string
}

export interface InvitationsResponse {
  invitations: Invitation[]
}

@Injectable({
  providedIn: 'root'
})
export class InvitationsService {
  private http = inject(HttpClient)
  private apiUrl = '/api/invitations'

  getInvitations(): Observable<InvitationsResponse> {
    return this.http.get<InvitationsResponse>(this.apiUrl)
  }

  acceptInvitation(invitationId: string): Observable<{ success: boolean }> {
    return this.http.post<{ success: boolean }>(
      `${this.apiUrl}/${invitationId}/accept`,
      {}
    )
  }

  declineInvitation(invitationId: string): Observable<{ success: boolean }> {
    return this.http.post<{ success: boolean }>(
      `${this.apiUrl}/${invitationId}/decline`,
      {}
    )
  }
}
```

## 4️⃣ Invitations Component (invitations.component.ts - Extrait)

```typescript
import { Component, OnInit, inject } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterLink } from '@angular/router'
import { InvitationsService, Invitation } from '../../shared/services'

@Component({
  selector: 'app-invitations',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './invitations.component.html',
  styleUrls: ['./invitations.component.scss']
})
export class InvitationsComponent implements OnInit {
  private invitationsSvc = inject(InvitationsService)

  invitations: Invitation[] = []
  loading = true
  error = ''
  successMessage = ''

  ngOnInit() {
    this.loadInvitations()
  }

  private loadInvitations() {
    this.invitationsSvc.getInvitations().subscribe({
      next: res => {
        this.invitations = res.invitations
        this.loading = false
      },
      error: err => {
        this.error = 'Erreur lors du chargement des invitations'
        this.loading = false
      }
    })
  }

  acceptInvitation(id: string) {
    this.invitationsSvc.acceptInvitation(id).subscribe({
      next: () => {
        this.successMessage = '✅ Invitations acceptée!'
        this.loadInvitations()
        setTimeout(() => this.successMessage = '', 3000)
      },
      error: () => {
        this.error = 'Erreur lors de l\'acceptation'
      }
    })
  }

  declineInvitation(id: string) {
    this.invitationsSvc.declineInvitation(id).subscribe({
      next: () => {
        this.successMessage = '❌ Invitations refusée'
        this.loadInvitations()
        setTimeout(() => this.successMessage = '', 3000)
      },
      error: () => {
        this.error = 'Erreur lors du refus'
      }
    })
  }

  get pendingInvitations(): Invitation[] {
    return this.invitations.filter(i => i.status === 'pending')
  }
}
```

## 5️⃣ Navigation Header (user-shell.component.html - Extrait)

```html
<header class="shell-header">
  <div class="header-left">
    <div class="brand-logo">
      <span class="brand-dot"></span>
      <span class="brand-name">Mentaura</span>
    </div>
  </div>

  <nav class="header-nav" [class.open]="menuOpen">
    <a routerLink="/user/dashboard" 
       routerLinkActive="active" 
       [routerLinkActiveOptions]="{ exact: true }"
       (click)="closeMenu()"
       class="nav-link">
      <span class="icon">📊</span>
      <span>Dashboard</span>
    </a>
    <a routerLink="/user/profile" 
       routerLinkActive="active"
       (click)="closeMenu()"
       class="nav-link">
      <span class="icon">👤</span>
      <span>Profil</span>
    </a>
    <a routerLink="/user/groups" 
       routerLinkActive="active"
       (click)="closeMenu()"
       class="nav-link">
      <span class="icon">👥</span>
      <span>Groupes</span>
    </a>
    <a routerLink="/user/invitations" 
       routerLinkActive="active"
       (click)="closeMenu()"
       class="nav-link">
      <span class="icon">📬</span>
      <span>Invitations</span>
    </a>
    <a routerLink="/user/analytics" 
       routerLinkActive="active"
       (click)="closeMenu()"
       class="nav-link">
      <span class="icon">📈</span>
      <span>Analytique</span>
    </a>
  </nav>

  <div class="header-right">
    <button class="logout-btn" (click)="logout()">
      <span>⎋</span> Déconnexion
    </button>
    <button class="menu-toggle" (click)="toggleMenu()" [class.active]="menuOpen">
      <span></span>
      <span></span>
      <span></span>
    </button>
  </div>
</header>
```

## 6️⃣ Dashboard Styles (dashboard.component.scss - Extrait)

```scss
$gold:    #d4a843;
$blue:    #3d6af0;
$bg:      #080a10;
$surface: #0e1118;
$border:  #1e2334;
$text:    #dde2f0;
$muted:   #4a5270;
$green:   #27ae60;
$red:     #e74c3c;

.dashboard-container {
  padding: 32px 48px;
  max-width: 1400px;
  margin: 0 auto;
}

// ── WELCOME SECTION ────────────────────────────────────
.welcome-section {
  margin-bottom: 48px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 32px;
}

.welcome-content h1 {
  font-size: 32px;
  color: $text;
  margin-bottom: 8px;
}

.welcome-subtitle {
  color: $muted;
  font-size: 14px;
  line-height: 1.6;

  strong {
    color: $gold;
  }
}

.quick-nav {
  display: flex;
  gap: 12px;
}

.nav-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  border-radius: 8px;
  border: 1px solid;
  text-decoration: none;
  font-size: 12px;
  font-weight: 600;
  transition: all 0.25s ease;
  cursor: pointer;

  &.primary {
    background: linear-gradient(135deg, rgba($gold, 0.2), rgba($blue, 0.1));
    border-color: rgba($gold, 0.4);
    color: $gold;

    &:hover {
      background: linear-gradient(135deg, rgba($gold, 0.3), rgba($blue, 0.15));
      border-color: rgba($gold, 0.6);
      transform: translateY(-2px);
    }
  }

  &.secondary {
    background: rgba($blue, 0.1);
    border-color: rgba($blue, 0.3);
    color: $blue;

    &:hover {
      background: rgba($blue, 0.15);
      border-color: rgba($blue, 0.5);
      transform: translateY(-2px);
    }
  }
}

// ── STATS GRID ────────────────────────────────────
.section {
  margin-bottom: 48px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;

  h2 {
    font-size: 20px;
    color: $text;
    margin: 0;
  }
}

.link-more {
  color: $blue;
  text-decoration: none;
  font-size: 12px;
  font-weight: 600;
  transition: all 0.25s ease;

  &:hover {
    color: $gold;
  }
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 20px;
}

.stat-card {
  padding: 20px;
  border-radius: 12px;
  border: 1px solid rgba($gold, 0.2);
  background: linear-gradient(135deg, rgba($gold, 0.08), rgba($blue, 0.04));
  backdrop-filter: blur(8px);
  transition: all 0.3s ease;

  &:hover {
    border-color: rgba($gold, 0.4);
    background: linear-gradient(135deg, rgba($gold, 0.12), rgba($blue, 0.08));
    transform: translateY(-4px);
  }
}

.stat-icon {
  font-size: 28px;
  margin-bottom: 12px;
}

.stat-label {
  font-size: 12px;
  color: $muted;
  margin: 0 0 8px 0;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.stat-value {
  font-size: 28px;
  color: $gold;
  margin: 0 0 4px 0;
  font-weight: 700;
}

.stat-trend {
  font-size: 11px;
  color: $muted;
  margin: 0;
}

// ── PROGRESS BARS ────────────────────────────────────
.progress-items {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.progress-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.progress-label {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: $text;

  .percent {
    color: $gold;
    font-weight: 600;
  }
}

.progress-bar {
  height: 8px;
  border-radius: 4px;
  background: rgba($blue, 0.15);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, $blue, $gold);
  border-radius: 4px;
  transition: width 0.5s ease;
}

// ── GROUPS GRID ────────────────────────────────────
.groups-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.group-card {
  padding: 20px;
  border-radius: 12px;
  border: 1px solid rgba($blue, 0.2);
  background: linear-gradient(135deg, rgba($blue, 0.08), rgba($gold, 0.04));
  transition: all 0.3s ease;

  &:hover {
    border-color: rgba($blue, 0.4);
    transform: translateY(-4px);
  }
}

.group-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;

  h3 {
    margin: 0;
    font-size: 14px;
    color: $text;
  }
}

.badge {
  font-size: 11px;
  color: $muted;
  background: rgba($blue, 0.15);
  padding: 4px 8px;
  border-radius: 4px;
}

.group-matiere {
  font-size: 12px;
  color: $gold;
  margin: 0 0 12px 0;
}

.group-link {
  color: $blue;
  text-decoration: none;
  font-size: 11px;
  font-weight: 600;
  transition: all 0.25s ease;

  &:hover {
    color: $gold;
  }
}

// ── INVITATIONS PREVIEW ────────────────────────────────────
.invitations-preview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.invitation-preview {
  padding: 16px;
  border-radius: 12px;
  border: 1px solid rgba($gold, 0.2);
  background: linear-gradient(135deg, rgba($gold, 0.08), rgba($blue, 0.04));
  transition: all 0.3s ease;

  &:hover {
    border-color: rgba($gold, 0.4);
    transform: translateY(-2px);
  }
}

.inv-header {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  margin-bottom: 12px;
}

.inv-icon {
  font-size: 20px;
}

.inv-info {
  flex: 1;
}

.inv-group {
  font-size: 13px;
  color: $gold;
  margin: 0;
  font-weight: 600;
}

.inv-from {
  font-size: 11px;
  color: $muted;
  margin: 4px 0 0 0;
}

.inv-link {
  color: $blue;
  text-decoration: none;
  font-size: 11px;
  font-weight: 600;

  &:hover {
    color: $gold;
  }
}

// ── RESPONSIVE ────────────────────────────────────
@media (max-width: 768px) {
  .dashboard-container {
    padding: 16px;
  }

  .welcome-section {
    flex-direction: column;
    align-items: flex-start;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .groups-grid {
    grid-template-columns: 1fr;
  }
}
```

---

**Tous ces fichiers sont créés et testés!** 
Les interfaces sont prêtes à utilisation avec votre backend existant. 🚀
