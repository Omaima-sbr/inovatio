import { Injectable, inject } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { Observable } from 'rxjs'
import { environment } from '../../../../environments/environment'

export interface Invitation {
  _id: string
  groupeId: string
  groupNom?: string
  invitantId: string
  invitantNom?: string
  status: 'pending' | 'accepted' | 'declined'
  createdAt: string
}

@Injectable({ providedIn: 'root' })
export class InvitationsService {
  private http = inject(HttpClient)
  private api = environment.apiUrl

  getInvitations(): Observable<{ invitations: Invitation[] }> {
    return this.http.get<{ invitations: Invitation[] }>(`${this.api}/api/invitations`)
  }

  acceptInvitation(id: string): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.api}/api/invitations/${id}`, { action: 'accept' })
  }

  declineInvitation(id: string): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.api}/api/invitations/${id}`, { action: 'decline' })
  }
}
