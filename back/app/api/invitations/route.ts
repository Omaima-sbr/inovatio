import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

const CORS = {
  'Access-Control-Allow-Origin': 'http://localhost:4200',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Credentials': 'true',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS })
}

// GET /api/invitations - List all invitations for the user
export async function GET(req: NextRequest) {
  try {
    const userId = req.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: CORS })
    }

    const db = await getDb()
    const invitations = await db
      .collection('invitations')
      .find({ 
        $or: [
          { recipientId: new ObjectId(userId) },
          { senderId: new ObjectId(userId) }
        ]
      })
      .sort({ createdAt: -1 })
      .toArray()

    // Populate sender and group details
    const enrichedInvitations = await Promise.all(
      invitations.map(async (inv) => {
        const sender = await db.collection('users').findOne(
          { _id: inv.senderId },
          { projection: { nom: 1, prenom: 1, email: 1, avatarUrl: 1 } }
        )
        const group = await db.collection('groups').findOne(
          { _id: inv.groupId }
        )
        return { ...inv, sender, group }
      })
    )

    return NextResponse.json({ invitations: enrichedInvitations }, { headers: CORS })
  } catch (error) {
    console.error('[invitations GET]', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: CORS })
  }
}

// POST /api/invitations - Send an invitation
export async function POST(req: NextRequest) {
  try {
    const senderId = req.headers.get('x-user-id')
    if (!senderId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: CORS })
    }

    const body = await req.json()
    const { recipientEmail, groupId, message } = body

    if (!recipientEmail || !groupId) {
      return NextResponse.json(
        { error: 'Email et groupId sont requis' },
        { status: 400, headers: CORS }
      )
    }

    const db = await getDb()

    // Find recipient by email
    const recipient = await db.collection('users').findOne({ email: recipientEmail })
    if (!recipient) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404, headers: CORS }
      )
    }

    // Check if group exists and user is member
    const group = await db.collection('groups').findOne({
      _id: new ObjectId(groupId),
      'members.userId': new ObjectId(senderId)
    })
    if (!group) {
      return NextResponse.json(
        { error: 'Groupe non trouvé ou accès refusé' },
        { status: 403, headers: CORS }
      )
    }

    // Check if invitation already exists
    const existingInvitation = await db.collection('invitations').findOne({
      recipientId: recipient._id,
      groupId: new ObjectId(groupId),
      status: 'pending'
    })
    if (existingInvitation) {
      return NextResponse.json(
        { error: 'Invitation déjà envoyée' },
        { status: 409, headers: CORS }
      )
    }

    const invitation = {
      senderId: new ObjectId(senderId),
      recipientId: recipient._id,
      groupId: new ObjectId(groupId),
      status: 'pending',
      message: message || '',
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    }

    const result = await db.collection('invitations').insertOne(invitation)

    return NextResponse.json(
      { invitation: { ...invitation, _id: result.insertedId } },
      { status: 201, headers: CORS }
    )
  } catch (error) {
    console.error('[invitations POST]', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: CORS })
  }
}
