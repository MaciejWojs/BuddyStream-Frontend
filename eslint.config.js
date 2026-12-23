import parser from '@typescript-eslint/parser'
import vue from 'eslint-plugin-vue'

// Only for the templates, which `bun lint` cannot read. It has its own rules in .oxlintrc.json.
export default [
  { ignores: ['.nuxt', '.output'] },
  ...vue.configs['flat/essential'],
  {
    files: ['**/*.vue'],
    languageOptions: { parserOptions: { parser } },
    // Pages are named after their address.
    rules: { 'vue/multi-word-component-names': 'off' }
  }
]
