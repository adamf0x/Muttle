export type Breed = {
  id: number,
  breedName: string,
  breedOrigin: string,
  breedImageURL: string
}

export type Day = {
  id: number,
  date: Date,
  mixBreedImagePath: string,
  breeds: Breed[]
}

export type User = {
  id: string,
  email: string,
  role: string,
  verified: string,
  plays: Play[]
}

export type Play = {
  id: number;
  userId: number;
  dayId: number;
  guesses: string[];
  hintsShown: string[];
  won: boolean;
  playedAt: number;
}
