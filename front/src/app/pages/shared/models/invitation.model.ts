import { ObjectId } from 'mongodb'

export interface Invitation {
  _id?: ObjectId
  senderId: ObjectId
  recipientId: ObjectId
  groupId: ObjectId
  status: 'pending' | 'accepted' | 'rejected'
  message?: string
  createdAt: Date
  respondedAt?: Date
  expiresAt: Date

  // Enriched fields (from population)
  sender?: {
    nom: string
    prenom: string
    email: string
    avatarUrl?: string
  }
  group?: {
    nom: string
    matiere: string
    description?: string
  }
}

export type InvitationStatus = 'pending' | 'accepted' | 'rejected'
