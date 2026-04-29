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

// GET /api/analytics/weekly - Get weekly analytics
export async function GET(req: NextRequest) {
  try {
    const userId = req.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: CORS })
    }

    const db = await getDb()
    const userObjectId = new ObjectId(userId)

    // Get last 7 days of sessions
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const sessions = await db
      .collection('sessions')
      .find({
        userId: userObjectId,
        createdAt: { $gte: sevenDaysAgo }
      })
      .toArray()

    // Group by day of week
    const weeklyData = Array(7).fill(0).map((_, i) => {
      const date = new Date(sevenDaysAgo)
      date.setDate(date.getDate() + i)
      const dayStart = new Date(date.setHours(0, 0, 0, 0))
      const dayEnd = new Date(date.setHours(23, 59, 59, 999))

      const daySessions = sessions.filter(s => {
        const sessionDate = new Date(s.createdAt)
        return sessionDate >= dayStart && sessionDate <= dayEnd
      })

      return {
        date: dayStart.toISOString().split('T')[0],
        day: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'][dayStart.getDay()],
        minutes: daySessions.reduce((sum, s) => sum + (s.duration || 0), 0),
        sessions: daySessions.length
      }
    })

    const totalMinutes = weeklyData.reduce((sum, day) => sum + day.minutes, 0)
    const totalSessions = weeklyData.reduce((sum, day) => sum + day.sessions, 0)

    return NextResponse.json({
      stats: {
        weeklyData,
        totalMinutes,
        totalSessions,
        averagePerDay: totalMinutes / 7
      }
    }, { headers: CORS })
  } catch (error) {
    console.error('[analytics/weekly GET]', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: CORS })
  }
}
