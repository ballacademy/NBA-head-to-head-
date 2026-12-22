import {
  getConferenceForTeam,
  getDivisionForTeam,
} from "../lib/divisions";
import { NBA_TEAMS_BY_ID } from "../standingsComposer/teams";
import type { TierPlayer } from "../tierListComposer/nbaActivePlayers";

const playerShot = (espnId: string) =>
  `https://a.espncdn.com/i/headshots/nba/players/full/${espnId}.png`;

const coach65Shot = (espnId: string) =>
  `https://a.espncdn.com/i/headshots/nba/coaches/65/${espnId}.jpg`;

interface CoachSeed {
  name: string;
  team: string;
  /** Franchises coached since 2019-20 (for team-locked pickers). */
  teams?: string[];
  /** Stable id when the person is not the current HC of `team`. */
  id?: string;
  /** ESPN players/full PNG — former players with working frontal portraits. */
  playerId?: string;
  /** ESPN coaches/65 JPG — frontal studio stamps when full PNGs 404. */
  coach65Id?: string;
}

/** 2026-27 head coaches — picker rows for pyramid, tier list, and Every Team. */
const COACH_SEEDS: CoachSeed[] = [
  { name: "Quin Snyder", team: "ATL", coach65Id: "52081" },
  { name: "Joe Mazzulla", team: "BOS", coach65Id: "2232684" },
  { name: "Jordi Fernandez", team: "BKN" },
  { name: "Charles Lee", team: "CHA" },
  { name: "Tiago Splitter", team: "CHI", playerId: "3233" },
  { name: "Kenny Atkinson", team: "CLE", coach65Id: "6809" },
  { name: "Dusty May", team: "DAL" },
  { name: "David Adelman", team: "DEN" },
  { name: "J.B. Bickerstaff", team: "DET", coach65Id: "2613478" },
  { name: "Steve Kerr", team: "GSW", playerId: "996" },
  { name: "Ime Udoka", team: "HOU", playerId: "2171" },
  { name: "Rick Carlisle", team: "IND", coach65Id: "4661" },
  { name: "Tyronn Lue", team: "LAC", playerId: "165" },
  { name: "JJ Redick", team: "LAL", playerId: "3989" },
  { name: "Tuomas Iisalo", team: "MEM", playerId: "5277133" },
  { name: "Erik Spoelstra", team: "MIA", playerId: "6749" },
  { name: "Taylor Jenkins", team: "MIL", playerId: "3044495" },
  { name: "Chris Finch", team: "MIN", playerId: "2613479" },
  { name: "Jamahl Mosley", team: "NOP", playerId: "2529241" },
  { name: "Mike Brown", team: "NYK", coach65Id: "3612" },
  { name: "Mark Daigneault", team: "OKC", playerId: "4356384" },
  { name: "Sean Sweeney", team: "ORL", playerId: "2142798" },
  { name: "Nick Nurse", team: "PHI", coach65Id: "52085" },
  { name: "Jordan Ott", team: "PHX" },
  { name: "Micah Nori", team: "POR", playerId: "2487822" },
  { name: "Mike Woodson", team: "SAC", teams: ["SAC", "NYK"], coach65Id: "6398" },
  { name: "Mitch Johnson", team: "SAS" },
  { name: "Darko Rajakovic", team: "TOR", playerId: "3116516" },
  { name: "Will Hardy", team: "UTA", playerId: "4059065" },
  { name: "Adam Caporn", team: "WAS" },
];

/** Head coaches since 2019-20 who are not the current HC of that seat. */
const FORMER_COACH_SEEDS: CoachSeed[] = [
  { id: "coach-52083", name: "Brad Stevens", team: "BOS", teams: ["BOS"], coach65Id: "52083" },
  { id: "coach-592", name: "Steve Nash", team: "BKN", teams: ["BKN"], playerId: "592" },
  { id: "coach-874", name: "Jacque Vaughn", team: "BKN", teams: ["BKN"], playerId: "874" },
  { id: "coach-2529259", name: "James Borrego", team: "CHA", teams: ["CHA"], coach65Id: "2529259" },
  { id: "coach-steve-clifford", name: "Steve Clifford", team: "CHA", teams: ["CHA", "ORL"] },
  { id: "coach-52119", name: "Jim Boylen", team: "CHI", teams: ["CHI"], coach65Id: "52119" },
  { id: "coach-4839", name: "Billy Donovan", team: "CHI", teams: ["CHI", "OKC"], coach65Id: "4839" },
  { id: "coach-52112", name: "John Beilein", team: "CLE", teams: ["CLE"], coach65Id: "52112" },
  { id: "coach-429", name: "Jason Kidd", team: "DAL", teams: ["DAL"], playerId: "429" },
  { id: "coach-michael-malone", name: "Michael Malone", team: "DEN", teams: ["DEN"] },
  { id: "coach-6726", name: "Dwane Casey", team: "DET", teams: ["DET"], coach65Id: "6726" },
  { id: "coach-924", name: "Monty Williams", team: "PHX", teams: ["PHX", "DET"], playerId: "1006" },
  { id: "coach-4771", name: "Mike D'Antoni", team: "HOU", teams: ["HOU"], coach65Id: "4771" },
  { id: "coach-2613448", name: "Stephen Silas", team: "HOU", teams: ["HOU"], coach65Id: "2613448" },
  { id: "coach-2679", name: "Nate McMillan", team: "ATL", teams: ["ATL", "IND"], playerId: "310" },
  { id: "coach-nate-bjorkgren", name: "Nate Bjorkgren", team: "IND", teams: ["IND"] },
  { id: "coach-1579", name: "Doc Rivers", team: "MIL", teams: ["MIL", "PHI", "LAC"], playerId: "241" },
  { id: "coach-2613483", name: "Frank Vogel", team: "LAL", teams: ["LAL", "PHX"], coach65Id: "2613483" },
  { id: "coach-291", name: "Darvin Ham", team: "LAL", teams: ["LAL"], playerId: "291" },
  { id: "coach-2027", name: "Luke Walton", team: "SAC", teams: ["LAL", "SAC"], playerId: "1015" },
  { id: "coach-1468", name: "Mike Budenholzer", team: "MIL", teams: ["MIL", "PHX"], coach65Id: "1468" },
  { id: "coach-285", name: "Adrian Griffin", team: "MIL", teams: ["MIL"], playerId: "1008" },
  { id: "coach-2499049", name: "Ryan Saunders", team: "MIN", teams: ["MIN"], coach65Id: "2499049" },
  { id: "coach-1499", name: "Alvin Gentry", team: "NOP", teams: ["NOP"], coach65Id: "1499" },
  { id: "coach-1639", name: "Stan Van Gundy", team: "NOP", teams: ["NOP"], coach65Id: "1639" },
  { id: "coach-2004", name: "Willie Green", team: "NOP", teams: ["NOP"], playerId: "2404" },
  { id: "coach-2324578", name: "David Fizdale", team: "NYK", teams: ["NYK"], coach65Id: "2324578" },
  { id: "coach-6717", name: "Tom Thibodeau", team: "NYK", teams: ["NYK"], coach65Id: "6717" },
  { id: "coach-brett-brown", name: "Brett Brown", team: "PHI", teams: ["PHI"] },
  { id: "coach-6710", name: "Terry Stotts", team: "POR", teams: ["POR"], coach65Id: "6710" },
  { id: "coach-63", name: "Chauncey Billups", team: "POR", teams: ["POR"], playerId: "63" },
  { id: "coach-16", name: "Doug Christie", team: "SAC", teams: ["SAC"], playerId: "16" },
  { id: "coach-6799", name: "Dave Joerger", team: "SAC", teams: ["SAC"], coach65Id: "6799" },
  { id: "coach-2028618", name: "Gregg Popovich", team: "SAS", teams: ["SAS"], coach65Id: "2028618" },
  { id: "coach-3654", name: "Scott Brooks", team: "WAS", teams: ["WAS"], playerId: "206" },
  { id: "coach-2613462", name: "Wes Unseld Jr.", team: "WAS", teams: ["WAS"], coach65Id: "2613462" },
  { id: "coach-brian-keefe", name: "Brian Keefe", team: "WAS", teams: ["WAS"] },
];

const toCoach = (seed: CoachSeed): TierPlayer => {
  const team = NBA_TEAMS_BY_ID[seed.team];
  const headshotUrl = seed.playerId
    ? playerShot(seed.playerId)
    : seed.coach65Id
      ? coach65Shot(seed.coach65Id)
      : team?.logoSrc ?? "";
  const coachTeams = Array.from(
    new Set([seed.team, ...(seed.teams ?? [])].filter(Boolean)),
  );
  return {
    id: seed.id ?? `coach-${seed.team}`,
    name: seed.name,
    team: seed.team,
    coachTeams,
    headshotUrl,
    age: 48,
    heightInches: 76,
    displayHeight: "",
    position: "HC",
    positionGroup: "G",
    division: getDivisionForTeam(seed.team) ?? "Atlantic",
    conference:
      getConferenceForTeam(seed.team) ?? team?.conference ?? "East",
    draftYear: null,
    draftRound: null,
    draftPick: null,
    country: null,
    experienceYears: 8,
    allStar: false,
    ppg: 0,
    role: "coach",
  };
};

export const NBA_CURRENT_COACHES: TierPlayer[] = COACH_SEEDS.map(toCoach);
export const NBA_FORMER_COACHES: TierPlayer[] = FORMER_COACH_SEEDS.map(toCoach);
export const NBA_COACHES: TierPlayer[] = [
  ...NBA_CURRENT_COACHES,
  ...NBA_FORMER_COACHES,
];

/** ESPN player/coach stamps — not the franchise mark fallback. */
export const coachHasPortrait = (coach: Pick<TierPlayer, "headshotUrl">) =>
  /\/players\/full\/\d+\.(?:png|jpg)/i.test(coach.headshotUrl) ||
  /\/coaches\/65\/\d+\.(?:png|jpg)/i.test(coach.headshotUrl);

export const NBA_COACHES_BY_ID: Record<string, TierPlayer> = Object.fromEntries(
  NBA_COACHES.map((coach) => [coach.id, coach]),
);

export const isCoachId = (id: string | null | undefined) =>
  Boolean(id && id.startsWith("coach-"));

export const getCoach = (id: string | null | undefined): TierPlayer | null =>
  (id && NBA_COACHES_BY_ID[id]) || null;

export const getTeamCoach = (teamId: string | null | undefined): TierPlayer | null =>
  teamId ? NBA_CURRENT_COACHES.find((coach) => coach.team === teamId) ?? null : null;

export const coachMatchesTeam = (
  coach: Pick<TierPlayer, "team" | "coachTeams">,
  teamId: string,
) => coach.team === teamId || Boolean(coach.coachTeams?.includes(teamId));

export const withCoaches = (players: readonly TierPlayer[]) => [
  ...NBA_COACHES,
  ...players,
];
