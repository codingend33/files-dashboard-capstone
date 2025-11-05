describe('SortBy Function', () => {
  beforeEach(() => {
    cy.visit('http://localhost:3333/dashboard');
  });


  it('opens the sort menu and closes when clicking outside', () => {
    cy.contains('button', 'Sort by').click();
    cy.get('[role="menu"]').should('be.visible');

    cy.get('body').click(0, 0);
    cy.get('[role="menu"]').should('not.be.visible');
  });


  it('opens and closes the sort menu by selecting an option', () => {
    cy.contains('button', 'Sort by').click();
    cy.get('[role="menu"]').should('be.visible');
    cy.get('[data-cy="dateAsc"]').click();
    cy.get('[role="menu"]').should('not.be.visible');
  });

  it('sort by dateAsc', () => {
    cy.contains('button', 'Sort by').click();
    cy.get('[role="menu"]').should('be.visible');
    cy.get('[data-cy="dateAsc"]').click();
    cy.get('[data-testid="patient_row"]').first().should('contain.text', 'zccs7u2m46Vr');
    cy.get('[data-testid="patient_row"]').last().should('contain.text', 'zccs7u2m20Vr');
  });

  it('sort by dateDesc', () => {
    cy.contains('button', 'Sort by').click();
    cy.get('[role="menu"]').should('be.visible');
    cy.get('[data-cy="dateDesc"]').click();
    cy.get('[data-testid="patient_row"]').first().should('contain.text', 'zccs7u2m20Vr');
    cy.get('[data-testid="patient_row"]').last().should('contain.text', 'zccs7u2m46Vr');
  });

  it('sort by sizeAsc', () => {
    cy.contains('button', 'Sort by').click();
    cy.get('[role="menu"]').should('be.visible');
    cy.get('[data-cy="sizeAsc"]').click();
    cy.get('[data-testid="patient_row"]').first().should('contain.text', 'zccs7u2m46Vr');
    cy.get('[data-testid="patient_row"]').last().should('contain.text', 'zccs7u2m43Vr');
  });

  it('sort by sizeDesc', () => {
    cy.contains('button', 'Sort by').click();
    cy.get('[role="menu"]').should('be.visible');
    cy.get('[data-cy="sizeDesc"]').click();
    cy.get('[data-testid="patient_row"]').first().should('contain.text', 'zccs7u2m43Vr');
    cy.get('[data-testid="patient_row"]').last().should('contain.text', 'zccs7u2m46Vr');
  });


  it('selects the dateAsc twice to clear the sort', () => {
    cy.contains('Sort by').click();
    cy.get('[data-cy="dateAsc"]').click();
    cy.contains('Sort by').click();
    cy.get('[data-cy="dateAsc"]').click();
    cy.get('[data-testid="patient_row"]').first().should('contain.text', 'zccs7u2m20Vr');
  });

  it('selects the dateDesc twice to clear the sort', () => {
    cy.contains('Sort by').click();
    cy.get('[data-cy="dateDesc"]').click();
    cy.contains('Sort by').click();
    cy.get('[data-cy="dateDesc"]').click();
    cy.get('[data-testid="patient_row"]').first().should('contain.text', 'zccs7u2m20Vr');
  });

  it('selects the sizeAsc twice to clear the sort', () => {
    cy.contains('Sort by').click();
    cy.get('[data-cy="sizeAsc"]').click();
    cy.contains('Sort by').click();
    cy.get('[data-cy="sizeAsc"]').click();
    cy.get('[data-testid="patient_row"]').first().should('contain.text', 'zccs7u2m20Vr');
  });

  it('selects the sizeDesc twice to clear the sort', () => {
    cy.contains('Sort by').click();
    cy.get('[data-cy="sizeDesc"]').click();
    cy.contains('Sort by').click();
    cy.get('[data-cy="sizeDesc"]').click();
    cy.get('[data-testid="patient_row"]').first().should('contain.text', 'zccs7u2m20Vr');
  });

});
