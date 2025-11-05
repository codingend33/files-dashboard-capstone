describe('SearchBy Function', () => {
  beforeEach(() => {
    cy.visit('http://localhost:3333/dashboard');
  });

  it('shows File Type, Data Type and File Size when Filter is opened', () => {
    cy.contains('button', 'Filter').click();

    cy.contains('File Type').should('be.visible');
    cy.contains('Data Type').should('be.visible');
    cy.contains('File Size').should('be.visible');
  });
  it('expands Data Type section when clicking "+" icon', () => {
    cy.contains('button', 'Filter').click();
    cy.get('[data-testid="expand-data type"]').click();
    cy.contains('GVCF').should('be.visible');
  });

  it('expands File Type section when clicking "+" icon', () => {
    cy.contains('button', 'Filter').click();
    cy.get('[data-testid="expand-file type"]').click();
    cy.contains('BAM').should('be.visible');
  });

  it('expands File Size section when clicking "+" icon', () => {
    cy.contains('button', 'Filter').click();
    cy.get('[data-testid="expand-file size"]').click();
    cy.contains('Apply').should('be.visible');
  });

  it('filter Data Type GVCF', () => {
    cy.contains('button', 'Filter').click();
    cy.get('[data-testid="expand-data type"]').click();
    cy.get('[data-testid="filtered-GVCF"]').click();
    cy.contains('GVCF').should('be.visible');
    cy.contains('zccs7u2m10Vr').should('be.visible');
    cy.contains('zccs7u2m53Vr').should('be.visible');
    cy.contains('zccs7u2m43Vr').should('be.visible');
  });

  it('filter File Type BAM', () => {
    cy.contains('button', 'Filter').click();
    cy.get('[data-testid="expand-file type"]').click();
    cy.get('[data-testid="filtered-BAM"]').click();
    cy.contains('BAM').should('be.visible');
    cy.contains('zccs7u2m10Vr').should('be.visible');
    cy.contains('zccs7u2m20Vr').should('be.visible');
    cy.contains('zccs7u2m43Vr').should('be.visible');
  });

  it('filter File Size with error 0, 0', () => {
    cy.contains('button', 'Filter').click();
    cy.get('[data-testid="expand-file size"]').click();
    cy.get('[data-testid="apply-size-filter"]').click();
    cy.contains('Please provide a valid size').should('be.visible');
  });

  it('filter File Size with error min>max', () => {
    cy.contains('button', 'Filter').click();
    cy.get('[data-testid="expand-file size"]').click();
    cy.get('[data-testid="min-input"]')
      .click().clear()
      .type('2');
    cy.get('[data-testid="apply-size-filter"]').click();
    cy.contains('Please provide a valid size').should('be.visible');
  });

  it('filter Data Type All & filter File Type BAM', () => {
    cy.contains('button', 'Filter').click();
    cy.get('[data-testid="expand-data type"]').click();
    cy.get('[data-testid="filtered-All"]').click();
    cy.get('body').click(0, 0);
    cy.get('[data-testid="expand-file type"]').click();
    cy.get('[data-testid="filtered-BAM"]').click();
    cy.contains('zccs7u2m20Vr').should('be.visible');
  });

  it('filter File Type BAM & size 250kb to 2MB', () => {
    cy.contains('button', 'Filter').click();
    cy.get('[data-testid="expand-file type"]').click();
    cy.get('[data-testid="filtered-BAM"]').click();
    cy.get('body').click(0, 0);
    cy.get('[data-testid="expand-file size"]').click();
    cy.get('[data-testid="min-input"]')
      .click().clear()
      .type('2');
    cy.get('[data-testid="min-input"]')
      .click().clear()
      .type('300');
    cy.get('[data-testid="max-size-unit"]').click();
    cy.get('[data-testid="max-MB"]').click()
    cy.get('[data-testid="apply-size-filter"]').click();
    cy.contains('zccs7u2m20Vr').should('be.visible');
    cy.contains('zccs7u2m10Vr').should('be.visible');
  });

  it('filter Data Type All & filter File Type BAM', () => {
    cy.contains('button', 'Filter').click();
    cy.get('[data-testid="expand-data type"]').click();
    cy.get('[data-testid="filtered-Raw Gene Fusions"]').click();
    cy.get('body').click(0, 0);
    cy.get('[data-testid="expand-file type"]').click();
    cy.get('[data-testid="filtered-png"]').click();
    cy.get('body').click(0, 0);
    cy.get('[data-testid="expand-file size"]').click();
    cy.get('[data-testid="min-input"]')
      .click().clear()
      .type('1');
    cy.get('[data-testid="min-input"]')
      .click().clear()
      .type('250');
    cy.contains('zccs7u2m53Vr').should('be.visible');
    cy.contains('zccs7u2m46Vr').should('be.visible');
  });
});
