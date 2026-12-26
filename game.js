(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const levelEl = document.getElementById("levelVal");
  const scoreEl = document.getElementById("scoreVal");
  const timerEl = document.getElementById("timerVal");
  const j1Btn = document.getElementById("j1Btn");
  const j2Btn = document.getElementById("j2Btn");
  const j3Btn = document.getElementById("j3Btn");
  const j4Btn = document.getElementById("j4Btn");
  const boostBtn = document.getElementById("boostBtn");
  const continueBtn = document.getElementById("continueBtn");
  const lvl1Btn = document.getElementById("lvl1Btn");
  const nextLevelBtn = document.getElementById("nextLevelBtn");
  const nextLevel3Btn = document.getElementById("nextLevel3Btn");
  const nextLevel4Btn = document.getElementById("nextLevel4Btn");
  const nextLevel5Btn = document.getElementById("nextLevel5Btn");
  const nextLevel6Btn = document.getElementById("nextLevel6Btn");
  const restartBtn = document.getElementById("restartBtn");

  const W = canvas.width;
  const H = canvas.height;
  const FINISH_X = 880;
  const NOSE_OFFSET = 22;

  // Game state
  let level = 1;
  let level2Unlocked = false;
  let level3Unlocked = false;
  let level4Unlocked = false;
  let level5Unlocked = false;
  let level6Unlocked = false;
  let score = 0;
  let elapsed = 0;
  let lastTime = 0;
  let raceState = "running"; // "running" | "decision_j1" | "decision_j2" | "won" | "lost" | "tie"
  let winnerText = "";
  let boostUsed = false;
  let boostTimer = 0;
  let wasBlockedThisRace = false;
  const switchAnim = { 1: 0, 2: 0, 3: 0, 4: 0 };

  // Junction states for Blue track: "short" or "long"
  let j1Mode = "short";
  let j2Mode = "long";
  let j3Mode = "short";
  let j4Mode = "long";

  // Track geometry helpers
  // Blue track:
  // Start (60, 175) -> J1 (210, 175)
  //   J1 short: (210, 175) -> (320, 175) -> (430, 175)
  //   J1 long:  (210, 175) -> (260, 90) -> (380, 90) -> (430, 175)
  // Middle: (430, 175) -> J2 (500, 175)
  //   J2 short: (500, 175) -> (610, 175) -> (720, 175)
  //   J2 long:  (500, 175) -> (550, 90) -> (670, 90) -> (720, 175)
  // End: (720, 175) -> (880, 235) [converges to shared finish stripe]

  const blueSegmentsL1 = {
    start: [{ x: 60, y: 175 }, { x: 210, y: 175 }],
    j1Short: [{ x: 210, y: 175 }, { x: 430, y: 175 }],
    j1Long: [
      { x: 210, y: 175 },
      { x: 260, y: 85 },
      { x: 380, y: 85 },
      { x: 430, y: 175 }
    ],
    mid1: [{ x: 430, y: 175 }, { x: 500, y: 175 }],
    j2Short: [{ x: 500, y: 175 }, { x: 720, y: 175 }],
    j2Long: [
      { x: 500, y: 175 },
      { x: 550, y: 85 },
      { x: 670, y: 85 },
      { x: 720, y: 175 }
    ],
    end: [{ x: 720, y: 175 }, { x: 880, y: 235 }]
  };

  // Level 2: 3 turnouts across the track
  const blueSegmentsL2 = {
    start: [{ x: 60, y: 175 }, { x: 140, y: 175 }],
    j1Short: [{ x: 140, y: 175 }, { x: 310, y: 175 }],
    j1Long: [
      { x: 140, y: 175 },
      { x: 180, y: 85 },
      { x: 270, y: 85 },
      { x: 310, y: 175 }
    ],
    mid1: [{ x: 310, y: 175 }, { x: 360, y: 175 }],
    j2Short: [{ x: 360, y: 175 }, { x: 530, y: 175 }],
    j2Long: [
      { x: 360, y: 175 },
      { x: 400, y: 85 },
      { x: 490, y: 85 },
      { x: 530, y: 175 }
    ],
    mid2: [{ x: 530, y: 175 }, { x: 580, y: 175 }],
    j3Short: [{ x: 580, y: 175 }, { x: 750, y: 175 }],
    j3Long: [
      { x: 580, y: 175 },
      { x: 620, y: 85 },
      { x: 710, y: 85 },
      { x: 750, y: 175 }
    ],
    end: [{ x: 750, y: 175 }, { x: 880, y: 235 }]
  };

  // Level 4: 4 turnouts across the track (J2 & J4 linked by cable)
  const blueSegmentsL4 = {
    start: [{ x: 60, y: 175 }, { x: 120, y: 175 }],
    j1Short: [{ x: 120, y: 175 }, { x: 250, y: 175 }],
    j1Long: [
      { x: 120, y: 175 },
      { x: 150, y: 85 },
      { x: 220, y: 85 },
      { x: 250, y: 175 }
    ],
    mid1: [{ x: 250, y: 175 }, { x: 290, y: 175 }],
    j2Short: [{ x: 290, y: 175 }, { x: 420, y: 175 }],
    j2Long: [
      { x: 290, y: 175 },
      { x: 320, y: 85 },
      { x: 390, y: 85 },
      { x: 420, y: 175 }
    ],
    mid2: [{ x: 420, y: 175 }, { x: 460, y: 175 }],
    j3Short: [{ x: 460, y: 175 }, { x: 590, y: 175 }],
    j3Long: [
      { x: 460, y: 175 },
      { x: 490, y: 85 },
      { x: 560, y: 85 },
      { x: 590, y: 175 }
    ],
    mid3: [{ x: 590, y: 175 }, { x: 630, y: 175 }],
    j4Short: [{ x: 630, y: 175 }, { x: 760, y: 175 }],
    j4Long: [
      { x: 630, y: 175 },
      { x: 660, y: 85 },
      { x: 730, y: 85 },
      { x: 760, y: 175 }
    ],
    end: [{ x: 760, y: 175 }, { x: 880, y: 235 }]
  };

  // Level 6: Curved railway tracks with multiple route options (4 turnouts)
  const blueSegmentsL6 = {
    start: [{ x: 60, y: 200 }, { x: 100, y: 185 }, { x: 140, y: 175 }],
    j1Short: [{ x: 140, y: 175 }, { x: 200, y: 155 }, { x: 260, y: 165 }],
    j1Long: [
      { x: 140, y: 175 },
      { x: 165, y: 105 },
      { x: 210, y: 80 },
      { x: 245, y: 110 },
      { x: 260, y: 165 }
    ],
    mid1: [{ x: 260, y: 165 }, { x: 300, y: 175 }],
    j2Short: [{ x: 300, y: 175 }, { x: 365, y: 195 }, { x: 430, y: 185 }],
    j2Long: [
      { x: 300, y: 175 },
      { x: 330, y: 105 },
      { x: 380, y: 90 },
      { x: 415, y: 120 },
      { x: 430, y: 185 }
    ],
    mid2: [{ x: 430, y: 185 }, { x: 470, y: 180 }],
    j3Short: [{ x: 470, y: 180 }, { x: 535, y: 160 }, { x: 600, y: 170 }],
    j3Long: [
      { x: 470, y: 180 },
      { x: 500, y: 100 },
      { x: 555, y: 85 },
      { x: 590, y: 115 },
      { x: 600, y: 170 }
    ],
    mid3: [{ x: 600, y: 170 }, { x: 640, y: 175 }],
    j4Short: [{ x: 640, y: 175 }, { x: 705, y: 195 }, { x: 770, y: 190 }],
    j4Long: [
      { x: 640, y: 175 },
      { x: 670, y: 105 },
      { x: 725, y: 95 },
      { x: 755, y: 125 },
      { x: 770, y: 190 }
    ],
    end: [{ x: 770, y: 190 }, { x: 825, y: 210 }, { x: 880, y: 235 }]
  };

  function getSegments() {
    if (level === 1) return blueSegmentsL1;
    if (level === 6) return blueSegmentsL6;
    if (level >= 4) return blueSegmentsL4;
    return blueSegmentsL2;
  }

  // Red rival track:
  // Start (60, 340) -> (260, 340) -> (450, 390) -> (680, 340) -> (880, 265) [shared finish stripe]
  const redPath = [
    { x: 60, y: 340 },
    { x: 260, y: 340 },
    { x: 450, y: 390 },
    { x: 680, y: 340 },
    { x: 880, y: 265 }
  ];

  function getJunctionPositions() {
    if (level === 1) {
      return [
        { x: 210, y: 175, label: "J1" },
        { x: 500, y: 175, label: "J2" }
      ];
    }
    if (level === 6) {
      return [
        { x: 140, y: 175, label: "J1" },
        { x: 300, y: 175, label: "J2" },
        { x: 470, y: 180, label: "J3" },
        { x: 640, y: 175, label: "J4" }
      ];
    }
    if (level >= 4) {
      return [
        { x: 120, y: 175, label: "J1" },
        { x: 290, y: 175, label: "J2" },
        { x: 460, y: 175, label: "J3" },
        { x: 630, y: 175, label: "J4" }
      ];
    }
    return [
      { x: 140, y: 175, label: "J1" },
      { x: 360, y: 175, label: "J2" },
      { x: 580, y: 175, label: "J3" }
    ];
  }

  function dist(a, b) {
    return Math.hypot(b.x - a.x, b.y - a.y);
  }

  function pathLength(pts) {
    let len = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      len += dist(pts[i], pts[i + 1]);
    }
    return len;
  }

  function samplePath(pts, d) {
    let remaining = d;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const segLen = dist(a, b);
      if (remaining <= segLen || i === pts.length - 2) {
        const t = segLen === 0 ? 0 : Math.min(1, Math.max(0, remaining / segLen));
        return {
          x: a.x + (b.x - a.x) * t,
          y: a.y + (b.y - a.y) * t,
          angle: Math.atan2(b.y - a.y, b.x - a.x)
        };
      }
      remaining -= segLen;
    }
    const last = pts[pts.length - 1];
    return { x: last.x, y: last.y, angle: 0 };
  }

  function buildBluePath() {
    const seg = getSegments();
    const pts = [...seg.start];
    const j1Pts = j1Mode === "short" ? seg.j1Short : seg.j1Long;
    const j2Pts = j2Mode === "short" ? seg.j2Short : seg.j2Long;
    pts.push(...j1Pts.slice(1));
    pts.push(...seg.mid1.slice(1));
    pts.push(...j2Pts.slice(1));
    if (level >= 2) {
      const j3Pts = j3Mode === "short" ? seg.j3Short : seg.j3Long;
      pts.push(...seg.mid2.slice(1));
      pts.push(...j3Pts.slice(1));
    }
    if (level === 6) {
      return [
        { x: 140, y: 175, label: "J1" },
        { x: 300, y: 175, label: "J2" },
        { x: 470, y: 180, label: "J3" },
        { x: 640, y: 175, label: "J4" }
      ];
    }
    if (level >= 4) {
      const j4Pts = j4Mode === "short" ? seg.j4Short : seg.j4Long;
      pts.push(...seg.mid3.slice(1));
      pts.push(...j4Pts.slice(1));
    }
    pts.push(...seg.end.slice(1));
    return pts;
  }

  // Level 1 railway signals: cycle between GREEN and RED
  function getLevel1SignalInfo(index) {
    // Staggered 4.0s cycle: 2.5s GREEN, 1.5s RED
    const phase = (elapsed + index * 2.0) % 4.0;
    const state = phase < 2.5 ? "green" : "red";
    const countdown = state === "green" ? 2.5 - phase : 4.0 - phase;
    return { state, countdown };
  }

  function getLevel1SignalState(index) {
    return getLevel1SignalInfo(index).state;
  }

  // Maintenance carts for Level 3+ (placed on separate shortcuts, staggered cycles)
  function getMaintenanceCarts() {
    if (level < 3) return [];
    const seg = getSegments();
    // Staggered ping-pong cycles (0..1..0) on j1Short and j3Short; longer rails stay clear
    const t1 = Math.abs(((elapsed * 0.45) % 2) - 1);
    const t2 = Math.abs((((elapsed * 0.45) + 1) % 2) - 1);

    const p1 = samplePath(seg.j1Short, t1 * pathLength(seg.j1Short));
    const p2 = samplePath(seg.j3Short, t2 * pathLength(seg.j3Short));
    return [
      { x: p1.x, y: p1.y, angle: p1.angle },
      { x: p2.x, y: p2.y, angle: p2.angle }
    ];
  }

  // Train state
  const blueTrain = {
    dist: 0,
    speed: 145, // px/sec
    smoothAngle: 0,
    lockedJ1: false,
    lockedJ2: false,
    lockedJ3: false,
    lockedJ4: false,
    activeJ1: "short",
    activeJ2: "long",
    activeJ3: "short",
    activeJ4: "long"
  };

  const redTrain = {
    dist: 0,
    speed: 142,
    smoothAngle: 0
  };

  function lerpAngle(a, b, t) {
    let diff = b - a;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * Math.min(1, t);
  }

  function resetRace() {
    elapsed = 0;
    raceState = "running";
    winnerText = "";

    blueTrain.speed = level === 1 ? 145 : level === 2 ? 175 : level === 3 ? 205 : level === 4 ? 225 : level === 5 ? 240 : 250;
    blueTrain.dist = 0;
    blueTrain.lockedJ1 = false;
    blueTrain.lockedJ2 = false;
    blueTrain.lockedJ3 = false;
    blueTrain.lockedJ4 = false;
    blueTrain.activeJ1 = j1Mode;
    blueTrain.activeJ2 = j2Mode;
    blueTrain.activeJ3 = j3Mode;
    blueTrain.activeJ4 = j4Mode;
    boostUsed = false;
    boostTimer = 0;
    wasBlockedThisRace = false;
    boostBtn.disabled = false;
    boostBtn.textContent = "Boost (3s)";

    redTrain.dist = 0;
    // Tune rival speed right between Blue's all-short and all-long routes
    const seg = getSegments();
    let baseLen = pathLength(seg.start) + pathLength(seg.mid1) + pathLength(seg.end);
    let shortTotal = baseLen + pathLength(seg.j1Short) + pathLength(seg.j2Short);
    let longTotal = baseLen + pathLength(seg.j1Long) + pathLength(seg.j2Long);
    if (level >= 2) {
      baseLen += pathLength(seg.mid2);
      shortTotal += pathLength(seg.mid2) + pathLength(seg.j3Short);
      longTotal += pathLength(seg.mid2) + pathLength(seg.j3Long);
    }
    if (level === 6) {
      return [
        { x: 140, y: 175, label: "J1" },
        { x: 300, y: 175, label: "J2" },
        { x: 470, y: 180, label: "J3" },
        { x: 640, y: 175, label: "J4" }
      ];
    }
    if (level >= 4) {
      baseLen += pathLength(seg.mid3);
      shortTotal += pathLength(seg.mid3) + pathLength(seg.j4Short);
      longTotal += pathLength(seg.mid3) + pathLength(seg.j4Long);
    }
    const avgBlueTime = ((shortTotal + longTotal) / 2) / blueTrain.speed;
    const levelFactor = level === 1 ? 1.0 : level === 2 ? 0.96 : level === 3 ? 0.92 : level === 4 ? 0.90 : level === 5 ? 0.88 : 0.87;
    redTrain.speed = pathLength(redPath) / (avgBlueTime * levelFactor);

    levelEl.textContent = level;
    j3Btn.style.display = level >= 2 ? "inline-block" : "none";
    j4Btn.style.display = level >= 4 ? "inline-block" : "none";
    continueBtn.style.display = "none";
    lvl1Btn.style.display = level >= 2 ? "inline-block" : "none";
    nextLevelBtn.style.display = level !== 2 && level2Unlocked ? "inline-block" : "none";
    nextLevel3Btn.style.display = level !== 3 && level3Unlocked ? "inline-block" : "none";
    nextLevel4Btn.style.display = level !== 4 && level4Unlocked ? "inline-block" : "none";
    nextLevel5Btn.style.display = level !== 5 && level5Unlocked ? "inline-block" : "none";
    nextLevel6Btn.style.display = level !== 6 && level6Unlocked ? "inline-block" : "none";
    timerEl.textContent = "0.0s";
  }

  function updateButtons() {
    j1Btn.textContent = `J1: ${j1Mode.toUpperCase()}`;
    j2Btn.textContent = `J2: ${j2Mode.toUpperCase()}`;
    j3Btn.textContent = `J3: ${j3Mode.toUpperCase()}`;
    j4Btn.textContent = `J4: ${j4Mode.toUpperCase()}`;
  }

  function toggleJ1() {
    if (raceState === "won" || raceState === "lost") return;
    j1Mode = j1Mode === "short" ? "long" : "short";
    if (!blueTrain.lockedJ1) {
      blueTrain.activeJ1 = j1Mode;
    }
    updateButtons();
  }

  function toggleJ2() {
    if (raceState === "won" || raceState === "lost" || raceState === "tie") return;
    j2Mode = j2Mode === "short" ? "long" : "short";
    if (!blueTrain.lockedJ2) {
      blueTrain.activeJ2 = j2Mode;
    }
    if (level === 6) {
      return [
        { x: 140, y: 175, label: "J1" },
        { x: 300, y: 175, label: "J2" },
        { x: 470, y: 180, label: "J3" },
        { x: 640, y: 175, label: "J4" }
      ];
    }
    if (level >= 4) {
      j4Mode = j2Mode === "short" ? "long" : "short";
      if (!blueTrain.lockedJ4) {
        blueTrain.activeJ4 = j4Mode;
      }
    }
    updateButtons();
  }

  function toggleJ3() {
    if (level < 2 || raceState === "won" || raceState === "lost" || raceState === "tie") return;
    j3Mode = j3Mode === "short" ? "long" : "short";
    if (!blueTrain.lockedJ3) {
      blueTrain.activeJ3 = j3Mode;
    }
    updateButtons();
  }

  function toggleJ4() {
    if (level < 4 || raceState === "won" || raceState === "lost" || raceState === "tie") return;
    j4Mode = j4Mode === "short" ? "long" : "short";
    if (!blueTrain.lockedJ4) {
      blueTrain.activeJ4 = j4Mode;
    }
    j2Mode = j4Mode === "short" ? "long" : "short";
    if (!blueTrain.lockedJ2) {
      blueTrain.activeJ2 = j2Mode;
    }
    updateButtons();
  }

  function continueRace() {
    if (raceState === "decision_j1") {
      blueTrain.lockedJ1 = true;
      raceState = "running";
      continueBtn.style.display = "none";
    } else if (raceState === "decision_j2") {
      blueTrain.lockedJ2 = true;
      raceState = "running";
      continueBtn.style.display = "none";
    }
  }

  function activateBoost() {
    if (raceState !== "running" || boostUsed) return;
    boostUsed = true;
    boostTimer = 3.0;
    boostBtn.disabled = true;
    boostBtn.textContent = "Boosting...";
  }

  j1Btn.addEventListener("click", toggleJ1);
  j2Btn.addEventListener("click", toggleJ2);
  j3Btn.addEventListener("click", toggleJ3);
  j4Btn.addEventListener("click", toggleJ4);
  boostBtn.addEventListener("click", activateBoost);
  continueBtn.addEventListener("click", continueRace);
  lvl1Btn.addEventListener("click", () => {
    level = 1;
    resetRace();
  });
  nextLevelBtn.addEventListener("click", () => {
    level = 2;
    resetRace();
  });
  nextLevel3Btn.addEventListener("click", () => {
    level = 3;
    resetRace();
  });
  nextLevel4Btn.addEventListener("click", () => {
    level = 4;
    resetRace();
  });
  nextLevel5Btn.addEventListener("click", () => {
    level = 5;
    resetRace();
  });
  nextLevel6Btn.addEventListener("click", () => {
    level = 6;
    resetRace();
  });
  restartBtn.addEventListener("click", resetRace);

  window.addEventListener("keydown", (e) => {
    if (e.key === "1") toggleJ1();
    if (e.key === "2") toggleJ2();
    if (e.key === "3") toggleJ3();
    if (e.key === "4") toggleJ4();
    if (e.key === " " || e.key === "Enter") {
      if (raceState === "decision_j1" || raceState === "decision_j2") {
        e.preventDefault();
        continueRace();
      } else if (e.key === " " && raceState === "running") {
        e.preventDefault();
        activateBoost();
      }
    }
    if (e.key === "r" || e.key === "R") resetRace();
  });

  canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = W / rect.width;
    const scaleY = H / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    const positions = getJunctionPositions();
    if (Math.hypot(mx - positions[0].x, my - positions[0].y) < 38) {
      toggleJ1();
    } else if (Math.hypot(mx - positions[1].x, my - positions[1].y) < 38) {
      toggleJ2();
    } else if (positions[2] && Math.hypot(mx - positions[2].x, my - positions[2].y) < 38) {
      toggleJ3();
    } else if (positions[3] && Math.hypot(mx - positions[3].x, my - positions[3].y) < 38) {
      toggleJ4();
    } else if (raceState === "running") {
      activateBoost();
    }
  });

  function getActiveBluePath() {
    const seg = getSegments();
    const pts = [...seg.start];
    const j1Pts = blueTrain.activeJ1 === "short" ? seg.j1Short : seg.j1Long;
    const j2Pts = blueTrain.activeJ2 === "short" ? seg.j2Short : seg.j2Long;
    pts.push(...j1Pts.slice(1));
    pts.push(...seg.mid1.slice(1));
    pts.push(...j2Pts.slice(1));
    if (level >= 2) {
      const j3Pts = blueTrain.activeJ3 === "short" ? seg.j3Short : seg.j3Long;
      pts.push(...seg.mid2.slice(1));
      pts.push(...j3Pts.slice(1));
    }
    if (level === 6) {
      return [
        { x: 140, y: 175, label: "J1" },
        { x: 300, y: 175, label: "J2" },
        { x: 470, y: 180, label: "J3" },
        { x: 640, y: 175, label: "J4" }
      ];
    }
    if (level >= 4) {
      const j4Pts = blueTrain.activeJ4 === "short" ? seg.j4Short : seg.j4Long;
      pts.push(...seg.mid3.slice(1));
      pts.push(...j4Pts.slice(1));
    }
    pts.push(...seg.end.slice(1));
    return pts;
  }

  function update(dt) {
    for (const k of [1, 2, 3, 4]) {
      if (switchAnim[k] > 0) switchAnim[k] = Math.max(0, switchAnim[k] - dt);
    }
    if (raceState !== "running") return;

    elapsed += dt;
    timerEl.textContent = `${elapsed.toFixed(1)}s`;

    if (boostTimer > 0) {
      boostTimer = Math.max(0, boostTimer - dt);
      boostBtn.textContent = boostTimer > 0 ? `Boost ${boostTimer.toFixed(1)}s` : "Boost Used";
    }

    const effectiveSpeed = boostTimer > 0 ? blueTrain.speed * 1.4 : blueTrain.speed;
    const nextBlueDist = blueTrain.dist + effectiveSpeed * dt;
    const seg = getSegments();
    const startLen = pathLength(seg.start);

    if (level === 1) {
      // Freeze at Junction 1 decision (training pause)
      if (!blueTrain.lockedJ1 && nextBlueDist >= startLen) {
        blueTrain.dist = startLen;
        raceState = "decision_j1";
        continueBtn.style.display = "inline-block";
        return;
      }

      const j1Len = pathLength(blueTrain.activeJ1 === "short" ? seg.j1Short : seg.j1Long);
      const mid1Len = pathLength(seg.mid1);
      const j2TriggerDist = startLen + j1Len + mid1Len;

      // Freeze at Junction 2 decision (training pause)
      if (!blueTrain.lockedJ2 && nextBlueDist >= j2TriggerDist) {
        blueTrain.dist = j2TriggerDist;
        raceState = "decision_j2";
        continueBtn.style.display = "inline-block";
        return;
      }
    } else {
      // Level 2: no training pauses — lock each branch as the engine nose enters its junction
      if (!blueTrain.lockedJ1 && nextBlueDist + NOSE_OFFSET >= startLen) {
        blueTrain.lockedJ1 = true;
      }
      const j1Len = pathLength(blueTrain.activeJ1 === "short" ? seg.j1Short : seg.j1Long);
      const mid1Len = pathLength(seg.mid1);
      const j2TriggerDist = startLen + j1Len + mid1Len;
      if (!blueTrain.lockedJ2 && nextBlueDist + NOSE_OFFSET >= j2TriggerDist) {
        blueTrain.lockedJ2 = true;
      }
      const j2Len = pathLength(blueTrain.activeJ2 === "short" ? seg.j2Short : seg.j2Long);
      const mid2Len = pathLength(seg.mid2);
      const j3TriggerDist = j2TriggerDist + j2Len + mid2Len;
      if (!blueTrain.lockedJ3 && nextBlueDist + NOSE_OFFSET >= j3TriggerDist) {
        blueTrain.lockedJ3 = true;
      }
      if (level === 6) {
      return [
        { x: 140, y: 175, label: "J1" },
        { x: 300, y: 175, label: "J2" },
        { x: 470, y: 180, label: "J3" },
        { x: 640, y: 175, label: "J4" }
      ];
    }
    if (level >= 4) {
        const j3Len = pathLength(blueTrain.activeJ3 === "short" ? seg.j3Short : seg.j3Long);
        const mid3Len = pathLength(seg.mid3);
        const j4TriggerDist = j3TriggerDist + j3Len + mid3Len;
        if (!blueTrain.lockedJ4 && nextBlueDist + NOSE_OFFSET >= j4TriggerDist) {
          blueTrain.lockedJ4 = true;
        }
      }
    }

    // Check maintenance cart sprite overlap in Level 3+: stop Blue engine until cart clears, keep Red moving
    let blueBlocked = false;
    if (level >= 3) {
      const nextBluePose = samplePath(getActiveBluePath(), nextBlueDist);
      const carts = getMaintenanceCarts();
      for (const cart of carts) {
        if (Math.hypot(nextBluePose.x - cart.x, nextBluePose.y - cart.y) < 34) {
          blueBlocked = true;
          break;
        }
      }
    }

    // Check Level 1 red/green signals: stop Blue train at red signal, resume on green
    let blueBlockedBySignal = false;
    if (level === 1) {
      const nose = nextBlueDist + NOSE_OFFSET;
      const j1Len = pathLength(blueTrain.activeJ1 === "short" ? seg.j1Short : seg.j1Long);
      const mid1Len = pathLength(seg.mid1);
      const j2TriggerDist = startLen + j1Len + mid1Len;

      if (nose >= startLen - 36 && nose < startLen - 4 && getLevel1SignalState(0) === "red") {
        blueBlockedBySignal = true;
      } else if (nose >= j2TriggerDist - 36 && nose < j2TriggerDist - 4 && getLevel1SignalState(1) === "red") {
        blueBlockedBySignal = true;
      }
    }

    if (!blueBlocked && !blueBlockedBySignal) {
      blueTrain.dist = nextBlueDist;
    } else if (blueBlocked) {
      wasBlockedThisRace = true;
    }
    redTrain.dist += redTrain.speed * dt;

    const bluePath = getActiveBluePath();
    const blueTotal = pathLength(bluePath);
    const redTotal = pathLength(redPath);

    const blueNose = blueTrain.dist + NOSE_OFFSET;
    const redNose = redTrain.dist + NOSE_OFFSET;

    const blueCrossed = blueNose >= blueTotal;
    const redCrossed = redNose >= redTotal;

    if (blueCrossed || redCrossed) {
      const blueOver = blueNose - blueTotal;
      const redOver = redNose - redTotal;

      if (blueCrossed && redCrossed && Math.abs(blueOver - redOver) < 2) {
        raceState = "tie";
        winnerText = "TIE! Photo finish — Replaying...";
        setTimeout(() => {
          if (raceState === "tie") resetRace();
        }, 1500);
      } else if (blueCrossed && (!redCrossed || blueOver > redOver)) {
        raceState = "won";
        let shortCount = 0;
        if (blueTrain.activeJ1 === "short") shortCount++;
        if (blueTrain.activeJ2 === "short") shortCount++;
        if (level >= 2 && blueTrain.activeJ3 === "short") shortCount++;
        if (level >= 4 && blueTrain.activeJ4 === "short") shortCount++;

        const shortcutPts = shortCount * 100;
        const finishBonus = Math.max(10, Math.round(100 - elapsed * 10));
        const cleanBonus = !wasBlockedThisRace ? 50 : 0;
        const signalBonus = level === 1 ? 50 : 0;
        const totalPts = shortcutPts + finishBonus + cleanBonus + signalBonus;
        score += totalPts;
        scoreEl.textContent = score;
        const bonusLabel = [
          `${shortCount}×100`,
          `${finishBonus}`,
          cleanBonus > 0 ? `${cleanBonus} clean` : null,
          signalBonus > 0 ? `${signalBonus} signals` : null
        ].filter(Boolean).join(" + ");
        if (level === 1 && !level2Unlocked) {
          level2Unlocked = true;
          nextLevelBtn.style.display = "inline-block";
          winnerText = `BLUE WINS! +${totalPts} pts (${bonusLabel}) — Level 2 Unlocked!`;
        } else if (level === 2 && !level3Unlocked) {
          level3Unlocked = true;
          nextLevel3Btn.style.display = "inline-block";
          winnerText = `BLUE WINS! +${totalPts} pts (${bonusLabel}) — Level 3 Unlocked!`;
        } else if (level === 3 && !level4Unlocked) {
          level4Unlocked = true;
          nextLevel4Btn.style.display = "inline-block";
          winnerText = `LEVEL 3 VICTORY! +${totalPts} pts (${bonusLabel}) — Level 4 Unlocked!`;
        } else if (level === 4 && !level5Unlocked) {
          level5Unlocked = true;
          nextLevel5Btn.style.display = "inline-block";
          winnerText = `LEVEL 4 VICTORY! +${totalPts} pts (${bonusLabel}) — Level 5 Unlocked!`;
        } else if (level === 5 && !level6Unlocked) {
          level6Unlocked = true;
          nextLevel6Btn.style.display = "inline-block";
          winnerText = `LEVEL 5 VICTORY! +${totalPts} pts (${bonusLabel}) — Level 6 Unlocked!`;
        } else if (level === 6) {
          winnerText = `LEVEL 6 VICTORY! +${totalPts} pts (${bonusLabel})`;
        } else if (level === 5) {
          winnerText = `LEVEL 5 VICTORY! +${totalPts} pts (${bonusLabel})`;
        } else if (level === 4) {
          winnerText = `LEVEL 4 VICTORY! +${totalPts} pts (${bonusLabel})`;
        } else {
          winnerText = `BLUE WINS! +${totalPts} pts (${bonusLabel})`;
        }
      } else {
        raceState = "lost";
        winnerText = "RED WINS! Try switching to SHORT.";
      }
    }
  }

  function drawTrack(pts, color, width, dashed = false, glow = false) {
    ctx.save();
    if (glow) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
    }
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (dashed) {
      ctx.setLineDash([8, 8]);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawArrowOnPath(pts, color) {
    if (pts.length < 2) return;
    const midIdx = Math.floor(pts.length / 2);
    const a = pts[midIdx - 1];
    const b = pts[midIdx];
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const angle = Math.atan2(b.y - a.y, b.x - a.x);

    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(-6, -6);
    ctx.lineTo(-6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawJunction(pos, label, mode, locked, approaching = false) {
    ctx.save();

    // Approach marker: pulsing ring when train is nearing an unlocked junction
    if (approaching && !locked) {
      const pulse = 22 + Math.sin(performance.now() / 120) * 4;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, pulse, 0, Math.PI * 2);
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 16, 0, Math.PI * 2);
    ctx.fillStyle = locked ? "#334155" : "#0ea5e9";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#f8fafc";
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 11px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, pos.x, pos.y);

    // Lock icon when locked
    if (locked) {
      ctx.fillStyle = "#facc15";
      ctx.font = "12px system-ui, sans-serif";
      ctx.fillText("🔒", pos.x + 18, pos.y - 14);
    }

    // Mode pill below junction
    ctx.fillStyle = mode === "short" ? "#22c55e" : "#f59e0b";
    ctx.font = "bold 11px system-ui, sans-serif";
    ctx.fillText(mode.toUpperCase(), pos.x, pos.y + 28);
    ctx.restore();
  }

  function drawFinishStripe() {
    const topY = 205;
    const bottomY = 295;
    const stripeW = 14;
    const sq = 10;

    ctx.save();
    for (let y = topY; y < bottomY; y += sq) {
      for (let x = 0; x < 2; x++) {
        const isWhite = (Math.floor((y - topY) / sq) + x) % 2 === 0;
        ctx.fillStyle = isWhite ? "#f8fafc" : "#0f172a";
        ctx.fillRect(FINISH_X - stripeW / 2 + x * (stripeW / 2), y, stripeW / 2, sq);
      }
    }
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 2;
    ctx.strokeRect(FINISH_X - stripeW / 2, topY, stripeW, bottomY - topY);

    ctx.fillStyle = "#facc15";
    ctx.font = "bold 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("FINISH", FINISH_X, topY - 12);
    ctx.restore();
  }

  function drawTrain(pose, bodyColor, trimColor, label) {
    ctx.save();
    ctx.translate(pose.x, pose.y);
    ctx.rotate(pose.angle);

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fillRect(-20, -10, 42, 24);

    // Main body
    ctx.fillStyle = bodyColor;
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-22, -13, 44, 26, 6);
    ctx.fill();
    ctx.stroke();

    // Nose / cab window
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(8, -8, 9, 16);

    // Label
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, -6, 0);

    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Level 1 Station & animated station lights
    if (level === 1) {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(40, 210, 120, 14);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 10px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("CENTRAL STATION", 100, 238);

      const t = performance.now() / 300;
      [60, 100, 140].forEach((lx, i) => {
        const alpha = 0.35 + 0.3 * Math.sin(t + i * 1.4);
        ctx.save();
        const grad = ctx.createRadialGradient(lx, 202, 2, lx, 202, 22);
        grad.addColorStop(0, `rgba(253, 224, 71, ${alpha.toFixed(2)})`);
        grad.addColorStop(1, "rgba(253, 224, 71, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(lx, 202, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }

    // Night Station backdrop for Level 5
    if (level === 5) {
      ctx.fillStyle = "#020617";
      ctx.fillRect(0, 0, W, H);

      // Station platform & warm lamps
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(40, 210, 120, 16);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 10px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("NIGHT STATION", 100, 240);

      for (const lx of [65, 135, 840]) {
        ctx.save();
        const grad = ctx.createRadialGradient(lx, 200, 2, lx, 200, 34);
        grad.addColorStop(0, "rgba(253, 224, 71, 0.55)");
        grad.addColorStop(1, "rgba(253, 224, 71, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(lx, 200, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Subtle background grid
    ctx.strokeStyle = "rgba(148, 163, 184, 0.06)";
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Draw inactive Blue branches first (dimmed & dashed)
    const seg = getSegments();
    const j1Inactive = j1Mode === "short" ? seg.j1Long : seg.j1Short;
    const j2Inactive = j2Mode === "short" ? seg.j2Long : seg.j2Short;
    drawTrack(j1Inactive, "rgba(56, 189, 248, 0.25)", 6, true);
    drawTrack(j2Inactive, "rgba(56, 189, 248, 0.25)", 6, true);
    if (level >= 2) {
      const j3Inactive = j3Mode === "short" ? seg.j3Long : seg.j3Short;
      drawTrack(j3Inactive, "rgba(56, 189, 248, 0.25)", 6, true);
    }

    if (level === 6) {
      return [
        { x: 140, y: 175, label: "J1" },
        { x: 300, y: 175, label: "J2" },
        { x: 470, y: 180, label: "J3" },
        { x: 640, y: 175, label: "J4" }
      ];
    }
    if (level >= 4) {
      const j4Inactive = j4Mode === "short" ? seg.j4Long : seg.j4Short;
      drawTrack(j4Inactive, "rgba(56, 189, 248, 0.25)", 6, true);
    }

    // Draw active Blue track (highlighted with glow)
    const activeBlue = buildBluePath();
    drawTrack(activeBlue, "#0284c7", 12, false, true);
    drawTrack(activeBlue, "#7dd3fc", 4, false, true);

    // Preview both affected rails (J2 and J4) with arrows in Level 4+
    if (level === 6) {
      return [
        { x: 140, y: 175, label: "J1" },
        { x: 300, y: 175, label: "J2" },
        { x: 470, y: 180, label: "J3" },
        { x: 640, y: 175, label: "J4" }
      ];
    }
    if (level >= 4) {
      const j2Pts = j2Mode === "short" ? seg.j2Short : seg.j2Long;
      const j4Pts = j4Mode === "short" ? seg.j4Short : seg.j4Long;
      drawArrowOnPath(j2Pts, "#facc15");
      drawArrowOnPath(j4Pts, "#facc15");
    }

    // Draw Red rival track
    drawTrack(redPath, "#b91c1c", 10, false);
    drawTrack(redPath, "#f87171", 4, false);

    // Draw shared finish stripe
    drawFinishStripe();

    // Draw junctions with approach markers, lock icons, and track-change ripples
    const positions = getJunctionPositions();
    positions.forEach((pos, idx) => {
      const anim = switchAnim[idx + 1];
      if (anim > 0) {
        const progress = 1 - anim / 0.35;
        ctx.save();
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 16 + progress * 22, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - progress).toFixed(2)})`;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
      }
    });
    const startLen = pathLength(seg.start);
    const j1Len = pathLength(blueTrain.activeJ1 === "short" ? seg.j1Short : seg.j1Long);
    const mid1Len = pathLength(seg.mid1);
    const j2Trigger = startLen + j1Len + mid1Len;
    const nose = blueTrain.dist + NOSE_OFFSET;

    const appJ1 = !blueTrain.lockedJ1 && nose >= startLen - 90 && nose < startLen;
    const appJ2 = !blueTrain.lockedJ2 && nose >= j2Trigger - 90 && nose < j2Trigger;

    drawJunction(positions[0], "J1", j1Mode, blueTrain.lockedJ1, appJ1);
    drawJunction(positions[1], "J2", j2Mode, blueTrain.lockedJ2, appJ2);

    // Railway signals for Level 1 (red/green controlling train movement + warnings & countdowns)
    if (level === 1) {
      [
        { pos: positions[0], info: getLevel1SignalInfo(0) },
        { pos: positions[1], info: getLevel1SignalInfo(1) }
      ].forEach((sig) => {
        const { state, countdown } = sig.info;
        ctx.save();
        ctx.fillStyle = "#475569";
        ctx.fillRect(sig.pos.x - 24, sig.pos.y - 42, 4, 26);
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(sig.pos.x - 28, sig.pos.y - 48, 12, 14);
        ctx.beginPath();
        ctx.arc(sig.pos.x - 22, sig.pos.y - 41, 4, 0, Math.PI * 2);
        ctx.fillStyle = state === "red" ? "#ef4444" : "#22c55e";
        ctx.fill();

        // Countdown & warning label
        ctx.font = "bold 10px system-ui, sans-serif";
        ctx.textAlign = "center";
        if (state === "red") {
          ctx.fillStyle = "#fca5a5";
          ctx.fillText(`STOP ${countdown.toFixed(1)}s`, sig.pos.x - 22, sig.pos.y - 56);
        } else if (countdown < 0.8) {
          ctx.fillStyle = "#fde047";
          ctx.fillText(`WARN ${countdown.toFixed(1)}s`, sig.pos.x - 22, sig.pos.y - 56);
        } else {
          ctx.fillStyle = "#86efac";
          ctx.fillText(`${countdown.toFixed(1)}s`, sig.pos.x - 22, sig.pos.y - 56);
        }
        ctx.restore();
      });
    }
    if (level >= 2) {
      const j2Len = pathLength(blueTrain.activeJ2 === "short" ? seg.j2Short : seg.j2Long);
      const mid2Len = pathLength(seg.mid2);
      const j3Trigger = j2Trigger + j2Len + mid2Len;
      const appJ3 = !blueTrain.lockedJ3 && nose >= j3Trigger - 90 && nose < j3Trigger;
      drawJunction(positions[2], "J3", j3Mode, blueTrain.lockedJ3, appJ3);
      if (level === 6) {
      return [
        { x: 140, y: 175, label: "J1" },
        { x: 300, y: 175, label: "J2" },
        { x: 470, y: 180, label: "J3" },
        { x: 640, y: 175, label: "J4" }
      ];
    }
    if (level >= 4) {
        const j3Len = pathLength(blueTrain.activeJ3 === "short" ? seg.j3Short : seg.j3Long);
        const mid3Len = pathLength(seg.mid3);
        const j4Trigger = j3Trigger + j3Len + mid3Len;
        const appJ4 = !blueTrain.lockedJ4 && nose >= j4Trigger - 90 && nose < j4Trigger;
        drawJunction(positions[3], "J4", j4Mode, blueTrain.lockedJ4, appJ4);

        // Visible cable connecting switches 2 and 4
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(positions[1].x, positions[1].y + 18);
        ctx.quadraticCurveTo(
          (positions[1].x + positions[3].x) / 2,
          positions[1].y + 68,
          positions[3].x,
          positions[3].y + 18
        );
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 4]);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Draw maintenance carts, flashing amber lamps, and clearance time (Level 3+)
    const carts = getMaintenanceCarts();
    if (level >= 3 && carts.length === 2) {
      const flashOn = Math.floor(performance.now() / 200) % 2 === 0;
      const positions = getJunctionPositions();
      const cartShortcuts = [
        { pos: positions[0], offset: 0 },
        { pos: positions[2], offset: 1 }
      ];

      cartShortcuts.forEach((item, idx) => {
        const phase = ((elapsed * 0.45) + item.offset) % 2;
        const clearIn = phase < 1 ? (1 - phase) / 0.45 : (2 - phase) / 0.45;

        // Flashing amber lamp before crossing
        ctx.save();
        ctx.beginPath();
        ctx.arc(item.pos.x - 22, item.pos.y - 18, 5, 0, Math.PI * 2);
        ctx.fillStyle = flashOn ? "#f59e0b" : "#78350f";
        ctx.fill();
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Clearance time label
        ctx.fillStyle = "#fde047";
        ctx.font = "bold 10px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`CLR ${clearIn.toFixed(1)}s`, item.pos.x - 22, item.pos.y - 28);
        ctx.restore();
      });
    }

    carts.forEach((cart, idx) => {
      const isDownstreamPlanned =
        (idx === 0 && !blueTrain.lockedJ1 && j1Mode === "short") ||
        (idx === 1 && !blueTrain.lockedJ3 && j3Mode === "short");

      ctx.save();
      ctx.translate(cart.x, cart.y);
      ctx.rotate(cart.angle);
      ctx.fillStyle = "#f59e0b";
      ctx.strokeStyle = isDownstreamPlanned ? "#ef4444" : "#fef08a";
      ctx.lineWidth = isDownstreamPlanned ? 3 : 2;
      ctx.beginPath();
      ctx.roundRect(-14, -10, 28, 20, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 9px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("CART", 0, 0);
      ctx.restore();

      if (isDownstreamPlanned) {
        ctx.save();
        ctx.fillStyle = "#fca5a5";
        ctx.font = "bold 10px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("DELAY RISK", cart.x, cart.y + 22);
        ctx.restore();
      }
    });

    // Draw trains with smoothed heading along selected railway path
    const bluePose = samplePath(getActiveBluePath(), blueTrain.dist);
    const redPose = samplePath(redPath, redTrain.dist);
    blueTrain.smoothAngle = lerpAngle(blueTrain.smoothAngle, bluePose.angle, 0.25);
    redTrain.smoothAngle = lerpAngle(redTrain.smoothAngle, redPose.angle, 0.25);
    bluePose.angle = blueTrain.smoothAngle;
    redPose.angle = redTrain.smoothAngle;

    // Night Station headlight beams for Level 5
    if (level === 5) {
      for (const pose of [bluePose, redPose]) {
        ctx.save();
        ctx.translate(pose.x, pose.y);
        ctx.rotate(pose.angle);
        const beam = ctx.createLinearGradient(20, 0, 105, 0);
        beam.addColorStop(0, "rgba(254, 240, 138, 0.5)");
        beam.addColorStop(1, "rgba(254, 240, 138, 0)");
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(20, -6);
        ctx.lineTo(105, -24);
        ctx.lineTo(105, 24);
        ctx.lineTo(20, 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    drawTrain(bluePose, "#0284c7", "#7dd3fc", "BLUE");
    drawTrain(redPose, "#dc2626", "#fca5a5", "RED");

    // Telemetry: boost charge, finish distance, and projected lead
    const blueTotal = pathLength(getActiveBluePath());
    const redTotal = pathLength(redPath);
    const blueRem = Math.max(0, blueTotal - (blueTrain.dist + NOSE_OFFSET));
    const redRem = Math.max(0, redTotal - (redTrain.dist + NOSE_OFFSET));
    const blueEta = blueRem / blueTrain.speed;
    const redEta = redRem / redTrain.speed;
    const projLead = redEta - blueEta;

    const boostLabel = !boostUsed ? "READY (3.0s)" : boostTimer > 0 ? `ACTIVE (${boostTimer.toFixed(1)}s)` : "EMPTY";
    const leadLabel = projLead >= 0 ? `+${projLead.toFixed(1)}s` : `${projLead.toFixed(1)}s`;
    const routeParts = [j1Mode[0].toUpperCase(), j2Mode[0].toUpperCase()];
    if (level >= 2) routeParts.push(j3Mode[0].toUpperCase());
    if (level >= 4) routeParts.push(j4Mode[0].toUpperCase());
    const routeStatus = routeParts.join("-");

    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
    ctx.fillRect(14, 12, 660, 28);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1;
    ctx.strokeRect(14, 12, 660, 28);

    ctx.font = "bold 12px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = !boostUsed ? "#38bdf8" : boostTimer > 0 ? "#facc15" : "#64748b";
    ctx.fillText(`BOOST: ${boostLabel}`, 24, 26);

    ctx.fillStyle = "#e2e8f0";
    ctx.fillText(`DIST: ${Math.round(blueRem)}px`, 190, 26);

    ctx.fillStyle = projLead >= 0 ? "#4ade80" : "#f87171";
    ctx.fillText(`PROJ: ${leadLabel}`, 300, 26);

    ctx.fillStyle = "#cbd5e1";
    ctx.fillText(`ROUTE: ${routeStatus}`, 410, 26);

    ctx.fillStyle = "#4ade80";
    ctx.fillText("SHORTCUT: +100", 535, 26);
    ctx.restore();

    // Decision freeze banner
    if (raceState === "decision_j1" || raceState === "decision_j2") {
      const jLabel = raceState === "decision_j1" ? "JUNCTION 1" : "JUNCTION 2";
      const jKey = raceState === "decision_j1" ? "1" : "2";
      const currentMode = raceState === "decision_j1" ? j1Mode : j2Mode;
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.fillRect(W / 2 - 230, H - 96, 460, 72);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.strokeRect(W / 2 - 230, H - 96, 460, 72);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 16px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${jLabel} DECISION — Route: ${currentMode.toUpperCase()}`, W / 2, H - 68);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "13px system-ui, sans-serif";
      ctx.fillText(`Press ${jKey} or click lever to switch, then click Continue (Space)`, W / 2, H - 42);
      ctx.restore();
    }

    // End-of-race overlay banner
    if (raceState === "won" || raceState === "lost" || raceState === "tie") {
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
      ctx.fillRect(W / 2 - 220, H / 2 - 48, 440, 96);
      ctx.strokeStyle = raceState === "won" ? "#38bdf8" : "#f87171";
      ctx.lineWidth = 3;
      ctx.strokeRect(W / 2 - 220, H / 2 - 48, 440, 96);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 24px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(winnerText, W / 2, H / 2 - 6);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "14px system-ui, sans-serif";
      if (level >= 5 && raceState === "won") {
        ctx.fillText(`FINAL SCORE: ${score} pts | Time: ${elapsed.toFixed(1)}s — Press R to Replay`, W / 2, H / 2 + 24);
      } else {
        ctx.fillText("Press R or click Retry to race again", W / 2, H / 2 + 24);
      }
      ctx.restore();
    }
  }

  function loop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const dt = Math.min(0.05, (timestamp - lastTime) / 1000);
    lastTime = timestamp;

    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  updateButtons();
  resetRace();
  requestAnimationFrame(loop);
})();
