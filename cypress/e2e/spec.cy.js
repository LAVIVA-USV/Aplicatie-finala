describe('LAVIVA-USV - Test Automat End-to-End UI (Corp C)', () => {
  const baseUrl = 'http://localhost:5500';

  it('1. Autentificare utilizator instituțional USV (simulare API FastAPI)', () => {
    // Interceptăm cererile de autentificare către backend (pentru rulare fără MySQL local)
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
      body: { email: 'valentin.dascaliuc@student.usv.ro', role: 'student' }
    });

    cy.visit(`${baseUrl}/login.html`);

    // Verificăm elementele din pagina de login
    cy.contains('Rezervări laboratoare').should('be.visible');
    cy.get('#user-role').select('student');
    cy.get('#auth-email').type('valentin.dascaliuc@student.usv.ro');
    cy.get('#auth-pass').type('ParolaTest123!');
    cy.get('#btn-auth-submit').click();
  });

  it('2. Filtrare săli, explorare hartă Corp C pe etaje și afișare disponibilitate', () => {
    // Setăm token-ul în localStorage exact cum verifică scriptul din index.html
    cy.visit(`${baseUrl}/index.html`, {
      onBeforeLoad(win) {
        win.localStorage.setItem('token', 'token-demo-cypress-usv-2026');
      }
    });

    // Simulăm răspunsul API pentru săli/rezervări
    cy.intercept('GET', '**/sali*', {
      statusCode: 200,
      body: [
        { id: 1, cod: 'C201', nume: 'Laborator Informatică', etaj: 2, capacitate: 30, activa: 1 },
        { id: 2, cod: 'C202', nume: 'Laborator Sisteme', etaj: 2, capacitate: 25, activa: 1 }
      ]
    });

    // Verificăm secțiunea Hero și bara de filtre
    cy.contains('Laboratorul potrivit.').should('be.visible');
    cy.get('#filter-date').type('2026-12-10');
    cy.get('#filter-time').select('10:00-12:00');
    cy.get('#filter-seats').select('20');
    cy.get('#filter-eq').select('calculatoare');

    // Apăsăm butonul "Caută o sală"
    cy.contains('button', 'Caută o sală').click();

    // Verificăm că secțiunea de rezultate și harta pe etaje devin vizibile
    cy.get('#rezultate-container').should('be.visible');
    cy.contains('Explorează Corp C').should('be.visible');

    // Schimbăm etajul pe harta interactivă (Etaj 3 -> Etaj 2)
    cy.contains('.floor-tab', 'Etaj 3').click();
    cy.contains('.floor-tab', 'Etaj 2').click().should('have.class', 'active');

    // Verificăm prezența sălilor C201 și C202 pe hartă
    cy.get('.floor-rooms-grid').within(() => {
      cy.contains('C201').should('be.visible');
      cy.contains('C202').should('be.visible');
    });
  });

  it('3. Comutare limbă RO/EN și mod Zi/Noapte în interfață', () => {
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