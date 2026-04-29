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

// GET /api/analytics/subjects - Get analytics per subject
export async function GET(req: NextRequest) {
  try {
    const userId = req.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: CORS })
    }

    const db = await getDb()
    const userObjectId = new ObjectId(userId)

    // Get all subjects
    const subjects = await db
      .collection('subjects')
      .find({ userId: userObjectId })
      .toArray()

    // For each subject, get session statistics
    const subjectStats = await Promise.all(
      subjects.map(async (subject) => {
        const sessions = await db
          .collection('sessions')
          .find({
            userId: userObjectId,
            subjectId: subject._id
          })
          .toArray()

        const totalTime = sessions.reduce((sum, s) => sum + (s.duration || 0), 0)
        const completedSessions = sessions.filter(s => s.completed).length

        return {
          subjectId: subject._id,
          subjectName: subject.name,
          color: subject.color,
          totalTime,
          sessionCount: sessions.length,
          completionRate: sessions.length > 0 
            ? (completedSessions / sessions.length) * 100
            : 0,
          weeklyGoal: subject.weeklyGoalHours || 0,
          priority: subject.priority
        }
      })
    )

    return NextResponse.json({ stats: subjectStats }, { headers: CORS })
  } catch (error) {
    console.error('[analytics/subjects GET]', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: CORS })
  }
}
