import { describe, it, before } from "node:test";
import assert from "node:assert/strict";
import { calculateNutritionPlan, nutritionInputError, queryCoach } from "../apps/web/src/lib/api";

const person = { weight_kg: 75, height_cm: 178, age: 25, gender: "male", activity_level: "moderate" };

// The live site has no API, so test what visitors get when every request fails.
before(() => {
  globalThis.fetch = async () => {
    throw new Error("offline");
  };
});

describe("Web nutrition planner without an API", () => {
  it("never goes below 1200 kcal", async () => {
    const plan = await calculateNutritionPlan({
      weight_kg: 45, height_cm: 150, age: 60, gender: "female", activity_level: "sedentary", goal: "fat_loss",
    });
    assert.equal(plan.target_calories, 1200);
  });

  it("applies the 750 kcal deficit for an aggressive cut", async () => {
    const plan = await calculateNutritionPlan({ ...person, goal: "aggressive_cut" });
    assert.equal(plan.target_calories, plan.tdee - 750);
  });

  it("never returns negative carbs", async () => {
    const plan = await calculateNutritionPlan({
      weight_kg: 120, height_cm: 101, age: 99, gender: "female", activity_level: "sedentary", goal: "fat_loss",
    });
    assert.ok(plan.daily_macros.carbs_grams > 0);
  });

  it("rejects empty and out-of-range values", async () => {
    assert.equal(nutritionInputError({ ...person, goal: "fat_loss" }), null);
    for (const bad of [{ weight_kg: 0 }, { weight_kg: 300 }, { height_cm: 100 }, { age: 14 }, { age: NaN }]) {
      const req = { ...person, goal: "fat_loss", ...bad };
      assert.ok(nutritionInputError(req), JSON.stringify(bad));
      await assert.rejects(calculateNutritionPlan(req));
    }
  });
});

describe("Web coach without an API", () => {
  const ask = async (message: string) => queryCoach({ message });

  it("sends emergency symptoms to emergency services, not to a lifting tip", async () => {
    for (const m of [
      "I have sharp chest pain",
      "my chest feels tight when I squat",
      "there is pressure in my chest",
      "I can’t breathe",
      "I passed out during deadlifts",
      "my heart is racing and won't slow down",
      "irregular heartbeat after my set",
      "pain down my left arm",
    ]) {
      const res = await ask(m);
      assert.equal(res.intent, "emergency", m);
      assert.match(res.reply, /emergency number/);
      assert.deepEqual(res.actionable_cues, []);
    }
  });

  it("tells people with injury signs to stop", async () => {
    for (const m of ["sharp pain in my knee when I squat", "I felt a pop in my shoulder", "my foot is numb", "my shoulder hurts"]) {
      assert.equal((await ask(m)).intent, "stop_and_get_help", m);
    }
  });

  it("checks symptoms before calling the API", async () => {
    const offline = globalThis.fetch;
    globalThis.fetch = async () => {
      throw assert.fail("API was called");
    };
    assert.equal((await ask("chest pain")).intent, "emergency");
    globalThis.fetch = offline;
  });

  it("answers each quick prompt with its own topic", async () => {
    const replies = await Promise.all(
      [
        "Fix knee pain during squats",
        "Optimal daily protein for hypertrophy",
        "Keep elbows tucked during pushups",
        "Recovery protocol for intense DOMS",
      ].map(ask)
    );
    assert.deepEqual(replies.map((r) => r.intent), ["squat_form", "protein", "pushup_form", "recovery"]);
  });

  it("says so when it has no answer", async () => {
    const res = await ask("What is the capital of France?");
    assert.equal(res.intent, "unknown");
    assert.match(res.reply, /don't have an answer/);
  });
});
