function calculatePersonalLoanEMI() {
    // Get user input
    const principalAmount = parseFloat(document.getElementById('principalAmount').value);
    const interestRate = parseFloat(document.getElementById('interestRate').value);
    const loanTenure = parseInt(document.getElementById('loanTenure').value);

    // Calculate monthly interest rate
    const monthlyInterestRate = interestRate / 12 / 100;

    // Calculate EMI using the formula
    const emi = (principalAmount * monthlyInterestRate) / (1 - Math.pow(1 + monthlyInterestRate, -loanTenure));

    // Display the EMI result
    document.getElementById('emiResult').innerText = `EMI: ₹${emi.toFixed(2)}`;
}

document.getElementById('loanCalculatorForm').addEventListener('submit', function(event) {
    event.preventDefault();
    calculatePersonalLoanEMI(); // Call the calculatePersonalLoanEMI function when the form is submitted
});