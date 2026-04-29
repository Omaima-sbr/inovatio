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

// GET /api/groups/[id] - Get group details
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

    return NextResponse.json({ group }, { headers: CORS })
  } catch (error) {
    console.error('[groups GET]', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: CORS })
  }
}

// PUT /api/groups/[id] - Update group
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
    const { nom, description, matiere, maxMembres } = body

    const db = await getDb()

    // Check if user is owner
    const group = await db.collection('groups').findOne({
      _id: new ObjectId(id),
      'members.userId': new ObjectId(userId),
      'members.role': 'owner'
    })

    if (!group) {
      return NextResponse.json(
        { error: 'Accès refusé' },
        { status: 403, headers: CORS }
      )
    }

    const updateData: any = { updatedAt: new Date() }
    if (nom) updateData.nom = nom
    if (description !== undefined) updateData.description = description
    if (matiere) updateData.matiere = matiere
    if (maxMembres) updateData.maxMembres = maxMembres

    await db.collection('groups').updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    )

    const updated = await db.collection('groups').findOne({
      _id: new ObjectId(id)
    })

    return NextResponse.json({ group: updated }, { headers: CORS })
  } catch (error) {
    console.error('[groups PUT]', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: CORS })
  }
}

// DELETE /api/groups/[id] - Delete group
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

    // Check if user is owner
    const group = await db.collection('groups').findOne({
      _id: new ObjectId(id),
      'members.role': 'owner',
      'members.userId': new ObjectId(userId)
    })

    if (!group) {
      return NextResponse.json(
        { error: 'Seul le propriétaire peut supprimer le groupe' },
        { status: 403, headers: CORS }
      )
    }

    await db.collection('groups').deleteOne({
      _id: new ObjectId(id)
    })

    return NextResponse.json({ message: 'Groupe supprimé' }, { headers: CORS })
  } catch (error) {
    console.error('[groups DELETE]', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: CORS })
  }
}
