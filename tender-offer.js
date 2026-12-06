const lotsInput = document.querySelector("#tender-lots");
const tenderPriceInput = document.querySelector("#tender-price");
const purchasePriceInput = document.querySelector("#purchase-price");

const sharesOutput = document.querySelector("#tender-shares-result");
const proceedsOutput = document.querySelector("#tender-proceeds-result");
const profitOutput = document.querySelector("#tender-profit-result");
const returnOutput = document.querySelector("#tender-return-result");
const messageOutput = document.querySelector("#tender-message");

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const percentageFormatter = new Intl.NumberFormat("id-ID", {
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

function updateResultTone(element, value) {
  element.classList.toggle("is-negative", value < 0);
  element.classList.toggle("is-positive", value > 0);
}

function clearResults() {
  sharesOutput.textContent = "—";
  proceedsOutput.textContent = "—";
  profitOutput.textContent = "—";
  returnOutput.textContent = "—";
  updateResultTone(profitOutput, 0);
  updateResultTone(returnOutput, 0);
}

function updateTenderEstimate() {
  const lots = parseIndonesianInteger(lotsInput.value);
  const tenderPrice = parseIndonesianInteger(tenderPriceInput.value);
  const purchasePriceValue = purchasePriceInput.value.trim();
  const purchasePrice = purchasePriceValue
    ? parseIndonesianInteger(purchasePriceValue)
    : null;
  const isValid = Number.isSafeInteger(lots) && lots > 0
    && Number.isSafeInteger(tenderPrice) && tenderPrice > 0
    && (purchasePrice === null || (Number.isSafeInteger(purchasePrice) && purchasePrice > 0));

  if (!isValid) {
    clearResults();
    messageOutput.textContent = "Periksa jumlah lot dan harga. Gunakan titik hanya sebagai pemisah ribuan.";
    return;
  }

  const shares = lots * 100;
  const proceeds = shares * tenderPrice;
  if (![shares, proceeds].every(Number.isSafeInteger)) {
    clearResults();
    messageOutput.textContent = "Hasil terlalu besar untuk dihitung secara akurat.";
    return;
  }

  sharesOutput.textContent = `${new Intl.NumberFormat("id-ID").format(shares)} lembar`;
  proceedsOutput.textContent = formatRupiah(proceeds);

  if (purchasePrice === null) {
    profitOutput.textContent = "Isi harga beli rata-rata";
    returnOutput.textContent = "—";
    updateResultTone(profitOutput, 0);
    updateResultTone(returnOutput, 0);
    messageOutput.textContent = "Nilai penjualan dihitung sebelum biaya dan pajak.";
    return;
  }

  const costBasis = shares * purchasePrice;
  const profit = proceeds - costBasis;
  const returnRate = (profit / costBasis) * 100;
  if (![costBasis, profit, returnRate].every(Number.isFinite)) {
    clearResults();
    messageOutput.textContent = "Hasil terlalu besar untuk dihitung secara akurat.";
    return;
  }

  const profitPrefix = profit > 0 ? "+" : "";
  const returnPrefix = returnRate > 0 ? "+" : "";
  profitOutput.textContent = `${profitPrefix}${formatRupiah(profit)}`;
  returnOutput.textContent = `${returnPrefix}${percentageFormatter.format(returnRate)}%`;
  updateResultTone(profitOutput, profit);
  updateResultTone(returnOutput, returnRate);
  messageOutput.textContent = "Laba/rugi dihitung dari harga tender dibandingkan harga beli, sebelum biaya dan pajak.";
}

[lotsInput, tenderPriceInput, purchasePriceInput].forEach((input) => {
  input.addEventListener("input", updateTenderEstimate);
  input.addEventListener("change", updateTenderEstimate);
});

updateTenderEstimate();
