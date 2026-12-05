/* ============================================================
   PROJECT G0249 - BROKEN DOLL
   Complete 3-Level 2D Horror Adventure Game
   HTML5 Canvas + Web Audio API + Grid A* AI + Dynamic Lighting
   ============================================================ */

(() => {
  'use strict';

  const TILE_SIZE = 48;
  const VIEW_W = 960;
  const VIEW_H = 580;
  const STORAGE_KEY = 'broken_doll_g0249_progress_v1';

  // Solid tile characters (walls & furniture)
  const SOLID_TILES = new Set(['#', 'b', 't', 'c', 's', 'w', 'k', 'p']);

  // ==================== LEVEL DEFINITIONS ====================
  const LEVEL_CONFIGS = [
    {
      id: 1,
      name: 'The Abandoned Bedroom',
      shortName: 'LEVEL 1: THE ABANDONED BEDROOM',
      difficulty: 'EASY',
      diffClass: 'diff-easy',
      description: 'An old abandoned bedroom shrouded in dust and shadow. Learn the controls, find 3 doll parts, and escape the slow stalker.',
      timeLimit: 0, // No countdown timer
      darknessAlpha: 0.78,
      flashlightRange: 300,
      flashlightAngle: 0.62,
      playerSpeed: 200,
      enemyName: 'Whispering Shadow',
      enemyPatrolSpeed: 74,
      enemyChaseSpeed: 112,
      enemyDetectRange: 165,
      enemyChaseLeash: 330,
      enemyDetectDelay: 0.7,
      enemyMemoryTime: 2.5,
      floorPalette: { base: '#211917', alt: '#1c1513', plank: '#140f0e', rug: '#471a22', rugTrim: '#75313c' },
      completionTitle: 'LEVEL 1 COMPLETED!',
      completionMessage: 'You found all 3 missing doll parts and slipped out of the abandoned bedroom.',
      tutorialHint: 'Use WASD or Arrow Keys to move. Walk onto glowing doll parts to collect them automatically.',
      // 22 cols x 15 rows
      map: [
        '######################',
        '#D..bb.D...w...D...ss#',
        '#..D.......c.........#',
        '#.....RRRRR....tt....#',
        '#..t..RRRRR..c.......#',
        '#.....RRRRR.......D..#',
        '#..###.....#####.....#',
        '#..#D.........c#..t..#',
        '#..............#.....#',
        '#..c..tt.......#..b..#',
        '#..............#..b..#',
        '#..###...#######.....#',
        '#D....c......D....c.D#',
        '#....................#',
        '##########E###########'
      ],
      playerSpawn: { col: 2.5, row: 12.5 },
      enemySpawn: { col: 18.5, row: 11.5 },
      patrolPoints: [
        { col: 18.5, row: 11.5 },
        { col: 18.5, row: 4.5 },
        { col: 11.5, row: 4.5 },
        { col: 5.5, row: 4.5 },
        { col: 5.5, row: 8.5 },
        { col: 13.5, row: 8.5 }
      ],
      collectibles: [
        { id: 'head', name: 'Doll Head', type: 'head', col: 1.5, row: 2.5 },
        { id: 'hand', name: 'Doll Hand', type: 'hand', col: 19.5, row: 2.5 },
        { id: 'leg', name: 'Doll Leg', type: 'leg', col: 10.5, row: 8.5 }
      ],
      movingObstacles: [],
      movingPlatforms: [],
      hasShiftingWalls: false,
      roomLabels: [
        { text: 'ABANDONED BEDROOM', col: 10.5, row: 4.5 }
      ],
      lights: [
        { col: 2.5, row: 12.5, radius: 110, color: 'rgba(255,190,120,0.45)', flicker: true },
        { col: 8.0, row: 4.0, radius: 130, color: 'rgba(210,160,110,0.35)', flicker: true }
      ]
    },
    {
      id: 2,
      name: 'The Haunted Mansion',
      shortName: 'LEVEL 2: THE HAUNTED MANSION',
      difficulty: 'MEDIUM',
      diffClass: 'diff-medium',
      description: 'Explore the Living Room, Kitchen, Library, and Dark Hallway. Find the Doll Key to unlock sealed chambers before 5 minutes run out.',
      timeLimit: 300, // 5 minutes
      darknessAlpha: 0.86,
      flashlightRange: 275,
      flashlightAngle: 0.56,
      playerSpeed: 205,
      enemyName: 'Hollow Butler',
      enemyPatrolSpeed: 105,
      enemyChaseSpeed: 164,
      enemyDetectRange: 240,
      enemyChaseLeash: 460,
      enemyDetectDelay: 0.48,
      enemyMemoryTime: 4.0,
      floorPalette: { base: '#1b161d', alt: '#161218', plank: '#100d13', rug: '#4d192a', rugTrim: '#8b3e4f' },
      completionTitle: 'LEVEL 2 COMPLETED!',
      completionMessage: 'You unlocked the mansion secrets, gathered all 5 parts, and outran the Hollow Butler!',
      tutorialHint: 'Find the Doll Key first to unlock the sealed East Parlor (K doors). Watch out for patrolling phantom blades!',
      // 32 cols x 22 rows
      // Living Room (top-left), Library (top-right), Dark Hallway (center & cross), Kitchen (bottom-left), Locked Parlor (bottom-right)
      map: [
        '################################',
        '#D.pp....t...#D..#D.s..s...s..D#',
        '#..RRRRR.....#...#..s..s...s...#',
        '#..RRRRR..c..#.................#',
        '#..RRRRR.........#..s....s.....#',
        '#..t.....p.......#..s....s..c..#',
        '#D....c......#...#.............#',
        '#..pp........#...#..s..s...s..D#',
        '#............#...#.....s.......#',
        '#####..#######...#####..########',
        '#D............................D#',
        '#####..#######...#######KK######',
        '#T.kk..k...T.#...#D....p......D#',
        '#T...........#...#...RRRRR..t..#',
        '#T..tt...c...#...#...RRRRR.....#',
        '#T...........#...K...RRRRR..c..#',
        '#T..c........#...#.............#',
        '#T.....tt........#..w......t..D#',
        '#T.kk............#.............#',
        '#D.....c...T.#...#D....s......D#',
        '#............#...#.............#',
        '###############E################'
      ],
      playerSpawn: { col: 15.5, row: 19.5 },
      enemySpawn: { col: 6.5, row: 4.5 },
      patrolPoints: [
        { col: 6.5, row: 4.5 },
        { col: 15.5, row: 4.5 },
        { col: 24.5, row: 3.5 },
        { col: 22.5, row: 10.5 },
        { col: 15.5, row: 15.5 },
        { col: 7.5, row: 15.5 },
        { col: 5.5, row: 10.5 }
      ],
      collectibles: [
        { id: 'key', name: 'Doll Key', type: 'key', col: 15.5, row: 1.5 },
        { id: 'foot', name: 'Doll Foot', type: 'foot', col: 1.5, row: 2.5 },
        { id: 'eye', name: 'Doll Eye', type: 'eye', col: 29.5, row: 1.5 },
        { id: 'arm', name: 'Doll Arm', type: 'arm', col: 2.5, row: 19.5 },
        { id: 'body', name: 'Doll Body', type: 'body', col: 28.5, row: 18.5 }
      ],
      movingObstacles: [
        { x1: 3 * 48, y1: 10.5 * 48, x2: 12 * 48, y2: 10.5 * 48, speed: 125, radius: 15, damage: 35, label: 'Phantom Pendulum' },
        { x1: 20 * 48, y1: 6.5 * 48, x2: 29 * 48, y2: 6.5 * 48, speed: 110, radius: 15, damage: 35, label: 'Cursed Orb' }
      ],
      movingPlatforms: [],
      hasShiftingWalls: false,
      roomLabels: [
        { text: 'LIVING ROOM', col: 6.5, row: 5.5 },
        { text: 'LIBRARY', col: 24.0, row: 4.5 },
        { text: 'DARK HALLWAY', col: 15.5, row: 10.5 },
        { text: 'KITCHEN', col: 6.5, row: 16.0 },
        { text: 'LOCKED PARLOR', col: 24.5, row: 16.0 }
      ],
      lights: [
        { col: 15.5, row: 19.5, radius: 115, color: 'rgba(255,180,110,0.42)', flicker: true },
        { col: 5.0, row: 3.0, radius: 125, color: 'rgba(255,130,70,0.38)', flicker: true },
        { col: 24.0, row: 4.0, radius: 115, color: 'rgba(210,165,255,0.28)', flicker: true },
        { col: 6.0, row: 15.0, radius: 115, color: 'rgba(200,225,255,0.24)', flicker: false }
      ]
    },
    {
      id: 3,
      name: 'The Cursed Doll Factory',
      shortName: 'LEVEL 3: THE CURSED DOLL FACTORY',
      difficulty: 'HARD',
      diffClass: 'diff-hard',
      description: 'Navigate shifting factory gates, ride moving chasm platforms, discover hidden passages, and assemble all 6 doll parts in 4 minutes.',
      timeLimit: 240, // 4 minutes
      darknessAlpha: 0.90,
      flashlightRange: 255,
      flashlightAngle: 0.52,
      playerSpeed: 210,
      enemyName: 'Porcelain Butcher',
      enemyPatrolSpeed: 132,
      enemyChaseSpeed: 184,
      enemyDetectRange: 310,
      enemyChaseLeash: 560,
      enemyDetectDelay: 0.32,
      enemyMemoryTime: 5.5,
      floorPalette: { base: '#16181c', alt: '#111317', plank: '#0b0d10', rug: '#3b151a', rugTrim: '#782630' },
      completionTitle: 'YOU COMPLETED BROKEN DOLL!',
      completionMessage: 'You conquered the Cursed Doll Factory and escaped the nightmare!',
      tutorialHint: 'Ride moving platforms across dark pits (X), watch shifting blast doors (1/2), and step on Power Switch (S) to open Gate (G)!',
      // 38 cols x 26 rows
      // Top-Left: Chasm & Moving Platforms (cols 1..14, rows 1..13)
      // Top-Center: Hidden passage 'H' along row 1..2
      // Center: Shifting Stage Geometry (cols 15..24) with '1' and '2' alternating blast doors
      // Top-Right: Furnace & Boiler Room (cols 25..36, rows 1..12) with Switch 'S'
      // Bottom-Left: Assembly Floor (cols 1..14, rows 15..24)
      // Bottom-Right: Final Shrine & Locked Gate 'G' + Exit 'E' (cols 25..36, rows 14..24)
      map: [
        '######################################',
        '#D..B..#XXXXXX#..HHHHHHH..#D.kk..k..D#',
        '#..c...#XXXXXX#..H#####H..#..........#',
        '#..t...#XXXXXX#....1......#..bb..bb..#',
        '#......XXXXXXXX....1......#..........#',
        '#..B...XXXXXXXX..#.1.#..2.#..S....t..#',
        '#......XXXXXXXX..#...#..2.#..........#',
        '#..c...#XXXXXX#..#...#..2.#....##....#',
        '#......#XXXXXX#..#.2.#..1..........k.#',
        '#......XXXXXXXX....2......#..c.......#',
        '#..t...XXXXXXXX....2......#.....bb...#',
        '#......XXXXXXXX..#...#..1.#..........#',
        '#D.....#XXXXXX#..#...#..1.#D........D#',
        '###..#####..######...########GG#######',
        '#B.......................1#D........D#',
        '#..tt....c.......#...#...1#..s....s..#',
        '#................#...#...1#..........#',
        '#..w...B.....c...#...#...2#..s....s..#',
        '#................#...#...2#..........#',
        '#..###...#####...#.2.#...2#....tt....#',
        '#..#D.......t#.....2......#..........#',
        '#..#.........#.....1......#..c....b..#',
        '#..#..c...b..#.....1......#..........#',
        '#D...........#D..........D#D........D#',
        '#.................................B..#',
        '###################################E##'
      ],
      playerSpawn: { col: 2.5, row: 24.5 },
      enemySpawn: { col: 29.5, row: 7.5 },
      patrolPoints: [
        { col: 29.5, row: 7.5 },
        { col: 20.5, row: 7.5 },
        { col: 11.5, row: 14.5 },
        { col: 4.5, row: 16.5 },
        { col: 9.5, row: 23.5 },
        { col: 20.5, row: 23.5 },
        { col: 20.5, row: 16.5 },
        { col: 30.5, row: 11.5 }
      ],
      collectibles: [
        { id: 'head', name: 'Doll Head', type: 'head', col: 2.5, row: 2.5 },
        { id: 'lhand', name: 'Doll Left Hand', type: 'hand', col: 5.5, row: 22.5 },
        { id: 'rhand', name: 'Doll Right Hand', type: 'hand', col: 20.5, row: 1.5 },
        { id: 'lleg', name: 'Doll Left Leg', type: 'leg', col: 20.5, row: 15.5 },
        { id: 'rleg', name: 'Doll Right Leg', type: 'leg', col: 35.5, row: 2.5 },
        { id: 'heart', name: 'Doll Heart', type: 'heart', col: 35.5, row: 21.5 }
      ],
      movingObstacles: [
        { x1: 17.5 * 48, y1: 14.5 * 48, x2: 23.5 * 48, y2: 14.5 * 48, speed: 145, radius: 15, damage: 35, label: 'Buzz Saw' },
        { x1: 27.5 * 48, y1: 3.5 * 48, x2: 35.5 * 48, y2: 3.5 * 48, speed: 155, radius: 15, damage: 35, label: 'Furnace Blade' },
        { x1: 27.5 * 48, y1: 18.5 * 48, x2: 35.5 * 48, y2: 18.5 * 48, speed: 140, radius: 15, damage: 35, label: 'Assembly Cutter' }
      ],
      movingPlatforms: [
        // Bridges row 4..5 chasm (cols 7..14)
        { x1: 6.0 * 48, y1: 4.1 * 48, x2: 14.0 * 48, y2: 4.1 * 48, w: 96, h: 88, speed: 105 },
        // Second platform bridges row 9..11 chasm (cols 7..14)
        { x1: 14.0 * 48, y1: 9.2 * 48, x2: 6.0 * 48, y2: 9.2 * 48, w: 96, h: 124, speed: 115 }
      ],
      hasShiftingWalls: true,
      shiftInterval: 4.5,
      roomLabels: [
        { text: 'CONVEYOR CHASM', col: 10.5, row: 7.5 },
        { text: 'HIDDEN PASSAGE', col: 20.5, row: 2.0 },
        { text: 'SHIFTING CORE', col: 20.5, row: 11.5 },
        { text: 'BOILER ROOM', col: 31.0, row: 6.5 },
        { text: 'ASSEMBLY FLOOR', col: 7.5, row: 18.0 },
        { text: 'DOLL SHRINE', col: 31.0, row: 19.5 }
      ],
      lights: [
        { col: 2.5, row: 24.5, radius: 110, color: 'rgba(130,190,255,0.3)', flicker: true },
        { col: 30.0, row: 4.0, radius: 140, color: 'rgba(255,95,40,0.42)', flicker: true },
        { col: 20.0, row: 12.0, radius: 115, color: 'rgba(235,60,80,0.3)', flicker: true },
        { col: 31.0, row: 22.0, radius: 135, color: 'rgba(190,50,220,0.32)', flicker: true }
      ]
    }
  ];

  // ==================== WEB AUDIO HORROR SOUND ENGINE ====================
  class SoundEngine {
    constructor() {
      this.enabled = true;
      this.ctx = null;
      this.masterGain = null;
      this.musicNodes = [];
      this.musicTimer = null;
      this.heartbeatTimer = null;
      this.isChased = false;
      this.lastStepTime = 0;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? 0.5 : 0;
      this.masterGain.connect(this.ctx.destination);
    }

    setEnabled(val) {
      this.enabled = val;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(val ? 0.5 : 0, this.ctx.currentTime, 0.05);
      }
      if (!val) {
        this.stopMusic();
      }
    }

    startMusic() {
      this.init();
      if (!this.ctx || !this.enabled) return;
      if (this.musicNodes.length > 0) return;

      const now = this.ctx.currentTime;
      const droneGain = this.ctx.createGain();
      droneGain.gain.setValueAtTime(0.001, now);
      droneGain.gain.exponentialRampToValueAtTime(0.16, now + 2.0);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 170;

      droneGain.connect(filter);
      filter.connect(this.masterGain);

      // Detuned horror sub-drones
      const freqs = [55, 56.4, 82.4];
      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = idx === 2 ? 'triangle' : 'sawtooth';
        osc.frequency.value = f;
        osc.connect(droneGain);
        osc.start(now);
        this.musicNodes.push(osc);
      });
      this.musicNodes.push(droneGain, filter);

      // Eerie sparse music-box notes
      const notes = [440, 466.16, 392, 349.23, 329.63, 293.66, 261.63];
      this.musicTimer = setInterval(() => {
        if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
        if (Math.random() > 0.65) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        const freq = notes[Math.floor(Math.random() * notes.length)];
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.985, t + 1.4);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.07, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 1.6);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 1.65);
      }, 2200);

      // Dynamic heartbeat when chased
      this.heartbeatTimer = setInterval(() => {
        if (!this.enabled || !this.ctx || !this.isChased || this.ctx.state !== 'running') return;
        this.playHeartbeat();
      }, 540);
    }

    stopMusic() {
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
      if (this.heartbeatTimer) {
        clearInterval(this.heartbeatTimer);
        this.heartbeatTimer = null;
      }
      this.musicNodes.forEach((n) => {
        try {
          if (typeof n.stop === 'function') n.stop();
          n.disconnect();
        } catch (_) {}
      });
      this.musicNodes = [];
    }

    playHeartbeat() {
      if (!this.enabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      [0, 0.16].forEach((offset, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(i === 0 ? 64 : 52, t + offset);
        osc.frequency.exponentialRampToValueAtTime(28, t + offset + 0.14);
        g.gain.setValueAtTime(0.24, t + offset);
        g.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.15);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(t + offset);
        osc.stop(t + offset + 0.16);
      });
    }

    playFootstep(nowMs) {
      if (!this.enabled || !this.ctx || nowMs - this.lastStepTime < 290) return;
      this.lastStepTime = nowMs;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(120 + Math.random() * 35, t);
      osc.frequency.exponentialRampToValueAtTime(45, t + 0.06);
      g.gain.setValueAtTime(0.07, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.07);
    }

    playCollect() {
      this.init();
      if (!this.enabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + i * 0.07);
        g.gain.setValueAtTime(0.001, t + i * 0.07);
        g.gain.linearRampToValueAtTime(0.16, t + i * 0.07 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.07 + 0.42);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(t + i * 0.07);
        osc.stop(t + i * 0.07 + 0.45);
      });
    }

    playUnlock() {
      this.init();
      if (!this.enabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      [220, 330, 440].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t + i * 0.06);
        g.gain.setValueAtTime(0.15, t + i * 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.06 + 0.3);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(t + i * 0.06);
        osc.stop(t + i * 0.06 + 0.32);
      });
    }

    playAlert() {
      this.init();
      if (!this.enabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      [587.33, 622.25].forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.45, t + 0.28);
        g.gain.setValueAtTime(0.14, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.44);
      });
    }

    playHurt() {
      this.init();
      if (!this.enabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.25);
      g.gain.setValueAtTime(0.25, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.27);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.28);
    }

    playGameOver() {
      this.init();
      if (!this.enabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      [196, 185, 130.81, 98].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, t + i * 0.14);
        g.gain.setValueAtTime(0.18, t + i * 0.14);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.14 + 0.55);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(t + i * 0.14);
        osc.stop(t + i * 0.14 + 0.58);
      });
    }

    playVictory() {
      this.init();
      if (!this.enabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      [293.66, 369.99, 440, 587.33].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t + i * 0.11);
        g.gain.setValueAtTime(0.001, t + i * 0.11);
        g.gain.linearRampToValueAtTime(0.18, t + i * 0.11 + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.11 + 0.75);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(t + i * 0.11);
        osc.stop(t + i * 0.11 + 0.8);
      });
    }
  }

  // ==================== MENU BACKGROUND ANIMATOR ====================
  class MenuBackground {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.particles = Array.from({ length: 48 }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: 1 + Math.random() * 2.5,
        vy: -0.02 - Math.random() * 0.04,
        vx: (Math.random() - 0.5) * 0.02,
        a: 0.2 + Math.random() * 0.5
      }));
      this.lightning = 0;
      this.nextLightning = 2.5;
    }

    resize() {
      if (!this.canvas) return;
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }

    update(dt, time) {
      this.nextLightning -= dt;
      if (this.nextLightning <= 0) {
        this.lightning = 0.85;
        this.nextLightning = 4 + Math.random() * 6;
      }
      this.lightning = Math.max(0, this.lightning - dt * 2.6);

      for (const p of this.particles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.y < -0.05) {
          p.y = 1.05;
          p.x = Math.random();
        }
      }
      this.render(time);
    }

    render(time) {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      if (!w || !h) return;

      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#07050c');
      sky.addColorStop(0.55, '#170d1b');
      sky.addColorStop(1, '#090609');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      if (this.lightning > 0.02) {
        ctx.fillStyle = `rgba(210, 215, 255, ${this.lightning * 0.18})`;
        ctx.fillRect(0, 0, w, h);
      }

      // Eerie Moon
      const moonX = w * 0.78;
      const moonY = h * 0.22;
      const moonGrad = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 120);
      moonGrad.addColorStop(0, 'rgba(245, 225, 215, 0.92)');
      moonGrad.addColorStop(0.28, 'rgba(220, 140, 150, 0.28)');
      moonGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = moonGrad;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 120, 0, Math.PI * 2);
      ctx.fill();

      // Drifting fog banks
      for (let i = 0; i < 4; i++) {
        const fx = ((time * (14 + i * 6) + i * 320) % (w + 500)) - 250;
        const fy = h * (0.65 + i * 0.07);
        const fog = ctx.createRadialGradient(fx, fy, 10, fx, fy, 260);
        fog.addColorStop(0, 'rgba(130, 80, 110, 0.08)');
        fog.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = fog;
        ctx.fillRect(fx - 260, fy - 90, 520, 180);
      }

      // Haunted House Silhouette
      const hx = w * 0.5;
      const hy = h * 0.78;
      const scale = Math.min(w / 950, h / 650);
      ctx.save();
      ctx.translate(hx, hy);
      ctx.scale(scale, scale);

      ctx.fillStyle = '#09070d';
      // Ground hill
      ctx.beginPath();
      ctx.ellipse(0, 45, 560, 85, 0, 0, Math.PI * 2);
      ctx.fill();

      // Main mansion body
      ctx.fillRect(-190, -180, 380, 200);
      // Left & Right wings
      ctx.fillRect(-290, -125, 110, 145);
      ctx.fillRect(180, -125, 110, 145);
      // Center roof
      ctx.beginPath();
      ctx.moveTo(-210, -180);
      ctx.lineTo(0, -290);
      ctx.lineTo(210, -180);
      ctx.closePath();
      ctx.fill();
      // Left spire
      ctx.fillRect(-270, -245, 65, 120);
      ctx.beginPath();
      ctx.moveTo(-280, -245);
      ctx.lineTo(-237, -335);
      ctx.lineTo(-195, -245);
      ctx.closePath();
      ctx.fill();
      // Right spire
      ctx.fillRect(205, -230, 65, 105);
      ctx.beginPath();
      ctx.moveTo(195, -230);
      ctx.lineTo(237, -310);
      ctx.lineTo(280, -230);
      ctx.closePath();
      ctx.fill();

      // Dead crooked trees
      ctx.strokeStyle = '#09070d';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      const drawTree = (tx, dir) => {
        ctx.beginPath();
        ctx.moveTo(tx, 20);
        ctx.quadraticCurveTo(tx + dir * 20, -90, tx + dir * 45, -180);
        ctx.moveTo(tx + dir * 22, -95);
        ctx.lineTo(tx + dir * 90, -155);
        ctx.moveTo(tx + dir * 32, -140);
        ctx.lineTo(tx - dir * 35, -205);
        ctx.stroke();
      };
      drawTree(-380, 1);
      drawTree(375, -1);

      // Glowing eerie windows
      const flicker = 0.65 + Math.sin(time * 7.5) * 0.2 + (Math.sin(time * 23) > 0.85 ? -0.35 : 0);
      const winPositions = [
        [-252, -200, 26, 36],
        [-125, -135, 34, 48],
        [-20, -140, 40, 52],
        [95, -135, 34, 48],
        [222, -190, 26, 36],
        [-248, -75, 28, 40],
        [218, -75, 28, 40]
      ];
      winPositions.forEach(([wx, wy, ww, wh], idx) => {
        const isRed = idx === 2 || idx === 0;
        ctx.fillStyle = isRed
          ? `rgba(225, 42, 65, ${flicker})`
          : `rgba(240, 175, 85, ${flicker * 0.85})`;
        ctx.fillRect(wx, wy, ww, wh);
        // Window crossbars
        ctx.fillStyle = '#09070d';
        ctx.fillRect(wx + ww / 2 - 2, wy, 4, wh);
        ctx.fillRect(wx, wy + wh / 2 - 2, ww, 4);
      });

      ctx.restore();

      // Floating embers / ash motes
      for (const p of this.particles) {
        ctx.fillStyle = `rgba(240, 130, 120, ${p.a})`;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // ==================== MAIN GAME CLASS ====================
  class BrokenDollGame {
    constructor() {
      this.canvas = document.getElementById('game-canvas');
      this.ctx = this.canvas.getContext('2d');
      this.lightCanvas = document.createElement('canvas');
      this.lightCanvas.width = VIEW_W;
      this.lightCanvas.height = VIEW_H;
      this.lightCtx = this.lightCanvas.getContext('2d');

      this.sound = new SoundEngine();
      this.menuBg = new MenuBackground(document.getElementById('menu-bg-canvas'));

      // Progress state
      this.progress = this.loadProgress();

      // UI state
      this.activeScreen = 'menu'; // 'menu' | 'game'
      this.gameState = 'idle'; // 'idle' | 'playing' | 'paused' | 'gameover' | 'levelcomplete' | 'victory'
      this.currentLevelIndex = 0;

      // Input state
      this.keys = new Set();

      // Runtime level objects
      this.grid = [];
      this.rows = 0;
      this.cols = 0;
      this.worldW = 0;
      this.worldH = 0;
      this.player = null;
      this.enemy = null;
      this.collectibles = [];
      this.movingObstacles = [];
      this.movingPlatforms = [];
      this.particles = [];
      this.floatingTexts = [];
      this.camera = { x: 0, y: 0 };

      // Mechanics state
      this.timeRemaining = 0;
      this.levelElapsed = 0;
      this.levelTimes = { 1: 0, 2: 0, 3: 0 };
      this.shiftPhase = 0; // 0 => '1' closed & '2' open; 1 => '1' open & '2' closed
      this.shiftTimer = 0;
      this.hasDollKey = false;
      this.factoryGateOpen = false;
      this.onPowerSwitch = false;
      this.exitUnlocked = false;
      this.screenShake = 0;
      this.damageFlash = 0;
      this.globalTime = 0;
      this.lastFrameTime = performance.now();

      this.bindDOM();
      this.syncSoundUI();
      this.menuBg.resize();
      window.addEventListener('resize', () => this.menuBg.resize());

      requestAnimationFrame((t) => this.loop(t));
    }

    // -------------------- PERSISTENCE --------------------
    loadProgress() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          return {
            unlockedLevel: Math.min(3, Math.max(1, Number(parsed.unlockedLevel) || 1)),
            completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
            soundEnabled: parsed.soundEnabled !== false
          };
        }
      } catch (_) {}
      return { unlockedLevel: 1, completedLevels: [], soundEnabled: true };
    }

    saveProgress() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
      } catch (_) {}
    }

    // -------------------- DOM BINDINGS --------------------
    bindDOM() {
      const $ = (id) => document.getElementById(id);

      this.dom = {
        menuScreen: $('menu-screen'),
        levelScreen: $('level-screen'),
        howtoScreen: $('howto-screen'),
        gameScreen: $('game-screen'),
        levelGrid: $('level-cards-grid'),
        menuSoundIcon: $('menu-sound-icon'),
        menuSoundLabel: $('menu-sound-label'),
        hudSoundText: $('hud-sound-text'),
        hudLevelName: $('hud-level-name'),
        hudDifficulty: $('hud-difficulty'),
        hudHealthFill: $('hud-health-fill'),
        hudHealthText: $('hud-health-text'),
        hudTimerPill: $('hud-timer-pill'),
        hudTimer: $('hud-timer'),
        hudPartsCount: $('hud-parts-count'),
        hudPartsRemaining: $('hud-parts-remaining'),
        collectiblesBar: $('collectibles-bar'),
        interactPrompt: $('interact-prompt'),
        toastContainer: $('toast-container'),
        dangerBorder: $('danger-border'),
        pauseOverlay: $('pause-overlay'),
        gameoverOverlay: $('gameover-overlay'),
        gameoverReason: $('gameover-reason'),
        goLevel: $('go-level'),
        goParts: $('go-parts'),
        levelCompleteOverlay: $('levelcomplete-overlay'),
        lcUnlockBadge: $('lc-unlock-badge'),
        lcTitle: $('lc-title'),
        lcMessage: $('lc-message'),
        lcTime: $('lc-time'),
        lcParts: $('lc-parts'),
        victoryOverlay: $('victory-overlay'),
        victoryTotalTime: $('victory-total-time')
      };

      // Menu Buttons
      $('btn-play').addEventListener('click', () => {
        this.sound.init();
        this.startLevel(0); // Start Level 1 (or player can use Level Selection for unlocked levels)
      });
      $('btn-levels').addEventListener('click', () => {
        this.sound.init();
        this.openLevelSelection();
      });
      $('btn-howto').addEventListener('click', () => {
        this.sound.init();
        this.dom.howtoScreen.classList.add('active');
      });
      $('btn-sound-menu').addEventListener('click', () => this.toggleSound());

      // Level Selection Modal
      $('btn-close-levels').addEventListener('click', () => this.dom.levelScreen.classList.remove('active'));
      $('btn-back-from-levels').addEventListener('click', () => this.dom.levelScreen.classList.remove('active'));
      $('btn-reset-progress').addEventListener('click', () => {
        this.progress.unlockedLevel = 1;
        this.progress.completedLevels = [];
        this.saveProgress();
        this.renderLevelCards();
      });

      // How To Play Modal
      $('btn-close-howto').addEventListener('click', () => this.dom.howtoScreen.classList.remove('active'));
      $('btn-back-from-howto').addEventListener('click', () => this.dom.howtoScreen.classList.remove('active'));

      // HUD Buttons
      $('btn-hud-sound').addEventListener('click', () => {
        this.toggleSound();
        this.canvas.focus();
      });
      $('btn-hud-pause').addEventListener('click', () => this.togglePause());
      $('btn-hud-restart').addEventListener('click', () => this.restartLevel());
      $('btn-hud-menu').addEventListener('click', () => this.returnToMenu());

      // Overlay Buttons
      $('btn-resume').addEventListener('click', () => this.togglePause());
      $('btn-pause-restart').addEventListener('click', () => this.restartLevel());
      $('btn-pause-menu').addEventListener('click', () => this.returnToMenu());

      $('btn-retry').addEventListener('click', () => this.restartLevel());
      $('btn-go-menu').addEventListener('click', () => this.returnToMenu());

      $('btn-next-level').addEventListener('click', () => {
        const nextIdx = this.currentLevelIndex + 1;
        if (nextIdx < LEVEL_CONFIGS.length) {
          this.startLevel(nextIdx);
        }
      });
      $('btn-lc-replay').addEventListener('click', () => this.restartLevel());
      $('btn-lc-menu').addEventListener('click', () => this.returnToMenu());

      $('btn-play-again').addEventListener('click', () => {
        this.levelTimes = { 1: 0, 2: 0, 3: 0 };
        this.startLevel(0);
      });
      $('btn-victory-menu').addEventListener('click', () => this.returnToMenu());

      // Keyboard Controls
      window.addEventListener('keydown', (e) => this.handleKeyDown(e));
      window.addEventListener('keyup', (e) => this.handleKeyUp(e));
      window.addEventListener('blur', () => this.keys.clear());

      this.sound.setEnabled(this.progress.soundEnabled);
    }

    toggleSound() {
      this.progress.soundEnabled = !this.progress.soundEnabled;
      this.sound.setEnabled(this.progress.soundEnabled);
      if (this.progress.soundEnabled && this.activeScreen === 'game' && this.gameState === 'playing') {
        this.sound.startMusic();
      }
      this.saveProgress();
      this.syncSoundUI();
    }

    syncSoundUI() {
      const on = this.progress.soundEnabled;
      this.dom.menuSoundLabel.textContent = on ? 'SOUND: ON' : 'SOUND: OFF';
      this.dom.menuSoundIcon.innerHTML = on ? '&#128266;' : '&#128263;';
      this.dom.hudSoundText.textContent = on ? 'SOUND: ON' : 'SOUND: OFF';
    }

    openLevelSelection() {
      this.renderLevelCards();
      this.dom.levelScreen.classList.add('active');
    }

    renderLevelCards() {
      this.dom.levelGrid.innerHTML = '';
      LEVEL_CONFIGS.forEach((lvl, idx) => {
        const unlocked = lvl.id <= this.progress.unlockedLevel;
        const completed = this.progress.completedLevels.includes(lvl.id);

        const card = document.createElement('div');
        card.className = `level-card ${unlocked ? 'unlocked' : 'locked'}`;
        card.innerHTML = `
          <div>
            <div class="level-card-top">
              <span class="level-num">LEVEL ${lvl.id}${completed ? ' &bull; CLEARED' : ''}</span>
              <span class="diff-badge ${lvl.diffClass}">${lvl.difficulty}</span>
            </div>
            <h3 style="margin-top:0.45rem;">${lvl.name}</h3>
            <p style="margin-top:0.4rem;">${lvl.description}</p>
          </div>
          <div>
            <div class="level-meta" style="margin-bottom:0.75rem;">
              <span>Collectibles: ${lvl.collectibles.length} Doll Parts</span>
              <span>Timer: ${lvl.timeLimit > 0 ? this.formatTime(lvl.timeLimit) : 'No Limit'}</span>
              <span>Enemy: ${lvl.enemyName}</span>
            </div>
            <button class="horror-btn ${unlocked ? 'primary' : 'subtle'} small" style="width:100%;" ${unlocked ? '' : 'disabled'}>
              ${unlocked ? 'PLAY LEVEL ' + lvl.id : 'LOCKED (COMPLETE LEVEL ' + (lvl.id - 1) + ')'}
            </button>
          </div>
        `;
        if (unlocked) {
          card.querySelector('button').addEventListener('click', () => {
            this.dom.levelScreen.classList.remove('active');
            this.startLevel(idx);
          });
        }
        this.dom.levelGrid.appendChild(card);
      });
    }

    // -------------------- KEYBOARD HANDLING --------------------
    handleKeyDown(e) {
      const code = e.code;
      const key = e.key ? e.key.toLowerCase() : '';

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
        if (this.activeScreen === 'game') e.preventDefault();
      }

      this.keys.add(code);
      if (key) this.keys.add(key);

      if (this.activeScreen !== 'game') return;

      if (code === 'KeyP' || key === 'p' || code === 'Escape') {
        if (this.gameState === 'playing' || this.gameState === 'paused') {
          this.togglePause();
        }
        return;
      }

      if (code === 'KeyR' || key === 'r') {
        if (['playing', 'paused', 'gameover', 'levelcomplete'].includes(this.gameState)) {
          this.restartLevel();
        }
        return;
      }
    }

    handleKeyUp(e) {
      const code = e.code;
      const key = e.key ? e.key.toLowerCase() : '';
      this.keys.delete(code);
      if (key) this.keys.delete(key);
    }

    isMoveUp() {
      return this.keys.has('KeyW') || this.keys.has('ArrowUp') || this.keys.has('w');
    }
    isMoveDown() {
      return this.keys.has('KeyS') || this.keys.has('ArrowDown') || this.keys.has('s');
    }
    isMoveLeft() {
      return this.keys.has('KeyA') || this.keys.has('ArrowLeft') || this.keys.has('a');
    }
    isMoveRight() {
      return this.keys.has('KeyD') || this.keys.has('ArrowRight') || this.keys.has('d');
    }

    // -------------------- SCREEN & LEVEL MANAGEMENT --------------------
    showScreen(screenName) {
      this.activeScreen = screenName;
      this.dom.menuScreen.classList.toggle('active', screenName === 'menu');
      this.dom.gameScreen.classList.toggle('active', screenName === 'game');
      this.dom.levelScreen.classList.remove('active');
      this.dom.howtoScreen.classList.remove('active');
    }

    hideAllOverlays() {
      this.dom.pauseOverlay.classList.add('hidden');
      this.dom.gameoverOverlay.classList.add('hidden');
      this.dom.levelCompleteOverlay.classList.add('hidden');
      this.dom.victoryOverlay.classList.add('hidden');
      this.dom.interactPrompt.classList.add('hidden');
      this.dom.dangerBorder.classList.add('hidden');
    }

    returnToMenu() {
      this.sound.stopMusic();
      this.sound.isChased = false;
      this.keys.clear();
      this.gameState = 'idle';
      this.hideAllOverlays();
      this.showScreen('menu');
    }

    startLevel(levelIdx) {
      this.currentLevelIndex = levelIdx;
      const cfg = LEVEL_CONFIGS[levelIdx];

      this.showScreen('game');
      this.hideAllOverlays();
      this.keys.clear();
      this.dom.toastContainer.innerHTML = '';

      // Build grid
      this.grid = cfg.map.map((rowStr) => rowStr.split(''));
      this.rows = this.grid.length;
      this.cols = this.grid[0].length;
      this.worldW = this.cols * TILE_SIZE;
      this.worldH = this.rows * TILE_SIZE;

      // Player
      this.player = {
        x: cfg.playerSpawn.col * TILE_SIZE,
        y: cfg.playerSpawn.row * TILE_SIZE,
        radius: 14,
        angle: -Math.PI / 2,
        health: 100,
        maxHealth: 100,
        invulnTimer: 0,
        walkPhase: 0,
        moving: false
      };

      // Enemy
      this.enemy = {
        x: cfg.enemySpawn.col * TILE_SIZE,
        y: cfg.enemySpawn.row * TILE_SIZE,
        radius: 16,
        angle: 0,
        state: 'PATROL', // PATROL | DETECTION | CHASE | RETURN
        patrolIndex: 0,
        detectTimer: 0,
        memoryTimer: 0,
        lastSeenX: cfg.enemySpawn.col * TILE_SIZE,
        lastSeenY: cfg.enemySpawn.row * TILE_SIZE,
        path: [],
        pathCooldown: 0,
        animPhase: 0
      };

      // Collectibles
      this.collectibles = cfg.collectibles.map((c) => ({
        ...c,
        x: c.col * TILE_SIZE,
        y: c.row * TILE_SIZE,
        collected: false,
        bobOffset: Math.random() * Math.PI * 2
      }));

      // Moving obstacles
      this.movingObstacles = cfg.movingObstacles.map((o) => ({
        ...o,
        x: o.x1,
        y: o.y1,
        t: 0,
        dir: 1,
        spin: 0
      }));

      // Moving platforms
      this.movingPlatforms = cfg.movingPlatforms.map((p) => ({
        ...p,
        x: p.x1,
        y: p.y1,
        dx: 0,
        dy: 0,
        t: 0,
        dir: 1
      }));

      this.particles = [];
      this.floatingTexts = [];
      this.timeRemaining = cfg.timeLimit;
      this.levelElapsed = 0;
      this.shiftPhase = 0;
      this.shiftTimer = cfg.shiftInterval || 4.5;
      this.hasDollKey = false;
      this.factoryGateOpen = false;
      this.onPowerSwitch = false;
      this.exitUnlocked = false;
      this.screenShake = 0;
      this.damageFlash = 0;

      this.gameState = 'playing';
      this.sound.isChased = false;
      if (this.progress.soundEnabled) {
        this.sound.startMusic();
      }

      this.updateHUD();
      this.renderCollectiblesBar();
      this.showToast(cfg.tutorialHint, 'warn', 5200);
      this.canvas.focus();
    }

    restartLevel() {
      this.startLevel(this.currentLevelIndex);
    }

    togglePause() {
      if (this.gameState === 'playing') {
        this.gameState = 'paused';
        this.keys.clear();
        this.sound.isChased = false;
        this.dom.pauseOverlay.classList.remove('hidden');
      } else if (this.gameState === 'paused') {
        this.gameState = 'playing';
        this.dom.pauseOverlay.classList.add('hidden');
        this.canvas.focus();
      }
    }

    // -------------------- TILE & COLLISION HELPERS --------------------
    getTile(col, row) {
      if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) return '#';
      return this.grid[row][col];
    }

    isPointOnPlatform(px, py, margin = 6) {
      for (const plat of this.movingPlatforms) {
        if (
          px >= plat.x - margin &&
          px <= plat.x + plat.w + margin &&
          py >= plat.y - margin &&
          py <= plat.y + plat.h + margin
        ) {
          return plat;
        }
      }
      return null;
    }

    isTileSolidForPlayer(col, row, px, py) {
      const ch = this.getTile(col, row);
      if (SOLID_TILES.has(ch)) return true;
      if (ch === 'K' && !this.hasDollKey) return true;
      if (ch === 'G' && !this.factoryGateOpen) return true;
      if (ch === 'E' && !this.exitUnlocked) return true;
      if (ch === '1' && this.shiftPhase === 0) return true;
      if (ch === '2' && this.shiftPhase === 1) return true;
      if (ch === 'X') {
        // Chasm tile is passable ONLY if player is supported by a moving platform!
        const tileCx = (col + 0.5) * TILE_SIZE;
        const tileCy = (row + 0.5) * TILE_SIZE;
        const onPlat = this.isPointOnPlatform(px, py, 8) && this.isPointOnPlatform(tileCx, tileCy, 20);
        return !onPlat;
      }
      return false;
    }

    isTileSolidForEnemy(col, row) {
      const ch = this.getTile(col, row);
      if (SOLID_TILES.has(ch)) return true;
      if (ch === 'X' || ch === 'E') return true;
      if (ch === 'K' && !this.hasDollKey) return true;
      if (ch === 'G' && !this.factoryGateOpen) return true;
      if (ch === '1' && this.shiftPhase === 0) return true;
      if (ch === '2' && this.shiftPhase === 1) return true;
      return false;
    }

    isTileOpaque(col, row) {
      const ch = this.getTile(col, row);
      if (ch === '#') return true;
      if (ch === 'K' && !this.hasDollKey) return true;
      if (ch === 'G' && !this.factoryGateOpen) return true;
      if (ch === '1' && this.shiftPhase === 0) return true;
      if (ch === '2' && this.shiftPhase === 1) return true;
      return false;
    }

    hasLineOfSight(x1, y1, x2, y2) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.hypot(dx, dy);
      const steps = Math.ceil(dist / 16);
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const sx = x1 + dx * t;
        const sy = y1 + dy * t;
        const col = Math.floor(sx / TILE_SIZE);
        const row = Math.floor(sy / TILE_SIZE);
        if (this.isTileOpaque(col, row)) return false;
      }
      return true;
    }

    resolveCircleGridCollision(entity, isPlayer) {
      const r = entity.radius;
      const minCol = Math.floor((entity.x - r - 4) / TILE_SIZE);
      const maxCol = Math.floor((entity.x + r + 4) / TILE_SIZE);
      const minRow = Math.floor((entity.y - r - 4) / TILE_SIZE);
      const maxRow = Math.floor((entity.y + r + 4) / TILE_SIZE);

      for (let row = minRow; row <= maxRow; row++) {
        for (let col = minCol; col <= maxCol; col++) {
          const solid = isPlayer
            ? this.isTileSolidForPlayer(col, row, entity.x, entity.y)
            : this.isTileSolidForEnemy(col, row);
          if (!solid) continue;

          const rx = col * TILE_SIZE;
          const ry = row * TILE_SIZE;
          const closestX = Math.max(rx, Math.min(entity.x, rx + TILE_SIZE));
          const closestY = Math.max(ry, Math.min(entity.y, ry + TILE_SIZE));
          const dx = entity.x - closestX;
          const dy = entity.y - closestY;
          const distSq = dx * dx + dy * dy;

          if (distSq < r * r) {
            const dist = Math.sqrt(distSq);
            if (dist > 0.0001) {
              const overlap = r - dist;
              entity.x += (dx / dist) * overlap;
              entity.y += (dy / dist) * overlap;
            } else {
              // Inside tile center fallback: push out toward nearest open neighbor
              entity.x += r;
            }
          }
        }
      }

      entity.x = Math.max(r, Math.min(this.worldW - r, entity.x));
      entity.y = Math.max(r, Math.min(this.worldH - r, entity.y));
    }

    // BFS Grid Pathfinding for Enemy AI
    computeGridPath(startX, startY, targetX, targetY) {
      const sCol = Math.max(0, Math.min(this.cols - 1, Math.floor(startX / TILE_SIZE)));
      const sRow = Math.max(0, Math.min(this.rows - 1, Math.floor(startY / TILE_SIZE)));
      const tCol = Math.max(0, Math.min(this.cols - 1, Math.floor(targetX / TILE_SIZE)));
      const tRow = Math.max(0, Math.min(this.rows - 1, Math.floor(targetY / TILE_SIZE)));

      if (sCol === tCol && sRow === tRow) return [];

      const total = this.rows * this.cols;
      const visited = new Uint8Array(total);
      const parent = new Int32Array(total).fill(-1);
      const queue = [];

      const startIdx = sRow * this.cols + sCol;
      const targetIdx = tRow * this.cols + tCol;
      visited[startIdx] = 1;
      queue.push(startIdx);

      let found = false;
      let head = 0;
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ];

      while (head < queue.length) {
        const curr = queue[head++];
        if (curr === targetIdx) {
          found = true;
          break;
        }
        const cr = Math.floor(curr / this.cols);
        const cc = curr % this.cols;

        for (const [dc, dr] of dirs) {
          const nc = cc + dc;
          const nr = cr + dr;
          if (nc < 0 || nc >= this.cols || nr < 0 || nr >= this.rows) continue;
          const nIdx = nr * this.cols + nc;
          if (visited[nIdx]) continue;
          if (this.isTileSolidForEnemy(nc, nr) && nIdx !== targetIdx) continue;
          visited[nIdx] = 1;
          parent[nIdx] = curr;
          queue.push(nIdx);
        }
      }

      if (!found) return [];

      const path = [];
      let cur = targetIdx;
      while (cur !== -1 && cur !== startIdx) {
        const r = Math.floor(cur / this.cols);
        const c = cur % this.cols;
        path.push({ x: (c + 0.5) * TILE_SIZE, y: (r + 0.5) * TILE_SIZE });
        cur = parent[cur];
      }
      path.reverse();
      return path;
    }

    // -------------------- AUTOMATIC COLLECTION & INTERACTION --------------------
    checkAutoCollect() {
      const px = this.player.x;
      const py = this.player.y;
      // Physical overlap between player circle and collectible object
      const touchRadius = this.player.radius + 10;

      for (const item of this.collectibles) {
        if (item.collected) continue;
        const dist = Math.hypot(item.x - px, item.y - py);
        if (dist < touchRadius) {
          this.collectItem(item);
        }
      }
    }

    collectItem(item) {
      if (item.collected) return;
      item.collected = true;

      this.sound.playCollect();
      this.spawnBurst(item.x, item.y, '#6ce3a9', 18);

      const collectedCount = this.collectibles.filter((c) => c.collected).length;
      const total = this.collectibles.length;

      if (item.id === 'key') {
        this.hasDollKey = true;
        this.showToast(`DOLL KEY COLLECTED! Sealed mansion doors (K) unlocked!`, 'success', 3600);
        this.sound.playUnlock();
      } else {
        this.showToast(`${item.name.toUpperCase()} COLLECTED! (${collectedCount}/${total})`, 'success', 2600);
      }

      const remaining = total - collectedCount;
      if (remaining === 0) {
        this.exitUnlocked = true;
        this.sound.playUnlock();
        this.showToast('ALL DOLL PARTS COLLECTED! Reach the glowing EXIT DOOR!', 'success', 4500);
      }

      this.updateHUD();
      this.renderCollectiblesBar();
    }

    findNearbyExit() {
      const px = this.player.x;
      const py = this.player.y;
      const pCol = Math.floor(px / TILE_SIZE);
      const pRow = Math.floor(py / TILE_SIZE);

      for (let r = pRow - 1; r <= pRow + 1; r++) {
        for (let c = pCol - 1; c <= pCol + 1; c++) {
          if (this.getTile(c, r) === 'E') {
            const ex = (c + 0.5) * TILE_SIZE;
            const ey = (r + 0.5) * TILE_SIZE;
            if (Math.hypot(ex - px, ey - py) < 62) {
              return { col: c, row: r };
            }
          }
        }
      }
      return null;
    }

    // -------------------- MAIN UPDATE LOOP --------------------
    loop(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTime) / 1000));
      this.lastFrameTime = now;
      this.globalTime += dt;

      if (this.activeScreen === 'menu') {
        this.menuBg.update(dt, this.globalTime);
      } else if (this.activeScreen === 'game') {
        if (this.gameState === 'playing') {
          this.updateGame(dt, now);
        }
        this.renderGame();
      }

      requestAnimationFrame((t) => this.loop(t));
    }

    updateGame(dt, nowMs) {
      const cfg = LEVEL_CONFIGS[this.currentLevelIndex];
      this.levelElapsed += dt;

      // Countdown Timer (Levels 2 & 3)
      if (cfg.timeLimit > 0) {
        this.timeRemaining -= dt;
        if (this.timeRemaining <= 0) {
          this.timeRemaining = 0;
          this.updateHUD();
          this.triggerGameOver('Time ran out before you could escape!');
          return;
        }
      }

      // Shifting Stage Geometry (Level 3)
      if (cfg.hasShiftingWalls) {
        this.shiftTimer -= dt;
        if (this.shiftTimer <= 0) {
          this.shiftTimer = cfg.shiftInterval || 4.5;
          this.shiftPhase = 1 - this.shiftPhase;
          this.sound.playUnlock();
          // Ensure player isn't trapped inside newly closed wall
          this.ensurePlayerNotTrappedInShift();
        }
      }

      // Moving Platforms
      for (const plat of this.movingPlatforms) {
        const prevX = plat.x;
        const prevY = plat.y;
        const dist = Math.hypot(plat.x2 - plat.x1, plat.y2 - plat.y1);
        if (dist > 0) {
          plat.t += (plat.dir * plat.speed * dt) / dist;
          if (plat.t >= 1) {
            plat.t = 1;
            plat.dir = -1;
          } else if (plat.t <= 0) {
            plat.t = 0;
            plat.dir = 1;
          }
          plat.x = plat.x1 + (plat.x2 - plat.x1) * plat.t;
          plat.y = plat.y1 + (plat.y2 - plat.y1) * plat.t;
        }
        plat.dx = plat.x - prevX;
        plat.dy = plat.y - prevY;
      }

      // Carry player if standing on a moving platform
      const standingPlat = this.isPointOnPlatform(this.player.x, this.player.y, 4);
      if (standingPlat) {
        this.player.x += standingPlat.dx;
        this.player.y += standingPlat.dy;
      }

      // Player Movement
      let mx = 0;
      let my = 0;
      if (this.isMoveUp()) my -= 1;
      if (this.isMoveDown()) my += 1;
      if (this.isMoveLeft()) mx -= 1;
      if (this.isMoveRight()) mx += 1;

      if (mx !== 0 || my !== 0) {
        const len = Math.hypot(mx, my);
        mx /= len;
        my /= len;
        this.player.x += mx * cfg.playerSpeed * dt;
        this.player.y += my * cfg.playerSpeed * dt;
        const targetAngle = Math.atan2(my, mx);
        this.player.angle = this.lerpAngle(this.player.angle, targetAngle, Math.min(1, dt * 14));
        this.player.walkPhase += dt * 11;
        this.player.moving = true;
        this.sound.playFootstep(nowMs);
      } else {
        this.player.moving = false;
      }

      this.resolveCircleGridCollision(this.player, true);

      // Automatic collision-based doll part collection
      this.checkAutoCollect();

      if (this.player.invulnTimer > 0) {
        this.player.invulnTimer = Math.max(0, this.player.invulnTimer - dt);
      }

      // Check Power Switch 'S' (Level 3) & Exit Door 'E'
      const pCol = Math.floor(this.player.x / TILE_SIZE);
      const pRow = Math.floor(this.player.y / TILE_SIZE);

      if (this.getTile(pCol, pRow) === 'S') {
        if (!this.onPowerSwitch) {
          this.onPowerSwitch = true;
          this.factoryGateOpen = !this.factoryGateOpen;
          this.sound.playUnlock();
          this.showToast(
            this.factoryGateOpen ? 'Power Switch Activated: Factory Gate (G) OPENED!' : 'Factory Gate (G) CLOSED!',
            this.factoryGateOpen ? 'success' : 'warn',
            3200
          );
        }
      } else {
        this.onPowerSwitch = false;
      }

      for (let r = pRow - 1; r <= pRow + 1; r++) {
        for (let c = pCol - 1; c <= pCol + 1; c++) {
          if (this.getTile(c, r) === 'E') {
            const ex = (c + 0.5) * TILE_SIZE;
            const ey = (r + 0.5) * TILE_SIZE;
            if (Math.hypot(ex - this.player.x, ey - this.player.y) < 44 && this.exitUnlocked) {
              this.completeLevel();
              return;
            }
          }
        }
      }

      // Moving Obstacles (Hazards)
      for (const obs of this.movingObstacles) {
        const dist = Math.hypot(obs.x2 - obs.x1, obs.y2 - obs.y1);
        if (dist > 0) {
          obs.t += (obs.dir * obs.speed * dt) / dist;
          if (obs.t >= 1) {
            obs.t = 1;
            obs.dir = -1;
          } else if (obs.t <= 0) {
            obs.t = 0;
            obs.dir = 1;
          }
          obs.x = obs.x1 + (obs.x2 - obs.x1) * obs.t;
          obs.y = obs.y1 + (obs.y2 - obs.y1) * obs.t;
        }
        obs.spin += dt * 7;

        const dToPlayer = Math.hypot(obs.x - this.player.x, obs.y - this.player.y);
        if (dToPlayer < obs.radius + this.player.radius - 2 && this.player.invulnTimer <= 0) {
          this.damagePlayer(obs.damage, `Hit by ${obs.label}!`);
          if (this.gameState !== 'playing') return;
        }
      }

      // Update Enemy AI
      this.updateEnemyAI(dt, cfg);
      if (this.gameState !== 'playing') return;

      // Exit door proximity prompt
      const nearbyExit = this.findNearbyExit();
      if (nearbyExit) {
        this.dom.interactPrompt.classList.remove('hidden');
        if (this.exitUnlocked) {
          this.dom.interactPrompt.innerHTML = `Exit Unlocked &mdash; Walk into the <span>EXIT DOOR</span> to escape!`;
        } else {
          const rem = this.collectibles.filter((c) => !c.collected).length;
          this.dom.interactPrompt.innerHTML = `Exit Locked &mdash; Collect ${rem} more doll part${rem > 1 ? 's' : ''}`;
        }
      } else {
        this.dom.interactPrompt.classList.add('hidden');
      }

      // Particles & FX
      this.updateParticles(dt);
      this.damageFlash = Math.max(0, this.damageFlash - dt * 2.5);
      this.screenShake = Math.max(0, this.screenShake - dt * 18);

      // Smooth Camera Follow
      const targetCamX = Math.max(0, Math.min(this.worldW - VIEW_W, this.player.x - VIEW_W / 2));
      const targetCamY = Math.max(0, Math.min(this.worldH - VIEW_H, this.player.y - VIEW_H / 2));
      this.camera.x += (targetCamX - this.camera.x) * Math.min(1, dt * 10);
      this.camera.y += (targetCamY - this.camera.y) * Math.min(1, dt * 10);

      this.updateHUD();
    }

    ensurePlayerNotTrappedInShift() {
      const col = Math.floor(this.player.x / TILE_SIZE);
      const row = Math.floor(this.player.y / TILE_SIZE);
      if (!this.isTileSolidForPlayer(col, row, this.player.x, this.player.y)) return;

      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (const [dc, dr] of dirs) {
        if (!this.isTileSolidForPlayer(col + dc, row + dr, (col + dc + 0.5) * TILE_SIZE, (row + dr + 0.5) * TILE_SIZE)) {
          this.player.x = (col + dc + 0.5) * TILE_SIZE;
          this.player.y = (row + dr + 0.5) * TILE_SIZE;
          return;
        }
      }
    }

    updateEnemyAI(dt, cfg) {
      const e = this.enemy;
      const p = this.player;
      const dist = Math.hypot(p.x - e.x, p.y - e.y);
      const canSee = dist <= cfg.enemyDetectRange && this.hasLineOfSight(e.x, e.y, p.x, p.y);
      const closeSense = dist <= 58 && this.hasLineOfSight(e.x, e.y, p.x, p.y);
      const spotted = canSee || closeSense;

      e.animPhase += dt * (e.state === 'CHASE' ? 11 : 6);
      e.pathCooldown = Math.max(0, e.pathCooldown - dt);

      // State Machine: PATROL -> DETECTION -> CHASE -> RETURN -> PATROL
      if (e.state === 'PATROL') {
        if (spotted) {
          e.state = 'DETECTION';
          e.detectTimer = cfg.enemyDetectDelay;
          e.lastSeenX = p.x;
          e.lastSeenY = p.y;
          this.sound.playAlert();
        }
      } else if (e.state === 'DETECTION') {
        e.lastSeenX = p.x;
        e.lastSeenY = p.y;
        e.detectTimer -= dt;
        if (!spotted && e.detectTimer > cfg.enemyDetectDelay * 0.5) {
          e.state = 'RETURN';
        } else if (e.detectTimer <= 0) {
          e.state = 'CHASE';
          e.memoryTimer = cfg.enemyMemoryTime;
          e.pathCooldown = 0;
        }
      } else if (e.state === 'CHASE') {
        if (spotted) {
          e.lastSeenX = p.x;
          e.lastSeenY = p.y;
          e.memoryTimer = cfg.enemyMemoryTime;
        } else {
          e.memoryTimer -= dt;
          if (e.memoryTimer <= 0 || dist > cfg.enemyChaseLeash) {
            e.state = 'RETURN';
            e.pathCooldown = 0;
          }
        }
      } else if (e.state === 'RETURN') {
        if (spotted) {
          e.state = 'DETECTION';
          e.detectTimer = cfg.enemyDetectDelay * 0.6;
          e.lastSeenX = p.x;
          e.lastSeenY = p.y;
          this.sound.playAlert();
        }
      }

      // Danger UI & Heartbeat
      const chasing = e.state === 'CHASE' || e.state === 'DETECTION';
      this.sound.isChased = e.state === 'CHASE';
      this.dom.dangerBorder.classList.toggle('hidden', !chasing);

      // Movement target & speed
      let speed = cfg.enemyPatrolSpeed;
      let targetX = e.x;
      let targetY = e.y;

      if (e.state === 'PATROL') {
        const wp = cfg.patrolPoints[e.patrolIndex];
        targetX = wp.col * TILE_SIZE;
        targetY = wp.row * TILE_SIZE;
        if (Math.hypot(targetX - e.x, targetY - e.y) < 18) {
          e.patrolIndex = (e.patrolIndex + 1) % cfg.patrolPoints.length;
        }
      } else if (e.state === 'DETECTION') {
        speed = cfg.enemyPatrolSpeed * 0.45;
        targetX = e.lastSeenX;
        targetY = e.lastSeenY;
      } else if (e.state === 'CHASE') {
        speed = cfg.enemyChaseSpeed;
        targetX = spotted ? p.x : e.lastSeenX;
        targetY = spotted ? p.y : e.lastSeenY;
      } else if (e.state === 'RETURN') {
        speed = cfg.enemyPatrolSpeed * 1.05;
        const wp = cfg.patrolPoints[e.patrolIndex];
        targetX = wp.col * TILE_SIZE;
        targetY = wp.row * TILE_SIZE;
        if (Math.hypot(targetX - e.x, targetY - e.y) < 22) {
          e.state = 'PATROL';
        }
      }

      // Pathfinding when chasing or returning
      let moveDestX = targetX;
      let moveDestY = targetY;
      if (!this.hasLineOfSight(e.x, e.y, targetX, targetY) || e.state === 'CHASE' || e.state === 'RETURN') {
        if (e.pathCooldown <= 0 || e.path.length === 0) {
          e.path = this.computeGridPath(e.x, e.y, targetX, targetY);
          e.pathCooldown = e.state === 'CHASE' ? 0.25 : 0.45;
        }
        if (e.path.length > 0) {
          const nextNode = e.path[0];
          if (Math.hypot(nextNode.x - e.x, nextNode.y - e.y) < 14) {
            e.path.shift();
          }
          if (e.path.length > 0) {
            moveDestX = e.path[0].x;
            moveDestY = e.path[0].y;
          }
        }
      }

      const mdx = moveDestX - e.x;
      const mdy = moveDestY - e.y;
      const mlen = Math.hypot(mdx, mdy);
      if (mlen > 2) {
        e.x += (mdx / mlen) * speed * dt;
        e.y += (mdy / mlen) * speed * dt;
        e.angle = this.lerpAngle(e.angle, Math.atan2(mdy, mdx), Math.min(1, dt * 10));
      }

      this.resolveCircleGridCollision(e, false);

      // Catch check
      const catchDist = Math.hypot(p.x - e.x, p.y - e.y);
      if (catchDist < p.radius + e.radius - 3) {
        this.player.health = 0;
        this.updateHUD();
        this.triggerGameOver(`${cfg.enemyName} caught you in the dark!`);
      }
    }

    damagePlayer(amount, reason) {
      this.player.health = Math.max(0, this.player.health - amount);
      this.player.invulnTimer = 1.15;
      this.damageFlash = 0.9;
      this.screenShake = 8;
      this.sound.playHurt();
      this.spawnBurst(this.player.x, this.player.y, '#e62e49', 16);
      this.showToast(`${reason} (-${amount} HP)`, 'warn', 2000);
      this.updateHUD();

      if (this.player.health <= 0) {
        this.triggerGameOver('You succumbed to your injuries in the haunted dark.');
      }
    }

    triggerGameOver(reason) {
      this.gameState = 'gameover';
      this.keys.clear();
      this.sound.stopMusic();
      this.sound.isChased = false;
      this.sound.playGameOver();
      this.dom.dangerBorder.classList.add('hidden');
      this.dom.interactPrompt.classList.add('hidden');

      const collected = this.collectibles.filter((c) => c.collected).length;
      this.dom.gameoverReason.textContent = reason;
      this.dom.goLevel.textContent = `${this.currentLevelIndex + 1} (${LEVEL_CONFIGS[this.currentLevelIndex].name})`;
      this.dom.goParts.textContent = `${collected} / ${this.collectibles.length}`;
      this.dom.gameoverOverlay.classList.remove('hidden');
    }

    completeLevel() {
      const cfg = LEVEL_CONFIGS[this.currentLevelIndex];
      this.gameState = 'levelcomplete';
      this.keys.clear();
      this.sound.stopMusic();
      this.sound.isChased = false;
      this.sound.playVictory();
      this.dom.dangerBorder.classList.add('hidden');
      this.dom.interactPrompt.classList.add('hidden');

      this.levelTimes[cfg.id] = Math.round(this.levelElapsed);
      if (!this.progress.completedLevels.includes(cfg.id)) {
        this.progress.completedLevels.push(cfg.id);
      }
      if (cfg.id < 3 && this.progress.unlockedLevel < cfg.id + 1) {
        this.progress.unlockedLevel = cfg.id + 1;
      }
      this.saveProgress();

      if (cfg.id === 3) {
        // Final Victory Screen
        this.gameState = 'victory';
        const totalSeconds = (this.levelTimes[1] || 0) + (this.levelTimes[2] || 0) + (this.levelTimes[3] || 0);
        this.dom.victoryTotalTime.textContent = this.formatTime(totalSeconds);
        this.dom.victoryOverlay.classList.remove('hidden');
      } else {
        this.dom.lcUnlockBadge.textContent = `LEVEL ${cfg.id + 1} UNLOCKED!`;
        this.dom.lcTitle.textContent = cfg.completionTitle;
        this.dom.lcMessage.textContent = cfg.completionMessage;
        this.dom.lcTime.textContent = this.formatTime(Math.round(this.levelElapsed));
        this.dom.lcParts.textContent = `${this.collectibles.length} / ${this.collectibles.length}`;
        this.dom.levelCompleteOverlay.classList.remove('hidden');
      }
    }

    // -------------------- HUD & UI HELPERS --------------------
    updateHUD() {
      const cfg = LEVEL_CONFIGS[this.currentLevelIndex];
      this.dom.hudLevelName.textContent = cfg.shortName;
      this.dom.hudDifficulty.textContent = cfg.difficulty;
      this.dom.hudDifficulty.className = `diff-badge ${cfg.diffClass}`;

      const hp = Math.max(0, Math.round(this.player.health));
      this.dom.hudHealthFill.style.width = `${hp}%`;
      this.dom.hudHealthText.textContent = `${hp}%`;

      if (cfg.timeLimit > 0) {
        const secs = Math.max(0, Math.ceil(this.timeRemaining));
        this.dom.hudTimer.textContent = this.formatTime(secs);
        this.dom.hudTimerPill.classList.toggle('urgent', secs <= 30);
      } else {
        this.dom.hudTimer.textContent = 'NO LIMIT';
        this.dom.hudTimerPill.classList.remove('urgent');
      }

      const collected = this.collectibles.filter((c) => c.collected).length;
      const total = this.collectibles.length;
      this.dom.hudPartsCount.textContent = `${collected} / ${total}`;
      this.dom.hudPartsRemaining.textContent = `${total - collected}`;
    }

    renderCollectiblesBar() {
      this.dom.collectiblesBar.innerHTML = '';
      for (const item of this.collectibles) {
        const chip = document.createElement('div');
        chip.className = `part-chip ${item.collected ? 'collected' : ''}`;
        chip.innerHTML = `<span class="part-dot"></span><span>${item.name}</span>`;
        this.dom.collectiblesBar.appendChild(chip);
      }
    }

    showToast(text, type = 'info', duration = 2800) {
      const el = document.createElement('div');
      el.className = `toast-msg ${type}`;
      el.textContent = text;
      this.dom.toastContainer.appendChild(el);
      setTimeout(() => {
        el.remove();
      }, duration);
    }

    formatTime(totalSec) {
      const m = Math.floor(totalSec / 60);
      const s = totalSec % 60;
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    lerpAngle(a, b, t) {
      let diff = b - a;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      return a + diff * t;
    }

    spawnBurst(x, y, color, count = 12) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 30 + Math.random() * 110;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.4 + Math.random() * 0.4,
          maxLife: 0.8,
          color,
          size: 2 + Math.random() * 3
        });
      }
    }

    updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }
    }

    // -------------------- CANVAS RENDERING --------------------
    renderGame() {
      const ctx = this.ctx;
      const cfg = LEVEL_CONFIGS[this.currentLevelIndex];
      ctx.clearRect(0, 0, VIEW_W, VIEW_H);

      const shakeX = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0;
      const shakeY = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0;

      ctx.save();
      ctx.translate(-Math.round(this.camera.x + shakeX), -Math.round(this.camera.y + shakeY));

      // Visible tile bounds
      const startCol = Math.max(0, Math.floor(this.camera.x / TILE_SIZE) - 1);
      const endCol = Math.min(this.cols - 1, Math.ceil((this.camera.x + VIEW_W) / TILE_SIZE) + 1);
      const startRow = Math.max(0, Math.floor(this.camera.y / TILE_SIZE) - 1);
      const endRow = Math.min(this.rows - 1, Math.ceil((this.camera.y + VIEW_H) / TILE_SIZE) + 1);

      // 1. Floor & Tile Pass
      for (let r = startRow; r <= endRow; r++) {
        for (let c = startCol; c <= endCol; c++) {
          this.drawTile(ctx, c, r, this.grid[r][c], cfg);
        }
      }

      // Subtle atmospheric room markings on floor
      if (cfg.roomLabels) {
        ctx.save();
        ctx.font = 'bold 12px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(235, 215, 205, 0.16)';
        for (const lbl of cfg.roomLabels) {
          ctx.fillText(lbl.text, lbl.col * TILE_SIZE, lbl.row * TILE_SIZE);
        }
        ctx.restore();
      }

      // 2. Moving Platforms (drawn over chasm X tiles)
      for (const plat of this.movingPlatforms) {
        this.drawMovingPlatform(ctx, plat);
      }

      // 3. Collectibles
      for (const item of this.collectibles) {
        if (!item.collected) this.drawCollectible(ctx, item);
      }

      // 4. Moving Obstacles
      for (const obs of this.movingObstacles) {
        this.drawMovingObstacle(ctx, obs);
      }

      // 5. Player
      this.drawPlayer(ctx, this.player);

      // 6. Enemy
      this.drawEnemy(ctx, this.enemy, cfg);

      // 7. Particles
      for (const pt of this.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.restore();

      // 8. Dynamic Darkness & Flashlight Lighting Pass
      this.renderLighting(cfg);
      ctx.drawImage(this.lightCanvas, 0, 0);

      // 9. Draw glowing enemy eyes & collectible hints slightly visible through darkness
      ctx.save();
      ctx.translate(-Math.round(this.camera.x + shakeX), -Math.round(this.camera.y + shakeY));
      this.drawEnemyEyesOverlay(ctx, this.enemy);
      ctx.restore();

      // 10. Damage Vignette Flash
      if (this.damageFlash > 0.01) {
        ctx.fillStyle = `rgba(210, 20, 40, ${this.damageFlash * 0.45})`;
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      }
    }

    drawTile(ctx, col, row, ch, cfg) {
      const x = col * TILE_SIZE;
      const y = row * TILE_SIZE;
      const pal = cfg.floorPalette;

      // Base floor
      ctx.fillStyle = (col + row) % 2 === 0 ? pal.base : pal.alt;
      ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

      // Floorboards / subtle grid detail
      ctx.strokeStyle = pal.plank;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);

      if (ch === 'D') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
      } else if (ch === 'R') {
        ctx.fillStyle = pal.rug;
        ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        ctx.strokeStyle = pal.rugTrim;
        ctx.strokeRect(x + 5, y + 5, TILE_SIZE - 10, TILE_SIZE - 10);
      } else if (ch === 'T') {
        ctx.fillStyle = (col + row) % 2 === 0 ? '#2b2830' : '#18161c';
        ctx.fillRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
      } else if (ch === 'B') {
        ctx.fillStyle = '#1b2026';
        ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        ctx.strokeStyle = '#2d3640';
        for (let gx = x + 8; gx < x + TILE_SIZE; gx += 10) {
          ctx.beginPath();
          ctx.moveTo(gx, y + 4);
          ctx.lineTo(gx, y + TILE_SIZE - 4);
          ctx.stroke();
        }
      } else if (ch === 'H') {
        // Hidden passage floor
        ctx.fillStyle = '#120f18';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.strokeStyle = 'rgba(130, 100, 175, 0.2)';
        ctx.strokeRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);
      } else if (ch === 'X') {
        // Abyssal factory pit / chasm
        ctx.fillStyle = '#030305';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.strokeStyle = 'rgba(200, 55, 40, 0.18)';
        ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      } else if (ch === '#') {
        // Wall block with 3D top bevel
        ctx.fillStyle = '#261e29';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#362b3a';
        ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, 10);
        ctx.strokeStyle = '#110c14';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
      } else if (ch === 'b') {
        // Dusty Bed or Industrial Tank
        ctx.fillStyle = cfg.id === 3 ? '#2c3540' : '#4a262c';
        ctx.fillRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);
        ctx.fillStyle = cfg.id === 3 ? '#465466' : '#857774';
        ctx.fillRect(x + 8, y + 8, TILE_SIZE - 16, 12);
      } else if (ch === 't') {
        // Broken Table
        ctx.fillStyle = '#4d3221';
        ctx.fillRect(x + 6, y + 8, TILE_SIZE - 12, TILE_SIZE - 16);
        ctx.strokeStyle = '#24150c';
        ctx.strokeRect(x + 6, y + 8, TILE_SIZE - 12, TILE_SIZE - 16);
      } else if (ch === 'c') {
        // Broken Chair / Wooden Crate
        ctx.fillStyle = '#5c3c24';
        ctx.fillRect(x + 10, y + 10, TILE_SIZE - 20, TILE_SIZE - 20);
        ctx.strokeStyle = '#2b190d';
        ctx.beginPath();
        ctx.moveTo(x + 10, y + 10);
        ctx.lineTo(x + TILE_SIZE - 10, y + TILE_SIZE - 10);
        ctx.stroke();
      } else if (ch === 's') {
        // Bookshelf / Storage Rack
        ctx.fillStyle = '#3b2419';
        ctx.fillRect(x + 3, y + 4, TILE_SIZE - 6, TILE_SIZE - 8);
        ctx.fillStyle = '#733038';
        ctx.fillRect(x + 6, y + 8, 8, TILE_SIZE - 16);
        ctx.fillStyle = '#36586e';
        ctx.fillRect(x + 17, y + 8, 8, TILE_SIZE - 16);
        ctx.fillStyle = '#7d6332';
        ctx.fillRect(x + 28, y + 8, 8, TILE_SIZE - 16);
      } else if (ch === 'w') {
        // Wardrobe / Locker
        ctx.fillStyle = '#2f201b';
        ctx.fillRect(x + 5, y + 4, TILE_SIZE - 10, TILE_SIZE - 8);
        ctx.strokeStyle = '#150d0a';
        ctx.beginPath();
        ctx.moveTo(x + TILE_SIZE / 2, y + 5);
        ctx.lineTo(x + TILE_SIZE / 2, y + TILE_SIZE - 5);
        ctx.stroke();
      } else if (ch === 'k') {
        // Kitchen Counter / Boiler Furnace
        ctx.fillStyle = cfg.id === 3 ? '#5e2318' : '#3a3742';
        ctx.fillRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);
        if (cfg.id === 3) {
          ctx.fillStyle = `rgba(255, 115, 35, ${0.55 + Math.sin(this.globalTime * 6) * 0.25})`;
          ctx.fillRect(x + 12, y + 14, TILE_SIZE - 24, TILE_SIZE - 28);
        }
      } else if (ch === 'p') {
        // Dusty Sofa
        ctx.fillStyle = '#572230';
        ctx.fillRect(x + 5, y + 8, TILE_SIZE - 10, TILE_SIZE - 14);
        ctx.fillStyle = '#3d1520';
        ctx.fillRect(x + 5, y + 6, TILE_SIZE - 10, 10);
      } else if (ch === 'K') {
        // Key-Locked Door
        if (!this.hasDollKey) {
          ctx.fillStyle = '#4e3522';
          ctx.fillRect(x + 2, y + 4, TILE_SIZE - 4, TILE_SIZE - 8);
          ctx.strokeStyle = '#d49a35';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 6, y + 8, TILE_SIZE - 12, TILE_SIZE - 16);
          // Keyhole
          ctx.fillStyle = '#f2c14e';
          ctx.beginPath();
          ctx.arc(x + TILE_SIZE / 2, y + TILE_SIZE / 2 - 2, 5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = 'rgba(110, 220, 160, 0.35)';
          ctx.strokeRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);
        }
      } else if (ch === 'G') {
        // Factory Power Gate
        if (!this.factoryGateOpen) {
          ctx.fillStyle = '#3a1a22';
          ctx.fillRect(x + 2, y + 6, TILE_SIZE - 4, TILE_SIZE - 12);
          ctx.strokeStyle = '#e62e49';
          ctx.lineWidth = 2;
          for (let bx = x + 8; bx < x + TILE_SIZE - 4; bx += 10) {
            ctx.beginPath();
            ctx.moveTo(bx, y + 6);
            ctx.lineTo(bx, y + TILE_SIZE - 6);
            ctx.stroke();
          }
        } else {
          ctx.strokeStyle = 'rgba(70, 220, 140, 0.35)';
          ctx.strokeRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);
        }
      } else if (ch === 'S') {
        // Power Switch
        ctx.fillStyle = '#252a34';
        ctx.fillRect(x + 12, y + 12, TILE_SIZE - 24, TILE_SIZE - 24);
        ctx.fillStyle = this.factoryGateOpen ? '#38e08d' : '#ff4757';
        ctx.beginPath();
        ctx.arc(x + TILE_SIZE / 2, y + TILE_SIZE / 2, 8, 0, Math.PI * 2);
        ctx.fill();
      } else if (ch === '1' || ch === '2') {
        // Shifting Stage Geometry Wall
        const closed = (ch === '1' && this.shiftPhase === 0) || (ch === '2' && this.shiftPhase === 1);
        const warning = this.shiftTimer < 1.1;
        if (closed) {
          ctx.fillStyle = warning ? '#6e4020' : '#3a3e4d';
          ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          ctx.strokeStyle = warning ? '#f5b041' : '#738299';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);
        } else {
          ctx.strokeStyle = warning ? 'rgba(245, 176, 65, 0.7)' : 'rgba(115, 130, 153, 0.25)';
          ctx.setLineDash([5, 5]);
          ctx.strokeRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);
          ctx.setLineDash([]);
        }
      } else if (ch === 'E') {
        // Exit Door
        ctx.fillStyle = this.exitUnlocked ? '#1e523a' : '#4a1c24';
        ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        ctx.strokeStyle = this.exitUnlocked ? '#52f2a2' : '#d9485f';
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(this.exitUnlocked ? 'EXIT' : 'LOCK', x + TILE_SIZE / 2, y + TILE_SIZE / 2 + 4);
      }
    }

    drawMovingPlatform(ctx, plat) {
      ctx.save();
      ctx.fillStyle = '#3c4554';
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
      ctx.strokeStyle = '#9aa8bd';
      ctx.lineWidth = 2;
      ctx.strokeRect(plat.x + 1, plat.y + 1, plat.w - 2, plat.h - 2);
      // Hazard stripes on edge
      ctx.fillStyle = '#d49a35';
      ctx.fillRect(plat.x + 6, plat.y + 6, plat.w - 12, 5);
      ctx.fillRect(plat.x + 6, plat.y + plat.h - 11, plat.w - 12, 5);
      ctx.restore();
    }

    drawMovingObstacle(ctx, obs) {
      ctx.save();
      ctx.translate(obs.x, obs.y);
      ctx.rotate(obs.spin);
      ctx.fillStyle = '#8b1929';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const r = i % 2 === 0 ? obs.radius + 3 : obs.radius - 5;
        if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
        else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ff6b7f';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#180c12';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawCollectible(ctx, item) {
      const bob = Math.sin(this.globalTime * 4 + item.bobOffset) * 4;
      const cx = item.x;
      const cy = item.y + bob;

      // Eerie glow
      const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 22);
      glow.addColorStop(0, item.id === 'key' ? 'rgba(255, 210, 90, 0.85)' : 'rgba(110, 240, 185, 0.8)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, cy);
      if (item.type === 'head') {
        ctx.fillStyle = '#e8dcd3';
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        // Button eyes
        ctx.fillStyle = '#1d1318';
        ctx.beginPath();
        ctx.arc(-3.5, -1, 2.2, 0, Math.PI * 2);
        ctx.arc(3.5, -1, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (item.type === 'key') {
        ctx.strokeStyle = '#ffd15c';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(-5, 0, 5, 0, Math.PI * 2);
        ctx.moveTo(0, 0);
        ctx.lineTo(11, 0);
        ctx.moveTo(8, 0);
        ctx.lineTo(8, 5);
        ctx.moveTo(11, 0);
        ctx.lineTo(11, 4);
        ctx.stroke();
      } else if (item.type === 'eye') {
        ctx.fillStyle = '#f2f0ec';
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#c42742';
        ctx.beginPath();
        ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#090609';
        ctx.beginPath();
        ctx.arc(0, 0, 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (item.type === 'heart') {
        ctx.fillStyle = '#e62e49';
        ctx.beginPath();
        ctx.moveTo(0, 8);
        ctx.bezierCurveTo(-12, 0, -10, -10, 0, -4);
        ctx.bezierCurveTo(10, -10, 12, 0, 0, 8);
        ctx.fill();
      } else if (item.type === 'body') {
        ctx.fillStyle = '#d9c5b8';
        ctx.fillRect(-7, -9, 14, 18);
        ctx.strokeStyle = '#732635';
        ctx.strokeRect(-7, -9, 14, 18);
      } else {
        // Hand / Arm / Leg / Foot
        ctx.fillStyle = '#e0cfc3';
        ctx.beginPath();
        ctx.roundRect(-4, -9, 8, 18, 3);
        ctx.fill();
        ctx.strokeStyle = '#5e4942';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.restore();
    }

    drawPlayer(ctx, p) {
      if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 14) % 2 === 0) return;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);

      const stride = p.moving ? Math.sin(p.walkPhase) * 5 : 0;

      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.arc(0, 2, p.radius + 2, 0, Math.PI * 2);
      ctx.fill();

      // Feet stride
      ctx.fillStyle = '#1b1d24';
      ctx.beginPath();
      ctx.arc(stride, -7, 4.5, 0, Math.PI * 2);
      ctx.arc(-stride, 7, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Shoulders / Coat
      ctx.fillStyle = '#334d66';
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      // Flashlight arm
      ctx.fillStyle = '#476887';
      ctx.fillRect(4, 5, 11, 5);
      ctx.fillStyle = '#c4ccd6';
      ctx.fillRect(13, 5, 6, 5);

      // Head
      ctx.fillStyle = '#e3c3af';
      ctx.beginPath();
      ctx.arc(1, 0, 8, 0, Math.PI * 2);
      ctx.fill();

      // Hair
      ctx.fillStyle = '#241815';
      ctx.beginPath();
      ctx.arc(-2, 0, 7.5, Math.PI * 0.45, Math.PI * 1.55);
      ctx.fill();

      ctx.restore();
    }

    drawEnemy(ctx, e, cfg) {
      ctx.save();
      ctx.translate(e.x, e.y);

      // Threat aura
      const auraColor = e.state === 'CHASE' ? 'rgba(230, 30, 55, 0.38)' : 'rgba(130, 30, 60, 0.2)';
      const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, 28 + Math.sin(e.animPhase) * 3);
      aura.addColorStop(0, auraColor);
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(e.angle);
      const lunge = Math.sin(e.animPhase) * 4;

      // Reaching claws
      ctx.strokeStyle = cfg.id === 3 ? '#c9b3a8' : '#5c1a24';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(4, -10);
      ctx.lineTo(17 + lunge, -12);
      ctx.moveTo(4, 10);
      ctx.lineTo(17 - lunge, 12);
      ctx.stroke();

      // Tattered body
      ctx.fillStyle = cfg.id === 1 ? '#1e1621' : cfg.id === 2 ? '#29121b' : '#2e2226';
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#781d2c';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Cracked Doll / Monster Head
      ctx.fillStyle = cfg.id === 3 ? '#ded0c8' : '#b89fa3';
      ctx.beginPath();
      ctx.arc(3, 0, 9.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // State indicator above enemy (! or ?)
      if (e.state === 'DETECTION' || e.state === 'CHASE') {
        ctx.fillStyle = '#ff3855';
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', e.x, e.y - 24);
      } else if (e.state === 'RETURN') {
        ctx.fillStyle = '#f2b84b';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('?', e.x, e.y - 24);
      }
    }

    drawEnemyEyesOverlay(ctx, e) {
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.angle);
      ctx.fillStyle = e.state === 'CHASE' ? '#ff2442' : '#ff884d';
      ctx.shadowColor = '#ff2442';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(8, -3.5, 2.3, 0, Math.PI * 2);
      ctx.arc(8, 3.5, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    renderLighting(cfg) {
      const lctx = this.lightCtx;
      lctx.globalCompositeOperation = 'source-over';
      lctx.clearRect(0, 0, VIEW_W, VIEW_H);

      // Ambient darkness layer
      lctx.fillStyle = `rgba(4, 3, 8, ${cfg.darknessAlpha})`;
      lctx.fillRect(0, 0, VIEW_W, VIEW_H);

      lctx.globalCompositeOperation = 'destination-out';

      const px = this.player.x - this.camera.x;
      const py = this.player.y - this.camera.y;

      // Soft ambient circle around player
      const personalGlow = lctx.createRadialGradient(px, py, 10, px, py, 92);
      personalGlow.addColorStop(0, 'rgba(0,0,0,0.95)');
      personalGlow.addColorStop(0.6, 'rgba(0,0,0,0.48)');
      personalGlow.addColorStop(1, 'rgba(0,0,0,0)');
      lctx.fillStyle = personalGlow;
      lctx.beginPath();
      lctx.arc(px, py, 92, 0, Math.PI * 2);
      lctx.fill();

      // Dynamic Flashlight Cone
      const flicker = 0.94 + Math.sin(this.globalTime * 19) * 0.03 + (Math.sin(this.globalTime * 47) > 0.96 ? -0.14 : 0);
      const range = cfg.flashlightRange * flicker;
      const halfCone = cfg.flashlightAngle;
      const coneGrad = lctx.createRadialGradient(px, py, 12, px, py, range);
      coneGrad.addColorStop(0, 'rgba(0,0,0,0.98)');
      coneGrad.addColorStop(0.65, 'rgba(0,0,0,0.72)');
      coneGrad.addColorStop(1, 'rgba(0,0,0,0)');

      lctx.fillStyle = coneGrad;
      lctx.beginPath();
      lctx.moveTo(px, py);
      lctx.arc(px, py, range, this.player.angle - halfCone, this.player.angle + halfCone);
      lctx.closePath();
      lctx.fill();

      // Environmental flickering lights & glowing collectibles/exit
      for (const light of cfg.lights) {
        const lx = light.col * TILE_SIZE - this.camera.x;
        const ly = light.row * TILE_SIZE - this.camera.y;
        const r = light.radius * (light.flicker ? 0.92 + Math.sin(this.globalTime * 8 + lx) * 0.08 : 1);
        const g = lctx.createRadialGradient(lx, ly, 4, lx, ly, r);
        g.addColorStop(0, 'rgba(0,0,0,0.65)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        lctx.fillStyle = g;
        lctx.beginPath();
        lctx.arc(lx, ly, r, 0, Math.PI * 2);
        lctx.fill();
      }

      for (const item of this.collectibles) {
        if (item.collected) continue;
        const ix = item.x - this.camera.x;
        const iy = item.y - this.camera.y;
        const g = lctx.createRadialGradient(ix, iy, 2, ix, iy, 42);
        g.addColorStop(0, 'rgba(0,0,0,0.58)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        lctx.fillStyle = g;
        lctx.beginPath();
        lctx.arc(ix, iy, 42, 0, Math.PI * 2);
        lctx.fill();
      }

      lctx.globalCompositeOperation = 'source-over';
    }
  }

  // Expose for debugging/testing and initialize game
  window.addEventListener('DOMContentLoaded', () => {
    window.__BROKEN_DOLL_GAME__ = new BrokenDollGame();
  });
})();
