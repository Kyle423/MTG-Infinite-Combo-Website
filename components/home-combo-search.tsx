"use client";

import Image from "next/image";
import { FormEvent, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  Typography,
} from "@mui/material";

type CardImage = {
  name: string;
  imageUri: string | null;
};

type ComboResult = {
  id: number;
  description: string | null;
  cards: string[] | null;
  cardImages: CardImage[];
};

type Feedback = {
  severity: "info" | "error";
  message: string;
};

export default function HomeComboSearch() {
  const [cardsInput, setCardsInput] = useState([""]);
  const [combos, setCombos] = useState<ComboResult[] | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const cards = cardsInput.map((card) => card.trim()).filter(Boolean);
    if (cards.length === 0) {
      setCombos(null);
      setFeedback({ severity: "error", message: "Enter at least one card." });
      return;
    }

    if (cards.length > 75) {
      setCombos(null);
      setFeedback({
        severity: "error",
        message: "Search with at most 75 cards at a time.",
      });
      return;
    }

    setIsSearching(true);
    setCombos(null);

    try {
      const query = new URLSearchParams();
      cards.forEach((card) => query.append("card", card));
      const response = await fetch(`/api?${query.toString()}`);
      const payload = (await response.json()) as {
        combos: ComboResult[];
        error?: string;
      };

      if (!response.ok) {
        setFeedback({
          severity: "error",
          message: payload.error ?? `Search failed (${response.status}).`,
        });
        return;
      }

      setCombos(payload.combos);
      if (payload.combos.length === 0) {
        setFeedback({
          severity: "info",
          message: "No approved combos matched those cards.",
        });
      }
    } catch (error) {
      console.error("Combo search failed:", error);
      setFeedback({
        severity: "error",
        message: "Could not search combos. Please try again.",
      });
    } finally {
      setIsSearching(false);
    }
  }

  return (
    <Box sx={{ mt: 5 }}>
      <Typography variant="h4" component="h2" gutterBottom>
        Search Combos
      </Typography>
      <Typography sx={{ mb: 2 }}>
        Find approved combos that contain every card you enter.
      </Typography>

      <Box component="form" onSubmit={handleSearch} noValidate>
        {cardsInput.map((card, index) => (
          <TextField
            key={index}
            label={`Card ${index + 1}`}
            value={card}
            onChange={(event) => {
              setCardsInput((currentCards) =>
                currentCards.map((currentCard, currentIndex) =>
                  currentIndex === index ? event.target.value : currentCard
                )
              );
            }}
            helperText={
              index === 0
                ? "Enter a Scryfall card name. Searches include combos containing all entered cards."
                : undefined
            }
            required
            fullWidth
            margin="dense"
            sx={{ "& .MuiOutlinedInput-root": { bgcolor: "primary.light" } }}
          />
        ))}

        <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
          <Button
            type="button"
            variant="contained"
            color="secondary"
            aria-label="Add another search card"
            disabled={cardsInput.length >= 75 || isSearching}
            onClick={() => setCardsInput((currentCards) => [...currentCards, ""])}
          >
            + Add another card
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="secondary"
            disabled={isSearching}
          >
            {isSearching ? "Searching..." : "Search"}
          </Button>
        </Box>
      </Box>

      {feedback && (
        <Alert severity={feedback.severity} sx={{ mt: 3 }}>
          {feedback.message}
        </Alert>
      )}

      {combos?.map((combo) => (
        <Card
          key={combo.id}
          variant="outlined"
          sx={{
            mt: 3,
            bgcolor: "secondary.main",
            color: "secondary.contrastText",
            borderColor: "secondary.dark",
          }}
        >
          <CardContent>
            <Typography variant="h6" component="h3" gutterBottom>
              Combo #{combo.id}
            </Typography>
            {combo.description && <Typography>{combo.description}</Typography>}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
                gap: 2,
                mt: 2,
              }}
            >
              {combo.cardImages.map((card, index) => (
                <Box key={`${card.name}-${index}`} sx={{ textAlign: "center" }}>
                  {card.imageUri ? (
                    <Image
                      src={card.imageUri}
                      alt={card.name}
                      width={488}
                      height={680}
                      sizes="(max-width: 600px) 40vw, 180px"
                      unoptimized
                      style={{
                        width: "100%",
                        height: "auto",
                        borderRadius: 8,
                      }}
                    />
                  ) : (
                    <Box
                      role="img"
                      aria-label={`No Scryfall image available for ${card.name}`}
                      sx={{
                        aspectRatio: "488 / 680",
                        backgroundColor: "action.hover",
                        borderRadius: 1,
                        display: "grid",
                        placeItems: "center",
                        p: 2,
                      }}
                    >
                      <Typography variant="body2">
                        Image unavailable
                      </Typography>
                    </Box>
                  )}
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    {card.name}
                  </Typography>
                </Box>
              ))}
            </Box>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}
