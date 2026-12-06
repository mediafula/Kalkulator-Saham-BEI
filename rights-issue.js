const lotsInput = document.querySelector("#rights-lots");
const ratioInput = document.querySelector("#rights-ratio");
const marketPriceInput = document.querySelector("#market-price");
const exercisePriceInput = document.querySelector("#exercise-price");

const oldSharesOutput = document.querySelector("#rights-old-shares");
const newSharesOutput = document.querySelector("#rights-new-shares");
const fundsOutput = document.querySelector("#rights-funds");
const totalSharesOutput = document.querySelector("#rights-total-shares");
const terpOutput = document.querySelector("#rights-terp");
const portfolioValueOutput = document.querySelector("#rights-portfolio-value");
const messageOutput = document.querySelector("#rights-message");
const unexercisedSharesOutput = document.querySelector("#rights-unexercised-shares");
const unexercisedValueOutput = document.querySelector("#rights-unexercised-value");
const unexercisedChangeOutput = document.querySelector("#rights-unexercised-change");

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 2,
});

function parseIndonesianInteger(value) {
  const formattedValue = value.trim();
  if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(formattedValue)) {
    return NaN;
  }

  return Number(formattedValue.replace(/\./g, ""));
}

function formatRupiah(amount) {
  return rupiahFormatter.format(amount).replace(/\u00a0/g, " ");
}

function clearResults() {
  oldSharesOutput.textContent = "—";
  newSharesOutput.textContent = "—";
  fundsOutput.textContent = "—";
  totalSharesOutput.textContent = "—";
  terpOutput.textContent = "—";
  portfolioValueOutput.textContent = "—";
  unexercisedSharesOutput.textContent = "—";
  unexercisedValueOutput.textContent = "—";
  unexercisedChangeOutput.textContent = "—";
  unexercisedChangeOutput.classList.remove("is-negative", "is-positive");
}

function updateRightsEstimate() {
  const lots = parseIndonesianInteger(lotsInput.value);
  const ratioMatch = ratioInput.value.trim().match(/^(\d+)\s*:\s*(\d+)$/);
  const marketPrice = parseIndonesianInteger(marketPriceInput.value);
  const exercisePrice = parseIndonesianInteger(exercisePriceInput.value);
  const isValidRatio = ratioMatch
    && Number.isSafeInteger(Number(ratioMatch[1]))
    && Number.isSafeInteger(Number(ratioMatch[2]))
    && Number(ratioMatch[1]) > 0
    && Number(ratioMatch[2]) > 0;
  const isValid = Number.isSafeInteger(lots) && lots > 0
    && isValidRatio
    && Number.isSafeInteger(marketPrice) && marketPrice > 0
    && Number.isSafeInteger(exercisePrice) && exercisePrice > 0;

  if (!isValid) {
    clearResults();
    messageOutput.textContent = "Periksa jumlah lot, rasio saham lama:baru, dan harga. Titik hanya pemisah ribuan.";
    return;
  }

  const oldRatio = Number(ratioMatch[1]);
  const newRatio = Number(ratioMatch[2]);
  const oldShares = lots * 100;
  const eligibleShareNumerator = oldShares * newRatio;
  if (!Number.isSafeInteger(oldShares) || !Number.isSafeInteger(eligibleShareNumerator)) {
    clearResults();
    messageOutput.textContent = "Angka terlalu besar untuk dihitung secara akurat.";
    return;
  }

  const newShares = Math.floor(eligibleShareNumerator / oldRatio);
  const funds = newShares * exercisePrice;
  const oldMarketValue = oldShares * marketPrice;
  const totalShares = oldShares + newShares;
  const portfolioValue = oldMarketValue + funds;
  if (![newShares, funds, oldMarketValue, totalShares, portfolioValue].every(Number.isSafeInteger)
    || totalShares < 1) {
    clearResults();
    messageOutput.textContent = "Hasil terlalu besar untuk dihitung secara akurat.";
    return;
  }

  const terp = portfolioValue / totalShares;
  const unexercisedValue = oldShares * terp;
  const unexercisedChange = unexercisedValue - oldMarketValue;
  const unexercisedChangePercent = (unexercisedChange / oldMarketValue) * 100;
  if (![terp, unexercisedValue, unexercisedChange, unexercisedChangePercent].every(Number.isFinite)) {
    clearResults();
    messageOutput.textContent = "Estimasi nilai setelah ex-rights tidak dapat dihitung dari angka yang dimasukkan.";
    return;
  }

  oldSharesOutput.textContent = `${new Intl.NumberFormat("id-ID").format(oldShares)} lembar`;
  newSharesOutput.textContent = `${new Intl.NumberFormat("id-ID").format(newShares)} lembar`;
  fundsOutput.textContent = formatRupiah(funds);
  totalSharesOutput.textContent = `${new Intl.NumberFormat("id-ID").format(totalShares)} lembar`;
  terpOutput.textContent = formatRupiah(terp);
  portfolioValueOutput.textContent = formatRupiah(portfolioValue);
  unexercisedSharesOutput.textContent = `${new Intl.NumberFormat("id-ID").format(oldShares)} lembar`;
  unexercisedValueOutput.textContent = formatRupiah(unexercisedValue);
  unexercisedChangeOutput.textContent = `${formatRupiah(unexercisedChange)} (${new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 2,
  }).format(unexercisedChangePercent)}%)`;
  unexercisedChangeOutput.classList.toggle("is-negative", unexercisedChange < 0);
  unexercisedChangeOutput.classList.toggle("is-positive", unexercisedChange > 0);
  messageOutput.textContent = `Hak pecahan dibulatkan ke bawah. Estimasi memakai rasio ${oldRatio}:${newRatio}.`;
}

[lotsInput, ratioInput, marketPriceInput, exercisePriceInput].forEach((input) => {
  input.addEventListener("input", updateRightsEstimate);
  input.addEventListener("change", updateRightsEstimate);
});

updateRightsEstimate();
