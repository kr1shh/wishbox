import type { CodegenConfig } from '@graphql-codegen/cli';

// Reads the schema the API writes to apps/api/schema.gql and generates typed
// documents for every graphql() call in src. Run: pnpm --filter @wishbox/web codegen
const config: CodegenConfig = {
  schema: '../api/schema.gql',
  documents: ['src/**/*.{ts,tsx}', '!src/graphql/generated/**'],
  ignoreNoDocuments: true,
  generates: {
    './src/graphql/generated/': {
      preset: 'client',
      presetConfig: { fragmentMasking: false },
      config: { useTypeImports: true, enumsAsTypes: true },
    },
  },
};

export default config;
