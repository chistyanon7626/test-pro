// ========================================
// 1️⃣ COUNTER MODULE
// ========================================

function createCounter(elementId) {
  const element = document.getElementById(elementId);

  function getValue() {
    return parseInt(element.innerText) || 0;
  }

  function increase() {
    element.innerText = getValue() + 1;
  }

  function decrease() {
    element.innerText = Math.max(0, getValue() - 1);
  }

  function set(value) {
    element.innerText = value;
  }

  return {
    increase,
    decrease,
    set,
    getValue
  };
}


// ========================================
// 2️⃣ EMPTY STATE MODULE
// ========================================

function createEmptyState(elementId) {
  const element = document.getElementById(elementId);

  function show() {
    element.classList.remove("hidden");
  }

  function hide() {
    element.classList.add("hidden");
  }

  return { show, hide };
}


// ========================================
// 3️⃣ JOB COUNT LABEL MODULE
// ========================================

function createJobLabel(elementId) {
  const element = document.getElementById(elementId);

  function update() {
    const cards = document.querySelectorAll("section .card");
    const visibleCards = Array.from(cards).filter(
      card => !card.classList.contains("hidden")
    );

    element.innerText = visibleCards.length;
  }

  return { update };
}


// ========================================
// 4️⃣ FILTER MODULE
// ========================================

function createFilterModule(emptyState, jobLabel) {
  let currentFilter = "all";

  function setFilter(filterName) {
    currentFilter = filterName;
    apply();
  }

  function apply() {
    const cards = document.querySelectorAll("section .card");
    let visibleCount = 0;

    cards.forEach(card => {
      const status = card.getAttribute("data-status");
      let shouldShow = false;

      if (currentFilter === "all") shouldShow = true;
      if (currentFilter === "interviewed" && status === "interview") shouldShow = true;
      if (currentFilter === "rejected" && status === "rejected") shouldShow = true;

      if (shouldShow) {
        card.classList.remove("hidden");
        visibleCount++;
      } else {
        card.classList.add("hidden");
      }
    });

    if (visibleCount === 0) emptyState.show();
    else emptyState.hide();

    jobLabel.update();
  }

  return { setFilter, apply };
}


// ========================================
// 5️⃣ CARD ACTION MODULE (UPDATED FIX)
// ========================================

function createCardActions(totalCounter, interviewCounter, rejectedCounter, filterModule) {

  function handleAction(button) {
    const card = button.closest(".card");
    const oldStatus = card.getAttribute("data-status");
    const newStatus = button.innerText.trim().toLowerCase();

    if (oldStatus === newStatus) return;

    card.setAttribute("data-status", newStatus);

    // ✅ STATUS LABEL UPDATE (FIXED)
    const statusLabel = card.querySelector(".status-label");

    if (statusLabel) {
      if (newStatus === "interview") {
        statusLabel.innerText = "Interviewed";
        statusLabel.style.backgroundColor = "#D1FAE5";
        statusLabel.style.color = "#065F46";
      }

      if (newStatus === "rejected") {
        statusLabel.innerText = "Rejected";
        statusLabel.style.backgroundColor = "#FEE2E2";
        statusLabel.style.color = "#991B1B";
      }
    }

    // Update counters
    if (oldStatus === "interview") interviewCounter.decrease();
    if (oldStatus === "rejected") rejectedCounter.decrease();

    if (newStatus === "interview") interviewCounter.increase();
    if (newStatus === "rejected") rejectedCounter.increase();

    filterModule.apply();
  }

  function handleDelete(button) {
    const card = button.closest(".card");
    const status = card.getAttribute("data-status");

    totalCounter.decrease();
    if (status === "interview") interviewCounter.decrease();
    if (status === "rejected") rejectedCounter.decrease();

    card.remove();
    filterModule.apply();
  }

  return { handleAction, handleDelete };
}


// ========================================
// 6️⃣ INITIALIZATION (STEP-BY-STEP)
// ========================================

const totalCounter = createCounter("total-counter");
const interviewCounter = createCounter("interviews-counter");
const rejectedCounter = createCounter("rejected-counter");

const emptyState = createEmptyState("empty-message");
const jobLabel = createJobLabel("job-count-label");

const filterModule = createFilterModule(emptyState, jobLabel);

const cardActions = createCardActions(
  totalCounter,
  interviewCounter,
  rejectedCounter,
  filterModule
);


// ========================================
// 7️⃣ EVENT LISTENER
// ========================================

document.addEventListener("click", function (event) {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.classList.contains("action-btn")) {
    cardActions.handleAction(button);
  }

  if (button.classList.contains("delete-btn")) {
    cardActions.handleDelete(button);
  }

  if (button.hasAttribute("data-filter")) {
    filterModule.setFilter(button.getAttribute("data-filter"));
  }
});


// ========================================
// 8️⃣ INITIAL APPLY
// ========================================

filterModule.apply();