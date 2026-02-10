import { NextRequest, NextResponse } from "next/server"
import { getAccessToken, applyTokenCookies } from "@/lib/get-access-token"

export async function GET(request: NextRequest) {
  const tokenResult = await getAccessToken(request)

  if (!tokenResult) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  const accessToken = tokenResult.accessToken

  try {
    // First get task lists
    const listsRes = await fetch(
      "https://www.googleapis.com/tasks/v1/users/@me/lists",
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    )

    if (!listsRes.ok) {
      if (listsRes.status === 401) {
        return NextResponse.json({ error: "Token expired" }, { status: 401 })
      }
      throw new Error(`Tasks API error: ${listsRes.status}`)
    }

    const listsData = await listsRes.json()
    const taskLists = listsData.items || []

    // Fetch tasks from all lists
    const allTasks = await Promise.all(
      taskLists.map(async (list: { id: string; title: string }) => {
        const params = new URLSearchParams({
          showCompleted: "false",
          showHidden: "false",
          maxResults: "10",
        })

        const tasksRes = await fetch(
          `https://www.googleapis.com/tasks/v1/lists/${list.id}/tasks?${params}`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          }
        )

        if (!tasksRes.ok) return []

        const tasksData = await tasksRes.json()
        return (tasksData.items || []).map((task: Record<string, unknown>) => ({
          ...task,
          listTitle: list.title,
        }))
      })
    )

    const response = NextResponse.json(allTasks.flat())
    return applyTokenCookies(response, tokenResult)
  } catch (error) {
    console.error("Tasks fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch tasks" }, { status: 500 })
  }
}
