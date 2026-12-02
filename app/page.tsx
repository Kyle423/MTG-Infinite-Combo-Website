import { Box, Typography } from "@mui/material";
import { Add_Combo, Combo_by_Card } from "@/lib/combo";

export default async function Home() {
  const cards = ["Sol Ring", "Arcane Signet"];

  await Add_Combo("Test combo inserted from the home page, cards", cards);
  const combos = await Combo_by_Card(cards);

  console.log("Combos containing the inserted cards:", combos);

  return (
    <Box sx={{ color: "primary.contrastText", p: 3 }}>
    </Box>
  );
}
