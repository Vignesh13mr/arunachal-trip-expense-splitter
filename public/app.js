const API = "/api";
let tripId = localStorage.getItem("arunachalTripId");
let trip = null;
let summary = null;

const $ = (id) => document.getElementById(id);
const money = (cents) => "₹" + (cents / 100).toFixed(2);

async function request(url, options = {}) {
  const response = await fetch(API + url, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Something went wrong.");
  return data;
}

function message(id, text, error = false) {
  $(id).textContent = text;
  $(id).style.color = error ? "#b34c48" : "#087c72";
}

async function loadTrip() {
  if (!tripId) {
    const created = await request("/trips", {
      method: "POST",
      body: JSON.stringify({ name: $("tripName").value.trim() || "Arunachal Trip" })
    });
    tripId = created._id;
    localStorage.setItem("arunachalTripId", tripId);
  }
  const result = await request("/trips/" + tripId);
  trip = result.trip;
  summary = result.summary;
  $("tripName").value = trip.name;
  render();
}

function render() {
  $("totalExpenses").textContent = money(summary.totalCents);
  $("peopleCount").textContent = trip.participants.length;
  $("expenseCount").textContent = trip.expenses.length;

  $("participants").className = "people-list" + (trip.participants.length ? "" : " empty");
  $("participants").innerHTML = trip.participants.length ? trip.participants.map(p =>
    `<span class="person-chip">
      <span>${escapeHtml(p.name)}${p.email ? " · " + escapeHtml(p.email) : ""}</span>
      <button type="button" class="delete-btn participant-delete-btn"
        data-delete-participant="${p._id}" aria-label="Delete ${escapeHtml(p.name)}">Delete</button>
    </span>`
  ).join("") : "No participants yet. Add your travel group.";

  const options = trip.participants.map(p => `<option value="${p._id}">${escapeHtml(p.name)}</option>`).join("");
  $("paidBy").innerHTML = options || '<option value="">Add participants first</option>';
  $("splitPeople").innerHTML = trip.participants.length ? trip.participants.map(p =>
    `<label><input type="checkbox" name="splitPerson" value="${p._id}" checked> ${escapeHtml(p.name)}</label>`
  ).join("") : "Add participants first.";

  $("expenses").className = "table-wrap" + (trip.expenses.length ? "" : " empty");
  $("expenses").innerHTML = trip.expenses.length ? `
    <table><thead><tr><th>Expense</th><th>Amount</th><th>Paid by</th><th>Shared by</th><th></th></tr></thead>
    <tbody>${trip.expenses.map(e => {
      const payer = trip.participants.find(p => p._id === e.paidBy);
      const names = e.splitBetween.map(id => trip.participants.find(p => p._id === id)?.name || "Unknown").join(", ");
      return `<tr><td>${escapeHtml(e.title)}</td><td>${money(e.amountCents)}</td><td>${escapeHtml(payer?.name || "Unknown")}</td><td>${escapeHtml(names)}</td><td><button class="delete-btn" data-delete-expense="${e._id}">Delete</button></td></tr>`;
    }).join("")}</tbody></table>` : "No expenses recorded yet.";

  $("balances").className = "table-wrap" + (summary.people.length ? "" : " empty");
  $("balances").innerHTML = summary.people.length ? `
    <table><thead><tr><th>Person</th><th>Paid</th><th>Fair share</th><th>Net balance</th></tr></thead>
    <tbody>${summary.people.map(p => `<tr><td>${escapeHtml(p.name)}</td><td>${money(p.paidCents)}</td><td>${money(p.shareCents)}</td><td class="${p.netCents >= 0 ? "positive" : "negative"}">${p.netCents >= 0 ? "+" : "-"}${money(Math.abs(p.netCents))}</td></tr>`).join("")}</tbody></table>` : "Add participants and expenses to see balances.";

  $("settlements").className = "settlement-list" + (summary.settlements.length ? "" : " empty");
  $("settlements").innerHTML = summary.settlements.length ? summary.settlements.map(s =>
    `<div class="settlement"><strong>${escapeHtml(s.from)}</strong> pays <strong>${escapeHtml(s.to)}</strong> ${money(s.amountCents)}</div>`
  ).join("") : "No payments to settle yet.";
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
}

$("tripForm").addEventListener("submit", async e => {
  e.preventDefault();
  try {
    trip = await request("/trips/" + tripId, { method: "PATCH", body: JSON.stringify({ name: $("tripName").value }) });
    message("tripMessage", "Trip name saved to the database.");
    await loadTrip();
  } catch (err) { message("tripMessage", err.message, true); }
});

$("participantForm").addEventListener("submit", async e => {
  e.preventDefault();
  try {
    await request(`/trips/${tripId}/participants`, {
      method: "POST",
      body: JSON.stringify({ name: $("participantName").value, email: $("participantEmail").value })
    });
    $("participantForm").reset();
    message("participantMessage", "Participant added.");
    await loadTrip();
  } catch (err) { message("participantMessage", err.message, true); }
});

$("expenseForm").addEventListener("submit", async e => {
  e.preventDefault();
  const splitBetween = [...document.querySelectorAll('input[name="splitPerson"]:checked')].map(el => el.value);
  try {
    await request(`/trips/${tripId}/expenses`, {
      method: "POST",
      body: JSON.stringify({
        title: $("expenseTitle").value,
        amount: $("expenseAmount").value,
        paidBy: $("paidBy").value,
        splitBetween
      })
    });
    $("expenseForm").reset();
    message("expenseMessage", "Expense saved and balances recalculated.");
    await loadTrip();
  } catch (err) { message("expenseMessage", err.message, true); }
});

$("participants").addEventListener("click", async e => {
  const button = e.target.closest("[data-delete-participant]");
  if (!button) return;

  const participant = trip.participants.find(p => p._id === button.dataset.deleteParticipant);
  if (!participant) return;

  const confirmed = confirm(`Delete ${participant.name}? This is only possible if they are not used in any existing expense.`);
  if (!confirmed) return;

  try {
    await request(`/trips/${tripId}/participants/${button.dataset.deleteParticipant}`, {
      method: "DELETE"
    });
    message("participantMessage", `${participant.name} was deleted.`);
    await loadTrip();
  } catch (err) {
    message("participantMessage", err.message, true);
  }
});

$("expenses").addEventListener("click", async e => {
  const button = e.target.closest("[data-delete-expense]");
  if (!button) return;
  if (!confirm("Delete this expense?")) return;
  try {
    await request(`/trips/${tripId}/expenses/${button.dataset.deleteExpense}`, { method: "DELETE" });
    await loadTrip();
  } catch (err) { message("globalMessage", err.message, true); }
});

loadTrip().catch(err => message("globalMessage", err.message + " Check that the server and MongoDB are running.", true));
