import { describe, expect, it } from "vitest";
import {
  POSITION_FILTERS,
  getPlayer,
  searchPlayers,
} from "../tierListComposer/nbaActivePlayers";
import {
  NBA_COACHES,
  NBA_CURRENT_COACHES,
  NBA_FORMER_COACHES,
  coachHasPortrait,
  getCoach,
  isCoachId,
  withCoaches,
} from "./nbaCoaches";

describe("nba coaches catalog", () => {
  it("lists 30 current head coaches as picker rows", () => {
    expect(NBA_CURRENT_COACHES).toHaveLength(30);
    expect(new Set(NBA_CURRENT_COACHES.map((coach) => coach.team)).size).toBe(30);
    const kerr = NBA_CURRENT_COACHES.find((coach) => coach.team === "GSW");
    expect(kerr?.name).toMatch(/kerr/i);
    expect(kerr?.role).toBe("coach");
    expect(kerr?.position).toBe("HC");
    expect(kerr?.headshotUrl).toMatch(/players\/full\/996\.png/);
    expect(isCoachId(kerr?.id)).toBe(true);
    expect(getCoach(kerr?.id)?.name).toBe(kerr?.name);
    expect(getPlayer(kerr!.id)?.role).toBe("coach");
    const finch = NBA_CURRENT_COACHES.find((coach) => coach.team === "MIN");
    expect(finch?.headshotUrl).toMatch(/players\/full\/2613479\.png/);
    expect(coachHasPortrait(finch!)).toBe(true);
    const iisalo = NBA_CURRENT_COACHES.find((coach) => coach.team === "MEM");
    expect(iisalo?.name).toMatch(/iisalo/i);
    expect(iisalo?.headshotUrl).toMatch(/players\/full\/5277133\.png/);
    expect(coachHasPortrait(iisalo!)).toBe(true);
    const woodson = NBA_CURRENT_COACHES.find((coach) => coach.team === "SAC");
    expect(woodson?.name).toMatch(/woodson/i);
    expect(woodson?.coachTeams).toEqual(expect.arrayContaining(["SAC", "NYK"]));
    expect(getPlayer("coach-16")?.name).toMatch(/christie/i);
    expect(getPlayer("coach-16")?.team).toBe("SAC");
    expect(coachHasPortrait(getPlayer("coach-16")!)).toBe(false);
    expect(NBA_CURRENT_COACHES.find((coach) => coach.team === "WAS")?.name).toMatch(
      /caporn/i,
    );
    expect(coachHasPortrait(kerr!)).toBe(true);
    const snyder = NBA_CURRENT_COACHES.find((coach) => coach.team === "ATL");
    expect(snyder?.headshotUrl).toMatch(/coaches\/65\/52081/);
    expect(coachHasPortrait(snyder!)).toBe(true);
    const atkinson = NBA_CURRENT_COACHES.find((coach) => coach.team === "CLE");
    expect(atkinson?.headshotUrl).toMatch(/players\/full\/6809\.png/);
    const bickerstaff = NBA_CURRENT_COACHES.find((coach) => coach.team === "DET");
    expect(bickerstaff?.headshotUrl).toMatch(/players\/full\/2613478\.png/);
    const mazzulla = NBA_CURRENT_COACHES.find((coach) => coach.team === "BOS");
    expect(mazzulla?.headshotUrl).toMatch(/coaches\/65\/2232684/);
    const carlisle = NBA_CURRENT_COACHES.find((coach) => coach.team === "IND");
    expect(carlisle?.headshotUrl).toMatch(/coaches\/65\/4661/);
    const nurse = NBA_CURRENT_COACHES.find((coach) => coach.team === "PHI");
    expect(nurse?.headshotUrl).toMatch(/coaches\/65\/52085/);
    const brown = NBA_CURRENT_COACHES.find((coach) => coach.team === "NYK");
    expect(brown?.headshotUrl).toMatch(/coaches\/65\/3612/);
    expect(brown?.headshotUrl).not.toMatch(/1977/);
    expect(
      NBA_COACHES.every((coach) => !coach.headshotUrl.includes("/composer-headshots/")),
    ).toBe(true);
    expect(NBA_COACHES.every((coach) => !coach.headshotUrl.includes("/coaches/full/"))).toBe(
      true,
    );
    expect(POSITION_FILTERS.some((option) => option.id === "Coach")).toBe(true);
    const coaches = searchPlayers("", { position: "Coach" }, withCoaches([]));
    expect(coaches.length).toBeGreaterThan(30);
    expect(NBA_FORMER_COACHES.length).toBeGreaterThan(20);
    expect(coaches.every((row) => row.role === "coach")).toBe(true);
    expect(getPlayer("coach-52083")?.name).toMatch(/stevens/i);
    expect(getPlayer("coach-1579")?.name).toMatch(/rivers/i);
    expect(getPlayer("coach-1579")?.team).toBe("MIL");
    expect(getPlayer("coach-1579")?.headshotUrl).toMatch(/coaches\/65\/1579/);
    expect(getPlayer("coach-1579")?.coachTeams).toEqual(
      expect.arrayContaining(["MIL", "PHI", "LAC"]),
    );
    expect(getPlayer("coach-2679")?.headshotUrl).toMatch(/coaches\/65\/2679/);
    expect(getPlayer("coach-2004")?.headshotUrl).toMatch(/players\/full\/2004/);
    expect(getPlayer("coach-3654")?.headshotUrl).toMatch(/coaches\/65\/3654/);
    expect(getPlayer("coach-874")?.headshotUrl).toMatch(/coaches\/65\/874/);
    expect(searchPlayers("popovich", {}, withCoaches([])).some((row) =>
      /popovich/i.test(row.name),
    )).toBe(true);
    expect(NBA_COACHES).toHaveLength(
      NBA_CURRENT_COACHES.length + NBA_FORMER_COACHES.length,
    );
    const guards = searchPlayers("", { position: "G" }, withCoaches([]));
    expect(guards.every((row) => row.role !== "coach")).toBe(true);
  });

  it("resolves a blank person id so every graphic can take a photo and name", () => {
    const blank = getPlayer("blank-abc123");
    expect(blank?.id).toBe("blank-abc123");
    expect(blank?.name).toBe("");
    expect(blank?.headshotUrl).toBe("");
    expect(getPlayer("coach-BOS")?.name).toMatch(/mazzulla/i);
  });
});
