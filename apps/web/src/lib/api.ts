import { checkSymptoms, preparedAnswer, CoachAnswer } from "./coach";

export interface CoachQueryRequest {
  message: string;
  athlete_context?: Record<string, unknown>;
  prompt_version?: string;
}

export interface CoachQueryResponse {
  reply: string;
  intent: string;
  confidence_score: float;
  actionable_cues: string[];
  safety_disclaimer?: string;
  suggested_exercises: string[];
  prompt_version: string;
}

export interface HeartRateStreamRequest {
  athlete_age?: number;
  resting_heart_rate?: number;
  current_heart_rate: number;
  device_name?: string;
}

export interface HeartRateZoneAnalysis {
  current_bpm: number;
  max_heart_rate: number;
  heart_rate_reserve_pct: number;
  current_zone: string;
  zone_description: string;
  target_bpm_range: string;
  training_effect: string;
  timestamp: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: string;
  xp_reward: number;
  icon: string;
  is_unlocked: boolean;
  unlocked_at?: string;
}

export interface LeaderboardEntry {
  rank: number;
  athlete_name: string;
  level: number;
  tier_title: string;
  total_xp: number;
  streak_days: number;
  badges_count: number;
}

export interface UserLevelProgress {
  current_level: number;
  tier_title: string;
  total_xp: number;
  current_level_xp: number;
  next_level_xp: number;
  progress_percentage: number;
  streak_days: number;
  completed_workouts_count: number;
}

export interface MealItem {
  name: string;
  calories: number;
  protein_grams: number;
  carbs_grams: number;
  fat_grams: number;
}

export interface MealSchedule {
  meal_name: string;
  timing: string;
  target_calories: number;
  recommended_items: MealItem[];
}

export interface NutritionPlanRequest {
  weight_kg: number;
  height_cm: number;
  age: number;
  gender: string;
  activity_level: string;
  goal: string;
}

export interface MacroDistribution {
  protein_grams: number;
  carbs_grams: number;
  fat_grams: number;
  protein_calories: number;
  carbs_calories: number;
  fat_calories: number;
  protein_percentage: number;
  carbs_percentage: number;
  fat_percentage: number;
}

export interface NutritionPlanResponse {
  bmr: number;
  tdee: number;
  target_calories: number;
  goal: string;
  daily_macros: MacroDistribution;
  meals: MealSchedule[];
  water_intake_liters: number;
}

export interface ExerciseProfile {
  id: string;
  name: string;
  category: string;
  target_muscle_groups: string[];
  secondary_muscles: string[];
  joint_tracking_landmarks: number[];
  min_angle_threshold: number;
  max_angle_threshold: number;
  instructions: string[];
  common_mistakes: string[];
  correction_cues: string[];
}

export interface QuickWorkoutLogResponse {
  id: string;
  exercise_type: string;
  exercise?: string;
  reps: number;
  form_accuracy: number;
  estimated_calories_burned: number;
  anabolic_strain_index: number;
  intensity_rating?: string;
  feedback?: string;
  timestamp: string;
}

type float = number;

// No API exists yet. Set NEXT_PUBLIC_API_URL to connect one. Without it the app shows sample data and sends no requests.
const apiBaseUrl = () => process.env.NEXT_PUBLIC_API_URL;

// Helper fetch wrapper with safe fallback
async function apiFetch<T>(endpoint: string, options?: RequestInit, fallback?: () => T): Promise<T> {
  const baseUrl = apiBaseUrl();
  if (!baseUrl && fallback) return fallback();

  try {
    const res = await fetch(`${baseUrl}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options?.headers || {}),
      },
    });
    if (!res.ok) {
      throw new Error(`API error ${res.status}: ${res.statusText}`);
    }
    return await res.json();
  } catch (err) {
    if (fallback) {
      return fallback();
    }
    throw err;
  }
}

const toCoachResponse = (answer: CoachAnswer): CoachQueryResponse => ({
  reply: answer.reply,
  intent: answer.intent,
  confidence_score: answer.intent === "unknown" ? 0 : 1,
  actionable_cues: answer.cues,
  safety_disclaimer: answer.disclaimer,
  suggested_exercises: [],
  prompt_version: "prepared-answers",
});

export async function queryCoach(request: { message: string }): Promise<CoachQueryResponse> {
  // Warning signs are answered here and never depend on the API.
  const symptoms = checkSymptoms(request.message);
  if (symptoms) return toCoachResponse(symptoms);

  const response = await apiFetch<CoachQueryResponse>(
    "/api/v1/coach/chat",
    {
      method: "POST",
      body: JSON.stringify(request),
    },
    () => toCoachResponse(preparedAnswer(request.message))
  );
  // Replies get the same warning-sign rules as messages.
  const unsafe = checkSymptoms([response.reply, ...(response.actionable_cues ?? [])].join(". "));
  return unsafe ? toCoachResponse(unsafe) : response;
}

// Max heart rate: Tanaka formula. Zones: share of heart rate reserve (Karvonen).
const HEART_RATE_ZONES = [
  { from: 0, name: "Zone 1 (Recovery)", description: "Easy effort. You can talk normally.", effect: "Warm-up and recovery" },
  { from: 0.6, name: "Zone 2 (Endurance)", description: "Steady effort you can hold for a long time.", effect: "Builds basic endurance" },
  { from: 0.7, name: "Zone 3 (Aerobic)", description: "Moderate to hard effort. Talking gets harder.", effect: "Improves aerobic fitness" },
  { from: 0.8, name: "Zone 4 (Threshold)", description: "Hard effort you can hold for a limited time.", effect: "Raises the pace you can sustain" },
  { from: 0.9, name: "Zone 5 (Maximum)", description: "Very hard effort for short bursts.", effect: "Trains peak effort" },
];

function heartRateZone(req: HeartRateStreamRequest): HeartRateZoneAnalysis {
  const resting = req.resting_heart_rate ?? 60;
  const maxHr = Math.round(208 - 0.7 * (req.athlete_age ?? 25));
  const reserve = Math.max(30, maxHr - resting);
  const share = Math.min(1, Math.max(0, (req.current_heart_rate - resting) / reserve));
  const index = HEART_RATE_ZONES.findLastIndex((z) => share >= z.from);
  const zone = HEART_RATE_ZONES[index];
  const bpmAt = (part: number) => Math.round(resting + part * reserve);
  const next = HEART_RATE_ZONES[index + 1];

  return {
    current_bpm: req.current_heart_rate,
    max_heart_rate: maxHr,
    heart_rate_reserve_pct: Math.round(share * 100),
    current_zone: zone.name,
    zone_description: zone.description,
    target_bpm_range: !next ? `Above ${bpmAt(zone.from)} BPM` : index === 0 ? `Below ${bpmAt(next.from)} BPM` : `${bpmAt(zone.from)}-${bpmAt(next.from)} BPM`,
    training_effect: zone.effect,
    timestamp: new Date().toISOString(),
  };
}

export async function analyzeHeartRate(req: HeartRateStreamRequest): Promise<HeartRateZoneAnalysis> {
  return apiFetch<HeartRateZoneAnalysis>(
    "/api/v1/ecosystem/heart-rate",
    {
      method: "POST",
      body: JSON.stringify(req),
    },
    () => heartRateZone(req)
  );
}

export async function fetchUserProgress(): Promise<UserLevelProgress> {
  return apiFetch<UserLevelProgress>(
    "/api/v1/gamification/progress",
    { method: "GET" },
    () => ({
      current_level: 8,
      tier_title: "Biomechanical Vanguard",
      total_xp: 3850,
      current_level_xp: 850,
      next_level_xp: 1000,
      progress_percentage: 85.0,
      streak_days: 14,
      completed_workouts_count: 42,
    })
  );
}

export async function fetchAchievements(): Promise<Achievement[]> {
  return apiFetch<Achievement[]>(
    "/api/v1/gamification/achievements",
    { method: "GET" },
    () => [
      {
        id: "ach_1",
        title: "Deep Squat Pioneer",
        description: "Achieved sub-90 degree biomechanical depth with zero valgus collapse.",
        category: "biomechanics",
        xp_reward: 250,
        icon: "Trophy",
        is_unlocked: true,
        unlocked_at: new Date().toISOString(),
      },
      {
        id: "ach_2",
        title: "Century Reps",
        description: "Completed 100 repetitions.",
        category: "consistency",
        xp_reward: 500,
        icon: "Crown",
        is_unlocked: true,
        unlocked_at: new Date().toISOString(),
      },
      {
        id: "ach_3",
        title: "Perfect Symmetry",
        description: "Maintained bilateral load symmetry >= 98% across 5 consecutive sets.",
        category: "strength",
        xp_reward: 350,
        icon: "Target",
        is_unlocked: false,
      },
    ]
  );
}

export async function fetchLeaderboard(): Promise<LeaderboardEntry[]> {
  return apiFetch<LeaderboardEntry[]>(
    "/api/v1/gamification/leaderboard",
    { method: "GET" },
    () => [
      { rank: 1, athlete_name: "Sample Athlete 1", level: 14, tier_title: "Elite Master", total_xp: 8940, streak_days: 38, badges_count: 18 },
      { rank: 2, athlete_name: "Sample Athlete 2", level: 12, tier_title: "Grand Vanguard", total_xp: 7210, streak_days: 25, badges_count: 14 },
      { rank: 3, athlete_name: "Sample Athlete 3", level: 11, tier_title: "Grand Vanguard", total_xp: 6420, streak_days: 19, badges_count: 12 },
      { rank: 4, athlete_name: "You (sample)", level: 8, tier_title: "Biomechanical Vanguard", total_xp: 3850, streak_days: 14, badges_count: 8 },
      { rank: 5, athlete_name: "Sample Athlete 4", level: 7, tier_title: "Adept Mover", total_xp: 2900, streak_days: 9, badges_count: 6 },
    ]
  );
}

// Calorie change per goal, and the lowest daily target the planner will show.
export const MIN_DAILY_CALORIES = 1200;
const GOAL_CALORIES: Record<string, number> = {
  hypertrophy: 300,
  maintenance: 0,
  fat_loss: -500,
  aggressive_cut: -750,
};

/** Returns a message for the visitor when the values cannot give a sensible plan, otherwise null. */
export function nutritionInputError(req: NutritionPlanRequest): string | null {
  if (!(req.weight_kg > 30 && req.weight_kg < 300)) return "Enter a weight between 31 and 299 kg.";
  if (!(req.height_cm > 100 && req.height_cm < 250)) return "Enter a height between 101 and 249 cm.";
  if (!(req.age > 14 && req.age < 100)) return "Enter an age between 15 and 99.";
  return null;
}

// Scales the portion so the meal matches its share of the daily target.
function sampleMeal(meal_name: string, timing: string, targetCalories: number, item: MealItem): MealSchedule {
  const target = Math.round(targetCalories);
  const portion = target / item.calories;
  return {
    meal_name,
    timing,
    target_calories: target,
    recommended_items: [
      {
        name: item.name,
        calories: target,
        protein_grams: Math.round(item.protein_grams * portion),
        carbs_grams: Math.round(item.carbs_grams * portion),
        fat_grams: Math.round(item.fat_grams * portion),
      },
    ],
  };
}

export async function calculateNutritionPlan(req: NutritionPlanRequest): Promise<NutritionPlanResponse> {
  const inputError = nutritionInputError(req);
  if (inputError) throw new Error(inputError);

  return apiFetch<NutritionPlanResponse>(
    "/api/v1/nutrition/calculate-plan",
    {
      method: "POST",
      body: JSON.stringify(req),
    },
    () => {
      const bmr = Math.round(10 * req.weight_kg + 6.25 * req.height_cm - 5 * req.age + (req.gender === "male" ? 5 : -161));
      const activityMultipliers: Record<string, number> = {
        sedentary: 1.2,
        light: 1.375,
        moderate: 1.55,
        very_active: 1.725,
        extra_active: 1.9,
      };
      const tdee = Math.round(bmr * (activityMultipliers[req.activity_level] || 1.55));
      const targetCalories = Math.max(MIN_DAILY_CALORIES, tdee + (GOAL_CALORIES[req.goal] ?? 0));
      const proteinGrams = Math.round(req.weight_kg * 2.0);
      const fatGrams = Math.round((targetCalories * 0.25) / 9);
      const carbsGrams = Math.max(50, Math.round((targetCalories - (proteinGrams * 4 + fatGrams * 9)) / 4));
      const macroCalories = proteinGrams * 4 + carbsGrams * 4 + fatGrams * 9;

      return {
        bmr,
        tdee,
        target_calories: targetCalories,
        goal: req.goal,
        daily_macros: {
          protein_grams: proteinGrams,
          carbs_grams: carbsGrams,
          fat_grams: fatGrams,
          protein_calories: proteinGrams * 4,
          carbs_calories: carbsGrams * 4,
          fat_calories: fatGrams * 9,
          protein_percentage: Math.round(((proteinGrams * 4) / macroCalories) * 100),
          carbs_percentage: Math.round(((carbsGrams * 4) / macroCalories) * 100),
          fat_percentage: Math.round(((fatGrams * 9) / macroCalories) * 100),
        },
        meals: [
          sampleMeal("Breakfast", "07:30 AM", targetCalories * 0.3, { name: "Oatmeal with whey isolate & berries", calories: 450, protein_grams: 35, carbs_grams: 60, fat_grams: 8 }),
          sampleMeal("Lunch", "12:30 PM", targetCalories * 0.35, { name: "Grilled chicken breast, jasmine rice & steamed broccoli", calories: 650, protein_grams: 55, carbs_grams: 75, fat_grams: 12 }),
          sampleMeal("Dinner", "07:00 PM", targetCalories * 0.35, { name: "Wild salmon fillet, roasted sweet potato & asparagus", calories: 550, protein_grams: 45, carbs_grams: 40, fat_grams: 18 }),
        ],
        water_intake_liters: Math.round((req.weight_kg * 0.04) * 10) / 10,
      };
    }
  );
}

export async function fetchExercises(): Promise<ExerciseProfile[]> {
  return apiFetch<ExerciseProfile[]>(
    "/api/v1/exercises/",
    { method: "GET" },
    () => [
      {
        id: "squat",
        name: "Barbell / Bodyweight Squat",
        category: "strength",
        target_muscle_groups: ["Quadriceps", "Gluteus Maximus"],
        secondary_muscles: ["Hamstrings", "Calves", "Core"],
        joint_tracking_landmarks: [23, 25, 27],
        min_angle_threshold: 90.0,
        max_angle_threshold: 160.0,
        instructions: [
          "Set feet shoulder-width apart with toes turned slightly outward.",
          "Inhale and brace core; push hips back and bend knees.",
          "Descend until hip crease is parallel with or slightly below knee crease.",
          "Drive up through the full foot, returning to standing position.",
        ],
        common_mistakes: [
          "Knees caving inward (valgus collapse)",
          "Heels lifting off the ground",
          "Rounding the lumbar spine",
        ],
        correction_cues: [
          "Drive knees outward tracking toes",
          "Keep chest elevated and eyes forward",
          "Weight evenly distributed across tripod of foot",
        ],
      },
      {
        id: "romanian_deadlift",
        name: "Romanian Deadlift",
        category: "strength",
        target_muscle_groups: ["Hamstrings", "Gluteus Maximus"],
        secondary_muscles: ["Erector Spinae", "Lats"],
        joint_tracking_landmarks: [11, 23, 25],
        min_angle_threshold: 80.0,
        max_angle_threshold: 170.0,
        instructions: [
          "Stand tall holding dumbbells or barbell against thighs.",
          "Hinge hips back while keeping knees soft and shins vertical.",
          "Lower until maximum hamstring stretch before lumbar spine flexes.",
          "Contract glutes to drive hips forward to starting position.",
        ],
        common_mistakes: ["Squatting instead of hinging", "Lumbar rounding"],
        correction_cues: ["Push wall with your hips", "Maintain chest proud"],
      },
      {
        id: "pushup",
        name: "Standard Push-Up",
        category: "hypertrophy",
        target_muscle_groups: ["Pectoralis Major", "Triceps Brachii"],
        secondary_muscles: ["Anterior Deltoid", "Core"],
        joint_tracking_landmarks: [11, 13, 15],
        min_angle_threshold: 90.0,
        max_angle_threshold: 165.0,
        instructions: [
          "High plank position with hands slightly wider than shoulders.",
          "Lower chest until elbows hit 90 degrees or chest grazes floor.",
          "Press floor away with full upper body tension.",
        ],
        common_mistakes: ["Flaring elbows 90 degrees out", "Sagging hips"],
        correction_cues: ["Arrowhead elbow geometry (45 deg)", "Squeeze glutes & core"],
      },
    ]
  );
}

export async function logWorkoutSet(payload: {
  exercise_type?: string;
  exercise?: string;
  reps: number;
  form_accuracy: number;
  duration_seconds?: number;
  athlete_weight_kg?: number;
}): Promise<QuickWorkoutLogResponse> {
  const exerciseName = payload.exercise_type || payload.exercise || "squat";
  return apiFetch<QuickWorkoutLogResponse>(
    "/api/v1/workouts/quick-log",
    {
      method: "POST",
      body: JSON.stringify({
        exercise_type: exerciseName,
        reps: payload.reps,
        form_accuracy: payload.form_accuracy,
        duration_seconds: payload.duration_seconds || 45,
      }),
    },
    () => ({
      id: "log_" + Math.random().toString(36).substring(2, 9),
      exercise: exerciseName,
      exercise_type: exerciseName,
      reps: payload.reps,
      form_accuracy: payload.form_accuracy,
      estimated_calories_burned: Math.round(payload.reps * 0.42 * 10) / 10,
      anabolic_strain_index: Math.round((payload.reps * 1.8 + payload.form_accuracy * 10) * 10) / 10,
      intensity_rating: "High",
      feedback: "Demo set with sample values, not measured from video.",
      timestamp: new Date().toLocaleTimeString(),
    })
  );
}
