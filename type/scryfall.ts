export type ScryfallCard = {
  name: string;
  imageUri: string | null;
};

export type ScryfallApiCard = {
  name: string;
  image_uris?: {
    normal?: string;
  };
  card_faces?: {
    image_uris?: {
      normal?: string;
    };
  }[];
};

export type ScryfallCollectionResponse = {
  data: ScryfallApiCard[];
};
