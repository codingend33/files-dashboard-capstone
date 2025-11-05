const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3333/dashboard',  
    specPattern:  'src/Tests/E2ETest/**/*.cy.{js,jsx,ts,tsx}',
    supportFile: 'src/Tests/E2ETest/supporte2e.js',
  },

});