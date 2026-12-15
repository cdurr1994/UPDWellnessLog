// Stable movement keys keep histories separate even when display names change.
export const rules = {
  pair: [
    "Weight per hand",
    "Enter the weight of ONE dumbbell. Lifting two 20 lb dumbbells together counts as one rep at 20 lb per hand, 40 lb combined. Volume counts both.",
  ],
  single: [
    "Total weight",
    "Enter the weight of the one object you use, even if you hold it with both hands. Count one complete movement as one rep.",
  ],
  side: [
    "Weight per side",
    "Enter one weight and the reps completed on EACH side. For 8 left and 8 right with one 20 lb bell, enter 20 and 8. Volume counts both sides. Use matching reps.",
  ],
  bar: [
    "Total with bar",
    "Add the actual bar weight and all plates on both ends. A 45 lb bar with two 25 lb plates is 95 lb. Check your bar label.",
  ],
  plates: [
    "Added plates",
    "Add the plates on both sides. Leave out the empty sled or carriage. Compare results on the same machine.",
  ],
  stack: [
    "Stack setting",
    "Enter the number beside the pin, in the units printed on the stack. Use the same machine for comparisons because pulley ratios vary.",
  ],
  reps: [
    "Repetitions",
    "Count each complete movement once. Leave body weight out.",
  ],
  hold: [
    "Hold time",
    "Log each hold as minutes and seconds. For a 45-second hold enter 0:45. Longer holds track endurance.",
  ],
  cardio: [
    "Moving time",
    "Log minutes and seconds without rest. For 15 minutes enter 15:00. A longer time measures duration, not speed.",
  ],
};
const rows = [
  [
    "dumbbell",
    "Dumbbells",
    "Two hand weights",
    "Curls, presses and raises",
    [
      [
        "curl",
        "Dumbbell curl",
        "Pull",
        "pair",
        "With arms at your sides and palms forward, bend both elbows together. Lower both weights to finish one rep.",
      ],
      [
        "dbpress",
        "Dumbbell overhead press",
        "Push",
        "pair",
        "Start with one weight at each shoulder. Press both upward and return to shoulder height.",
      ],
      [
        "goblet",
        "Goblet squat",
        "Legs",
        "single",
        "Hold one dumbbell at your chest. Sit down between your hips and stand again.",
      ],
      [
        "dbrow",
        "Single-arm row",
        "Pull",
        "side",
        "Support your free hand on a stable surface. Draw one weight toward your hip and lower. Repeat on the other side.",
      ],
      [
        "dbfloor",
        "Dumbbell floor press",
        "Push",
        "pair",
        "Lie on your back with elbows on the floor. Press both weights up and slowly lower until your upper arms reach the floor.",
      ],
      [
        "dbdead",
        "Dumbbell hip hinge",
        "Legs",
        "pair",
        "Hold a weight in each hand, knees soft. Send your hips back with weights close to your legs, then stand.",
      ],
    ],
  ],
  [
    "cable",
    "Cable station",
    "Handles on pulleys",
    "Pull or press from a cable",
    [
      [
        "pushdown",
        "Triceps pushdown",
        "Push",
        "stack",
        "Face a high pulley. Keep elbows near your sides, press the handle down and return it slowly.",
      ],
      [
        "facepull",
        "Face pull",
        "Pull",
        "stack",
        "Set a rope around eye level. Pull the ends toward either side of your face, then allow your arms to extend.",
      ],
      [
        "cabcur",
        "Cable curl",
        "Pull",
        "stack",
        "Face a low pulley. Bend your elbows to bring the handle up, then lower.",
      ],
    ],
  ],
  [
    "legpress",
    "Leg press",
    "Seat and large angled sled",
    "Push a platform away with your feet",
    [
      [
        "legpress",
        "Plate-loaded leg press",
        "Legs",
        "plates",
        "Sit with your back supported and feet on the sled. Press the platform away, keeping your knees soft, and return under control.",
      ],
    ],
  ],
  [
    "treadmill",
    "Treadmill",
    "Moving belt and console",
    "Walk or run on a belt",
    [
      [
        "walk",
        "Treadmill walk",
        "Cardio",
        "cardio",
        "Walk at your chosen pace. Record the time you spent walking.",
      ],
      [
        "run",
        "Treadmill run",
        "Cardio",
        "cardio",
        "Run at a steady, comfortable speed. Record the running portion only.",
      ],
    ],
  ],
  [
    "kettlebell",
    "Kettlebell",
    "Round weight with a handle",
    "Squat, hinge or row",
    [
      [
        "kbsquat",
        "Kettlebell squat",
        "Legs",
        "single",
        "Hold one bell by its handle at chest height. Sit down, then stand tall.",
      ],
      [
        "kbdead",
        "Kettlebell deadlift",
        "Legs",
        "single",
        "Center a bell between your feet. Hinge at the hips, take the handle in both hands and stand, then reverse.",
      ],
      [
        "kbrow",
        "Kettlebell row",
        "Pull",
        "side",
        "Support your free hand, pull the bell up to your ribs and lower it. Work both sides.",
      ],
    ],
  ],
  [
    "body",
    "No equipment",
    "Body weight only",
    "Squat, push or hold a plank",
    [
      [
        "squat",
        "Bodyweight squat",
        "Legs",
        "reps",
        "Reach your hips back and bend your knees, then stand. One return to standing is one rep.",
      ],
      [
        "push",
        "Push-up",
        "Push",
        "reps",
        "From a straight-arm plank, bend both elbows to lower your chest, then press up.",
      ],
      [
        "plank",
        "Forearm plank",
        "Core",
        "hold",
        "Rest on forearms and toes. Keep your trunk in a straight line and breathe throughout the hold.",
      ],
      [
        "bridge",
        "Glute bridge",
        "Legs",
        "reps",
        "Lie on your back with knees bent. Raise your hips, pause, then lower.",
      ],
      [
        "deadbug",
        "Dead bug",
        "Core",
        "reps",
        "Lie on your back with knees lifted. Extend the opposite arm and leg and return. Alternate sides and count each extension.",
      ],
      [
        "outside",
        "Outdoor walk",
        "Cardio",
        "cardio",
        "Walk at a sustainable pace. Record the moving time for your walk.",
      ],
    ],
  ],
  [
    "barbell",
    "Barbell",
    "Long bar and plates",
    "Lift or pull a loaded bar",
    [
      [
        "barrow",
        "Bent-over row",
        "Pull",
        "bar",
        "Hinge forward with knees slightly bent. Pull the bar toward your abdomen, then lower it.",
      ],
      [
        "barcurl",
        "Barbell curl",
        "Pull",
        "bar",
        "Hold the bar palms up with elbows near your sides. Curl it upward and return.",
      ],
      [
        "barrdl",
        "Romanian deadlift",
        "Legs",
        "bar",
        "From standing, soften your knees and move your hips back, keeping the bar close. Return to standing.",
      ],
    ],
  ],
  [
    "bench",
    "Adjustable bench",
    "Padded seat with backrest",
    "Supported step or elevated push-up",
    [
      [
        "incline",
        "Incline push-up",
        "Push",
        "reps",
        "Place your hands on a stable flat bench. Lower your chest toward the edge, then press away.",
      ],
      [
        "benchleg",
        "Bench sit-to-stand",
        "Legs",
        "reps",
        "From a seated position on a stable bench, stand up fully and sit down under control.",
      ],
    ],
  ],
  [
    "lat",
    "Lat pulldown",
    "Overhead bar and thigh pad",
    "Pull down toward your chest",
    [
      [
        "lat",
        "Lat pulldown",
        "Pull",
        "stack",
        "Sit under the thigh pad. Draw the bar toward your upper chest, then let your arms extend slowly.",
      ],
    ],
  ],
  [
    "press",
    "Chest press",
    "Seat with handles at chest height",
    "Push handles forward",
    [
      [
        "press",
        "Seated chest press",
        "Push",
        "stack",
        "Adjust the seat so handles line up with your chest. Press forward and return to the start.",
      ],
    ],
  ],
  [
    "row",
    "Seated row",
    "Low handle and footrests",
    "Pull handles toward your waist",
    [
      [
        "row",
        "Seated cable row",
        "Pull",
        "stack",
        "Sit upright with feet braced. Draw the handle toward your lower ribs, then release slowly.",
      ],
    ],
  ],
  [
    "extension",
    "Leg extension",
    "Roller across front of ankles",
    "Straighten knees against a pad",
    [
      [
        "extend",
        "Leg extension",
        "Legs",
        "stack",
        "Align your knees with the pivot. Lift the roller by straightening both knees, then lower it.",
      ],
    ],
  ],
  [
    "curl",
    "Leg curl",
    "Roller behind ankles",
    "Bend knees toward your hips",
    [
      [
        "legcurl",
        "Lying leg curl",
        "Legs",
        "stack",
        "Lie face down with the roller above your heels. Bend your knees to draw the roller toward you, then lower.",
      ],
    ],
  ],
  [
    "bike",
    "Stationary bike",
    "Saddle and pedals",
    "Pedal in place",
    [
      [
        "bike",
        "Indoor cycling",
        "Cardio",
        "cardio",
        "Set the saddle to a comfortable height and pedal at your own cadence. Record time in motion.",
      ],
    ],
  ],
  [
    "rower",
    "Rowing machine",
    "Sliding seat and flywheel",
    "Drive with legs and pull a handle",
    [
      [
        "rower",
        "Indoor rowing",
        "Cardio",
        "cardio",
        "Push with your legs, open your hips, then pull the handle toward your ribs. Reverse to return.",
      ],
    ],
  ],
  [
    "elliptical",
    "Elliptical",
    "Long pedals and moving arms",
    "Glide in a standing stride",
    [
      [
        "ellip",
        "Elliptical stride",
        "Cardio",
        "cardio",
        "Keep feet on the pedals and glide in a continuous stride. Use the handles for support.",
      ],
    ],
  ],
  [
    "stairs",
    "Stair climber",
    "Rotating staircase",
    "Climb moving steps",
    [
      [
        "stair",
        "Stair climb",
        "Cardio",
        "cardio",
        "Take steady steps with your feet centered on the treads. Record the climbing time.",
      ],
    ],
  ],
  [
    "rack",
    "Squat rack",
    "Uprights and bar supports",
    "Squat with a bar across your back",
    [
      [
        "rack",
        "Barbell back squat",
        "Legs",
        "bar",
        "Set the rack safeties first. With the bar across your upper back, bend hips and knees, then stand.",
      ],
    ],
  ],
  [
    "smith",
    "Smith machine",
    "Bar attached to guide rails",
    "Move a bar on rails",
    [
      [
        "smith",
        "Smith machine squat",
        "Legs",
        "plates",
        "Set the safety stops. With the guided bar across your upper back, squat and stand. Log only added plates.",
      ],
    ],
  ],
  [
    "bands",
    "Resistance bands",
    "Flexible loops",
    "Stretch a band apart",
    [
      [
        "band",
        "Band pull-apart",
        "Pull",
        "reps",
        "Hold a band in front of your chest. Pull your hands apart, then return slowly. Compare with the same band.",
      ],
    ],
  ],
  [
    "pullup",
    "Pull-up station",
    "High bar and arm supports",
    "Hang and pull or lift your knees",
    [
      [
        "pullup",
        "Pull-up",
        "Pull",
        "reps",
        "From the overhead bar, pull your body up until your chin clears the bar, then lower.",
      ],
      [
        "raise",
        "Supported knee raise",
        "Core",
        "reps",
        "Rest on the arm pads, lift both knees toward your chest, then lower without swinging.",
      ],
    ],
  ],
  [
    "ball",
    "Medicine ball",
    "Weighted ball",
    "Hold at chest or rotate",
    [
      [
        "ball",
        "Seated ball rotation",
        "Core",
        "single",
        "Sit with feet planted, holding the ball at your chest. Turn left, center, right and center for one rep.",
      ],
    ],
  ],
  [
    "shoulder",
    "Shoulder press",
    "Seat and overhead handles",
    "Push handles overhead",
    [
      [
        "shoulder",
        "Machine shoulder press",
        "Push",
        "stack",
        "Set the handles just above shoulder height. Press up, then return slowly.",
      ],
    ],
  ],
  [
    "fly",
    "Pec deck",
    "Two swinging arms",
    "Bring your arms together",
    [
      [
        "fly",
        "Machine chest fly",
        "Push",
        "stack",
        "Sit with your back supported. Bring the arms together in front of your chest and return slowly.",
      ],
    ],
  ],
];
export const machines = rows.map(([id, name, look, action, list]) => ({
  id,
  name,
  look,
  action,
  items: list.map(([key, name, group, mode, how]) => ({
    key,
    name,
    group,
    mode,
    how,
    id,
  })),
}));
export const movements = machines.flatMap((m) => m.items);
export const move = (key) => movements.find((x) => x.key === key);
export const machine = (id) => machines.find((m) => m.id === id);
export const timed = (m) => ["cardio", "hold"].includes(m.mode);
export const weighted = (m) => !timed(m) && m.mode !== "reps";
export const factor = (m) => (["pair", "side"].includes(m.mode) ? 2 : 1);
export const convert = (n, from, to) =>
  from === to ? n : from === "lb" ? n * 0.45359237 : n / 0.45359237;
export const volume = (m, set, u) =>
  weighted(m) ? convert(+set.w, set.u, u) * set.n * factor(m) : 0;
export const groups = ["Push", "Pull", "Legs", "Core", "Cardio"];
export function build(ids, focus, count, variation = 0) {
  const available = movements.filter(
    (m) => ids.includes(m.id) && (focus === "Full body" || focus === m.group),
  );
  const order =
    focus === "Full body"
      ? ["Legs", "Push", "Pull", "Core", "Cardio"]
      : [focus];
  const buckets = order.map((g) => {
    const a = available
      .filter((m) => m.group === g)
      .sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
    return a.length
      ? a.slice(variation % a.length).concat(a.slice(0, variation % a.length))
      : a;
  });
  const chosen = [];
  while (chosen.length < Math.min(count, available.length)) {
    let candidates = buckets.filter((b) => b.length);
    if (!candidates.length) break;
    for (const b of candidates) {
      if (chosen.length === count) break;
      const i = b.findIndex((m) => !chosen.some((x) => x.id === m.id));
      chosen.push(b.splice(Math.max(i, 0), 1)[0]);
    }
  }
  return chosen;
}
