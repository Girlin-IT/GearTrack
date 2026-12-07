
/**
 * Application entry point for rendering equipment and loan data.
 * @module app
 */

import { dataService } from './dataService.js';

function makeElement(tag, text, className) {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) element.className = className;
    return element;
}

window.addEventListener("DOMContentLoaded", start);

/**
 * Render the equipment and loans.
 */

function start() {
    renderEquipmentList();
    renderActiveLoans();
}

/**
 * Render the equipment list into the page.
 * This loads all equipment items from localStorage via dataService,
 * then creates HTML cards for each item.
 */
async function renderEquipmentList() {
    const container = document.getElementById('equipment-list');
    const items = await dataService.getEquipment();

    container.replaceChildren();

    items.forEach(item => {
        const card = document.createElement('li');
        card.className = `equipment-card status-${item.status}`;

        const status = document.createElement('p');
        status.append('Status: ', makeElement('strong', item.status));

        card.append(
            makeElement('h3', item.name),
            makeElement('span', item.category, 'badge'),
            status
        );
        container.append(card);
    });
}

/**
 * Render the list of active loans into the page.
 * It also looks up the equipment name for each loan.
 */
async function renderActiveLoans() {
    const container = document.getElementById('active-loans-list');
    const loans = await dataService.getLoans();
    const equipment = await dataService.getEquipment();
    const activeLoans = loans.filter(loan => loan.status === 'active');

    container.replaceChildren();

    if (activeLoans.length === 0) {
        container.append(makeElement('p', 'No active loans.'));
        return;
    }

    activeLoans.forEach(loan => {
        const item = equipment.find(e => e.id === loan.equipmentId);

        const card = document.createElement('div');
        card.className = 'loan-card';
        card.dataset.loanId = loan.id;

        const borrower = document.createElement('p');
        borrower.append(makeElement('strong', 'Borrower:'), ` ${loan.borrowerName} (${loan.borrowerEmail})`);

        const due = document.createElement('p');
        due.append(makeElement('strong', 'Due Date:'), ` ${loan.dueDate}`);

        card.append(makeElement('h4', item ? item.name : 'Unknown Equipment'), borrower, due);
        container.append(card);
    });
}
