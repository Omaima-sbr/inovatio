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
        this.invitations = res.invitations.filter(i => i.status === 'pending')
        this.loading = false
      },
      error: () => {
        this.error = 'Erreur lors du chargement des invitations'
        this.loading = false
      }
    })
  }

  acceptInvitation(id: string) {
    this.invitationsSvc.acceptInvitation(id).subscribe({
      next: () => {
        this.successMessage = 'Invitation acceptée avec succès!'
        this.invitations = this.invitations.filter(i => i._id !== id)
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
        this.successMessage = 'Invitation refusée'
        this.invitations = this.invitations.filter(i => i._id !== id)
        setTimeout(() => this.successMessage = '', 3000)
      },
      error: () => {
        this.error = 'Erreur lors du refus'
      }
    })
  }

  get pendingCount(): number {
    return this.invitations.length
  }
}
