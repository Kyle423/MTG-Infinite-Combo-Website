import { createClient } from "@/lib/supabase/server"
import type { Combo } from "@/type/combo"

export async function Combo_by_Card(cards: string[]) {
  const supabase = await createClient()

  const { data: combos, error } = await supabase
    .from("inficombos")
    .select("*")
    .eq("accepted", true)
    .contains("cards", cards)

  if (error) {
    throw new Error(`Failed to load combos: ${error.message}`, {
      cause: error,
    })
  }

  return combos as Combo[]
}

export async function Add_Combo(
  description: string | null,
  cards: string[]
) {
  const supabase = await createClient()

  const { error } = await supabase
    .from("inficombos")
    .insert({
      description: description,
      cards: cards,
    })

  if (error) {
    throw new Error(`Failed to insert combo: ${error.message}`, {
      cause: error,
    })
  }
}