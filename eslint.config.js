import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const noHardcodedText = [
  'JSXText[value=/\\p{L}/u]',
  'JSXElement > JSXExpressionContainer > :matches(Literal[value=/\\p{L}/u], TemplateLiteral)',
  'JSXAttribute[name.name=/^(alt|title|placeholder|label|aria-label|aria-description)$/] Literal[value=/\\p{L}/u]',
].map((selector) => ({ selector, message: 'Put user-facing text in src/text_resources.' }));

const noEnums = {
  selector: 'TSEnumDeclaration',
  message: 'Declare enums in src/enums.',
};

const noModuleConstants = {
  selector:
    ':matches(Program, ExportNamedDeclaration) > VariableDeclaration > VariableDeclarator[id.name=/^[A-Z][A-Z0-9_]*$/]',
  message: 'Declare constants in src/constants.',
};

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'playwright-report', 'test-results']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      prettier,
    ],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': ['error', ...noHardcodedText, noEnums, noModuleConstants],
    },
  },
  {
    files: ['src/enums/**'],
    rules: { 'no-restricted-syntax': ['error', noModuleConstants] },
  },
  {
    files: ['src/constants/**'],
    rules: { 'no-restricted-syntax': ['error', noEnums] },
  },
]);
