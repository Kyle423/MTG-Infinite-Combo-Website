import { Container, Typography } from "@mui/material";
import HomeComboSearch from "@/components/home-combo-search";

export default function Home() {
  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Typography variant="h3" component="h1" gutterBottom>
        MTG Infinite Combos
      </Typography>
      <Typography>
        Browse approved combos or submit one for review.
      </Typography>
      <HomeComboSearch />
    </Container>
  );
}
