import nextPlugin from "@next/eslint-plugin-next"
import typescriptPlugin from "@typescript-eslint/eslint-plugin"
import typescriptParser from "@typescript-eslint/parser"
import importPlugin from "eslint-plugin-import"
import perfectionistPlugin from "eslint-plugin-perfectionist"
import prettierPlugin from "eslint-plugin-prettier"
import reactPlugin from "eslint-plugin-react"
import reactHooksPlugin from "eslint-plugin-react-hooks"
import unusedImports from "eslint-plugin-unused-imports"

export default [
  {
    ignores: [".next/**", "out/**", "build/**", "node_modules/**", "dist/**"],
  },
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    languageOptions: {
      parser: typescriptParser,
      parserOptions: {
        ecmaVersion: 2024,
        sourceType: "module",
        ecmaFeatures: {
          jsx: true,
        },
				projectService: {
          allowDefaultProject: ["eslint.config.mjs"],
        },
      },
      globals: {
        React: "readonly",
      },
    },
    plugins: {
			"react": reactPlugin,
			"react-hooks": reactHooksPlugin,
			"@typescript-eslint": typescriptPlugin,
			"@next/next": nextPlugin,
			"unused-imports": unusedImports,
			"perfectionist": perfectionistPlugin,
			"import": importPlugin,
			"prettier": prettierPlugin,
    },
    rules: {
			// ESLint
			"consistent-return": "warn",
			"complexity": ["warn", 15],
			"curly": ["warn", "multi-line", "consistent"],
			"dot-notation": "warn",
			"eqeqeq": ["warn", "always"],
			"lines-between-class-members": ["warn", "always", { exceptAfterSingleLine: true }],
			"max-depth": ["warn", 4],
			"no-constant-condition": "off",
			"no-else-return": "warn",
			"no-empty": "off",
			"no-empty-pattern": "off",
			"no-extra-boolean-cast": ["warn", { enforceForLogicalOperands: true }],
			"no-lonely-if": "warn",
			"no-mixed-spaces-and-tabs": "warn",
			"no-negated-condition": "warn",
			"no-param-reassign": "warn",
			"no-unsafe-optional-chaining": "warn",
			"no-useless-concat": "warn",
			"no-useless-rename": "warn",
			"no-useless-return": "warn",
			"no-var": "warn",
			"operator-assignment": ["warn", "always"],
			"prefer-template": "warn",
			"yoda": "warn",

      // Typescript
			"@typescript-eslint/array-type": ["warn", { default: "array" }],
      "@typescript-eslint/ban-types": "off",
      "@typescript-eslint/consistent-indexed-object-style": ["warn", "record"],
      "@typescript-eslint/explicit-module-boundary-types": "off",
      "@typescript-eslint/no-empty-function": "off",
      "@typescript-eslint/no-empty-interface": "off",
      "@typescript-eslint/no-for-in-array": "warn",
      "@typescript-eslint/no-inferrable-types": "warn",
      "@typescript-eslint/no-unnecessary-condition": "warn",
      "@typescript-eslint/no-unused-vars": ["warn", { ignoreRestSiblings: true }],
      "@typescript-eslint/prefer-for-of": "warn",
      "@typescript-eslint/prefer-function-type": "warn",
      "@typescript-eslint/prefer-optional-chain": "warn",

			// Prettier
      "prettier/prettier": [
        "warn",
        {
					endOfLine: "auto",
					printWidth: 100,
					tabWidth: 2,
					useTabs: false,
					semi: false,
					singleQuote: false,
					trailingComma: "es5",
					bracketSpacing: true,
					bracketSameLine: false,
					arrowParens: "always",
					rangeStart: 0,
					parser: "babel-ts",
					requirePragma: false,
					insertPragma: false,
					proseWrap: "preserve",
					plugins: ["prettier-plugin-tailwindcss"],
        },
      ],

			// Other plugins
			"@next/next/no-html-link-for-pages": "error",
			"import/no-duplicates": "warn",
			"perfectionist/sort-imports": "warn",
			"perfectionist/sort-intersection-types": "warn",
			"perfectionist/sort-jsx-props": "warn",
			'perfectionist/sort-named-exports': 'warn',
			"perfectionist/sort-named-imports": "warn",
			"perfectionist/sort-object-types": "warn",
			"react/jsx-uses-react": "off",
			"react/react-in-jsx-scope": "off",
			"react/self-closing-comp": "warn",
			"react-hooks/exhaustive-deps": "off",
			"react-hooks/rules-of-hooks": "error",
			"unused-imports/no-unused-imports": "warn",
    },
  },
	{
		files: ["**/*.types.{js,jsx,ts,tsx}"],
    rules: { "perfectionist/sort-modules": 1 },
  },
	{
    files: ["**/*.{js,jsx,ts,tsx}"],
    rules: { "perfectionist/sort-objects": "warn" },
  },
	{
    files: ["**/actions.{js,jsx,ts,tsx}"],
    rules: { "consistent-return": "off" },
  }
]
