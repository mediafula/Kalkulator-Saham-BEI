const lotsInput = document.querySelector("#lots");
const dividendInput = document.querySelector("#dividend-per-share");
const taxInput = document.querySelector("#tax-rate");

const shareCountOutput = document.querySelector("#share-count");
const grossDividendOutput = document.querySelector("#gross-dividend");
const taxAmountOutput = document.querySelector("#tax-amount");
const netDividendOutput = document.querySelector("#net-dividend");

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 2,
});

function getNonNegativeNumber(input) {
  const value = Number(input.value);
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

function formatRupiah(amount) {
  return rupiahFormatter.format(amount).replace(/\u00a0/g, " ");
}

function updateCalculation() {
  const lots = getNonNegativeNumber(lotsInput);
  const dividendPerShare = getNonNegativeNumber(dividendInput);
  const taxRate = Math.min(getNonNegativeNumber(taxInput), 100);
  const shares = lots * 100;
  const grossDividend = shares * dividendPerShare;
  const taxAmount = grossDividend * (taxRate / 100);
  const netDividend = grossDividend - taxAmount;

  shareCountOutput.textContent = `${new Intl.NumberFormat("id-ID").format(shares)} lembar`;
  grossDividendOutput.textContent = formatRupiah(grossDividend);
  taxAmountOutput.textContent = formatRupiah(taxAmount);
  netDividendOutput.textContent = formatRupiah(netDividend);
}

[lotsInput, dividendInput, taxInput].forEach((input) => {
  input.addEventListener("input", updateCalculation);
});

updateCalculation();
