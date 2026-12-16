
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
    setupCheckoutModal();
    document.getElementById('category-filter').addEventListener('change', renderEquipmentList);
    document.getElementById('equipment-search').addEventListener('input', debounce(renderEquipmentList, 300));
    renderEquipmentList();
    renderActiveLoans();
}

/**
 * Get today's local date as a YYYY-MM-DD string, the same format a date input uses.
 * @returns {string} Today's date.
 */
function getTodayString() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * Wrap a function so it only runs once the calls have stopped for `delay` milliseconds.
 * Each new call cancels the one waiting before it.
 * @param {Function} callback - The function to run.
 * @param {number} delay - How long to wait, in milliseconds.
 * @returns {Function} The debounced version of the function.
 */
function debounce(callback, delay) {
    let timerId;
    return (...args) => {
        clearTimeout(timerId);
        timerId = setTimeout(() => callback(...args), delay);
    };
}

/**
 * Check whether an equipment item's name or ID contains the search text, ignoring case.
 * @param {import('./dataService.js').Equipment} item - The equipment item.
 * @param {string} searchText - Lower-case search text. An empty string matches everything.
 * @returns {boolean} True if the item matches.
 */
function matchesSearch(item, searchText) {
    return item.name.toLowerCase().includes(searchText)
        || item.id.toLowerCase().includes(searchText);
}

/**
 * Check whether a loan is overdue. A loan due today is not overdue yet.
 * @param {string} dueDate - The loan's due date as YYYY-MM-DD.
 * @returns {boolean} True if the due date is earlier than today.
 */
function isOverdue(dueDate) {
    return dueDate < getTodayString();
}

/**
 * Update the overdue summary pill at the top of the Active Loans panel.
 * @param {number} overdueCount - How many active loans are overdue.
 */
function renderOverdueSummary(overdueCount) {
    const pill = document.getElementById('overdue-summary');
    let text = 'No overdue loans';
    if (overdueCount === 1) {
        text = '1 Overdue Loan';
    } else if (overdueCount > 1) {
        text = `${overdueCount} Overdue Loans`;
    }
    pill.textContent = text;
    pill.classList.toggle('has-overdue', overdueCount > 0);
}

/**
 * Check the checkout form values and list anything that is wrong.
 * @param {{borrowerName: string, borrowerEmail: string, dueDate: string}} loanData - The form values.
 * @returns {string[]} Error messages. An empty array means the data is valid.
 */
function validateLoanData(loanData) {
    const errors = [];
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    if (loanData.borrowerName === '') {
        errors.push('Please enter the borrower\'s name.');
    }
    if (!emailPattern.test(loanData.borrowerEmail)) {
        errors.push('Please enter a valid email address, like name@college.ac.uk.');
    }
    if (!datePattern.test(loanData.dueDate)) {
        errors.push('Please choose a return date.');
    } else if (loanData.dueDate < getTodayString()) {
        errors.push('The return date cannot be in the past.');
    }

    return errors;
}

/**
 * Show error messages in the checkout modal's error area.
 * Passing an empty array clears the area.
 * @param {string[]} messages - The error messages to show.
 */
function showCheckoutErrors(messages) {
    const errorArea = document.getElementById('checkout-error');
    errorArea.replaceChildren(...messages.map(message => makeElement('p', message)));
}

/**
 * Open the checkout modal for one piece of equipment.
 * @param {import('./dataService.js').Equipment} item - The equipment being checked out.
 */
function openCheckoutModal(item) {
    const modal = document.getElementById('checkout-modal');
    const form = document.getElementById('checkout-form');

    form.reset();
    showCheckoutErrors([]);
    document.getElementById('return-date').min = getTodayString();
    document.getElementById('checkout-item').textContent = `${item.name} (${item.id})`;
    modal.dataset.equipmentId = item.id;

    modal.showModal();
    document.getElementById('borrower-name').focus();
}

/**
 * Attach the event listeners for the checkout modal. Runs once on page load.
 */
function setupCheckoutModal() {
    const modal = document.getElementById('checkout-modal');
    const form = document.getElementById('checkout-form');
    const submitButton = document.getElementById('checkout-submit');

    document.getElementById('checkout-cancel').addEventListener('click', () => {
        modal.close();
    });

    form.addEventListener('submit', async event => {
        event.preventDefault();

        const loanData = {
            equipmentId: modal.dataset.equipmentId,
            borrowerName: document.getElementById('borrower-name').value.trim(),
            borrowerEmail: document.getElementById('borrower-email').value.trim(),
            dueDate: document.getElementById('return-date').value
        };

        const errors = validateLoanData(loanData);
        if (errors.length > 0) {
            showCheckoutErrors(errors);
            return;
        }

        submitButton.disabled = true;
        try {
            await dataService.saveLoan(loanData);
        } catch (error) {
            showCheckoutErrors([error.message]);
            return;
        } finally {
            submitButton.disabled = false;
        }

        modal.close();
        await renderEquipmentList();
        await renderActiveLoans();
    });
}

/**
 * Fill the category dropdown with "All" plus each category found in the equipment data.
 * The current choice is kept if that category still exists, otherwise it goes back to "All".
 * @param {import('./dataService.js').Equipment[]} items - All equipment items.
 * @returns {string} The selected category, or an empty string for "All".
 */
function renderCategoryOptions(items) {
    const select = document.getElementById('category-filter');
    const previousCategory = select.value;
    const categories = [...new Set(items.map(item => item.category))]
        .sort((a, b) => a.localeCompare(b));

    const allOption = makeElement('option', 'All');
    allOption.value = '';

    const categoryOptions = categories.map(category => {
        const option = makeElement('option', category);
        option.value = category;
        return option;
    });

    select.replaceChildren(allOption, ...categoryOptions);
    select.value = categories.includes(previousCategory) ? previousCategory : '';
    return select.value;
}

/**
 * Render the equipment list into the page.
 * This loads all equipment items from localStorage via dataService,
 * then creates HTML cards for each item.
 */
async function renderEquipmentList() {
    const container = document.getElementById('equipment-list');
    const items = await dataService.getEquipment();
    const selectedCategory = renderCategoryOptions(items);
    const searchText = document.getElementById('equipment-search').value.trim().toLowerCase();

    const visibleItems = items.filter(item =>
        (selectedCategory === '' || item.category === selectedCategory)
        && matchesSearch(item, searchText)
    );

    container.replaceChildren();

    if (visibleItems.length === 0) {
        const message = searchText === '' ? 'No equipment found.' : 'No equipment matching your search';
        container.append(makeElement('li', message, 'empty-message'));
        return;
    }

    visibleItems.forEach(item => {
        const card = document.createElement('li');
        card.className = `equipment-card status-${item.status}`;

        const status = document.createElement('p');
        status.append('Status: ', makeElement('strong', item.status));

        card.append(
            makeElement('h3', item.name),
            makeElement('span', item.category, 'badge'),
            status
        );

        if (item.status === 'available') {
            const checkoutButton = makeElement('button', 'Checkout', 'btn');
            checkoutButton.type = 'button';
            checkoutButton.setAttribute('aria-label', `Checkout ${item.name}`);
            checkoutButton.addEventListener('click', () => openCheckoutModal(item));
            card.append(checkoutButton);
        }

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
    const overdueCount = activeLoans.filter(loan => isOverdue(loan.dueDate)).length;

    renderOverdueSummary(overdueCount);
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

        const returnButton = makeElement('button', 'Mark Returned', 'btn');
        returnButton.type = 'button';
        returnButton.addEventListener('click', async () => {
            await dataService.returnLoan(loan.id);
            await renderEquipmentList();
            await renderActiveLoans();
        });

        card.append(makeElement('h4', item ? item.name : 'Unknown Equipment'));

        if (isOverdue(loan.dueDate)) {
            card.classList.add('overdue');
            card.append(makeElement('span', 'Overdue', 'badge badge-overdue'));
        }

        card.append(borrower, due, returnButton);
        container.append(card);
    });
}
