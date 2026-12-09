/* Authored Chapters 2–6. Static offline content; no runtime generation. */
(function(root){root.CAREER_CAMPAIGN={
  "chapters": [
    {
      "id": "valley-debts",
      "name": "Valley Debts",
      "contact": "Ren · West Road",
      "intro": "Ren thinks the invitation was a favour. Earn his respect, then discover what he is really racing for."
    },
    {
      "id": "salt-and-signal",
      "name": "Salt & Signal",
      "contact": "Aya · Shiosai Coast",
      "intro": "A coastal crew, a broken transmitter and a driver who measures trust in kept promises."
    },
    {
      "id": "above-the-clouds",
      "name": "Above the Clouds",
      "contact": "Sora · Kurohana Ridge",
      "intro": "The mountain has room for power. Sora wants to know whether you have room for patience."
    },
    {
      "id": "lines-we-choose",
      "name": "Lines We Choose",
      "contact": "Hana · Valley Works",
      "intro": "One invitation becomes a responsibility. Bring four very different drivers onto the same road."
    },
    {
      "id": "after-hours",
      "name": "After Hours",
      "contact": "Ren · The Home Roads",
      "intro": "The final invitation is yours to write. Take your first car through the roads that made you."
    }
  ],
  "characters": {
    "aya": {
      "name": "Aya",
      "role": "SHIOSAI COAST / CREW ORGANISER",
      "portrait": "./ui/story/aya.webp"
    },
    "sora": {
      "name": "Sora",
      "role": "KUROHANA RIDGE / MOUNTAIN DRIVER",
      "portrait": "./ui/story/sora.webp"
    }
  },
  "events": [
    {
      "id": "ren-terms",
      "name": "Ren’s Terms",
      "type": "time",
      "nodes": [
        3,
        8,
        9,
        10,
        4,
        0,
        1,
        6,
        13
      ],
      "contact": "ren",
      "chapter": 1,
      "xp": 175,
      "requires": [
        "the-invitation"
      ],
      "rival": false,
      "rivalName": "Ren",
      "message": "Finish before the visible clock reaches zero.",
      "timeFactor": 0.915,
      "reward": "Driver XP · next contact"
    },
    {
      "id": "west-line",
      "name": "The West Line",
      "type": "sprint",
      "nodes": [
        0,
        2,
        9,
        10,
        11,
        15
      ],
      "contact": "ren",
      "chapter": 1,
      "xp": 175,
      "requires": [
        "ren-terms"
      ],
      "rival": true,
      "rivalName": "Ren",
      "message": "Beat Ren through every checkpoint.",
      "reward": "Driver XP · next contact"
    },
    {
      "id": "borrowed-tools",
      "name": "Borrowed Tools",
      "type": "drive",
      "nodes": [
        4,
        12,
        5,
        13,
        6
      ],
      "contact": "aki",
      "chapter": 1,
      "xp": 200,
      "requires": [
        "west-line"
      ],
      "rival": false,
      "rivalName": "Hana",
      "message": "Follow the marked road to the contact.",
      "reward": "Driver XP · next contact"
    },
    {
      "id": "city-after-rain",
      "name": "The Town Loop",
      "type": "time",
      "nodes": [
        0,
        1,
        6,
        7,
        8,
        2
      ],
      "contact": "aki",
      "chapter": 1,
      "xp": 200,
      "requires": [
        "borrowed-tools"
      ],
      "loop": true,
      "rival": false,
      "rivalName": "Hana",
      "message": "Finish before the visible clock reaches zero.",
      "timeFactor": 0.915,
      "reward": "Driver XP · next contact",
      "laps": 2
    },
    {
      "id": "ren-sideways",
      "name": "Room to Correct",
      "type": "drift",
      "nodes": [
        3,
        7,
        8,
        9,
        10,
        11,
        12,
        5,
        13,
        6,
        1,
        0,
        4
      ],
      "contact": "hana",
      "chapter": 1,
      "xp": 225,
      "requires": [
        "city-after-rain"
      ],
      "scoreGoal": 40000,
      "rival": false,
      "rivalName": "Hana",
      "scoreSilver": 60000,
      "scoreGold": 80000,
      "message": "Bank 40,000 points and finish.",
      "reward": "Driver XP · next contact",
      "previousScoreGoal": 16000
    },
    {
      "id": "east-exit",
      "name": "Eastbound Promise",
      "type": "sprint",
      "nodes": [
        6,
        24,
        25,
        18
      ],
      "contact": "ren",
      "chapter": 1,
      "xp": 225,
      "requires": [
        "ren-sideways"
      ],
      "rollingSpeed": 13.88888888888889,
      "rival": true,
      "rivalName": "Ren",
      "message": "Beat Ren through every checkpoint.",
      "reward": "Driver XP · next contact"
    },
    {
      "id": "workshop-proof",
      "name": "Proof of Work",
      "type": "time",
      "nodes": [
        0,
        4,
        12,
        16,
        17,
        5,
        13,
        6
      ],
      "contact": "aki",
      "chapter": 1,
      "xp": 250,
      "requires": [
        "east-exit"
      ],
      "rival": false,
      "rivalName": "Hana",
      "message": "Finish before the visible clock reaches zero.",
      "timeFactor": 0.915,
      "reward": "Driver XP · next contact"
    },
    {
      "id": "ren-debt",
      "name": "A Debt Repaid",
      "type": "duel",
      "nodes": [
        0,
        2,
        10,
        11,
        12,
        5,
        13,
        6,
        3
      ],
      "contact": "ren",
      "chapter": 1,
      "xp": 300,
      "requires": [
        "workshop-proof"
      ],
      "loop": true,
      "rival": true,
      "rivalName": "Ren",
      "message": "Beat Ren through every checkpoint.",
      "reward": "Coast invitation · Sport hardware eligibility"
    },
    {
      "id": "aya-frequency",
      "name": "A New Frequency",
      "type": "time",
      "nodes": [
        0,
        2,
        9,
        19,
        20,
        28,
        29,
        30,
        14
      ],
      "contact": "aya",
      "chapter": 2,
      "xp": 200,
      "requires": [
        "ren-debt"
      ],
      "rival": false,
      "rivalName": "Aya",
      "message": "Finish before the visible clock reaches zero.",
      "timeFactor": 0.8925,
      "reward": "Driver XP · next contact"
    },
    {
      "id": "salt-in-air",
      "name": "Salt in the Air",
      "type": "sprint",
      "nodes": [
        29,
        30,
        14,
        15,
        16
      ],
      "contact": "aya",
      "chapter": 2,
      "xp": 225,
      "requires": [
        "aya-frequency"
      ],
      "rival": true,
      "rivalName": "Aya",
      "message": "Beat Aya through every checkpoint.",
      "reward": "Driver XP · next contact"
    },
    {
      "id": "port-angles",
      "name": "Harbour Angles",
      "type": "drift",
      "nodes": [
        20,
        28,
        29,
        30,
        14,
        15,
        11,
        12
      ],
      "contact": "hana",
      "chapter": 2,
      "xp": 225,
      "requires": [
        "salt-in-air"
      ],
      "scoreGoal": 60000,
      "rival": false,
      "rivalName": "Hana",
      "scoreSilver": 90000,
      "scoreGold": 120000,
      "message": "Bank 60,000 points and finish.",
      "reward": "Driver XP · next contact",
      "previousScoreGoal": 24000
    },
    {
      "id": "signal-run",
      "name": "The Signal Run",
      "type": "time",
      "nodes": [
        19,
        8,
        7,
        6,
        24,
        31,
        35
      ],
      "contact": "aya",
      "chapter": 2,
      "xp": 250,
      "requires": [
        "port-angles"
      ],
      "rival": false,
      "rivalName": "Aya",
      "message": "Finish before the visible clock reaches zero.",
      "timeFactor": 0.8925,
      "reward": "Driver XP · next contact"
    },
    {
      "id": "harbour-return",
      "name": "Return Channel",
      "type": "sprint",
      "nodes": [
        3,
        8,
        19,
        20,
        28,
        29,
        30,
        14
      ],
      "contact": "aya",
      "chapter": 2,
      "xp": 250,
      "requires": [
        "signal-run"
      ],
      "rollingSpeed": 16.666666666666668,
      "rival": true,
      "rivalName": "Aya",
      "message": "Beat Aya through every checkpoint.",
      "reward": "Driver XP · next contact"
    },
    {
      "id": "tunnel-echo",
      "name": "After the Echo",
      "type": "drift",
      "nodes": [
        14,
        30,
        29,
        28,
        20,
        19,
        9,
        8
      ],
      "contact": "hana",
      "chapter": 2,
      "xp": 275,
      "requires": [
        "harbour-return"
      ],
      "scoreGoal": 55000,
      "rival": false,
      "rivalName": "Hana",
      "scoreSilver": 82500,
      "scoreGold": 110000,
      "message": "Bank 55,000 points and finish.",
      "reward": "Driver XP · next contact",
      "previousScoreGoal": 22000
    },
    {
      "id": "coast-circuit",
      "name": "The Harbour Circuit",
      "type": "circuit",
      "nodes": [
        20,
        28,
        29,
        30,
        14
      ],
      "contact": "aya",
      "chapter": 2,
      "xp": 275,
      "requires": [
        "tunnel-echo"
      ],
      "loop": true,
      "rival": true,
      "rivalName": "Aya",
      "message": "Beat Aya through every checkpoint.",
      "reward": "Driver XP · next contact"
    },
    {
      "id": "aya-trust",
      "name": "The Invitation North",
      "type": "duel",
      "nodes": [
        15,
        14,
        30,
        29,
        28,
        20,
        19,
        8,
        7,
        6,
        24
      ],
      "contact": "aya",
      "chapter": 2,
      "xp": 325,
      "requires": [
        "coast-circuit"
      ],
      "rival": true,
      "rivalName": "Aya",
      "message": "Beat Aya through every checkpoint.",
      "reward": "Highland invitation · Touge hardware eligibility"
    },
    {
      "id": "sora-arrival",
      "name": "Above the Clouds",
      "type": "time",
      "nodes": [
        24,
        31,
        35,
        34,
        33
      ],
      "contact": "sora",
      "chapter": 3,
      "xp": 225,
      "requires": [
        "aya-trust"
      ],
      "rival": false,
      "rivalName": "Sora",
      "message": "Finish before the visible clock reaches zero.",
      "timeFactor": 0.8775,
      "reward": "Driver XP · next contact"
    },
    {
      "id": "rim-sprint",
      "name": "The Rim Road",
      "type": "sprint",
      "nodes": [
        35,
        31,
        32,
        33,
        34
      ],
      "contact": "sora",
      "chapter": 3,
      "xp": 250,
      "requires": [
        "sora-arrival"
      ],
      "rival": true,
      "rivalName": "Sora",
      "message": "Beat Sora through every checkpoint.",
      "reward": "Driver XP · next contact"
    },
    {
      "id": "ash-gold",
      "name": "Ash and Gold",
      "type": "drift",
      "nodes": [
        35,
        36,
        31,
        32,
        33,
        34,
        35,
        36,
        31
      ],
      "contact": "hana",
      "chapter": 3,
      "xp": 250,
      "requires": [
        "rim-sprint"
      ],
      "scoreGoal": 65000,
      "rival": false,
      "rivalName": "Hana",
      "scoreSilver": 97500,
      "scoreGold": 130000,
      "message": "Bank 65,000 points and finish.",
      "reward": "Driver XP · next contact",
      "previousScoreGoal": 26000
    },
    {
      "id": "uphill-courier",
      "name": "A Long Climb Home",
      "type": "time",
      "nodes": [
        35,
        31,
        24,
        6,
        13,
        5,
        12
      ],
      "contact": "aki",
      "chapter": 3,
      "xp": 275,
      "requires": [
        "ash-gold"
      ],
      "rival": false,
      "rivalName": "Hana",
      "message": "Finish before the visible clock reaches zero.",
      "timeFactor": 0.8775,
      "reward": "Driver XP · next contact"
    },
    {
      "id": "caldera-lines",
      "name": "Lines Around the Lake",
      "type": "drift",
      "nodes": [
        31,
        32,
        33,
        34,
        35,
        36
      ],
      "contact": "hana",
      "chapter": 3,
      "xp": 275,
      "requires": [
        "uphill-courier"
      ],
      "loop": true,
      "scoreGoal": 70000,
      "rival": false,
      "rivalName": "Hana",
      "scoreSilver": 105000,
      "scoreGold": 140000,
      "message": "Bank 70,000 points and finish.",
      "reward": "Driver XP · next contact",
      "laps": 2,
      "previousScoreGoal": 28000
    },
    {
      "id": "ridge-clock",
      "name": "Before the Cloud",
      "type": "time",
      "nodes": [
        36,
        35,
        34,
        33,
        32,
        31,
        24
      ],
      "contact": "sora",
      "chapter": 3,
      "xp": 300,
      "requires": [
        "caldera-lines"
      ],
      "rival": false,
      "rivalName": "Sora",
      "message": "Finish before the visible clock reaches zero.",
      "timeFactor": 0.8775,
      "reward": "Driver XP · next contact"
    },
    {
      "id": "highland-circuit",
      "name": "The Highland Circuit",
      "type": "circuit",
      "nodes": [
        31,
        32,
        33,
        34,
        35
      ],
      "contact": "sora",
      "chapter": 3,
      "xp": 300,
      "requires": [
        "ridge-clock"
      ],
      "loop": true,
      "rival": true,
      "rivalName": "Sora",
      "message": "Beat Sora through every checkpoint.",
      "reward": "Driver XP · next contact"
    },
    {
      "id": "sora-pass",
      "name": "The Mountain’s Answer",
      "type": "duel",
      "nodes": [
        35,
        36,
        31,
        32,
        33,
        34
      ],
      "contact": "sora",
      "chapter": 3,
      "xp": 350,
      "requires": [
        "highland-circuit"
      ],
      "rival": true,
      "rivalName": "Sora",
      "message": "Beat Sora through every checkpoint.",
      "reward": "Crew invitation",
      "loop": true
    },
    {
      "id": "radio-call",
      "name": "Everyone on the Radio",
      "type": "drive",
      "nodes": [
        31,
        24,
        6,
        3,
        0
      ],
      "contact": "hana",
      "chapter": 4,
      "xp": 250,
      "requires": [
        "sora-pass"
      ],
      "rival": false,
      "rivalName": "Hana",
      "message": "Follow the marked road to the contact.",
      "reward": "Driver XP · next contact"
    },
    {
      "id": "hana-link",
      "name": "The Line Between Us",
      "type": "drift",
      "nodes": [
        0,
        3,
        7,
        8,
        9,
        10,
        11,
        12,
        5,
        13,
        6,
        1,
        0,
        4
      ],
      "contact": "hana",
      "chapter": 4,
      "xp": 275,
      "requires": [
        "radio-call"
      ],
      "scoreGoal": 55000,
      "rival": false,
      "rivalName": "Hana",
      "scoreSilver": 82500,
      "scoreGold": 110000,
      "message": "Bank 55,000 points and finish.",
      "reward": "Driver XP · next contact",
      "previousScoreGoal": 22000
    },
    {
      "id": "ren-express",
      "name": "Ren’s Express",
      "type": "sprint",
      "nodes": [
        6,
        13,
        5,
        17,
        16,
        15
      ],
      "contact": "ren",
      "chapter": 4,
      "xp": 275,
      "requires": [
        "hana-link"
      ],
      "rollingSpeed": 16.666666666666668,
      "rival": true,
      "rivalName": "Ren",
      "message": "Beat Ren through every checkpoint.",
      "reward": "Driver XP · next contact"
    },
    {
      "id": "aya-late-delivery",
      "name": "One More Favour",
      "type": "time",
      "nodes": [
        14,
        30,
        29,
        28,
        20,
        19,
        9,
        2
      ],
      "contact": "aya",
      "chapter": 4,
      "xp": 300,
      "requires": [
        "ren-express"
      ],
      "rival": false,
      "rivalName": "Aya",
      "message": "Finish before the visible clock reaches zero.",
      "timeFactor": 0.8625,
      "reward": "Driver XP · next contact"
    },
    {
      "id": "sora-switchbacks",
      "name": "A Better Mistake",
      "type": "drift",
      "nodes": [
        23,
        35,
        36,
        31,
        35,
        34,
        33,
        32,
        31,
        36
      ],
      "contact": "sora",
      "chapter": 4,
      "xp": 300,
      "requires": [
        "aya-late-delivery"
      ],
      "scoreGoal": 90000,
      "rival": false,
      "rivalName": "Sora",
      "scoreSilver": 135000,
      "scoreGold": 180000,
      "message": "Bank 90,000 points and finish.",
      "reward": "Driver XP · next contact",
      "previousScoreGoal": 36000
    },
    {
      "id": "four-road",
      "name": "Four Roads, One Car",
      "type": "circuit",
      "nodes": [
        0,
        4,
        12,
        16,
        17,
        5,
        13,
        6,
        3
      ],
      "contact": "ren",
      "chapter": 4,
      "xp": 325,
      "requires": [
        "sora-switchbacks"
      ],
      "loop": true,
      "rival": true,
      "rivalName": "Ren",
      "message": "Beat Ren through every checkpoint.",
      "reward": "Driver XP · next contact"
    },
    {
      "id": "borrowed-light",
      "name": "Borrowed Light",
      "type": "time",
      "nodes": [
        3,
        8,
        9,
        10,
        11,
        12,
        4,
        0,
        1,
        6,
        13
      ],
      "contact": "aki",
      "chapter": 4,
      "xp": 325,
      "requires": [
        "four-road"
      ],
      "rival": false,
      "rivalName": "Hana",
      "message": "Finish before the visible clock reaches zero.",
      "timeFactor": 0.8625,
      "reward": "Driver XP · next contact"
    },
    {
      "id": "crew-trial",
      "name": "The Crew’s Invitation",
      "type": "duel",
      "nodes": [
        6,
        13,
        5,
        17,
        16,
        12,
        4,
        0,
        3
      ],
      "contact": "hana",
      "chapter": 4,
      "xp": 375,
      "requires": [
        "borrowed-light"
      ],
      "loop": true,
      "rival": true,
      "rivalName": "Hana",
      "message": "Beat Hana through every checkpoint.",
      "reward": "Final invitation · Competition hardware eligibility"
    },
    {
      "id": "full-circle",
      "name": "Full Circle",
      "type": "drive",
      "nodes": [
        6,
        3,
        0
      ],
      "contact": "aki",
      "chapter": 5,
      "xp": 275,
      "requires": [
        "crew-trial"
      ],
      "rival": false,
      "rivalName": "Hana",
      "message": "Follow the marked road to the contact.",
      "reward": "Driver XP · next contact"
    },
    {
      "id": "aya-final",
      "name": "The Coast Remembers",
      "type": "sprint",
      "nodes": [
        20,
        28,
        29,
        30,
        14,
        15
      ],
      "contact": "aya",
      "chapter": 5,
      "xp": 300,
      "requires": [
        "full-circle"
      ],
      "rival": true,
      "rivalName": "Aya",
      "message": "Beat Aya through every checkpoint.",
      "reward": "Driver XP · next contact"
    },
    {
      "id": "sora-final",
      "name": "The Last Ascent",
      "type": "duel",
      "nodes": [
        24,
        31,
        32,
        33,
        34,
        35,
        36,
        31
      ],
      "contact": "sora",
      "chapter": 5,
      "xp": 325,
      "requires": [
        "aya-final"
      ],
      "rival": true,
      "rivalName": "Sora",
      "message": "Beat Sora through every checkpoint.",
      "reward": "Driver XP · next contact"
    },
    {
      "id": "hana-final",
      "name": "The Longest Link",
      "type": "drift",
      "nodes": [
        31,
        35,
        23,
        7,
        8,
        9,
        10,
        11,
        12,
        5,
        13,
        6,
        1,
        0,
        4
      ],
      "contact": "hana",
      "chapter": 5,
      "xp": 325,
      "requires": [
        "sora-final"
      ],
      "scoreGoal": 120000,
      "rival": false,
      "rivalName": "Hana",
      "scoreSilver": 180000,
      "scoreGold": 240000,
      "message": "Bank 120,000 points and finish.",
      "reward": "Driver XP · next contact",
      "previousScoreGoal": 48000
    },
    {
      "id": "final-preparation",
      "name": "Ready at the Workshop",
      "type": "time",
      "nodes": [
        6,
        13,
        5,
        12,
        4,
        0,
        1,
        6,
        13
      ],
      "contact": "aki",
      "chapter": 5,
      "xp": 350,
      "requires": [
        "hana-final"
      ],
      "rival": false,
      "rivalName": "Hana",
      "message": "Finish before the visible clock reaches zero.",
      "timeFactor": 0.855,
      "reward": "Driver XP · next contact"
    },
    {
      "id": "coast-ridge-final",
      "name": "The Coast at Last Light",
      "type": "circuit",
      "nodes": [
        20,
        28,
        29,
        30,
        14
      ],
      "contact": "aya",
      "chapter": 5,
      "xp": 350,
      "requires": [
        "final-preparation"
      ],
      "loop": true,
      "rival": true,
      "rivalName": "Aya",
      "message": "Beat Aya through every checkpoint.",
      "reward": "Driver XP · next contact"
    },
    {
      "id": "ren-reckoning",
      "name": "Nothing Borrowed",
      "type": "duel",
      "nodes": [
        24,
        31,
        35,
        36,
        31,
        24,
        6,
        13,
        5,
        12,
        11,
        10,
        9,
        2,
        0
      ],
      "contact": "ren",
      "chapter": 5,
      "xp": 375,
      "requires": [
        "coast-ridge-final"
      ],
      "rival": true,
      "rivalName": "Ren",
      "message": "Beat Ren through every checkpoint.",
      "reward": "Driver XP · next contact"
    },
    {
      "id": "valley-final",
      "name": "After Hours",
      "type": "circuit",
      "nodes": [
        0,
        1,
        6,
        13,
        5,
        12,
        11,
        10,
        9,
        2
      ],
      "contact": "hana",
      "chapter": 5,
      "xp": 450,
      "requires": [
        "ren-reckoning"
      ],
      "loop": true,
      "laps": 2,
      "rival": true,
      "rivalName": "Hana",
      "message": "Beat Hana through every checkpoint.",
      "reward": "Driver XP · next contact"
    },
    {
      "id": "first-car-home",
      "name": "Your First Car",
      "type": "drive",
      "nodes": [
        6,
        3,
        0
      ],
      "contact": "aki",
      "chapter": 5,
      "xp": 500,
      "requires": [
        "valley-final"
      ],
      "rival": false,
      "rivalName": "Hana",
      "message": "Follow the marked road to the contact.",
      "reward": "After Hours career completion · Ultimate hardware eligibility"
    }
  ],
  "scenes": {
    "ren-terms:before": [
      [
        "ren",
        "Hana says you earned your place. I say one good night is not a reputation."
      ],
      [
        "ren",
        "Bring the Silvia to the west road. Show me you can repeat a clean run."
      ],
      [
        "ren",
        "The visible timer is the deadline. Cross all checkpoints before zero."
      ],
      [
        "ren",
        "Finish before the visible clock reaches zero."
      ]
    ],
    "ren-terms:after": [
      [
        "ren",
        "You did not panic when the road tightened. Good."
      ],
      [
        "ren",
        "My father taught me this loop. I have not beaten his old time yet."
      ]
    ],
    "west-line:before": [
      [
        "ren",
        "Stay with me beyond the town. The west road rewards exits, not noise."
      ],
      [
        "ren",
        "Win this and I will stop calling you Hana’s guest."
      ],
      [
        "ren",
        "We race with matched power. Cross every checkpoint in order; use your exits and the slipstream."
      ],
      [
        "ren",
        "Beat Ren through every checkpoint."
      ]
    ],
    "west-line:after": [
      [
        "ren",
        "Fine. You are here on your own name."
      ],
      [
        "ren",
        "Aki needs a favour before the next run. Do it for him, not for me."
      ]
    ],
    "borrowed-tools:before": [
      [
        "aki",
        "Ren borrowed my torque wrench. Somehow this has become your delivery."
      ],
      [
        "aki",
        "No deadline. Listen to the engine on the climb and bring the tools back intact."
      ],
      [
        "aki",
        "Use P for garage GPS before the run if you need to change Street or Drift. Parts unlock through driver levels and story milestones."
      ],
      [
        "aki",
        "Follow the marked road to the contact."
      ]
    ],
    "borrowed-tools:after": [
      [
        "aki",
        "Thank you. He asks for help by pretending he does not need any."
      ],
      [
        "aki",
        "Take the next workshop clock seriously. You are learning how a car repeats."
      ]
    ],
    "city-after-rain:before": [
      [
        "aki",
        "Same Silvia, different corners. Set Street in the garage if you need more grip."
      ],
      [
        "aki",
        "Keep the exits tidy. The clock will not care how dramatic the entry looked."
      ],
      [
        "aki",
        "The visible timer is the deadline. Cross all checkpoints before zero."
      ],
      [
        "aki",
        "Finish before the visible clock reaches zero."
      ]
    ],
    "city-after-rain:after": [
      [
        "aki",
        "Repeatable. That is the word I wanted."
      ],
      [
        "aki",
        "Hana has been waiting at the bend with a much less sensible plan."
      ]
    ],
    "ren-sideways:before": [
      [
        "hana",
        "Ren wants to know whether you can recover a mistake, not merely avoid one."
      ],
      [
        "hana",
        "Use your Drift setup. Leave yourself space to link the next direction."
      ],
      [
        "hana",
        "Earned drift points stay yours. Correct or link the next slide; stationary spinning earns nothing."
      ],
      [
        "hana",
        "Bank 40,000 points and finish."
      ]
    ],
    "ren-sideways:after": [
      [
        "hana",
        "You found the next slide instead of fighting the last one."
      ],
      [
        "hana",
        "Ren was watching. He is pretending he was checking his tyres."
      ]
    ],
    "east-exit:before": [
      [
        "ren",
        "My father’s workshop is why I keep racing. It needs customers, not a legend."
      ],
      [
        "ren",
        "Beat me back and I will introduce you to someone on the coast."
      ],
      [
        "ren",
        "We race with matched power. Cross every checkpoint in order; use your exits and the slipstream."
      ],
      [
        "ren",
        "Beat Ren through every checkpoint."
      ]
    ],
    "east-exit:after": [
      [
        "ren",
        "You are quick. More annoying: you are useful."
      ],
      [
        "ren",
        "Aya can bring us parts. She only trusts people who arrive when they say they will."
      ]
    ],
    "workshop-proof:before": [
      [
        "aki",
        "One last check before the coast. Your tuning only helps if you can use it."
      ],
      [
        "aki",
        "An unlocked part still needs fitting. Visit Upgrades when you return."
      ],
      [
        "aki",
        "The visible timer is the deadline. Cross all checkpoints before zero."
      ],
      [
        "aki",
        "Finish before the visible clock reaches zero."
      ]
    ],
    "workshop-proof:after": [
      [
        "aki",
        "That engine has more to give, but so do your hands."
      ],
      [
        "aki",
        "Ren is ready. This time he is racing you without an excuse."
      ]
    ],
    "ren-debt:before": [
      [
        "ren",
        "There is no guest spot tonight. We start equal, and we settle it on the road."
      ],
      [
        "ren",
        "If you win, the coast contact is yours."
      ],
      [
        "ren",
        "We race with matched power. Cross every checkpoint in order; use your exits and the slipstream."
      ],
      [
        "ren",
        "Beat Ren through every checkpoint."
      ]
    ],
    "ren-debt:after": [
      [
        "ren",
        "You earned that. Do not make me say it twice."
      ],
      [
        "ren",
        "Aya is waiting by the harbour. Tell her Ren sent a driver, not a debt."
      ],
      [
        "aki",
        "Aki has cleared the Sport hardware and deeper Stroker engine for your level. P sets garage GPS; fit earned parts under Upgrades."
      ]
    ],
    "aya-frequency:before": [
      [
        "aya",
        "Ren called ahead. He left out the part where you beat him."
      ],
      [
        "aya",
        "The coast crew needs a driver for a delivery loop. Arrive before the timer ends."
      ],
      [
        "aya",
        "The visible timer is the deadline. Cross all checkpoints before zero."
      ],
      [
        "aya",
        "Finish before the visible clock reaches zero."
      ]
    ],
    "aya-frequency:after": [
      [
        "aya",
        "On time. That tells me more than an engine badge."
      ],
      [
        "aya",
        "Our old radio transmitter is failing. We are keeping this place together one favour at a time."
      ]
    ],
    "salt-in-air:before": [
      [
        "aya",
        "You can hear a car change its mind in the tunnel. Listen before you lift."
      ],
      [
        "aya",
        "Race me out to the expressway. I want to see your exits."
      ],
      [
        "aya",
        "We race with matched power. Cross every checkpoint in order; use your exits and the slipstream."
      ],
      [
        "aya",
        "Beat Aya through every checkpoint."
      ]
    ],
    "salt-in-air:after": [
      [
        "aya",
        "You carried the speed out. You did not just arrive with it."
      ],
      [
        "aya",
        "The harbour bends need another kind of confidence."
      ]
    ],
    "port-angles:before": [
      [
        "hana",
        "Aya’s crew links these bends after the deliveries end."
      ],
      [
        "hana",
        "The target is points, not a stopwatch. Correct the car, keep moving and build the run."
      ],
      [
        "hana",
        "Earned drift points stay yours. Correct or link the next slide; stationary spinning earns nothing."
      ],
      [
        "hana",
        "Bank 60,000 points and finish."
      ]
    ],
    "port-angles:after": [
      [
        "hana",
        "There is rhythm in that. Let the car breathe between the links."
      ],
      [
        "hana",
        "Aya has found the replacement transmitter. It is a long way round."
      ]
    ],
    "signal-run:before": [
      [
        "aya",
        "The transmitter is on the other side of the valley. The clock is our collection window."
      ],
      [
        "aya",
        "Keep your Street build ready. Those long bends tighten without much warning."
      ],
      [
        "aya",
        "The visible timer is the deadline. Cross all checkpoints before zero."
      ],
      [
        "aya",
        "Finish before the visible clock reaches zero."
      ]
    ],
    "signal-run:after": [
      [
        "aya",
        "Collected. Now the crew can hear each other again."
      ],
      [
        "aya",
        "No one sees the boring runs that make a good night possible. I do."
      ]
    ],
    "harbour-return:before": [
      [
        "aya",
        "The package is safe. This run is for us."
      ],
      [
        "aya",
        "Try to take the lead before the tunnel opens."
      ],
      [
        "aya",
        "We race with matched power. Cross every checkpoint in order; use your exits and the slipstream."
      ],
      [
        "aya",
        "Beat Aya through every checkpoint."
      ]
    ],
    "harbour-return:after": [
      [
        "aya",
        "I see why Hana keeps bringing you along."
      ],
      [
        "aya",
        "One more evening of practice, then the harbour crew will race you properly."
      ]
    ],
    "tunnel-echo:before": [
      [
        "hana",
        "Do not chase smoke inside the tunnel. Chase a clean link after it."
      ],
      [
        "hana",
        "A wider angle is useful when you can still choose the next one."
      ],
      [
        "hana",
        "Earned drift points stay yours. Correct or link the next slide; stationary spinning earns nothing."
      ],
      [
        "hana",
        "Bank 55,000 points and finish."
      ]
    ],
    "tunnel-echo:after": [
      [
        "hana",
        "You recovered that line before it recovered you."
      ],
      [
        "hana",
        "Aya has put your name on the final run. That means something here."
      ]
    ],
    "coast-circuit:before": [
      [
        "aya",
        "One full coast loop. No delivery deadline to hide behind."
      ],
      [
        "aya",
        "You have my tune in the rival car. Use the road better than I do."
      ],
      [
        "aya",
        "We race with matched power. Cross every checkpoint in order; use your exits and the slipstream."
      ],
      [
        "aya",
        "Beat Aya through every checkpoint."
      ]
    ],
    "coast-circuit:after": [
      [
        "aya",
        "That was a race. I enjoyed losing the argument more than I expected."
      ],
      [
        "aya",
        "Sora heard us on the repaired radio. Apparently the mountain has questions."
      ]
    ],
    "aya-trust:before": [
      [
        "aya",
        "Last run before I send you north. I am not handing Sora an unfinished driver."
      ],
      [
        "aya",
        "Meet me at the eastern road after the finish."
      ],
      [
        "aya",
        "We race with matched power. Cross every checkpoint in order; use your exits and the slipstream."
      ],
      [
        "aya",
        "Beat Aya through every checkpoint."
      ]
    ],
    "aya-trust:after": [
      [
        "aya",
        "You have my word, and my introduction."
      ],
      [
        "aya",
        "Keep your first car. New roads should change the driver before they change the badge."
      ],
      [
        "aki",
        "The Touge hardware is now eligible at your level. Visit the garage when you want to fit it; your XP is never spent."
      ]
    ],
    "sora-arrival:before": [
      [
        "sora",
        "Aya says you keep your promises. Up here the road tests that every corner."
      ],
      [
        "sora",
        "Take the ridge clock first. More throttle will not make a late turn-in earlier."
      ],
      [
        "sora",
        "The visible timer is the deadline. Cross all checkpoints before zero."
      ],
      [
        "sora",
        "Finish before the visible clock reaches zero."
      ]
    ],
    "sora-arrival:after": [
      [
        "sora",
        "You looked ahead. Most visitors look down."
      ],
      [
        "sora",
        "We will see what happens when you stop treating the mountain like a straight with interruptions."
      ]
    ],
    "rim-sprint:before": [
      [
        "sora",
        "I am not going to slow down so you can admire the lake."
      ],
      [
        "sora",
        "Choose your entry early. Let the steering build before the road asks for all of it."
      ],
      [
        "sora",
        "We race with matched power. Cross every checkpoint in order; use your exits and the slipstream."
      ],
      [
        "sora",
        "Beat Sora through every checkpoint."
      ]
    ],
    "rim-sprint:after": [
      [
        "sora",
        "Better. Your car was ready before the bend arrived."
      ],
      [
        "sora",
        "Hana wants to borrow the descent. Apparently we need more tyre smoke."
      ]
    ],
    "ash-gold:before": [
      [
        "hana",
        "Dark rock, gold grass and a very long set of links."
      ],
      [
        "hana",
        "Use the space you have. You can bank a slide and start another without losing your total."
      ],
      [
        "hana",
        "Earned drift points stay yours. Correct or link the next slide; stationary spinning earns nothing."
      ],
      [
        "hana",
        "Bank 65,000 points and finish."
      ]
    ],
    "ash-gold:after": [
      [
        "hana",
        "That was the first run where you made the mountain look familiar."
      ],
      [
        "hana",
        "Aki has a return route for you. He always notices when a car starts sounding tired."
      ]
    ],
    "uphill-courier:before": [
      [
        "aki",
        "Check your fitted hardware before this one. Unlocked parts do nothing on the shelf."
      ],
      [
        "aki",
        "A sensible gear and a clean exit beat another panic shift on the hill."
      ],
      [
        "aki",
        "The visible timer is the deadline. Cross all checkpoints before zero."
      ],
      [
        "aki",
        "Finish before the visible clock reaches zero."
      ]
    ],
    "uphill-courier:after": [
      [
        "aki",
        "The Silvia pulled because you gave it a chance to."
      ],
      [
        "aki",
        "Sora asked whether you were coming back. That is his version of an invitation."
      ]
    ],
    "caldera-lines:before": [
      [
        "hana",
        "A full caldera chain. You do not need one impossible combo to finish it."
      ],
      [
        "hana",
        "Keep earning points through the route. Your total stays yours when a slide ends."
      ],
      [
        "hana",
        "Earned drift points stay yours. Correct or link the next slide; stationary spinning earns nothing."
      ],
      [
        "hana",
        "Bank 70,000 points and finish."
      ]
    ],
    "caldera-lines:after": [
      [
        "hana",
        "You are learning when to hold a slide and when to let it go."
      ],
      [
        "hana",
        "That is harder than making more smoke."
      ]
    ],
    "ridge-clock:before": [
      [
        "sora",
        "The weather changes. The deadline does not."
      ],
      [
        "sora",
        "Read the next bend, not the colour of a suggested line."
      ],
      [
        "sora",
        "The visible timer is the deadline. Cross all checkpoints before zero."
      ],
      [
        "sora",
        "Finish before the visible clock reaches zero."
      ]
    ],
    "ridge-clock:after": [
      [
        "sora",
        "You made choices before you needed them."
      ],
      [
        "sora",
        "One circuit, then you and I settle the question that brought you here."
      ]
    ],
    "highland-circuit:before": [
      [
        "sora",
        "This is the loop I use to judge my own driving."
      ],
      [
        "sora",
        "The rival uses your power. If there is time left in the lap, it is in the line."
      ],
      [
        "sora",
        "We race with matched power. Cross every checkpoint in order; use your exits and the slipstream."
      ],
      [
        "sora",
        "Beat Sora through every checkpoint."
      ]
    ],
    "highland-circuit:after": [
      [
        "sora",
        "There is still time in both our laps. There always is."
      ],
      [
        "sora",
        "That is why the next run matters more than the story you tell about this one."
      ]
    ],
    "sora-pass:before": [
      [
        "sora",
        "The mountain does not know our names. Let us give it a good race anyway."
      ],
      [
        "sora",
        "Win this run and I will come to your valley meet."
      ],
      [
        "sora",
        "We race with matched power. Cross every checkpoint in order; use your exits and the slipstream."
      ],
      [
        "sora",
        "Beat Sora through every checkpoint."
      ]
    ],
    "sora-pass:after": [
      [
        "sora",
        "I will be there. You have earned more than a place on this road."
      ],
      [
        "sora",
        "Go home. A good driver needs people worth coming back to."
      ],
      [
        "aki",
        "The deep Big Six engine is available after this chapter at level 14. It is a choice, not a requirement to keep racing."
      ]
    ],
    "radio-call:before": [
      [
        "hana",
        "Aki’s workshop is full of people arguing about your next race."
      ],
      [
        "hana",
        "Come home. We need a driver who can listen to all of them."
      ],
      [
        "hana",
        "Use P for garage GPS before the run if you need to change Street or Drift. Parts unlock through driver levels and story milestones."
      ],
      [
        "hana",
        "Follow the marked road to the contact."
      ]
    ],
    "radio-call:after": [
      [
        "hana",
        "Aya has a route. Sora has a standard. Ren has an opinion."
      ],
      [
        "hana",
        "You have the keys. Start by showing me what you have learned."
      ]
    ],
    "hana-link:before": [
      [
        "hana",
        "Remember when this was just one slide you could bring back?"
      ],
      [
        "hana",
        "Make a whole run out of that feeling. The garage still keeps your Drift tune separate."
      ],
      [
        "hana",
        "Earned drift points stay yours. Correct or link the next slide; stationary spinning earns nothing."
      ],
      [
        "hana",
        "Bank 55,000 points and finish."
      ]
    ],
    "hana-link:after": [
      [
        "hana",
        "That is your style now. You do not need to copy mine."
      ],
      [
        "hana",
        "Ren wants to remind you that grip racing still exists."
      ]
    ],
    "ren-express:before": [
      [
        "ren",
        "You have been collecting mentors. Try collecting my tail lights."
      ],
      [
        "ren",
        "Use the wake when you can, but have a plan for the next bend."
      ],
      [
        "ren",
        "We race with matched power. Cross every checkpoint in order; use your exits and the slipstream."
      ],
      [
        "ren",
        "Beat Ren through every checkpoint."
      ]
    ],
    "ren-express:after": [
      [
        "ren",
        "You left the slipstream when it was time to make your own move."
      ],
      [
        "ren",
        "I can respect that. I can also demand a rematch. Later."
      ]
    ],
    "aya-late-delivery:before": [
      [
        "aya",
        "The meet equipment needs to reach the hillside before the crew packs up."
      ],
      [
        "aya",
        "This time everyone is relying on the same promise."
      ],
      [
        "aya",
        "The visible timer is the deadline. Cross all checkpoints before zero."
      ],
      [
        "aya",
        "Finish before the visible clock reaches zero."
      ]
    ],
    "aya-late-delivery:after": [
      [
        "aya",
        "Delivered. No grand speech required."
      ],
      [
        "aya",
        "That is how a group becomes a crew."
      ]
    ],
    "sora-switchbacks:before": [
      [
        "sora",
        "You will miss a line eventually. I care what you do immediately after it."
      ],
      [
        "sora",
        "Correct, keep moving, and make the next section better."
      ],
      [
        "sora",
        "Earned drift points stay yours. Correct or link the next slide; stationary spinning earns nothing."
      ],
      [
        "sora",
        "Bank 90,000 points and finish."
      ]
    ],
    "sora-switchbacks:after": [
      [
        "sora",
        "You did not let one bad entry write the rest of the run."
      ],
      [
        "sora",
        "Bring that attitude to the circuit."
      ]
    ],
    "four-road:before": [
      [
        "ren",
        "Town, expressway, mountain and the road home. One tune cannot do the thinking for you."
      ],
      [
        "ren",
        "Find a compromise you understand. Then race me with it."
      ],
      [
        "ren",
        "We race with matched power. Cross every checkpoint in order; use your exits and the slipstream."
      ],
      [
        "ren",
        "Beat Ren through every checkpoint."
      ]
    ],
    "four-road:after": [
      [
        "ren",
        "You made the car work in more than one place."
      ],
      [
        "ren",
        "Aki calls that a build. I call it inconvenient competition."
      ]
    ],
    "borrowed-light:before": [
      [
        "aki",
        "The workshop used to be dark by now. Look how many people have given us a reason to stay open."
      ],
      [
        "aki",
        "Finish this route before the crew meeting. They have something to ask you."
      ],
      [
        "aki",
        "The visible timer is the deadline. Cross all checkpoints before zero."
      ],
      [
        "aki",
        "Finish before the visible clock reaches zero."
      ]
    ],
    "borrowed-light:after": [
      [
        "aki",
        "You kept a first car running and made half the region care about it."
      ],
      [
        "aki",
        "The final invitation is not a favour. It is a race everyone wants to see."
      ]
    ],
    "crew-trial:before": [
      [
        "hana",
        "Before the final meet, race me on a road neither of us can take for granted."
      ],
      [
        "hana",
        "We started this at the workshop. Let us see how far it went."
      ],
      [
        "hana",
        "We race with matched power. Cross every checkpoint in order; use your exits and the slipstream."
      ],
      [
        "hana",
        "Beat Hana through every checkpoint."
      ]
    ],
    "crew-trial:after": [
      [
        "hana",
        "You are ready. That is not the same as having nothing left to learn."
      ],
      [
        "hana",
        "Take the last invitation. Make it a good night for all of us."
      ],
      [
        "aki",
        "Competition hardware opens with this chapter and level 15. Fit it at the garage if you want it for the final invitation."
      ]
    ],
    "full-circle:before": [
      [
        "aki",
        "Before everyone asks something of you, come back to the first garage."
      ],
      [
        "aki",
        "No clock. Park the Silvia where we first worked on it."
      ],
      [
        "aki",
        "Use P for garage GPS before the run if you need to change Street or Drift. Parts unlock through driver levels and story milestones."
      ],
      [
        "aki",
        "Follow the marked road to the contact."
      ]
    ],
    "full-circle:after": [
      [
        "aki",
        "Every part has a limit. Every driver has another lesson."
      ],
      [
        "aki",
        "You do not owe us a perfect night. Just bring yourself to the start."
      ]
    ],
    "aya-final:before": [
      [
        "aya",
        "I kept the first radio message Ren sent about you. He sounded extremely annoyed."
      ],
      [
        "aya",
        "Give me a better memory to keep tonight."
      ],
      [
        "aya",
        "We race with matched power. Cross every checkpoint in order; use your exits and the slipstream."
      ],
      [
        "aya",
        "Beat Aya through every checkpoint."
      ]
    ],
    "aya-final:after": [
      [
        "aya",
        "That will do. I am still not deleting the message."
      ],
      [
        "aya",
        "Sora is already at the eastern road. Apparently patience has limits."
      ]
    ],
    "sora-final:before": [
      [
        "sora",
        "This is not an exam anymore. It is a race between people who know the road."
      ],
      [
        "sora",
        "Use everything the car can give you. I intend to do the same."
      ],
      [
        "sora",
        "We race with matched power. Cross every checkpoint in order; use your exits and the slipstream."
      ],
      [
        "sora",
        "Beat Sora through every checkpoint."
      ]
    ],
    "sora-final:after": [
      [
        "sora",
        "You have my respect. You had it before tonight, but you earned it again."
      ],
      [
        "sora",
        "Hana has one last chain waiting below the ridge."
      ]
    ],
    "hana-final:before": [
      [
        "hana",
        "The first target was twelve thousand. Look at the roads you can link now."
      ],
      [
        "hana",
        "Keep your points, keep your patience, and finish the whole run."
      ],
      [
        "hana",
        "Earned drift points stay yours. Correct or link the next slide; stationary spinning earns nothing."
      ],
      [
        "hana",
        "Bank 120,000 points and finish."
      ]
    ],
    "hana-final:after": [
      [
        "hana",
        "That is a run I would have stayed up to watch."
      ],
      [
        "hana",
        "Go give Aki one clean delivery before Ren starts making speeches."
      ]
    ],
    "final-preparation:before": [
      [
        "aki",
        "The last equipment run. After this, the only thing to carry is your own name."
      ],
      [
        "aki",
        "Check your setup. Then trust the work you put into it."
      ],
      [
        "aki",
        "The visible timer is the deadline. Cross all checkpoints before zero."
      ],
      [
        "aki",
        "Finish before the visible clock reaches zero."
      ]
    ],
    "final-preparation:after": [
      [
        "aki",
        "Ready. The car, the workshop, the crew."
      ],
      [
        "aki",
        "Now finish the night you came here to find."
      ]
    ],
    "coast-ridge-final:before": [
      [
        "aya",
        "Before the final valley meet, take one last lap of our coast."
      ],
      [
        "aya",
        "Same road. See how differently you read it now."
      ],
      [
        "aya",
        "We race with matched power. Cross every checkpoint in order; use your exits and the slipstream."
      ],
      [
        "aya",
        "Beat Aya through every checkpoint."
      ]
    ],
    "coast-ridge-final:after": [
      [
        "aya",
        "Same roads. More people worth racing home to."
      ],
      [
        "aya",
        "Ren has stopped pretending he is not nervous. Be kind enough to be fast."
      ]
    ],
    "ren-reckoning:before": [
      [
        "ren",
        "No father’s time. No introductions. No debt."
      ],
      [
        "ren",
        "Just you, me and the road. This is the race I wanted from the beginning."
      ],
      [
        "ren",
        "We race with matched power. Cross every checkpoint in order; use your exits and the slipstream."
      ],
      [
        "ren",
        "Beat Ren through every checkpoint."
      ]
    ],
    "ren-reckoning:after": [
      [
        "ren",
        "You won it on your own name. I will say it once, properly."
      ],
      [
        "ren",
        "I am glad Hana brought you home."
      ]
    ],
    "valley-final:before": [
      [
        "hana",
        "Two valley laps. The final start, with everyone listening on Aya’s radio."
      ],
      [
        "hana",
        "Drive the first car like you know why you kept it."
      ],
      [
        "hana",
        "We race with matched power. Cross every checkpoint in order; use your exits and the slipstream."
      ],
      [
        "hana",
        "Beat Hana through every checkpoint."
      ]
    ],
    "valley-final:after": [
      [
        "hana",
        "That is the night. That is your place here."
      ],
      [
        "hana",
        "Aki left the workshop lights on. Take the long way home one more time."
      ]
    ],
    "first-car-home:before": [
      [
        "aki",
        "No countdown now. No one left to impress."
      ],
      [
        "aki",
        "Bring the car home when you are ready."
      ],
      [
        "aki",
        "Use P for garage GPS before the run if you need to change Street or Drift. Parts unlock through driver levels and story milestones."
      ],
      [
        "aki",
        "Follow the marked road to the contact."
      ]
    ],
    "first-car-home:after": [
      [
        "aki",
        "You came here wanting to be the best driver on these roads. You became someone people want on them."
      ],
      [
        "aki",
        "The keys are still yours. So are all the roads after tonight."
      ],
      [
        "aki",
        "Ultimate hardware needs level 20 and this finished career. Local events and solo races keep earning XP; fitting the parts is free."
      ]
    ]
  }
};})(typeof window==='object'?window:globalThis);
