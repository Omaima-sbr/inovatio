import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

const CORS = {
  'Access-Control-Allow-Origin': 'http://localhost:4200',
  'Access-Control-Allow-Methods': 'GET, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Credentials': 'true',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS })
}

// GET /api/groups/[id]/members - Get group members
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

    // Populate member details
    const membersWithDetails = await Promise.all(
      (group.members || []).map(async (member: any) => {
        const user = await db.collection('users').findOne(
          { _id: member.userId },
          { projection: { nom: 1, prenom: 1, email: 1, avatarUrl: 1 } }
        )
        return { ...member, user }
      })
    )

    return NextResponse.json({ members: membersWithDetails }, { headers: CORS })
  } catch (error) {
    console.error('[groups members GET]', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: CORS })
  }
}

// DELETE /api/groups/[id]/members - Leave group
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

    const group = await db.collection('groups').findOne({
      _id: new ObjectId(id)
    })

    if (!group) {
      return NextResponse.json(
        { error: 'Groupe non trouvé' },
        { status: 404, headers: CORS }
      )
    }

    // Check if user is the only owner
    const owners = group.members?.filter((m: any) => m.role === 'owner') || []
    const userIsOwner = owners.some((m: any) => m.userId.toString() === userId)

    if (userIsOwner && owners.length === 1) {
      return NextResponse.json(
        { error: 'Le propriétaire ne peut pas quitter le groupe. Supprimez le groupe à la place.' },
        { status: 400, headers: CORS }
      )
    }

    await db.collection('groups').updateOne(
      { _id: new ObjectId(id) },
      {
        $pull: {
          members: { userId: new ObjectId(userId) }
        }
      }
    )

    return NextResponse.json({ message: 'Vous avez quitté le groupe' }, { headers: CORS })
  } catch (error) {
    console.error('[groups members DELETE]', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: CORS })
  }
}
