beforeEach(() => {
  cy.intercept('GET', '/auth/users/me', {
    statusCode: 200,
    body: {},
  });

  cy.intercept('GET', '/auth/users', {
    statusCode: 200,
    body: [],
  });

  cy.intercept('GET', '/auth/groups', {
    statusCode: 200,
    body: [],
  });

  cy.intercept('GET', '/auth/roles', {
    statusCode: 200,
    body: [],
  });

  cy.intercept('GET', '/auth/roles//scopes', {
    statusCode: 200,
    body: [],
  });
});
