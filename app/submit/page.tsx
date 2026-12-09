"use client";

import { FormEvent, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Container,
  TextField,
  Typography,
} from "@mui/material";

type Feedback = {
  severity: "success" | "error";
  message: string;
};

function getResponseMessage(
  payload: unknown,
  key: "error" | "message",
  fallback: string
) {
  if (
    typeof payload === "object" &&
    payload !== null &&
    typeof Reflect.get(payload, key) === "string"
  ) {
    return Reflect.get(payload, key);
  }

  return fallback;
}

export default function SubmitComboPage() {
  const [cardsInput, setCardsInput] = useState([""]);
  const [description, setDescription] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const cards = cardsInput
      .map((card) => card.trim())
      .filter(Boolean);
    const trimmedDescription = description.trim();

    if (cards.length === 0) {
      setFeedback({ severity: "error", message: "Enter at least one card." });
      return;
    }

    if (!trimmedDescription) {
      setFeedback({
        severity: "error",
        message: "Enter a description of how the combo works.",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cards, description: trimmedDescription }),
      });
      const payload: unknown = await response.json();

      if (!response.ok) {
        setFeedback({
          severity: "error",
          message: getResponseMessage(
            payload,
            "error",
            `Submission failed (${response.status}).`
          ),
        });
        return;
      }

      setFeedback({
        severity: "success",
        message: "Combo submitted for review.",
      });
      setCardsInput([""]);
      setDescription("");
    } catch (error) {
      console.error("Combo submission failed:", error);
      setFeedback({
        severity: "error",
        message: "Could not submit the combo. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Submit a Combo
      </Typography>
      <Typography sx={{ mb: 3 }}>
        Submissions are unapproved until they have been reviewed.
      </Typography>

      <Box component="form" onSubmit={handleSubmit} noValidate>
        <Typography variant="h6" component="h2" sx={{ mt: 2 }}>
          Cards in the combo
        </Typography>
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
            required
            fullWidth
            margin="dense"
            sx={{ "& .MuiOutlinedInput-root": { bgcolor: "primary.light" } }}
            helperText={
              index === 0
                ? "Enter the Scryfall card name. Up to 75 cards per combo."
                : undefined
            }
          />
        ))}
        <Button
          type="button"
          variant="contained"
          color="secondary"
          aria-label="Add another card"
          disabled={cardsInput.length >= 75}
          onClick={() => setCardsInput((currentCards) => [...currentCards, ""])}
          sx={{ mt: 1 }}
        >
          + Add another card
        </Button>

        <Typography variant="h6" component="h2" sx={{ mt: 3 }}>
          Description of functionality
        </Typography>
        <TextField
          label="How the combo works"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          helperText="Describe the combo's functionality."
          multiline
          minRows={5}
          required
          fullWidth
          margin="normal"
          sx={{ "& .MuiOutlinedInput-root": { bgcolor: "primary.light" } }}
        />

        {feedback && (
          <Alert severity={feedback.severity} sx={{ mt: 2 }}>
            {feedback.message}
          </Alert>
        )}

        <Button
          type="submit"
          variant="contained"
          color="secondary"
          disabled={isSubmitting}
          sx={{ mt: 2 }}
        >
          {isSubmitting ? "Submitting..." : "Submit combo"}
        </Button>
      </Box>
    </Container>
  );
}
