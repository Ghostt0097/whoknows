const WHATSAPP_NUMBER = "628170993101";

(function initializeMobileNavigation() {
  const menuButton = document.getElementById("menuButton");
  const mobileMenu = document.getElementById("mobileMenu");
  const siteHeader = document.querySelector(".site-header");

  if (!menuButton || !mobileMenu) return;

  menuButton.addEventListener("click", () => {
    const isOpen = mobileMenu.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Tutup menu" : "Buka menu");
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenu.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Buka menu");
    });
  });

  if (siteHeader) {
    const updateHeader = () => siteHeader.classList.toggle("is-scrolled", window.scrollY > 8);
    window.addEventListener("scroll", updateHeader, { passive: true });
    updateHeader();
  }
})();

(function initializeExchangeCalculator() {
  const cupCountInput = document.getElementById("cupCount");
  if (!cupCountInput) return;

  const decreaseCup = document.getElementById("decreaseCup");
  const increaseCup = document.getElementById("increaseCup");
  const validation = document.getElementById("cupValidation");
  const exchangeCount = document.getElementById("exchangeCount");
  const rewardEstimate = document.getElementById("rewardEstimate");
  const claimButton = document.getElementById("claimButton");

  if (!decreaseCup || !increaseCup || !validation || !exchangeCount || !rewardEstimate || !claimButton) return;

  function updateCalculator() {
    const cups = Number.parseInt(cupCountInput.value, 10);
    const isValid = Number.isInteger(cups) && cups >= 9 && cups % 9 === 0;

    if (isValid) {
      const exchanges = cups / 9;

      validation.textContent = "Jumlah cup memenuhi syarat penukaran.";
      validation.classList.remove("error");
      exchangeCount.textContent = `${exchanges} kali`;
      rewardEstimate.textContent = `${exchanges} cup gratis`;

      const message = encodeURIComponent(`Halo Whoknows, saya ingin menukarkan ${cups} cup bekas yang memenuhi syarat. Saya mendapatkan ${exchanges} cup Whoknows gratis.`);
      claimButton.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
      claimButton.target = "_blank";
      claimButton.rel = "noopener noreferrer";
      claimButton.classList.remove("disabled");
      return;
    }

    validation.textContent = Number.isNaN(cups) || cups < 9
      ? "Minimal penukaran adalah 9 cup."
      : "Jumlah cup harus kelipatan 9 (9, 18, 27, dan seterusnya).";
    validation.classList.add("error");
    exchangeCount.textContent = "0 kali";
    rewardEstimate.textContent = "Belum memenuhi syarat";
    claimButton.href = "#";
    claimButton.removeAttribute("target");
    claimButton.removeAttribute("rel");
    claimButton.classList.add("disabled");
  }

  decreaseCup.addEventListener("click", () => {
    const cups = Number.parseInt(cupCountInput.value, 10) || 0;
    cupCountInput.value = String(Math.max(0, cups - 1));
    updateCalculator();
  });

  increaseCup.addEventListener("click", () => {
    const cups = Number.parseInt(cupCountInput.value, 10) || 0;
    cupCountInput.value = String(cups + 1);
    updateCalculator();
  });

  cupCountInput.addEventListener("input", updateCalculator);
  updateCalculator();
})();

(function initializePreorderForm() {
  const preorderForm = document.getElementById("preorderForm");
  if (!preorderForm) return;

  const quantityInput = document.getElementById("preorderQuantity");
  const priceInput = document.getElementById("preorderPrice");
  const decreaseButton = document.getElementById("decreaseQuantity");
  const increaseButton = document.getElementById("increaseQuantity");

  const summaryItems = document.getElementById("summaryItems");
  const summaryTotal = document.getElementById("summaryTotal");
  const formError = document.getElementById("formError");
  const nameInput = document.getElementById("customerName");
  const whatsappInput = document.getElementById("customerWhatsapp");
  const noteInput = document.getElementById("orderNote");

  if (!quantityInput || !priceInput || !summaryItems || !summaryTotal || !nameInput || !whatsappInput) return;

  const formatCurrency = (value) => "Rp" + value.toLocaleString("id-ID");

  function updateSummary() {
    const quantity = Math.max(5, Number.parseInt(quantityInput.value, 10) || 5);
    const price = Number.parseInt(priceInput.value, 10) || 0;
    const total = quantity * price;

    quantityInput.value = String(quantity);

    if (quantity === 0) {
      summaryItems.innerHTML = '<p class="summary-empty">Belum ada cup dipilih</p>';
    } else {
      summaryItems.innerHTML = `<div class="summary-item"><span>${quantity}× Whoknows Cup</span><strong>${formatCurrency(total)}</strong></div>`;
    }

    summaryTotal.textContent = formatCurrency(total);
    summaryTotal.dataset.quantity = String(quantity);
  }

  if (decreaseButton) {
    decreaseButton.addEventListener("click", () => {
      quantityInput.value = String(Math.max(5, (Number.parseInt(quantityInput.value, 10) || 5) - 1));
      updateSummary();
    });
  }

  if (increaseButton) {
    increaseButton.addEventListener("click", () => {
      quantityInput.value = String((Number.parseInt(quantityInput.value, 10) || 0) + 1);
      updateSummary();
    });
  }

  quantityInput.addEventListener("input", updateSummary);

  preorderForm.querySelectorAll(".method-option").forEach((option) => {
    const radio = option.querySelector("input[type='radio']");
    if (!radio) return;

    radio.addEventListener("change", () => {
      preorderForm.querySelectorAll(".method-option").forEach((item) => item.classList.remove("active"));
      option.classList.add("active");
    });
  });

  function setFieldError(input, errorId, message) {
    const field = input.closest(".field-group");
    const error = document.getElementById(errorId);

    if (field) field.classList.toggle("invalid", Boolean(message));
    if (error) error.textContent = message;
  }

  nameInput.addEventListener("input", () => {
    if (nameInput.value.trim()) setFieldError(nameInput, "nameError", "");
  });

  whatsappInput.addEventListener("input", () => {
    const digits = whatsappInput.value.replace(/\D/g, "");
    if (digits.length >= 10 && digits.length <= 15) {
      setFieldError(whatsappInput, "whatsappError", "");
    }
  });

  preorderForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (formError) formError.textContent = "";

    const name = nameInput.value.trim();
    const whatsapp = whatsappInput.value.trim();
    const digits = whatsapp.replace(/\D/g, "");
    const quantity = Number.parseInt(quantityInput.value, 10) || 0;

    setFieldError(nameInput, "nameError", name ? "" : "Nama pemesan wajib diisi.");
    setFieldError(whatsappInput, "whatsappError", digits.length >= 10 && digits.length <= 15 ? "" : "Masukkan nomor WhatsApp yang valid (10–15 digit).");

    if (!name) {
      nameInput.focus();
      if (formError) formError.textContent = "Lengkapi nama pemesan sebelum mengirim pesanan.";
      return;
    }

    if (digits.length < 10 || digits.length > 15) {
      whatsappInput.focus();
      if (formError) formError.textContent = "Lengkapi nomor WhatsApp sebelum mengirim pesanan.";
      return;
    }

    if (quantity < 3) {
      if (formError) formError.textContent = "Minimal pembelian adalah 3 cup.";
      return;
    }

    const methodRadio = preorderForm.querySelector("input[name='method']:checked");
    const method = methodRadio ? methodRadio.value : "Ambil di Tempat";
    const note = noteInput ? noteInput.value.trim() : "";
    const price = Number.parseInt(priceInput.value, 10) || 0;

    const message = [
      "Halo Whoknows, saya ingin melakukan Pre-Order.",
      "",
      "*RINCIAN PESANAN*",
      `Nama Pemesan: ${name}`,
      `Nomor WhatsApp: ${whatsapp}`,
      `Metode: ${method}`,
      "",
      `Pesanan: Whoknows Cup — ${quantity} cup × ${formatCurrency(price)} = ${formatCurrency(quantity * price)}`,
      `Total: ${formatCurrency(quantity * price)}`,
      note ? `Catatan: ${note}` : "Catatan: Tidak ada",
      "",
      "Mohon konfirmasi ketersediaan dan langkah selanjutnya. Terima kasih."
    ].join("\n");

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  });

  updateSummary();
})();
