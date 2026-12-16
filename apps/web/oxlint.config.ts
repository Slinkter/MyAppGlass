import { readdirSync } from "node:fs";
import { defineConfig } from "oxlint";

/**
 * Fronteras de capas FSD: `app > screens > widgets > features > entities > shared`.
 * Una capa solo puede importar hacia abajo. Se aplica con `no-restricted-imports`.
 *
 * Cubre tanto los alias (`@/features/**`, `@features/**`) como imports relativos
 * profundos que cruzan capas (`../../features/**`, `../../../shared/**`, etc.).
 */
const ALL_FSD_LAYERS = [
  "shared",
  "entities",
  "features",
  "widgets",
  "screens",
  "app",
] as const;

const DEEP_RELATIVE_PREFIXES = ["../..", "../../..", "../../../.."] as const;

const CROSS_LAYER_RELATIVE_PATTERN = {
  group: ALL_FSD_LAYERS.flatMap((layer) =>
    DEEP_RELATIVE_PREFIXES.flatMap((prefix) => [`${prefix}/${layer}`, `${prefix}/${layer}/**`]),
  ),
  message:
    "Violación FSD: no uses imports relativos profundos para cruzar capas (`../../<capa>/...`). Usa el alias `@/<capa>/...`.",
};

const restrictUpwards = (blockedLayers: string[]) => [
  "error" as const,
  {
    patterns: [
      {
        group: blockedLayers.flatMap((layer) => [
          `@/${layer}`,
          `@/${layer}/**`,
          `@${layer}`,
          `@${layer}/**`,
        ]),
        message:
          "Violación FSD: esta capa no puede importar de una capa superior. Baja la dependencia a `shared` (o a `entities` cuando exista).",
      },
      CROSS_LAYER_RELATIVE_PATTERN,
    ],
  },
];

const FSD_LAYERS: Record<string, string[]> = {
  shared: ["entities", "features", "widgets", "screens", "app"],
  entities: ["features", "widgets", "screens", "app"],
  widgets: ["screens", "app"],
  // Las pantallas se componen entre sí solo a través de `app`; una pantalla
  // no debe importar otra pantalla.
  screens: ["screens", "app"],
};

/**
 * Una feature no puede importar otra feature. Se enumeran las carpetas para
 * bloquear solo las ajenas: los imports internos de la propia feature siguen
 * permitidos (`@/features/<misma>`).
 */
const FEATURES = readdirSync(new URL("./src/features", import.meta.url), {
  withFileTypes: true,
})
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

export default defineConfig({
  plugins: ["eslint", "typescript", "react", "jsx-a11y", "nextjs"],
  ignorePatterns: ["dist", ".next", "out", "node_modules"],
  categories: {
    correctness: "error",
  },
  settings: {
    next: {
      rootDir: ".",
    },
  },
  rules: {
    "no-unused-vars": [
      "warn",
      {
        argsIgnorePattern: "^_",
        varsIgnorePattern: "^React$",
        caughtErrorsIgnorePattern: "^_",
      },
    ],
    "typescript/no-explicit-any": "warn",
    "react/react-in-jsx-scope": "off",
    "react/jsx-no-target-blank": "off",
    "react/set-state-in-effect": "off",
    "react/purity": "off",
    "jsx-a11y/prefer-tag-over-role": "off",
    "jsx-a11y/control-has-associated-label": "off",
    "nextjs/no-img-element": "off",
  },
  overrides: [
    {
      files: ["src/**/*.{ts,tsx}"],
      rules: {
        "no-restricted-imports": restrictUpwards(["app"]),
      },
    },
    ...Object.entries(FSD_LAYERS).map(([layer, blocked]) => ({
      files: [`src/${layer}/**/*.{ts,tsx}`],
      rules: {
        "no-restricted-imports": restrictUpwards(blocked),
      },
    })),
    ...FEATURES.map((feature) => ({
      files: [`src/features/${feature}/**/*.{ts,tsx}`],
      rules: {
        "no-restricted-imports": [
          "error" as const,
          {
            patterns: [
              {
                group: [
                  ...FEATURES.filter((other) => other !== feature).flatMap((other) => [
                    `@/features/${other}`,
                    `@/features/${other}/**`,
                    `@features/${other}`,
                    `@features/${other}/**`,
                  ]),
                  ...["widgets", "screens", "app"].flatMap((layer) => [
                    `@/${layer}`,
                    `@/${layer}/**`,
                    `@${layer}`,
                    `@${layer}/**`,
                  ]),
                ],
                message:
                  "Violación FSD: una feature no puede importar otra feature ni una capa superior. Baja la dependencia a `entities` o `shared`.",
              },
              CROSS_LAYER_RELATIVE_PATTERN,
            ],
          },
        ],
      },
    })),
  ],
});
