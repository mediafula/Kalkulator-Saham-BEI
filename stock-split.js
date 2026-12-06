const typeInput = document.querySelector("#split-type");
const ratioInput = document.querySelector("#split-ratio");
const lotsInput = document.querySelector("#split-lots");
const priceInput = document.querySelector("#split-price");
const ratioLabel = document.querySelector("#split-ratio-label");
const ratioHelp = document.querySelector("#split-ratio-help");

const oldSharesOutput = document.querySelector("#split-old-shares");
const newSharesOutput = document.querySelector("#split-new-shares");
const newPriceOutput = document.querySelector("#split-new-price");
const oldValueOutput = document.querySelector("#split-old-value");
const newValueOutput = document.querySelector("#split-new-value");
const messageOutput = document.querySelector("#split-message");

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 2,
});

const shareFormatter = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 4,
});

function formatRupiah(amount) {
  return rupiahFormatter.format(amount).replace(/\u00a0/g, " ");
}

function parseIndonesianInteger(value) {
  const formattedValue = value.trim();
  if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(formattedValue)) {
    return NaN;
  }

  return Number(formattedValue.replace(/\./g, ""));
}

function updateRatioDescription() {
  const isReverseSplit = typeInput.value === "reverse";
  ratioLabel.textContent = isReverseSplit
    ? "Rasio reverse split (lama : baru)"
    : "Rasio split (lama : baru)";
  ratioHelp.textContent = isReverseSplit
    ? "Contoh 5:1 berarti setiap 5 saham lama digabung menjadi 1 saham baru."
    : "Contoh 1:5 berarti setiap 1 saham lama menjadi 5 saham baru.";
}

function handleSplitTypeChange() {
  const ratioMatch = ratioInput.value.trim().match(/^(\d+)\s*:\s*(\d+)$/);
  if (ratioMatch) {
    ratioInput.value = `${ratioMatch[2]}:${ratioMatch[1]}`;
  }
  updateRatioDescription();
  updateSplitEstimate();
}

function updateSplitEstimate() {
  const ratioMatch = ratioInput.value.trim().match(/^(\d+)\s*:\s*(\d+)$/);
  const lots = parseIndonesianInteger(lotsInput.value);
  const oldPrice = parseIndonesianInteger(priceInput.value);
  const isValidRatio = ratioMatch
    && Number.isSafeInteger(Number(ratioMatch[1]))
    && Number.isSafeInteger(Number(ratioMatch[2]))
    && Number(ratioMatch[1]) > 0
    && Number(ratioMatch[2]) > 0
    && (typeInput.value === "reverse"
      ? Number(ratioMatch[1]) >= Number(ratioMatch[2])
      : Number(ratioMatch[2]) >= Number(ratioMatch[1]));
  const isValidInput = isValidRatio
    && Number.isSafeInteger(lots) && lots > 0
    && Number.isFinite(oldPrice) && oldPrice > 0;

  if (!isValidInput) {
    oldSharesOutput.textContent = "—";
    newSharesOutput.textContent = "—";
    newPriceOutput.textContent = "—";
    oldValueOutput.textContent = "—";
    newValueOutput.textContent = "—";
    messageOutput.textContent = typeInput.value === "reverse"
      ? "Masukkan rasio reverse split dengan jumlah saham lama minimal sama dengan saham baru, lot, dan harga yang valid."
      : "Masukkan rasio stock split dengan jumlah saham baru minimal sama dengan saham lama, lot, dan harga yang valid.";
    return;
  }

  const oldRatio = Number(ratioMatch[1]);
  const newRatio = Number(ratioMatch[2]);
  const oldShares = lots * 100;
  const newShares = (oldShares * newRatio) / oldRatio;
  const newPrice = (oldPrice * oldRatio) / newRatio;
  const oldValue = oldShares * oldPrice;
  const newValue = newShares * newPrice;

  if (![oldShares, newShares, newPrice, oldValue, newValue].every(Number.isFinite)) {
    oldSharesOutput.textContent = "—";
    newSharesOutput.textContent = "—";
    newPriceOutput.textContent = "—";
    oldValueOutput.textContent = "—";
    newValueOutput.textContent = "—";
    messageOutput.textContent = "Angka terlalu besar untuk dihitung. Gunakan nilai yang lebih kecil.";
    return;
  }

  oldSharesOutput.textContent = `${shareFormatter.format(oldShares)} lembar`;
  newSharesOutput.textContent = `${shareFormatter.format(newShares)} lembar`;
  newPriceOutput.textContent = formatRupiah(newPrice);
  oldValueOutput.textContent = formatRupiah(oldValue);
  newValueOutput.textContent = formatRupiah(newValue);
  messageOutput.textContent = `Rasio ${oldRatio}:${newRatio} diterapkan pada ${lots} lot awal.`;
}

[ratioInput, lotsInput, priceInput].forEach((input) => {
  input.addEventListener("input", updateSplitEstimate);
  input.addEventListener("change", updateSplitEstimate);
});

typeInput.addEventListener("change", handleSplitTypeChange);

updateRatioDescription();
updateSplitEstimate();
