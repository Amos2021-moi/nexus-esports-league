import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { image, type } = await request.json()

    if (!image) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 })
    }

    // Check if profile exists
    let profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    })

    // Create profile if it doesn't exist
    if (!profile) {
      profile = await prisma.profile.create({
        data: {
          userId: session.user.id,
          username: session.user.email?.split('@')[0] || "player_" + Math.random().toString(36).substr(2, 8),
        },
      })
    }

    // Update the image
    if (type === "profile") {
      await prisma.profile.update({
        where: { userId: session.user.id },
        data: { profilePicture: image },
      })
    } else if (type === "banner") {
      await prisma.profile.update({
        where: { userId: session.user.id },
        data: { bannerImage: image },
      })
    }

    return NextResponse.json({ url: image })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json(
      { error: "Upload failed" },
      { status: 500 }
    )
  }
}