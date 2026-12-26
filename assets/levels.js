window.LEVELS = {
  "T01": {
    "dims": [
      "Locks supplied",
      "Nearest center spacing (mm)"
    ],
    "rows": [
      [
        "10",
        "53.1"
      ],
      [
        "10",
        "47.6"
      ],
      [
        "55",
        "23.8"
      ]
    ],
    "description": "L1 and L2 space ten locks differently. L3 supplies 55 closely packed locks. All three require ten locks to remain on the rack together."
  },
  "T02": {
    "dims": [
      "Shells supplied",
      "Nearest center spacing (mm)"
    ],
    "rows": [
      [
        "5",
        "61.3"
      ],
      [
        "5",
        "61.0"
      ],
      [
        "28",
        "22.7"
      ]
    ],
    "description": "L1 and L2 offer five shells at similar spacing. L3 offers 28 shells in a denser layout. Each order still requires five printed shells."
  },
  "T03": {
    "dims": [
      "Rails supplied",
      "Nearest center spacing (mm)"
    ],
    "rows": [
      [
        "5",
        "108.0"
      ],
      [
        "5",
        "110.0"
      ],
      [
        "12",
        "37.2"
      ]
    ],
    "description": "L1 and L2 start with different five-rail layouts. L3 starts with 12 rails. Each order requires five finished rails with five holes apiece."
  },
  "T04": {
    "dims": [
      "Housings supplied",
      "Nearest center spacing (mm)"
    ],
    "rows": [
      [
        "5",
        "127.7"
      ],
      [
        "5",
        "130.0"
      ],
      [
        "18",
        "19.8"
      ]
    ],
    "description": "L1 and L2 each supply five housings. L3 scatters 18 housings in the bin."
  },
  "T05": {
    "dims": [
      "Planned parcels in 600 s",
      "Belt speed (mm/s)"
    ],
    "rows": [
      [
        "80",
        "36"
      ],
      [
        "100",
        "48"
      ],
      [
        "120",
        "64"
      ]
    ],
    "description": "L1, L2 and L3 schedule 0, 30 and 96 simultaneous arrivals, respectively."
  },
  "T07": {
    "dims": [
      "Offset entries",
      "Maximum offset (mm)"
    ],
    "rows": [
      [
        "4",
        "6.0"
      ],
      [
        "4",
        "2.2"
      ],
      [
        "2",
        "2.4"
      ]
    ],
    "description": "L1 preserves orientation. L2 requires a 90° turn. L3 adds eight cartons to two already in place."
  },
  "T08": {
    "dims": [
      "Leaves and pins",
      "Nearest center spacing (mm)"
    ],
    "rows": [
      [
        "9",
        "186.6"
      ],
      [
        "9",
        "185.5"
      ],
      [
        "18",
        "26.4"
      ]
    ],
    "description": "L1 and L2 supply nine parts each. L3 doubles the supply at closer spacing."
  },
  "T09": {
    "dims": [
      "Trays",
      "Total items on trays"
    ],
    "rows": [
      [
        "1",
        "4"
      ],
      [
        "1",
        "24"
      ],
      [
        "2",
        "48"
      ]
    ],
    "description": "L1 moves a four-item tray on shelf one. L2 moves 24 items on shelf three. L3 unloads a cooked batch and loads a fresh one, each with 24 items."
  },
  "T10": {
    "dims": [
      "Reels depleted first",
      "Initial wire remaining (m)"
    ],
    "rows": [
      [
        "1",
        "10.8"
      ],
      [
        "2",
        "7.8"
      ],
      [
        "4",
        "1.8"
      ]
    ],
    "description": "The levels increase the number of feeds that run out together, from one to two to four."
  },
  "T11": {
    "dims": [
      "Cables supplied",
      "Cables required"
    ],
    "rows": [
      [
        "5",
        "5"
      ],
      [
        "5",
        "5"
      ],
      [
        "43",
        "10"
      ]
    ],
    "description": "L1 aligns five cables. L2 randomizes their yaw while keeping their centers fixed. L3 requires ten cables from a pile of 43, each in its own clip."
  },
  "T15": {
    "dims": [
      "Parts to pack",
      "Nearest center spacing (mm)"
    ],
    "rows": [
      [
        "6",
        "156.6"
      ],
      [
        "12",
        "158.0"
      ],
      [
        "12",
        "139.1"
      ]
    ],
    "description": "L1 packs six parts in a large box. L2 packs twelve in a medium box. L3 scatters the supply for the same box."
  },
  "T17": {
    "dims": [
      "Settling steps",
      "Peak shift in final 500 ms (mm)"
    ],
    "rows": [
      [
        "400",
        "0.000617"
      ],
      [
        "400",
        "0.000467"
      ],
      [
        "1600",
        "0"
      ]
    ],
    "description": "L1 and L2 settle for 400 steps and L3 for 1,600. Displacement describes initial stability only."
  },
  "T18": {
    "dims": [
      "Simulated fires",
      "Available spray time (s)"
    ],
    "rows": [
      [
        "1",
        "180"
      ],
      [
        "2",
        "150"
      ],
      [
        "3",
        "120"
      ]
    ],
    "description": "Each level adds one fire and removes 30 seconds of spray time. All three require shutting off the spray, returning the nozzle and releasing it."
  },
  "T19": {
    "dims": [
      "Panel distance (mm)",
      "Connectors"
    ],
    "rows": [
      [
        "278.4",
        "2"
      ],
      [
        "297.8",
        "6"
      ],
      [
        "737.9",
        "6"
      ]
    ],
    "description": "L1 connects two ends. L2 connects six with supports. L3 removes the supports, allows devices to move and adds a sliding cover that the plug must open."
  },
  "T20": {
    "dims": [
      "Board–plate relative yaw (°)"
    ],
    "rows": [
      [
        "0"
      ],
      [
        "7"
      ],
      [
        "22"
      ]
    ],
    "description": "The initial relative angle between parts increases from 0° to 7° to 22°."
  },
  "T21": {
    "dims": [
      "Eligible plates",
      "Plates required"
    ],
    "rows": [
      [
        "1",
        "1"
      ],
      [
        "3",
        "3"
      ],
      [
        "10",
        "5"
      ]
    ],
    "description": "L1 fills slot six. L2 takes three plates from a five-tier rack for slots six, five and four in order. L3 accepts any five of ten piled plates in separate slots."
  }
}
