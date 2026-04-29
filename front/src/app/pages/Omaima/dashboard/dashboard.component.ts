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
