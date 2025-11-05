describe('SearchBy Function', () => {
  beforeEach(() => {
    cy.visit('http://localhost:3333/dashboard');
  });

  it('can type into the search input', () => {
    cy.get('input[placeholder="Search"]')
      .type('abc')
      .should('have.value', 'abc');
  });

  it('clears the input when clicking X button', () => {
    cy.get('input[placeholder="Search"]').type('something');
    cy.get('[aria-label="clear input"]').click();
    cy.get('input[placeholder="Search"]').should('have.value', '');
  });

  it('search by non existing id', () => {
    cy.get('input[placeholder="Search"]').type('asdfasdfs');
    cy.get('form[role="search"]').submit();
    cy.contains('0 of 0 rows loaded').should('be.visible');
  });

  it('does nothing when input is empty', () => {
    cy.get('input[placeholder="Search"]').should('have.value', '');
    cy.get('form[role="search"]').submit();
    cy.contains(/loaded/i).should('exist');
  });

  it('can search, then clear and search again', () => {
    cy.get('input[placeholder="Search"]').type('first');
    cy.get('form[role="search"]').submit();

    cy.get('[aria-label="clear input"]').click();

    cy.get('input[placeholder="Search"]').type('second');
    cy.get('form[role="search"]').submit();
  });

  it('calls search function on submit', () => {
    cy.get('input[placeholder="Search"]').type('abc');
    cy.get('form[role="search"]').submit();
    cy.get('input[placeholder="Search"]').should('have.value', 'abc');
  });

  it('clears input when clear button is clicked', () => {
    cy.get('input[placeholder="Search"]').type('test');
    cy.get('[aria-label="clear input"]').click();
    cy.get('input[placeholder="Search"]').should('have.value', '');
  });

  it('searched by paitent id', () => {
    cy.get('input[placeholder="Search"]').type('zccs7u2m43Vr');
    cy.get('form[role="search"]').submit();
    cy.contains('zccs7u2m43Vr').should('be.visible');
    cy.contains('1 of 1 rows loaded').should('be.visible');
  });

  it('searched by part of filenames with multiple matches', () => {
    cy.get('input[placeholder="Search"]').type('XLKHU2JN_T_1BSEK44X_W.C');
    cy.get('form[role="search"]').submit();
    cy.contains('zccs7u2m20Vr').should('be.visible');
    cy.contains('zccs7u2m10Vr').should('be.visible');
  });

  it('searched by part of filenames with no matches', () => {
    cy.get('input[placeholder="Search"]').type('XLKHU2JN_T_1BSEK44X_W.C');
    cy.get('form[role="search"]').submit();
    cy.contains('zccs7u2m20Vr').should('be.visible');
    cy.contains('zccs7u2m10Vr').should('be.visible');
  });

  it('searched by bio sample id with no matches', () => {
    cy.get('input[placeholder="Search"]').type('XLKHU2JN_T_1BSK44X_W');
    cy.get('form[role="search"]').submit();
    cy.contains('0 of 0 rows loaded').should('be.visible');
  });

  it('searched by bio sample id with all matches', () => {
    cy.get('input[placeholder="Search"]').type('XLKHU2JN_T_1BSEK44X_W');
    cy.get('form[role="search"]').submit();
    cy.contains('zccs7u2m20Vr').should('be.visible');
    cy.contains('zccs7u2m10Vr').should('be.visible');
    cy.contains('zccs7u2m46Vr').should('be.visible');
    cy.contains('zccs7u2m53Vr').should('be.visible');
    cy.contains('zccs7u2m43Vr').should('be.visible');
  });

  it('click clear button after search', () => {
    cy.get('input[placeholder="Search"]').type('PRDM6-XLKHU2JN_T_GX8S0');
    cy.get('form[role="search"]').submit();
    cy.contains('zccs7u2m20Vr').should('be.visible');
    cy.get('[aria-label="clear input"]').click();
    cy.contains('5 of 5 rows loaded').should('be.visible');
  });


});
