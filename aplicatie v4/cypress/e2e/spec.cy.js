describe('LAVIVA-USV - Test Automat End-to-End UI (Corp C)', () => {
  const baseUrl = 'http://127.0.0.1:8000';

  Cypress.on('uncaught:exception', () => false);

  it('1. Autentificare utilizator instituțional USV (simulare API FastAPI)', () => {
    cy.intercept('POST', '**/login*', {
      statusCode: 200,
      body: {
        access_token: 'token-demo-cypress-usv-2026',
        token: 'token-demo-cypress-usv-2026',
        role: 'student',
        user: { email: 'valentin.dascaliuc@student.usv.ro', role: 'student' }
      }
    }).as('loginRequest');

    cy.intercept('GET', '**/me*', {
      statusCode: 200,
      body: { email: 'valentin.dascaliuc@student.usv.ro', role: 'student', rol: 'student' }
    });

    cy.visit(`${baseUrl}/login.html`);

    cy.contains('Rezervări laboratoare').should('be.visible');
    cy.get('#user-role').select('student');
    cy.get('#auth-email').type('valentin.dascaliuc@student.usv.ro');
    cy.get('#auth-pass').type('ParolaTest123!');
    cy.get('#btn-auth-submit').click();
  });

  it('2. Filtrare săli, explorare hartă Corp C pe etaje și afișare disponibilitate', () => {
    cy.intercept('GET', '**/me*', {
      statusCode: 200,
      body: { email: 'valentin.dascaliuc@student.usv.ro', role: 'student', rol: 'student' }
    });

    cy.intercept('GET', '**/rooms*', {
      statusCode: 200,
      body: [
        { id: 1, name: 'C201', floor: 2, capacity: 30, equipment: ['calculatoare'], active: true, restricted: false },
        { id: 2, name: 'C202', floor: 2, capacity: 25, equipment: ['calculatoare'], active: true, restricted: false }
      ]
    }).as('getRooms');

    cy.intercept('GET', '**/blocks*', {
      statusCode: 200,
      body: []
    });

    cy.visit(`${baseUrl}/index.html`, {
      onBeforeLoad(win) {
        win.localStorage.setItem('token', 'token-demo-cypress-usv-2026');
      }
    });

    cy.contains('Laboratorul potrivit.').should('be.visible');
    cy.get('#filter-date').type('2026-12-10');
    cy.get('#filter-time').select('10:00-12:00');
    cy.get('#filter-seats').select('20');
    cy.get('#filter-eq').select('calculatoare');

    cy.contains('button', 'Caută o sală').click();

    cy.get('#rezultate-container').should('be.visible');
    cy.contains('Explorează Corp C').should('be.visible');

    cy.contains('.floor-tab', 'Etaj 3').click();
    cy.contains('.floor-tab', 'Etaj 2').click().should('have.class', 'active');

    cy.get('.floor-rooms-grid').within(() => {
      cy.contains('C201').should('be.visible');
      cy.contains('C202').should('be.visible');
    });
  });

  it('3. Comutare limbă RO/EN și mod Zi/Noapte în interfață', () => {
    cy.intercept('GET', '**/me*', {
      statusCode: 200,
      body: { email: 'valentin.dascaliuc@student.usv.ro', role: 'student', rol: 'student' }
    });

    cy.intercept('GET', '**/rooms*', {
      statusCode: 200,
      body: []
    });

    cy.visit(`${baseUrl}/index.html`, {
      onBeforeLoad(win) {
        win.localStorage.setItem('token', 'token-demo-cypress-usv-2026');
      }
    });

    cy.get('#lang-en').click();
    cy.get('#lang-ro').click();
    cy.get('#theme-toggle-btn').click();
  });
});