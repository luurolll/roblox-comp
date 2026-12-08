
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get("username")?.trim();

    if (!username || username.length > 20) {
      return NextResponse.json(
        { error: "Please enter a valid Roblox username." },
        { status: 400 }
      );
    }

    // Find the Roblox account by username
    const userResponse = await fetch(
      "https://users.roblox.com/v1/usernames/users",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usernames: [username],
          excludeBannedUsers: false,
        }),
        cache: "no-store",
      }
    );

    if (!userResponse.ok) {
      throw new Error("Roblox user lookup failed.");
    }

    const userData = await userResponse.json();
    const user = userData.data?.[0];

    if (!user) {
      return NextResponse.json(
        { error: "We couldn't find that Roblox username." },
        { status: 404 }
      );
    }

    // Retrieve the user's public avatar headshot
    const avatarResponse = await fetch(
      `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${user.id}&size=150x150&format=Png&isCircular=false`,
      { cache: "no-store" }
    );

    let avatarUrl: string | null = null;

    if (avatarResponse.ok) {
      const avatarData = await avatarResponse.json();
      avatarUrl = avatarData.data?.[0]?.imageUrl ?? null;
    }

    return NextResponse.json({
      robloxUserId: user.id,
      username: user.name,
      displayName: user.displayName,
      avatarUrl,
    });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong while contacting Roblox." },
      { status: 500 }
    );
  }
}
