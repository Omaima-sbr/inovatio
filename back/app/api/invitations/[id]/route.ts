import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

const CORS = {
  'Access-Control-Allow-Origin': 'http://localhost:4200',
  'Access-Control-Allow-Methods': 'GET, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Credentials': 'true',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS })
}

// PUT /api/invitations/[id] - Accept or reject invitation
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = req.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: CORS })
    }

    const { id } = await params
    const body = await req.json()
    const { action } = body // 'accept' or 'reject'

    if (!['accept', 'reject'].includes(action)) {
      return NextResponse.json(
        { error: 'Action invalide' },
        { status: 400, headers: CORS }
      )
    }

    const db = await getDb()
    const invitation = await db.collection('invitations').findOne({
      _id: new ObjectId(id),
      recipientId: new ObjectId(userId)
    })

    if (!invitation) {
      return NextResponse.json(
        { error: 'Invitation non trouvée' },
        { status: 404, headers: CORS }
      )
    }

    if (invitation.status !== 'pending') {
      return NextResponse.json(
        { error: 'Invitation déjà traitée' },
        { status: 409, headers: CORS }
      )
    }

    if (action === 'accept') {
      // Add user to group
      const group = await db.collection('groups').findOne({
        _id: invitation.groupId
      })

      if (group) {
        const isMember = group.members?.some(
          (m: any) => m.userId.toString() === userId
        )

        if (!isMember) {
          await db.collection('groups').updateOne(
            { _id: invitation.groupId },
            {
              $push: {
                members: {
                  userId: new ObjectId(userId),
                  joinedAt: new Date(),
                  role: 'member'
                }
              }
            }
          )
        }
      }
    }

    // Update invitation status
    await db.collection('invitations').updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          status: action === 'accept' ? 'accepted' : 'rejected',
          respondedAt: new Date()
        }
      }
    )

    const updated = await db.collection('invitations').findOne({
      _id: new ObjectId(id)
    })

    return NextResponse.json(
      { invitation: updated, message: `Invitation ${action === 'accept' ? 'acceptée' : 'refusée'}` },
      { headers: CORS }
    )
  } catch (error) {
    console.error('[invitations PUT]', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: CORS })
  }
}

// DELETE /api/invitations/[id] - Cancel invitation
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = req.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: CORS })
    }

    const { id } = await params
    const db = await getDb()

    const invitation = await db.collection('invitations').findOne({
      _id: new ObjectId(id)
    })

    if (!invitation) {
      return NextResponse.json(
        { error: 'Invitation non trouvée' },
        { status: 404, headers: CORS }
      )
    }

    // Only sender or recipient can delete
    if (
      invitation.senderId.toString() !== userId &&
      invitation.recipientId.toString() !== userId
    ) {
      return NextResponse.json(
        { error: 'Accès refusé' },
        { status: 403, headers: CORS }
      )
    }

    await db.collection('invitations').deleteOne({
      _id: new ObjectId(id)
    })

    return NextResponse.json(
      { message: 'Invitation supprimée' },
      { headers: CORS }
    )
  } catch (error) {
    console.error('[invitations DELETE]', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: CORS })
  }
}
