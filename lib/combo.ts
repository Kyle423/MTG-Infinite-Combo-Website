import { createClient } from "@/lib/supabase/server"

export async function Combo_by_Card(cards: string[]) {
  const supabase = await createClient()

  const { data: combos, error } = await supabase
    .from("inficombos")
    .select("*")
    .contains("cards", cards)

  if (error) throw new Error(`Failed to load combos: ${error.message}`)

  return combos
}

export async function Add_Combo(description: string, cards: string[]) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("inficombos")
    .insert({
      id: 1,
      description: description,
      cards: cards,
    })

  if (error) throw new Error(`Failed to insert combo: ${error.message}`);
}