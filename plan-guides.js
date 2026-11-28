// Hand-authored teaching geometry for every "Планы" lesson and follow-up step.
// Gold arrows = a move the child can make. Blue = future movement / plan;
// green = protection, red = danger. All guides are noninteractive.
window.PlanGuides = (() => {
  const chapters = [
  {
    "paths": [
      [
        "b4",
        "e1",
        "danger"
      ]
    ],
    "focus": [
      "e1",
      "c2"
    ]
  },
  {
    "paths": [
      [
        "e6",
        "d5",
        "support"
      ],
      [
        "c3",
        "d5",
        "danger"
      ]
    ],
    "focus": [
      "b5",
      "d5"
    ]
  },
  {
    "paths": [
      [
        "b7",
        "g2",
        "danger"
      ],
      [
        "e3",
        "g2",
        "support"
      ]
    ],
    "focus": [
      "g2"
    ],
    "branches": {
      "g2h2": {
        "paths": [
          [
            "e3",
            "d5",
            "path"
          ],
          [
            "e3",
            "f5",
            "path"
          ]
        ],
        "focus": [
          "d5",
          "f5"
        ]
      }
    }
  },
  {
    "paths": [
      [
        "e8",
        "e1",
        "danger"
      ]
    ],
    "focus": [
      "g1",
      "h2"
    ]
  },
  {
    "paths": [
      [
        "c1",
        "g5",
        "path"
      ],
      [
        "f1",
        "c4",
        "path"
      ]
    ],
    "focus": [
      "d2",
      "e2"
    ],
    "branches": {
      "e2e4": {
        "paths": [
          [
            "f1",
            "c4",
            "path"
          ],
          [
            "c4",
            "f7",
            "support"
          ]
        ],
        "focus": [
          "f7",
          "e5"
        ]
      },
      "d2d4": {
        "paths": [
          [
            "c1",
            "g5",
            "path"
          ],
          [
            "g5",
            "f6",
            "support"
          ]
        ],
        "focus": [
          "f6"
        ]
      }
    }
  },
  {
    "paths": [
      [
        "c3",
        "e4",
        "path"
      ],
      [
        "f3",
        "e5",
        "path"
      ]
    ],
    "focus": [
      "d4",
      "e4",
      "d5",
      "e5"
    ]
  },
  {
    "paths": [
      [
        "h1",
        "f1",
        "path"
      ]
    ],
    "focus": [
      "g1",
      "f1"
    ]
  },
  {
    "paths": [
      [
        "f1",
        "c4",
        "path"
      ],
      [
        "c4",
        "f7",
        "support"
      ]
    ],
    "focus": [
      "f7"
    ]
  },
  {
    "paths": [
      [
        "b3",
        "d4",
        "support"
      ]
    ],
    "focus": [
      "d4"
    ]
  },
  {
    "paths": [
      [
        "d1",
        "d7",
        "path"
      ]
    ],
    "focus": [
      "d1",
      "d4",
      "d7"
    ]
  },
  {
    "paths": [
      [
        "c3",
        "d4",
        "support"
      ]
    ],
    "focus": [
      "d4"
    ]
  },
  {
    "paths": [
      [
        "f3",
        "b7",
        "path"
      ]
    ],
    "focus": [
      "b7"
    ]
  },
  {
    "paths": [
      [
        "d6",
        "e8",
        "danger"
      ],
      [
        "d6",
        "c8",
        "danger"
      ]
    ],
    "focus": [
      "d6",
      "c8",
      "e8"
    ],
    "branches": {
      "f5d6": {
        "paths": [
          [
            "d6",
            "c8",
            "path"
          ]
        ],
        "focus": [
          "c8"
        ]
      }
    }
  },
  {
    "paths": [
      [
        "b5",
        "e8",
        "path"
      ]
    ],
    "focus": [
      "c6",
      "e8"
    ]
  },
  {
    "paths": [
      [
        "c8",
        "c5",
        "danger"
      ]
    ],
    "focus": [
      "c5",
      "h8"
    ],
    "branches": {
      "e3c5": {
        "paths": [
          [
            "d8",
            "h8",
            "path"
          ]
        ],
        "focus": [
          "d8",
          "h8"
        ]
      }
    }
  },
  {
    "paths": [
      [
        "c4",
        "f7",
        "support"
      ],
      [
        "h5",
        "f7",
        "path"
      ]
    ],
    "focus": [
      "f7"
    ],
    "branches": {
      "f1c4": {
        "paths": [
          [
            "c4",
            "f7",
            "support"
          ]
        ],
        "focus": [
          "f7"
        ]
      }
    }
  },
  {
    "paths": [
      [
        "c7",
        "d6",
        "danger"
      ]
    ],
    "focus": [
      "d6",
      "a1"
    ]
  },
  {
    "paths": [
      [
        "f3",
        "e4",
        "path"
      ]
    ],
    "focus": [
      "e4"
    ]
  },
  {
    "paths": [
      [
        "b7",
        "b8",
        "path"
      ]
    ],
    "focus": [
      "b8"
    ],
    "branches": {
      "b6b7": {
        "paths": [
          [
            "b8",
            "b8",
            "support"
          ]
        ],
        "focus": [
          "b8"
        ]
      }
    }
  },
  {
    "paths": [
      [
        "a7",
        "a8",
        "path"
      ],
      [
        "g6",
        "h7",
        "support"
      ]
    ],
    "focus": [
      "g6",
      "h7"
    ],
    "branches": {
      "f6g6": {
        "paths": [
          [
            "g6",
            "h7",
            "support"
          ]
        ],
        "focus": [
          "h8",
          "g8"
        ]
      }
    }
  }
];
  const files = 'abcdefgh';
  const square = sq => typeof sq === 'string' && sq.length === 2
    && files.includes(sq[0]) && '12345678'.includes(sq[1]);
  function forStep(index, branchKey, step) {
    const lesson = chapters[index] || {};
    const extra = (branchKey && lesson.branches?.[branchKey]) || lesson;
    const solutions = (step?.answers || []).map(move => [
      move.slice(0,2), move.slice(2,4), 'answer'
    ]);
    const paths = (extra.paths || []).filter(a=>square(a[0])&&square(a[1]));
    return {
      arrows: [...paths, ...solutions],
      focus: (extra.focus || []).filter(square),
      origins: [...new Set(solutions.map(a=>a[0]))],
      destinations: [...new Set(solutions.map(a=>a[1]))]
    };
  }
  return {forStep, count:chapters.length};
})();
