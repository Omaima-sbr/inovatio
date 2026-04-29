import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

const CORS = {
  'Access-Control-Allow-Origin': 'http://localhost:4200',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Credentials': 'true',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS })
}

// GET /api/groups/[id]/sessions - Get shared sessions from group members
export async function GET(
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

    // Get group and verify membership
    const group = await db.collection('groups').findOne({
      _id: new ObjectId(id),
      'members.userId': new ObjectId(userId)
    })

    if (!group) {
      return NextResponse.json(
        { error: 'Groupe non trouvé' },
        { status: 404, headers: CORS }
      )
    }

    // Get member IDs
    const memberIds = (group.members || []).map((m: any) => m.userId)

    // Get sessions from group members
    const sessions = await db
      .collection('sessions')
      .find({
        userId: { $in: memberIds },
        isShared: true
      })
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray()

    // Populate user details
    const sessionsWithUsers = await Promise.all(
      sessions.map(async (session) => {
        const user = await db.collection('users').findOne(
          { _id: session.userId },
          { projection: { nom: 1, prenom: 1, avatarUrl: 1 } }
        )
        return { ...session, user }
      })
    )

    return NextResponse.json({ sessions: sessionsWithUsers }, { headers: CORS })
  } catch (error) {
    console.error('[groups sessions GET]', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: CORS })
  }
}
