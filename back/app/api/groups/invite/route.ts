import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

const CORS = {
  'Access-Control-Allow-Origin': 'http://localhost:4200',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Credentials': 'true',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS })
}

// POST /api/groups/invite - Send group invitation
export async function POST(req: NextRequest) {
  try {
    const senderId = req.headers.get('x-user-id')
    if (!senderId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: CORS })
    }

    const body = await req.json()
    const { groupId, recipientEmail, message } = body

    if (!groupId || !recipientEmail) {
      return NextResponse.json(
        { error: 'groupId et recipientEmail sont requis' },
        { status: 400, headers: CORS }
      )
    }

    const db = await getDb()

    // Verify sender is a member of the group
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

    // Find recipient
    const recipient = await db.collection('users').findOne({
      email: recipientEmail
    })

    if (!recipient) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404, headers: CORS }
      )
    }

    // Check if recipient is already a member
    const isAlreadyMember = group.members?.some(
      (m: any) => m.userId.toString() === recipient._id.toString()
    )

    if (isAlreadyMember) {
      return NextResponse.json(
        { error: 'Cet utilisateur est déjà membre du groupe' },
        { status: 409, headers: CORS }
      )
    }

    // Create invitation
    const invitation = {
      senderId: new ObjectId(senderId),
      recipientId: recipient._id,
      groupId: new ObjectId(groupId),
      status: 'pending',
      message: message || '',
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    }

    const result = await db.collection('invitations').insertOne(invitation)

    return NextResponse.json(
      { invitation: { ...invitation, _id: result.insertedId } },
      { status: 201, headers: CORS }
    )
  } catch (error) {
    console.error('[groups invite POST]', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: CORS })
  }
}
