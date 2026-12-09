import type {
  ScryfallApiCard,
  ScryfallCard,
  ScryfallCollectionResponse,
} from "@/type/scryfall"

function getImageUri(card: ScryfallApiCard): string | null {
  const imageUris = card.image_uris
  if (typeof imageUris?.normal === "string") {
    return imageUris.normal
  }

  for (const face of card.card_faces ?? []) {
    if (typeof face.image_uris?.normal === "string") {
      return face.image_uris.normal
    }
  }

  return null
}

let nextScryfallRequestAt = 0

async function waitForScryfallRateLimit() {
  const now = Date.now()
  const requestAt = Math.max(now, nextScryfallRequestAt)
  nextScryfallRequestAt = requestAt + 500

  const delay = requestAt - now
  if (delay > 0) {
    await new Promise((resolve) => setTimeout(resolve, delay))
  }
}

async function fetchCardCollection(cardNames: string[]): Promise<ScryfallCard[]> {
  await waitForScryfallRateLimit()

  const response = await fetch("https://api.scryfall.com/cards/collection", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "User-Agent": "MTG-Infinite-Combos/0.1.0",
    },
    body: JSON.stringify({
      identifiers: cardNames.map((name) => ({ name })),
    }),
    cache: "no-store",
  })

  if (!response.ok) {
    throw new Error(`Scryfall returned HTTP ${response.status}.`)
  }

  const payload = (await response.json()) as ScryfallCollectionResponse
  return payload.data.map((card): ScryfallCard => {
    return { name: card.name, imageUri: getImageUri(card) }
  })
}

export async function resolveScryfallCards(cardNames: string[]) {
  const uniqueCardNames = Array.from(
    new Map(
      cardNames.map((name) => [name.toLowerCase(), name] as const)
    ).values()
  )
  const foundCardNames = new Map<string, ScryfallCard>()

  for (let index = 0; index < uniqueCardNames.length; index += 75) {
    const batch = uniqueCardNames.slice(index, index + 75)
    const resolvedCards = await fetchCardCollection(batch)

    for (const card of resolvedCards) {
      foundCardNames.set(card.name.toLowerCase(), card)
    }
  }

  const invalidCards = cardNames.filter(
    (name) => !foundCardNames.has(name.toLowerCase())
  )

  return {
    cards: cardNames.map(
      (name) =>
        foundCardNames.get(name.toLowerCase()) ?? {
          name,
          imageUri: null,
        }
    ),
    invalidCards,
  }
}
