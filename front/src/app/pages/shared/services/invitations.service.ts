import { Injectable, inject } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { Observable } from 'rxjs'
import { environment } from '../../../../environments/environment'

@Injectable({ providedIn: 'root' })
export class InvitationsService {
  private http = inject(HttpClient)
  private api = environment.apiUrl

  // Get all pending invitations for current user
  getInvitations(): Observable<{ invitations: any[] }> {
    return this.http.get<{ invitations: any[] }>(`${this.api}/api/invitations`)
  }

  // Accept an invitation
  acceptInvitation(invitationId: string): Observable<{ invitation: any; message: string }> {
    return this.http.put<{ invitation: any; message: string }>(
      `${this.api}/api/invitations/${invitationId}`,
      { action: 'accept' }
    )
  }

  // Reject an invitation
  rejectInvitation(invitationId: string): Observable<{ invitation: any; message: string }> {
    return this.http.put<{ invitation: any; message: string }>(
      `${this.api}/api/invitations/${invitationId}`,
      { action: 'reject' }
    )
  }

  // Cancel an invitation
  cancelInvitation(invitationId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.api}/api/invitations/${invitationId}`)
  }
}
