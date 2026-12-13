import "dotenv/config";
import { afterAll, describe, expect, it } from "vitest";
import { db } from "./db";

describe("MySQL integration", () => {
  afterAll(() => db.$disconnect());

  it("reads the permanent teams and their captains", async () => {
    const teams = await db.team.findMany({ include: { captain: { include: { player: true } } }, orderBy: { code: "asc" } });
    expect(teams).toHaveLength(2);
    expect(teams.every((team) => team.captain?.player.fullName)).toBe(true);
  });

  it("enforces unique player phone numbers", async () => {
    const playerCount = await db.player.count();
    const uniquePhoneCount = await db.user.count({ where: { player: { isNot: null } } });
    expect(playerCount).toBe(6);
    expect(uniquePhoneCount).toBe(playerCount);
  });

  it("persists and removes a transaction atomically", async () => {
    const key = `phase-1-check-${Date.now()}`;
    await db.$transaction(async (tx) => {
      await tx.auditLog.create({ data: { action: "PHASE_1_CHECK", entityType: "System", entityId: key } });
      expect(await tx.auditLog.count({ where: { entityId: key } })).toBe(1);
      await tx.auditLog.deleteMany({ where: { entityId: key } });
    });
    expect(await db.auditLog.count({ where: { entityId: key } })).toBe(0);
  });
});
