import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    })

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { email: true, name: true },
    })

    return NextResponse.json({
      username: profile?.username || "",
      name: user?.name || "",
      class: profile?.class || "",
      bio: profile?.bio || "",
      favoriteClub: profile?.favoriteClub || "",
      preferredFormation: profile?.preferredFormation || "",
      preferredPlaystyle: profile?.preferredPlaystyle || "",
      profilePicture: profile?.profilePicture || "",
      bannerImage: profile?.bannerImage || "",
      email: user?.email || "",
      totalWins: profile?.totalWins || 0,
      totalDraws: profile?.totalDraws || 0,
      totalLosses: profile?.totalLosses || 0,
      totalPoints: profile?.totalPoints || 0,
      goalsFor: profile?.goalsFor || 0,
      goalsAgainst: profile?.goalsAgainst || 0,
    })
  } catch (error) {
    console.error("Error fetching profile:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()

    // First, ensure profile exists
    let profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    })

    if (!profile) {
      profile = await prisma.profile.create({
        data: {
          userId: session.user.id,
          username: body.username || session.user.email?.split('@')[0] || "player_" + Math.random().toString(36).substr(2, 8),
        },
      })
    }

    // Update profile
    const updatedProfile = await prisma.profile.update({
      where: { userId: session.user.id },
      data: {
        username: body.username !== undefined ? body.username : profile.username,
        class: body.class !== undefined ? body.class : profile.class,
        bio: body.bio !== undefined ? body.bio : profile.bio,
        favoriteClub: body.favoriteClub !== undefined ? body.favoriteClub : profile.favoriteClub,
        preferredFormation: body.preferredFormation !== undefined ? body.preferredFormation : profile.preferredFormation,
        preferredPlaystyle: body.preferredPlaystyle !== undefined ? body.preferredPlaystyle : profile.preferredPlaystyle,
        profilePicture: body.profilePicture !== undefined ? body.profilePicture : profile.profilePicture,
        bannerImage: body.bannerImage !== undefined ? body.bannerImage : profile.bannerImage,
      },
    })

    // Update user name if provided
    if (body.name) {
      await prisma.user.update({
        where: { id: session.user.id },
        data: { name: body.name },
      })
    }

    return NextResponse.json({ success: true, profile: updatedProfile })
  } catch (error) {
    console.error("Error updating profile:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    )
  }
}