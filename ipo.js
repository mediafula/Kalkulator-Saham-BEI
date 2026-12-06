const boardInput = document.querySelector("#board");
const priceInput = document.querySelector("#ipo-price");
const lotsInput = document.querySelector("#ipo-lots");
const bonusWarrantInput = document.querySelector("#bonus-warrant");
const warrantRatioField = document.querySelector("#warrant-ratio-field");
const warrantRatioInput = document.querySelector("#warrant-ratio");

const boardOutput = document.querySelector("#ipo-board-result");
const sharesOutput = document.querySelector("#ipo-shares-result");
const warrantsOutput = document.querySelector("#ipo-warrants-result");
const totalOutput = document.querySelector("#ipo-total-result");

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 2,
});

function getPositiveNumber(input) {
  const value = Number(input.value);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function formatRupiah(amount) {
  return rupiahFormatter.format(amount).replace(/\u00a0/g, " ");
}

function getWarrantCount(shares, ratio) {
  const match = ratio.trim().match(/^(\d+)\s*:\s*(\d+)$/);
  if (!match) {
    return null;
  }

  const sharesPerWarrant = Number(match[1]);
  const warrantsPerRatio = Number(match[2]);
  if (!Number.isSafeInteger(sharesPerWarrant) || !Number.isSafeInteger(warrantsPerRatio)
    || sharesPerWarrant < 1 || warrantsPerRatio < 1) {
    return null;
  }

  const count = Math.floor((shares / sharesPerWarrant) * warrantsPerRatio);
  return Number.isSafeInteger(count) ? count : null;
}

function updateIpoEstimate() {
  const price = getPositiveNumber(priceInput);
  const lots = Math.floor(getPositiveNumber(lotsInput));
  const shares = lots * 100;

  boardOutput.textContent = `Papan ${boardInput.value}`;
  sharesOutput.textContent = `${new Intl.NumberFormat("id-ID").format(shares)} lembar`;
  totalOutput.textContent = price > 0
    ? formatRupiah(price * shares)
    : "Masukkan harga";

  warrantRatioField.hidden = !bonusWarrantInput.checked;
  warrantRatioInput.required = bonusWarrantInput.checked;
  if (!bonusWarrantInput.checked) {
    warrantsOutput.textContent = "Tidak dihitung";
    return;
  }

  const warrantCount = getWarrantCount(shares, warrantRatioInput.value);
  warrantsOutput.textContent = warrantCount === null
    ? "Periksa rasio"
    : `${new Intl.NumberFormat("id-ID").format(warrantCount)} waran`;
}

[boardInput, priceInput, lotsInput, bonusWarrantInput, warrantRatioInput].forEach((input) => {
  input.addEventListener("input", updateIpoEstimate);
  input.addEventListener("change", updateIpoEstimate);
});

updateIpoEstimate();
