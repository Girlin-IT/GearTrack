
/**
 * Storage keys used in localStorage for this application.
 * @readonly
 * @enum {string}
 */
const STORAGE_KEYS = {
    EQUIPMENT: 'geartrack_equipment',
    LOANS: 'geartrack_loans'
};

/**
 * @typedef {Object} Equipment
 * @property {string} id - Unique equipment identifier.
 * @property {string} name - Human-readable equipment name.
 * @property {string} category - The equipment category, such as Cameras or Laptops.
 * @property {'available'|'loaned'} status - Current availability of the equipment.
 */

/**
 * @typedef {Object} Loan
 * @property {string} id - Unique loan identifier.
 * @property {string} equipmentId - The ID of the equipment being loaned.
 * @property {string} borrowerName - Name of the person borrowing the equipment.
 * @property {string} borrowerEmail - Email address of the borrower.
 * @property {string} dueDate - Due date for returning the equipment.
 * @property {'active'|'returned'} status - Current status of the loan.
 */

/**
 * @typedef {Object} NewLoanData
 * @property {string} equipmentId - The ID of the equipment being loaned.
 * @property {string} borrowerName - Name of the person borrowing the equipment.
 * @property {string} borrowerEmail - Email address of the borrower.
 * @property {string} dueDate - Due date for returning the equipment.
 */

/**
 * The initial equipment list used when localStorage is empty.
 * @type {Equipment[]}
 */
const initialEquipment = [
    { id: 'EQ-101', name: 'Canon EOS R6', category: 'Cameras', status: 'available' },
    { id: 'EQ-102', name: 'Sony FX3', category: 'Cameras', status: 'loaned' },
    { id: 'EQ-103', name: 'Manfrotto Tripod', category: 'Accessories', status: 'available' },
    { id: 'EQ-104', name: 'MacBook Pro 16"', category: 'Laptops', status: 'available' }
];

/**
 * The initial loan list used when localStorage is empty.
 * @type {Loan[]}
 */
const initialLoans = [
    {
        id: 'LN-501',
        equipmentId: 'EQ-102',
        borrowerName: 'Alex Root',
        borrowerEmail: 'alexroot@college.ac.uk',
        dueDate: '2026-08-15',
        status: 'active'
    }
];

/**
 * Seed localStorage with default equipment and loans if none exist yet.
 * This ensures the app has initial data to display on first load.
 */
function seedInitialData() {
    if (!localStorage.getItem(STORAGE_KEYS.EQUIPMENT)) {
        localStorage.setItem(STORAGE_KEYS.EQUIPMENT, JSON.stringify(initialEquipment));
    }
    if (!localStorage.getItem(STORAGE_KEYS.LOANS)) {
        localStorage.setItem(STORAGE_KEYS.LOANS, JSON.stringify(initialLoans));
    }
}

seedInitialData();

/**
 * Create a loan ID that is not already used by any existing loan.
 * @param {Loan[]} existingLoans - The loans already saved.
 * @returns {string} A new, unique loan ID.
 */
function createLoanId(existingLoans) {
    const usedIds = new Set(existingLoans.map(loan => loan.id));
    let id;
    do {
        id = `LN-${crypto.randomUUID()}`;
    } while (usedIds.has(id));
    return id;
}

export const dataService = {
    /**
     * Load equipment data from localStorage.
     * @returns {Promise<Equipment[]>} Array of equipment items.
     */
    async getEquipment() {
        const data = localStorage.getItem(STORAGE_KEYS.EQUIPMENT);
        return JSON.parse(data) || [];
    },

    /**
     * Load loan data from localStorage.
     * @returns {Promise<Loan[]>} Array of loan records.
     */
    async getLoans() {
        const data = localStorage.getItem(STORAGE_KEYS.LOANS);
        return JSON.parse(data) || [];
    },

    /**
     * Save a new loan record and update the equipment status.
     * @param {NewLoanData} loanData - Information about the new loan.
     * @returns {Promise<Loan>} The newly created loan record.
     * @throws {Error} If the equipment does not exist or is already loaned.
     */
    async saveLoan(loanData) {
        const equipment = await this.getEquipment();
        const item = equipment.find(e => e.id === loanData.equipmentId);
        if (!item) {
            throw new Error('This equipment could not be found.');
        }
        if (item.status !== 'available') {
            throw new Error(`${item.name} is already on loan.`);
        }

        const loans = await this.getLoans();
        const newLoan = {
            id: createLoanId(loans),
            equipmentId: loanData.equipmentId,
            borrowerName: loanData.borrowerName,
            borrowerEmail: loanData.borrowerEmail,
            dueDate: loanData.dueDate,
            status: 'active'
        };
        loans.push(newLoan);
        localStorage.setItem(STORAGE_KEYS.LOANS, JSON.stringify(loans));

        item.status = 'loaned';
        localStorage.setItem(STORAGE_KEYS.EQUIPMENT, JSON.stringify(equipment));

        return newLoan;
    },

    /**
     * Mark a loan as returned and set its equipment back to available.
     * @param {string} loanId - The ID of the loan being returned.
     * @returns {Promise<Loan|null>} The updated loan, or null if no active loan has that ID.
     */
    async returnLoan(loanId) {
        const loans = await this.getLoans();
        const loan = loans.find(l => l.id === loanId);
        if (!loan || loan.status !== 'active') {
            return null;
        }
        loan.status = 'returned';
        localStorage.setItem(STORAGE_KEYS.LOANS, JSON.stringify(loans));

        const equipment = await this.getEquipment();
        const item = equipment.find(e => e.id === loan.equipmentId);
        if (item) {
            item.status = 'available';
            localStorage.setItem(STORAGE_KEYS.EQUIPMENT, JSON.stringify(equipment));
        }

        return loan;
    }
};