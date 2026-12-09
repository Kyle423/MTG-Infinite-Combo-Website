import {
  Add_Combo,
  Combo_by_Card,
} from "@/lib/combo"
import type { Combo } from "@/type/combo"
import { resolveScryfallCards } from "@/lib/scryfall"

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams
  const requestedCards = searchParams.getAll("card")

  if (
    requestedCards.length === 0 ||
    requestedCards.some((card) => card.trim().length === 0)
  ) {
    return Response.json(
      { error: "Provide at least one non-empty card query parameter." },
      { status: 400 }
    )
  }

  const resolvedSearchCards = await resolveScryfallCards(
    requestedCards.map((card) => card.trim())
  )

  if (resolvedSearchCards.invalidCards.length > 0) {
    return Response.json(
      {
        error: `Scryfall could not find these cards: ${resolvedSearchCards.invalidCards.join(", ")}.`,
        invalidCards: resolvedSearchCards.invalidCards,
      },
      { status: 400 }
    )
  }

  const combos: Combo[] = await Combo_by_Card(
    resolvedSearchCards.cards.map((card) => card.name)
  )

  const comboCardNames = combos.flatMap((combo) => combo.cards ?? [])
  let imageCards: Awaited<ReturnType<typeof resolveScryfallCards>>["cards"] = []

  if (comboCardNames.length > 0) {
    const resolvedComboCards = await resolveScryfallCards(comboCardNames)
    imageCards = resolvedComboCards.cards
  }

  const imageByName = new Map(
    imageCards.map((card) => [card.name.toLowerCase(), card.imageUri])
  )
  const combosWithImages = combos.map((combo) => ({
    ...combo,
    cardImages: (combo.cards ?? []).map((name) => ({
      name,
      imageUri: imageByName.get(name.toLowerCase()) ?? null,
    })),
  }))

  return Response.json({ combos: combosWithImages })
}

export async function POST(request: Request) {
  let payload: {
    description?: string | null
    cards: string[]
  }
  try {
    payload = (await request.json()) as {
      description?: string | null
      cards: string[]
    }
  } catch {
    return Response.json(
      { error: "Request body must be valid JSON." },
      { status: 400 }
    )
  }

  const cards = payload.cards.map((card) => card.trim())

  const validatedCards = await resolveScryfallCards(cards)

  if (validatedCards.invalidCards.length > 0) {
    return Response.json(
      {
        error: `Scryfall could not find these cards: ${validatedCards.invalidCards.join(", ")}.`,
        invalidCards: validatedCards.invalidCards,
      },
      { status: 400 }
    )
  }

  await Add_Combo(
    payload.description ?? null,
    validatedCards.cards.map((card) => card.name)
  )
  return Response.json(
    { message: "Combo inserted successfully." },
    { status: 201 }
  )
}