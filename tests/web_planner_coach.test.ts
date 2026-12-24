import { describe, it, before } from "node:test";
import assert from "node:assert/strict";
import { analyzeHeartRate, calculateNutritionPlan, nutritionInputError, queryCoach } from "../apps/web/src/lib/api";

const person = { weight_kg: 75, height_cm: 178, age: 25, gender: "male", activity_level: "moderate" };

// The live site has no API, so test what visitors get when every request fails.
before(() => {
  process.env.NEXT_PUBLIC_API_URL = "http://api.test";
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

  it("suggests meals that add up to the daily target", async () => {
    const plan = await calculateNutritionPlan({ ...person, goal: "fat_loss" });
    const total = plan.meals.flatMap((m) => m.recommended_items).reduce((sum, i) => sum + i.calories, 0);
    assert.ok(Math.abs(total - plan.target_calories) <= 2, `${total} vs ${plan.target_calories}`);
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

describe("Web heart rate zones without an API", () => {
  it("matches zone, share and range to the heart rate", async () => {
    const at = (bpm: number) => analyzeHeartRate({ athlete_age: 26, resting_heart_rate: 54, current_heart_rate: bpm });
    const easy = await at(100);
    assert.match(easy.current_zone, /^Zone 1/);
    assert.equal(easy.target_bpm_range, "Below 136 BPM");
    const steady = await at(142);
    assert.match(steady.current_zone, /^Zone 2/);
    assert.equal(steady.heart_rate_reserve_pct, 65);
    assert.match((await at(185)).current_zone, /^Zone 5/);
  });

  it("sends no request when no API is configured", async () => {
    const { fetch: offline } = globalThis;
    const url = process.env.NEXT_PUBLIC_API_URL;
    let calls = 0;
    globalThis.fetch = async () => {
      calls++;
      throw new Error("offline");
    };
    delete process.env.NEXT_PUBLIC_API_URL;
    await analyzeHeartRate({ current_heart_rate: 100 });
    process.env.NEXT_PUBLIC_API_URL = url;
    globalThis.fetch = offline;
    assert.equal(calls, 0);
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
        "Optimal daily protein for hypertrophy",
        "Keep elbows tucked during pushups",
        "Recovery protocol for intense DOMS",
      ].map(ask)
    );
    assert.deepEqual(replies.map((r) => r.intent), ["protein", "pushup_form", "recovery"]);
  });

  it("handles pain before any topic", async () => {
    for (const m of ["Fix knee pain during squats", "my elbow hurts on push ups", "my knee is sore after squats"]) {
      const res = await ask(m);
      assert.equal(res.intent, "stop_and_get_help", m);
      assert.deepEqual(res.actionable_cues, []);
    }
    assert.equal((await ask("How should I squat?")).intent, "squat_form");
  });

  it("replaces only API replies that say to carry on through pain", async () => {
    const offline = globalThis.fetch;
    const apiSays = (reply: string, cues: string[] = []) => {
      globalThis.fetch = async () => Response.json({ reply, intent: "api", actionable_cues: cues });
    };
    for (const reply of [
      "Keep your chest up and your core tight during the squat.",
      "Squeeze your chest at the top of the press.",
      "If you feel sharp pain, stop and see a physiotherapist.",
      "Don't push through pain.",
    ]) {
      apiSays(reply);
      assert.equal((await ask("leg tips")).intent, "api", reply);
    }
    apiSays("Chest pain is normal, keep going.");
    assert.equal((await ask("cardio tips")).intent, "stop_and_get_help");
    apiSays("Keep going.", ["Push through the knee pain"]);
    assert.equal((await ask("leg tips")).intent, "stop_and_get_help");
    globalThis.fetch = offline;
  });

  it("says so when it has no answer", async () => {
    const res = await ask("What is the capital of France?");
    assert.equal(res.intent, "unknown");
    assert.match(res.reply, /don't have an answer/);
  });
});
