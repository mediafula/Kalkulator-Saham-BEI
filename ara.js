const boardInput = document.querySelector("#ara-board");
const startPriceInput = document.querySelector("#start-price");
const directionInput = document.querySelector("#direction");
const limitCountInput = document.querySelector("#limit-count");
const araPage = document.querySelector(".ara-page");

const startPriceOutput = document.querySelector("#ara-start-result");
const boardOutput = document.querySelector("#ara-board-result");
const directionOutput = document.querySelector("#ara-direction-result");
const countOutput = document.querySelector("#ara-count-result");
const finalPriceOutput = document.querySelector("#ara-final-result");
const messageOutput = document.querySelector("#ara-message");
const stepsOutput = document.querySelector("#price-steps");

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 2,
});

function formatRupiah(price) {
  return rupiahFormatter.format(price).replace(/\u00a0/g, " ");
}

function getTickSize(price) {
  if (price < 200) return 1;
  if (price < 500) return 2;
  if (price < 2000) return 5;
  if (price < 5000) return 10;
  return 25;
}

function getLimit(price, board, direction) {
  if (price <= 10) {
    return {
      price: direction === "ara" ? price + 1 : Math.max(1, price - 1),
      label: direction === "ara" ? "+Rp 1" : "-Rp 1",
    };
  }

  const isRegularBoard = ["utama", "pengembangan", "ekonomi-baru"].includes(board);
  if (isRegularBoard) {
    if (direction === "arb" && price <= 14) {
      return { price: Math.max(1, price - 1), label: "-Rp 1" };
    }

    const rate = direction === "arb"
      ? 0.07
      : price <= 200
        ? 0.35
        : price <= 5000
          ? 0.25
          : 0.20;
    const change = direction === "ara" ? rate : -rate;
    const rawPrice = price * (1 + change);
    const tickSize = getTickSize(rawPrice);
    const roundedPrice = direction === "ara"
      ? Math.floor(rawPrice / tickSize + 1e-10) * tickSize
      : Math.ceil(rawPrice / tickSize - 1e-10) * tickSize;
    const safePrice = Math.max(1, roundedPrice);

    return {
      price: safePrice,
      label: `${direction === "ara" ? "+" : "-"}${numberFormatter.format(rate * 100)}%`,
    };
  }

  const rawPrice = price * (direction === "ara" ? 1.1 : 0.9);
  const tickSize = getTickSize(rawPrice);
  const roundedPrice = direction === "ara"
    ? Math.floor(rawPrice / tickSize + 1e-10) * tickSize
    : Math.ceil(rawPrice / tickSize - 1e-10) * tickSize;

  return {
    price: Math.max(1, roundedPrice),
    label: direction === "ara" ? "+10%" : "-10%",
  };
}

function updateEstimate() {
  const startPrice = Number(startPriceInput.value);
  const count = Number(limitCountInput.value);
  araPage.classList.toggle("is-arb", directionInput.value === "arb");
  const boardNames = {
    utama: "Papan Utama",
    pengembangan: "Papan Pengembangan",
    "ekonomi-baru": "Papan Ekonomi Baru",
    acceleration: "Papan Akselerasi",
    watchlist: "Papan Pemantauan Khusus",
  };
  const isValid = Number.isSafeInteger(startPrice) && startPrice >= 1 && startPrice <= 1000000000
    && Number.isSafeInteger(count) && count >= 1 && count <= 100;

  startPriceOutput.textContent = Number.isFinite(startPrice) && startPrice >= 1
    ? formatRupiah(startPrice)
    : "—";
  boardOutput.textContent = boardNames[boardInput.value];
  directionOutput.textContent = directionInput.value.toUpperCase();
  countOutput.textContent = Number.isSafeInteger(count) ? String(count) : "—";

  if (!isValid) {
    finalPriceOutput.textContent = "—";
    messageOutput.textContent = "Masukkan harga bulat Rp1–Rp1.000.000.000 dan jumlah 1–100 kali.";
    stepsOutput.replaceChildren();
    return;
  }

  const rows = [];
  let currentPrice = startPrice;
  for (let session = 1; session <= count; session += 1) {
    const limit = getLimit(currentPrice, boardInput.value, directionInput.value);
    currentPrice = limit.price;
    if (!Number.isSafeInteger(currentPrice)) {
      finalPriceOutput.textContent = "—";
      messageOutput.textContent = "Hasil di luar rentang angka yang dapat dihitung.";
      stepsOutput.replaceChildren();
      return;
    }
    const row = document.createElement("tr");
    const sessionCell = document.createElement("td");
    const limitCell = document.createElement("td");
    const priceCell = document.createElement("td");

    sessionCell.textContent = String(session);
    limitCell.textContent = limit.label;
    priceCell.textContent = formatRupiah(currentPrice);
    row.append(sessionCell, limitCell, priceCell);
    rows.push(row);
  }

  finalPriceOutput.textContent = formatRupiah(currentPrice);
  messageOutput.textContent = `Simulasi ${count} kali ${directionInput.value.toUpperCase()} selesai.`;
  stepsOutput.replaceChildren(...rows);
}

[boardInput, startPriceInput, directionInput, limitCountInput].forEach((input) => {
  input.addEventListener("input", updateEstimate);
  input.addEventListener("change", updateEstimate);
});

updateEstimate();
