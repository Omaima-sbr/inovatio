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

// GET /api/groups - List all groups for the user
export async function GET(req: NextRequest) {
  try {
    const userId = req.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: CORS })
    }

    const db = await getDb()
    const groups = await db
      .collection('groups')
      .find({ 'members.userId': new ObjectId(userId) })
      .sort({ createdAt: -1 })
      .toArray()

    return NextResponse.json({ groups }, { headers: CORS })
  } catch (error) {
    console.error('[groups GET]', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: CORS })
  }
}

// POST /api/groups - Create a new study group
export async function POST(req: NextRequest) {
  try {
    const userId = req.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: CORS })
    }

    const body = await req.json()
    const { nom, description, matiere, maxMembres } = body

    if (!nom || !matiere) {
      return NextResponse.json(
        { error: 'Nom et matière sont requis' },
        { status: 400, headers: CORS }
      )
    }

    const group = {
      nom,
      description: description || '',
      matiere,
      maxMembres: maxMembres || 10,
      members: [
        {
          userId: new ObjectId(userId),
          joinedAt: new Date(),
          role: 'owner'
        }
      ],
      createdAt: new Date(),
      updatedAt: new Date()
    }

    const db = await getDb()
    const result = await db.collection('groups').insertOne(group)

    return NextResponse.json(
      { group: { ...group, _id: result.insertedId } },
      { status: 201, headers: CORS }
    )
  } catch (error) {
    console.error('[groups POST]', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: CORS })
  }
}
