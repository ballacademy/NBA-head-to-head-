import type { TierPlayer } from "../tierListComposer/nbaActivePlayers";

export const BLANK_PERSON_PREFIX = "blank";
export const BLANK_PERSON_LABEL = "Blank person";

export const isBlankPersonId = (id: string | null | undefined) =>
  Boolean(
    id &&
      (id === BLANK_PERSON_PREFIX || id.startsWith(`${BLANK_PERSON_PREFIX}-`)),
  );

export const newBlankPersonId = () =>
  `${BLANK_PERSON_PREFIX}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;

export const blankPersonPlayer = (id: string): TierPlayer => ({
  id,
  name: "",
  team: "",
  headshotUrl: "",
  age: 0,
  heightInches: 0,
  displayHeight: "",
  position: "G",
  positionGroup: "G",
  division: "Atlantic",
  conference: "East",
  draftYear: null,
  draftRound: null,
  draftPick: null,
  country: null,
  experienceYears: 0,
  allStar: false,
  ppg: 0,
});

export const getBlankPerson = (id: string | null | undefined): TierPlayer | null =>
  isBlankPersonId(id) ? blankPersonPlayer(id!) : null;
