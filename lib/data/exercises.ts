import { ExerciseDef } from "../types";

function ex(
  id: string,
  name: string,
  muscle: string,
  equipment: "gym" | "home" | "both",
  met: number,
  type: "strength" | "cardio" | "mobility" | "core",
  variations: { beginner: string; intermediate: string; advanced: string },
  contraindications: string[] = []
): ExerciseDef {
  return {
    id,
    name,
    muscle,
    equipment,
    met,
    type,
    variations,
    contraindications,
    ytQuery: `${name} proper form tutorial`,
    guideUrl: `https://musclewiki.com/search?q=${encodeURIComponent(name)}`,
  };
}

export const EXERCISES: ExerciseDef[] = [
  // ---- Push ----
  ex("pushup", "Push-Up", "Chest / Triceps", "home", 6, "strength", {
    beginner: "Incline or knee push-ups",
    intermediate: "Standard push-ups",
    advanced: "Deficit or weighted push-ups",
  }, ["shoulder", "wrist"]),
  ex("bench-press", "Barbell Bench Press", "Chest", "gym", 6, "strength", {
    beginner: "Empty bar or dumbbell press, focus on form",
    intermediate: "Moderate load, 3s controlled lowering",
    advanced: "Heavier sets with pause reps",
  }, ["shoulder"]),
  ex("db-shoulder-press", "Dumbbell Shoulder Press", "Shoulders", "gym", 5, "strength", {
    beginner: "Seated with light dumbbells",
    intermediate: "Standing press",
    advanced: "Single-arm or push press",
  }, ["shoulder"]),
  ex("pike-pushup", "Pike Push-Up", "Shoulders", "home", 6, "strength", {
    beginner: "Hands elevated pike push-up",
    intermediate: "Standard pike push-up",
    advanced: "Feet-elevated pike push-up",
  }, ["shoulder", "wrist"]),
  ex("incline-db-press", "Incline Dumbbell Press", "Upper chest", "gym", 6, "strength", {
    beginner: "Light dumbbells, 30° incline",
    intermediate: "Moderate load",
    advanced: "Slow eccentric + heavier load",
  }, ["shoulder"]),
  ex("tricep-dips", "Bench Tricep Dips", "Triceps", "both", 5, "strength", {
    beginner: "Bent-knee dips",
    intermediate: "Straight-leg dips",
    advanced: "Weighted or ring dips",
  }, ["shoulder", "elbow"]),
  ex("lateral-raise", "Dumbbell Lateral Raise", "Side delts", "gym", 4, "strength", {
    beginner: "Very light, partial range",
    intermediate: "Full range, controlled",
    advanced: "Drop sets",
  }, ["shoulder"]),

  // ---- Pull ----
  ex("pullup", "Pull-Up", "Back / Biceps", "both", 8, "strength", {
    beginner: "Band-assisted or negatives",
    intermediate: "Strict bodyweight pull-ups",
    advanced: "Weighted pull-ups",
  }, ["shoulder", "elbow"]),
  ex("lat-pulldown", "Lat Pulldown", "Back", "gym", 5, "strength", {
    beginner: "Light weight, full stretch",
    intermediate: "Moderate load",
    advanced: "Heavy with slow negatives",
  }),
  ex("db-row", "One-Arm Dumbbell Row", "Back", "gym", 6, "strength", {
    beginner: "Light dumbbell, bench support",
    intermediate: "Moderate load",
    advanced: "Heavy rows with pause",
  }, ["lower back"]),
  ex("inverted-row", "Inverted Row (Table/Bar)", "Back", "home", 6, "strength", {
    beginner: "Higher bar, bent knees",
    intermediate: "Horizontal body",
    advanced: "Feet elevated",
  }),
  ex("bicep-curl", "Dumbbell Bicep Curl", "Biceps", "gym", 4, "strength", {
    beginner: "Alternating light curls",
    intermediate: "Both arms, controlled tempo",
    advanced: "21s or drop sets",
  }, ["elbow"]),
  ex("band-pull-apart", "Resistance Band Pull-Apart", "Rear delts", "home", 3.5, "strength", {
    beginner: "Light band, 12 reps",
    intermediate: "Medium band",
    advanced: "Heavy band, pause at end range",
  }),

  // ---- Legs ----
  ex("squat", "Barbell Back Squat", "Quads / Glutes", "gym", 6, "strength", {
    beginner: "Goblet squat with light dumbbell",
    intermediate: "Barbell squat, moderate load",
    advanced: "Heavy squat with pause reps",
  }, ["knee", "lower back"]),
  ex("bw-squat", "Bodyweight Squat", "Quads / Glutes", "home", 5, "strength", {
    beginner: "Box squats",
    intermediate: "Full-depth squats",
    advanced: "Jump squats or pistol progressions",
  }, ["knee"]),
  ex("romanian-dl", "Romanian Deadlift", "Hamstrings / Glutes", "gym", 6, "strength", {
    beginner: "Dumbbell RDL, light",
    intermediate: "Barbell RDL",
    advanced: "Heavier loads, 3s eccentric",
  }, ["lower back"]),
  ex("lunge", "Walking Lunge", "Quads / Glutes", "both", 6, "strength", {
    beginner: "Static split squats holding support",
    intermediate: "Bodyweight walking lunges",
    advanced: "Dumbbell walking lunges",
  }, ["knee"]),
  ex("glute-bridge", "Glute Bridge", "Glutes", "home", 4, "strength", {
    beginner: "Bodyweight bridges",
    intermediate: "Single-leg bridges",
    advanced: "Weighted hip thrusts",
  }),
  ex("leg-press", "Leg Press", "Quads / Glutes", "gym", 5.5, "strength", {
    beginner: "Light sled, full control",
    intermediate: "Moderate load",
    advanced: "Heavy + single-leg sets",
  }, ["knee"]),
  ex("calf-raise", "Standing Calf Raise", "Calves", "both", 4, "strength", {
    beginner: "Both legs, bodyweight",
    intermediate: "Single leg",
    advanced: "Weighted, slow tempo",
  }),

  // ---- Core ----
  ex("plank", "Plank", "Core", "home", 4, "core", {
    beginner: "Knee plank, 20–30s",
    intermediate: "Full plank, 45–60s",
    advanced: "Weighted or long-lever plank",
  }, ["shoulder"]),
  ex("dead-bug", "Dead Bug", "Core", "home", 3.5, "core", {
    beginner: "Arms or legs only",
    intermediate: "Opposite arm-leg",
    advanced: "With band resistance",
  }),
  ex("russian-twist", "Russian Twist", "Obliques", "both", 4.5, "core", {
    beginner: "Feet on floor, no weight",
    intermediate: "Feet raised",
    advanced: "With dumbbell or plate",
  }, ["lower back"]),
  ex("hanging-knee-raise", "Hanging Knee Raise", "Lower abs", "gym", 5, "core", {
    beginner: "Lying leg raises instead",
    intermediate: "Hanging knee raises",
    advanced: "Hanging straight-leg raises",
  }, ["shoulder"]),
  ex("bird-dog", "Bird Dog", "Core / Lower back", "home", 3, "core", {
    beginner: "Short holds",
    intermediate: "3s holds each rep",
    advanced: "With resistance band",
  }),

  // ---- Cardio ----
  ex("brisk-walk", "Brisk Walking", "Full body", "home", 4.3, "cardio", {
    beginner: "20 min easy pace",
    intermediate: "30 min brisk pace",
    advanced: "45 min with inclines",
  }),
  ex("jog", "Jogging / Running", "Full body", "home", 8, "cardio", {
    beginner: "Walk-jog intervals",
    intermediate: "Steady 25–30 min jog",
    advanced: "Tempo runs or intervals",
  }, ["knee", "ankle"]),
  ex("cycling", "Cycling (Stationary or Road)", "Legs", "both", 7, "cardio", {
    beginner: "Light resistance, 20 min",
    intermediate: "Moderate effort, 30 min",
    advanced: "Interval sprints",
  }),
  ex("jump-rope", "Jump Rope", "Full body", "home", 11, "cardio", {
    beginner: "30s on / 30s off",
    intermediate: "Continuous 1-min rounds",
    advanced: "Double-unders",
  }, ["knee", "ankle"]),
  ex("rowing", "Rowing Machine", "Full body", "gym", 7, "cardio", {
    beginner: "Easy pace, 10–15 min",
    intermediate: "Steady 20 min",
    advanced: "500m repeats",
  }, ["lower back"]),
  ex("burpees", "Burpees", "Full body", "home", 9, "cardio", {
    beginner: "Step-back burpees, no push-up",
    intermediate: "Standard burpees",
    advanced: "Burpee + tuck jump",
  }, ["knee", "wrist", "shoulder"]),
  ex("elliptical", "Elliptical Trainer", "Full body", "gym", 5.5, "cardio", {
    beginner: "Light resistance 20 min",
    intermediate: "Moderate 30 min",
    advanced: "Hill intervals",
  }),
  ex("stair-climb", "Stair Climbing", "Legs", "both", 8, "cardio", {
    beginner: "5 min slow",
    intermediate: "10–15 min steady",
    advanced: "Two-at-a-time intervals",
  }, ["knee"]),

  // ---- Mobility / recovery ----
  ex("yoga-flow", "Gentle Yoga Flow", "Full body", "home", 3, "mobility", {
    beginner: "Follow-along beginner flow",
    intermediate: "Sun salutations x10",
    advanced: "60-min vinyasa",
  }),
  ex("hip-stretch", "Hip Flexor & Pigeon Stretch", "Hips", "home", 2.5, "mobility", {
    beginner: "30s per side",
    intermediate: "60s per side",
    advanced: "90s with deeper range",
  }),
  ex("foam-roll", "Foam Rolling (Full Body)", "Recovery", "both", 3, "mobility", {
    beginner: "Light pressure, 5 min",
    intermediate: "10 min full body",
    advanced: "Targeted trigger-point work",
  }),
  ex("cat-cow", "Cat-Cow & Thoracic Mobility", "Spine", "home", 2.5, "mobility", {
    beginner: "8 slow reps",
    intermediate: "12 reps + thread-the-needle",
    advanced: "Add deep squat holds",
  }),
];

export function exerciseSearchUrl(def: ExerciseDef): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(def.ytQuery)}`;
}
