// Function to calculate the Gold Loan EMI
function calculateGoldLoanEMI() {
    // Get user input
    const goldValue = parseFloat(document.getElementById('goldValue').value);
    const loanAmount = parseFloat(document.getElementById('loanAmount').value);
    const ltvRatio = parseFloat(document.getElementById('ltvRatio').value);

    // Calculate the loan amount based on the desired LTV ratio
    const calculatedLoanAmount = (goldValue * ltvRatio) / 100;

    // Check if the entered loan amount exceeds the calculated amount
    if (loanAmount > calculatedLoanAmount) {
        alert('Loan amount cannot exceed the calculated amount based on the LTV ratio.');
        return;
    }

    // Calculate the monthly interest rate (you can adjust the rate as needed)
    const monthlyInterestRate = 0.5 / 12 / 100;

    // Calculate the loan tenure in months (e.g., 12 months)
    const loanTenureMonths = 12;

    // Calculate the EMI
    const emi = (loanAmount * monthlyInterestRate) / (1 - Math.pow(1 + monthlyInterestRate, -loanTenureMonths));

    // Display the EMI result
    document.getElementById('goldEmiResult').innerText = `EMI: ₹${emi.toFixed(2)}`;
}

// Add an event listener to the Gold Loan Calculator form submission
document.getElementById('goldLoanCalculatorForm').addEventListener('submit', function(event) {
    event.preventDefault();
    calculateGoldLoanEMI(); // Call the calculateGoldLoanEMI function when the form is submitted
});
