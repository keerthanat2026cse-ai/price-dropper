
"use strict";

// ========================================
// PRICEDROPPER - SMART DISCOUNT ENGINE
// ========================================

const priceInput = document.getElementById("price");
const discountInput = document.getElementById("discount");

const finalPrice = document.getElementById("finalPrice");
const originalDisplay = document.getElementById("originalDisplay");
const discountDisplay = document.getElementById("discountDisplay");
const discountValue = document.getElementById("discountValue");

const savingPill = document.getElementById("savingPill");
const progressFill = document.getElementById("progressFill");

const errorMessage = document.getElementById("errorMessage");
const copyButton = document.getElementById("copyButton");

const historyList = document.getElementById("historyList");
const resetButton = document.getElementById("resetButton");
const clearHistory = document.getElementById("clearHistory");

let currentCalculation = null;
let calculationHistory = [];

// Format currency in Indian Rupees
const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
};


// ========================================
// INPUT VALIDATION
// ========================================

function validateInputs(price, discount) {

    if (priceInput.value.trim() === "" ||
        discountInput.value.trim() === "") {
        return "Please enter both price and discount.";
    }

    if (!Number.isFinite(price) || !Number.isFinite(discount)) {
        return "Only valid numbers are allowed.";
    }

    if (price <= 0) {
        return "Price must be greater than zero.";
    }

    if (discount < 0 || discount > 100) {
        return "Discount must be between 0% and 100%.";
    }

    return null;
}


// ========================================
// MAIN DISCOUNT CALCULATION
// ========================================

function calculateDiscount() {

    const price = Number(priceInput.value);
    const discount = Number(discountInput.value);

    const error = validateInputs(price, discount);

    discountValue.textContent =
        discountInput.value === "" ? "0%" : `${discount}%`;

    if (error) {
        errorMessage.textContent = error;
        currentCalculation = null;
        resetResult();
        return;
    }

    errorMessage.textContent = "";

    // Calculate discount and final amount
    const savings = (price * discount) / 100;
    const payableAmount = price - savings;

    currentCalculation = {
        price,
        discount,
        savings,
        payableAmount
    };

    // Update the dashboard
    finalPrice.textContent = formatCurrency(payableAmount);

    originalDisplay.textContent = formatCurrency(price);

    discountDisplay.textContent =
        `− ${formatCurrency(savings)}`;

    savingPill.textContent =
        `You save ${formatCurrency(savings)}`;

    // Visualize the discount percentage
    progressFill.style.width = `${discount}%`;

    // Update quick discount selection
    document.querySelectorAll(".discount-chip").forEach(chip => {
        chip.classList.toggle(
            "active",
            Number(chip.dataset.discount) === discount
        );
    });
}


// ========================================
// RESET RESULT DISPLAY
// ========================================

function resetResult() {

    finalPrice.textContent = "₹0.00";
    originalDisplay.textContent = "₹0.00";
    discountDisplay.textContent = "− ₹0.00";

    savingPill.textContent = "You save ₹0.00";
    progressFill.style.width = "0%";

    document.querySelectorAll(".discount-chip").forEach(chip => {
        chip.classList.remove("active");
    });
}


// ========================================
// LIVE CALCULATION
// ========================================

priceInput.addEventListener("input", calculateDiscount);

discountInput.addEventListener("input", calculateDiscount);


// ========================================
// QUICK DISCOUNT SELECTION
// ========================================

document.querySelectorAll(".discount-chip").forEach(chip => {

    chip.addEventListener("click", () => {

        discountInput.value = chip.dataset.discount;

        calculateDiscount();

    });

});


// ========================================
// COPY RESULT TO CLIPBOARD
// ========================================

copyButton.addEventListener("click", async () => {

    if (!currentCalculation) {
        errorMessage.textContent =
            "Enter valid details before copying.";
        return;
    }

    const { price, discount, savings, payableAmount } =
        currentCalculation;

    const resultText = `
PRICEDROPPER - DISCOUNT SUMMARY

Original Price: ${formatCurrency(price)}
Discount: ${discount}%
You Saved: ${formatCurrency(savings)}

FINAL PRICE: ${formatCurrency(payableAmount)}

Calculate smarter. Shop better.
`;

    try {

        await navigator.clipboard.writeText(resultText);

        copyButton.innerHTML = "Copied successfully ✓";

        addToHistory(currentCalculation);

        setTimeout(() => {
            copyButton.innerHTML = 'Copy my result <span>↗</span>';
        }, 1800);

    } catch (error) {

        errorMessage.textContent =
            "Clipboard unavailable. Please use a secure browser connection.";

    }

});


// ========================================
// CALCULATION HISTORY
// ========================================

function addToHistory(calculation) {

    calculationHistory.unshift({
        ...calculation,
        id: Date.now()
    });

    // Keep only the latest five calculations
    calculationHistory = calculationHistory.slice(0, 5);

    renderHistory();
}


function renderHistory() {

    historyList.replaceChildren();

    if (calculationHistory.length === 0) {

        const empty = document.createElement("div");
        empty.className = "empty-history";
        empty.textContent =
            "Your calculations will appear here.";

        historyList.appendChild(empty);
        return;
    }

    calculationHistory.forEach(item => {

        const entry = document.createElement("div");
        entry.className = "history-item";

        const details = document.createElement("div");

        const price = document.createElement("strong");
        price.textContent = formatCurrency(item.price);

        const description = document.createElement("small");
        description.textContent = `${item.discount}% discount`;

        details.append(price, description);

        const saving = document.createElement("strong");
        saving.className = "history-saving";
        saving.textContent = `+ ${formatCurrency(item.savings)}`;

        entry.append(details, saving);

        historyList.appendChild(entry);

    });

}


// ========================================
// RESET CALCULATOR
// ========================================

resetButton.addEventListener("click", () => {

    priceInput.value = "";
    discountInput.value = "";

    errorMessage.textContent = "";
    discountValue.textContent = "0%";

    currentCalculation = null;

    resetResult();

});


// ========================================
// CLEAR HISTORY
// ========================================

clearHistory.addEventListener("click", () => {

    calculationHistory = [];

    renderHistory();

});


// ========================================
// INITIALIZE APPLICATION
// ========================================

renderHistory();
