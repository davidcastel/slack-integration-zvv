import tsEslint from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";
import stylistic from "@stylistic/eslint-plugin";
import eslintConfigPrettier from "eslint-config-prettier";
import js from "@eslint/js";
import path from "path";

export default [
	// Base ESLint recommended rules
	js.configs.recommended,

	// Configuration for TypeScript files
	{
		files: ["src/**/*.ts", "tests/**/*.ts"],
		languageOptions: {
			parser: tsParser,
			parserOptions: {
				ecmaVersion: 2020,
				sourceType: "module",
				project: "./tsconfig.json",
				tsconfigRootDir: path.resolve(__dirname),
			},
		},
		plugins: {
			"@typescript-eslint": tsEslint,
			"@stylistic": stylistic,
		},
		rules: {
			// TypeScript ESLint recommended rules
			...tsEslint.configs.recommended.rules,
			...tsEslint.configs["recommended-requiring-type-checking"].rules,

			// TypeScript specific rules
			"@typescript-eslint/no-unused-vars": [
				"error",
				{ argsIgnorePattern: "^_" },
			],
			"@typescript-eslint/explicit-function-return-type": "error",
			"@typescript-eslint/no-explicit-any": "warn",
			"@typescript-eslint/no-non-null-assertion": "warn",
			"@typescript-eslint/prefer-nullish-coalescing": "error",
			"@typescript-eslint/prefer-optional-chain": "error",
			"@typescript-eslint/no-floating-promises": "error",

			// General rules
			"no-console": "warn",
			"prefer-const": "error",
			"no-var": "error",
			"object-shorthand": "error",
			"prefer-arrow-callback": "error",
			"prefer-template": "error",
			"template-curly-spacing": "error",
			"arrow-spacing": "error",
			"comma-dangle": ["error", "never"],
			quotes: ["error", "double"],
			semi: ["error", "always"],
			indent: ["error", 2],
			"max-len": ["error", { code: 120 }],

			// Styling rules
			// The `@stylistic/indent` rule handles indentation for all files
			"@stylistic/indent": ["error", "tab"], // Using tabs spaces for better readability
			"@stylistic/quotes": ["error", "double"],
			"@stylistic/semi": ["error", "always"],
			"@stylistic/comma-dangle": ["error", "never"],
			"@stylistic/max-len": ["error", { code: 120 }],
		},
	},

	// Global ignores
	{
		ignores: ["dist/", "node_modules/", "eslint.config.js"],
	},
	eslintConfigPrettier,
];
