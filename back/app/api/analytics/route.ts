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

// GET /api/analytics - Get global analytics for the user
export async function GET(req: NextRequest) {
  try {
    const userId = req.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: CORS })
    }

    const db = await getDb()
    const userObjectId = new ObjectId(userId)

    // Get all study sessions for this user
    const sessions = await db
      .collection('sessions')
      .find({ userId: userObjectId })
      .toArray()

    // Calculate statistics
    const totalStudyTime = sessions.reduce((sum, session) => {
      return sum + (session.duration || 0)
    }, 0)

    const totalSessions = sessions.length
    const averageSessionTime = totalSessions > 0 ? totalStudyTime / totalSessions : 0

    // Get completion stats from subjects
    const subjects = await db
      .collection('subjects')
      .find({ userId: userObjectId })
      .toArray()

    const completionRate = subjects.length > 0
      ? (subjects.filter(s => s.completed).length / subjects.length) * 100
      : 0

    const stats = {
      totalStudyTime, // in minutes
      totalSessions,
      averageSessionTime,
      completionRate,
      totalSubjects: subjects.length,
      lastStudySession: sessions.length > 0 
        ? sessions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0].createdAt
        : null
    }

    return NextResponse.json({ stats }, { headers: CORS })
  } catch (error) {
    console.error('[analytics GET]', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: CORS })
  }
}
