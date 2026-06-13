import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { resultId } = await request.json()
    
    console.log("Received resultId:", resultId)

    // Just mark the result as approved (skip fixture update for now)
    const result = await prisma.result.update({
      where: { id: resultId },
      data: { approved: true }
    })

    console.log("Updated result:", result)

    return NextResponse.json({ success: true, result })
  } catch (error) {
    console.error("Error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed" },
      { status: 500 }
    )
  }
}