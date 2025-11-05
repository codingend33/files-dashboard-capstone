/// <reference types="cypress" />
describe('Patient File List - Select All Checkbox', () => {
  beforeEach(() => {
    cy.visit('http://localhost:3333/dashboard');
    cy.intercept('GET', '**/patients/files/summary**').as('getPatients');
    cy.wait('@getPatients', { timeout: 30000 });
    cy.get('[data-cy="file-title-checkbox"]', { timeout: 10000 }).should('exist');
  });
///1
  it('selects and unselects all at header checkbox', () => {
    cy.intercept('GET', '**/patients/files/summary**').as('refresh');

    cy.get('[data-cy="file-title-checkbox"]').check({ force: true });

    cy.get('[data-cy="file-title-checkbox"]').should(($el) => {
      const inp = $el[0] as HTMLInputElement;
      if (!(inp.checked || (inp as any).indeterminate)) {
        throw new Error('header checkbox is neither checked nor indeterminate');
      }
    });

    cy.wait('@refresh', { timeout: 30000 })
      .its('response.statusCode')
      .should('be.oneOf', [200, 304]);

    cy.get('[data-cy^="patient-checkbox-"]', { timeout: 10000 })
      .its('length')
      .should('be.gt', 0);

    cy.get('[data-cy^="patient-checkbox-"]').each(($el) => {
      cy.wrap($el).should('be.checked');
    });

    cy.get('[data-cy="file-title-checkbox"]')
      .uncheck({ force: true })
      .should('not.be.checked');

    cy.get('[data-cy^="patient-checkbox-"]').each(($el) => {
      cy.wrap($el).should('not.be.checked');
    });
  });
///2
  it('select all on a single patient row, then Get URL', () => {
    cy.get('[data-cy^="patient-checkbox-"]', { timeout: 10000 })
      .first()
      .invoke('attr', 'data-cy')
      .then((val) => {
        const pid = String(val).replace('patient-checkbox-', '');
        const rowSel = `[data-cy="patient-checkbox-${pid}"]`;

        cy.get(rowSel).check({ force: true });

        cy.get(rowSel).should(($el) => {
          const inp = $el[0] as HTMLInputElement;
          if (!(inp.checked || (inp as any).indeterminate)) {
            throw new Error('row checkbox is neither checked nor indeterminate');
          }
        });

        cy.intercept('POST', '**/download/urls').as('getDownloadLinks');
        cy.get('[data-cy="get-url"]').should('not.be.disabled').click({ force: true });

        cy.wait('@getDownloadLinks')
          .its('request.body')
          .should((body: any) => {
            if (body.allChecked !== false) throw new Error('allChecked should be false');
            if (!Array.isArray(body.selectedPatients) || !body.selectedPatients.includes(pid)) {
              throw new Error('selectedPatients should include pid');
            }
          });

        cy.get('[data-testid="download-dialog"]').should('be.visible');
      });
  });

///3
  it('select a single file then Get URL', () => {
    cy.get('[data-cy^="patient-checkbox-"]', { timeout: 10000 })
      .first()
      .invoke('attr', 'data-cy')
      .then((v) => {
        const pid = String(v).replace('patient-checkbox-', '');

        cy.intercept('GET', '**/patients/**/files**').as('getFiles');

        cy.get(`[data-testid="expand-${pid}"]`, { timeout: 10000 })
          .should('exist')
          .click({ force: true });

        cy.wait('@getFiles', { timeout: 30000 })
          .its('response.statusCode')
          .should('be.oneOf', [200, 304]);

        cy.get('[data-testid="file-row"]', { timeout: 10000 })
          .its('length')
          .should('be.gt', 0);

        cy.get('[data-testid="file-row"]', { timeout: 10000 })
          .first()
          .find('input[data-cy^="file-checkbox-"]')
          .invoke('attr', 'data-cy')
          .then((key) => {
            const fid = String(key).replace('file-checkbox-', '');
            const inputSel = `input[data-cy="file-checkbox-${fid}"]`;

            cy.get(inputSel)
              .should('exist')
              .scrollIntoView()
              .should('not.be.disabled')
              .then(($inp) => {
                const el = $inp[0] as HTMLInputElement;
                el.click();
                el.dispatchEvent(new Event('change', { bubbles: true }));
              });

            cy.get(inputSel).should('be.checked');

            cy.intercept('POST', '**/download/urls').as('getDownloadLinks');

            cy.get('[data-cy="get-url"]', { timeout: 10000 })
              .should('exist')
              .and('not.be.disabled')
              .click({ force: true });

            cy.wait('@getDownloadLinks')
              .its(`request.body.selectedFiles.${pid}`)
              .should('include', fid);

            cy.get('[data-testid="download-dialog"]').should('be.visible');
          });
      });
  });

///4
  it('patient row select all, then unselect one file, then Get URL', () => {
    cy.get('[data-cy^="patient-checkbox-"]', { timeout: 10000 })
      .first()
      .invoke('attr', 'data-cy')
      .then((v) => {
        const pid = String(v).replace('patient-checkbox-', '');
        const rowInputSel = `input[data-cy="patient-checkbox-${pid}"]`;

        cy.intercept('GET', '**/patients/**/files**').as('getFiles');

        cy.get(`[data-testid="expand-${pid}"]`, { timeout: 10000 })
          .should('exist')
          .click({ force: true });

        cy.wait('@getFiles', { timeout: 30000 })
          .its('response.statusCode')
          .should('be.oneOf', [200, 304]);

        cy.get('[data-testid="file-row"]', { timeout: 10000 })
          .its('length')
          .should('be.gt', 0);

        cy.get(rowInputSel)
          .should('exist')
          .then(($inp) => {
            const el = $inp[0] as HTMLInputElement;
            el.click();
            el.dispatchEvent(new Event('change', { bubbles: true }));
          });

        cy.get(rowInputSel).should(($el) => {
          const inp = $el[0] as HTMLInputElement;
          if (!(inp.checked || (inp as any).indeterminate)) {
            throw new Error('row checkbox is neither checked nor indeterminate');
          }
        });

        cy.get('[data-testid="file-row"]').first()
          .find('input[data-cy^="file-checkbox-"]')
          .invoke('attr', 'data-cy')
          .then((attr) => {
            const fid = String(attr).replace('file-checkbox-', '');
            const fileInputSel = `input[data-cy="file-checkbox-${fid}"]`;

            cy.get(fileInputSel).should('be.checked');

            cy.get(fileInputSel).then(($i) => {
              const el = $i[0] as HTMLInputElement;
              el.click();
              el.dispatchEvent(new Event('change', { bubbles: true }));
            });

            cy.get(fileInputSel).should('not.be.checked');

            cy.intercept('POST', '**/download/urls').as('getDownloadLinks');

            cy.get('[data-cy="get-url"]', { timeout: 10000 })
              .should('exist')
              .and('not.be.disabled')
              .click({ force: true });

            cy.wait('@getDownloadLinks')
              .its('request.body')
              .should((body: any) => {
                if (body.allChecked !== false) throw new Error('allChecked should be false');
                if (Array.isArray(body.selectedPatients) && body.selectedPatients.includes(pid)) {
                  throw new Error('selectedPatients should NOT include pid');
                }
                if (!Array.isArray(body.ignoredFiles?.[pid]) || !body.ignoredFiles[pid].includes(fid)) {
                  throw new Error('ignoredFiles[pid] should include fid');
                }
              });

            cy.get('[data-testid="download-dialog"]').should('be.visible');
          });
      });
  });
///5
  it('select files one by one until this patient becomes fully selected, then Get URL', () => {
    cy.get('[data-cy^="patient-checkbox-"]', { timeout: 10000 })
      .first()
      .invoke('attr', 'data-cy')
      .then((v) => {
        const pid = String(v).replace('patient-checkbox-', '');
        const rowInputSel = `input[data-cy="patient-checkbox-${pid}"]`;

        cy.intercept('GET', '**/patients/**/files**').as('getFiles');

        cy.get(`[data-testid="expand-${pid}"]`, { timeout: 10000 })
          .should('exist')
          .click({ force: true });

        cy.wait('@getFiles', { timeout: 30000 })
          .its('response.statusCode')
          .should('be.oneOf', [200, 304]);

        cy.get('[data-testid="file-row"]', { timeout: 10000 })
          .its('length')
          .should('be.gt', 0);

        const ensureChecked = (inputSel: string) => {
          cy.get(inputSel)
            .should('exist')
            .scrollIntoView()
            .should('not.be.disabled')
            .then(($i) => {
              const el = $i[0] as HTMLInputElement;
              if (!el.checked) {
                el.click();
                el.dispatchEvent(new Event('change', { bubbles: true }));
              }
            });
          cy.get(inputSel).should('be.checked');
        };

        const selectAllOnCurrentPage = () => {
          cy.get('input[data-cy^="file-checkbox-"]', { timeout: 10000 }).then(($inputs) => {
            const sels = [...$inputs].map(
              (el) => `input[data-cy="${el.getAttribute('data-cy')!}"]`
            );
            sels.forEach((sel) => ensureChecked(sel));
          });
        };

        const goNextPageIfAny = (): Cypress.Chainable<void> => {
          return cy
            .get(`[data-testid="pagination-${pid}"]`, { timeout: 10000 })
            .parent()
            .parent()
            .within(() => {
              cy.get('button')
                .eq(1)
                .then(($next) => {
                  const disabled =
                    ($next[0] as HTMLButtonElement).disabled ||
                    $next.attr('aria-disabled') === 'true';
                  if (!disabled) {
                    cy.wrap($next).click({ force: true });

                    cy.wait('@getFiles', { timeout: 30000 })
                      .its('response.statusCode')
                      .should('be.oneOf', [200, 304]);

                    cy.get('[data-testid="file-row"]', { timeout: 10000 })
                      .its('length')
                      .should('be.gt', 0);

                    selectAllOnCurrentPage();
                    return goNextPageIfAny();
                  }
                });
            }) as any;
        };

        selectAllOnCurrentPage();
        goNextPageIfAny();

        cy.get(rowInputSel).should(($el) => {
          const inp = $el[0] as HTMLInputElement;
          if (!(inp.checked || (inp as any).indeterminate)) {
            throw new Error('row checkbox should be checked or indeterminate after full select');
          }
        });

        cy.intercept('POST', '**/download/urls').as('getDownloadLinks');

        cy.get('[data-cy="get-url"]', { timeout: 10000 })
          .should('exist')
          .and('not.be.disabled')
          .click({ force: true });

        cy.wait('@getDownloadLinks')
          .its('request.body')
          .should((body: any) => {
            if (body.allChecked !== false) throw new Error('allChecked should be false');
            if (!Array.isArray(body.selectedPatients) || !body.selectedPatients.includes(pid)) {
              throw new Error('selectedPatients should include pid');
            }
            const sfCount = (body.selectedFiles?.[pid] ?? []).length;
            if (sfCount !== 0) throw new Error('selectedFiles[pid] should be empty when row fully selected');
            if (body.ignoredFiles?.[pid] !== undefined) {
              throw new Error('ignoredFiles[pid] should be undefined when fully selected');
            }
          });

        cy.get('[data-testid="download-dialog"]').should('be.visible');
      });
  });

///6
  it('select a single file from multiple patients, then Get URL', () => {
    const N = 2; 

    cy.get('[data-cy^="patient-checkbox-"]', { timeout: 10000 })
      .its('length')
      .should('be.gte', N);

    const selectOneFileForPatient = (pid: string): Cypress.Chainable<{ pid: string; fid: string }> => {
      cy.intercept('GET', '**/patients/**/files**').as(`getFiles-${pid}`);
    
      cy.get(`[data-testid="expand-${pid}"]`).should('exist').click({ force: true });
    
      cy.wait(`@getFiles-${pid}`, { timeout: 30000 })
        .its('response.statusCode')
        .should('be.oneOf', [200, 304]);

      return cy
        .get(`[data-testid="pagination-${pid}"]`)
        .parent()
        .parent()
        .find('input[data-cy^="file-checkbox-"]')
        .first()
        .should('exist')
        .invoke('attr', 'data-cy')
        .then((key) => {
          const fid = String(key).replace('file-checkbox-', '');
          const inputSel = `input[data-cy="${key}"]`;
    
          return cy
            .get(inputSel)
            .should('exist')
            .should('not.be.disabled')
            .then(($i) => {
              const el = $i[0] as HTMLInputElement;
              if (!el.checked) {
                el.click();
                el.dispatchEvent(new Event('change', { bubbles: true }));
              }
            })
            .then(() => cy.get(inputSel).should('be.checked'))
            .then(() => ({ pid, fid }));
        });
    };
    

    cy.get('[data-cy^="patient-checkbox-"]').then(($rows) => {
      const pids = [...$rows]
        .slice(0, N)
        .map((el) => String(el.getAttribute('data-cy')!).replace('patient-checkbox-', ''));
      return cy.wrap(pids);
    })

    .then((pids: string[]) => {
      const picks: Array<{ pid: string; fid: string }> = [];
      const next = (i: number): Cypress.Chainable<any> => {
        if (i >= pids.length) return cy.wrap(picks);
        return selectOneFileForPatient(pids[i]).then((sel) => {
          picks.push(sel);
          return next(i + 1);
        });
      };
      return next(0);
    })

    .then((picks: Array<{ pid: string; fid: string }>) => {
      cy.intercept('POST', '**/download/urls').as('getDownloadLinks');

      cy.get('[data-cy="get-url"]', { timeout: 10000 })
        .should('exist')
        .and('not.be.disabled')
        .click({ force: true });

      cy.wait('@getDownloadLinks')
        .its('request.body')
        .should((body: any) => {
          if (body.allChecked !== false) throw new Error('allChecked should be false');

          picks.forEach(({ pid, fid }) => {
            const list = body.selectedFiles?.[pid] ?? [];
            if (!Array.isArray(list) || !list.includes(fid)) {
              throw new Error(`selectedFiles[${pid}] should include ${fid}`);
            }
            if (Array.isArray(body.selectedPatients) && body.selectedPatients.includes(pid)) {
              throw new Error(`selectedPatients should NOT include ${pid}`);
            }
          });
        });

      cy.get('[data-testid="download-dialog"]').should('be.visible');
    });
  });

});