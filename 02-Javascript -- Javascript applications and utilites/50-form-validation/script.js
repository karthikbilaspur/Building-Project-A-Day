const PROJECT_ID = "50";
const $ = (s) => document.querySelector(s);
const store = {
  get(k, f) { try { return JSON.parse(localStorage.getItem(PROJECT_ID + ":" + k)) ?? f; } catch { return f; } },
  set(k, v) { try { localStorage.setItem(PROJECT_ID + ":" + k, JSON.stringify(v)); } catch {} },
};
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const setStatus = (t) => { const el = $("#status"); if (el) el.textContent = t; };

const rules = {
  username: (v) => v.trim().length >= 3 || "Username must be at least 3 characters.",
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || "Enter a valid email address.",
  password: (v) => v.length >= 8 || "Password must be at least 8 characters.",
  confirm: (v) => v === $("#password").value && v !== "" || "Passwords do not match.",
};

function strength(v) {
  let score = 0;
  if (v.length >= 8) score++;
  if (/[a-z]/.test(v) && /[A-Z]/.test(v)) score++;
  if (/\d/.test(v)) score++;
  if (/[^A-Za-z0-9]/.test(v)) score++;
  if (v.length >= 14) score++;
  return score; // 0-5
}

function validate(id) {
  const input = $("#" + id);
  const result = rules[id](input.value);
  const ok = result === true;
  input.classList.toggle("valid", ok);
  input.classList.toggle("invalid", !ok);
  const msg = $("#" + id + "-msg");
  msg.textContent = ok ? "✓ Looks good" : result;
  msg.className = "msg " + (ok ? "ok" : "error");
  return ok;
}

Object.keys(rules).forEach((id) => {
  $("#" + id).addEventListener("input", () => {
    validate(id);
    if (id === "password") {
      const s = strength($("#password").value);
      const bar = $("#strength-bar");
      bar.style.width = (s * 20) + "%";
      bar.style.background = ["#ef4444", "#ef4444", "#f59e0b", "#f59e0b", "#22c55e", "#22c55e"][s];
      if ($("#confirm").value) validate("confirm");
    }
  });
  $("#" + id).addEventListener("blur", () => validate(id));
});

$("#toggle-pw").addEventListener("click", () => {
  const pw = $("#password");
  pw.type = pw.type === "password" ? "text" : "password";
  $("#toggle-pw").textContent = pw.type === "password" ? "👁️" : "🙈";
});

$("#form").addEventListener("submit", (event) => {
  event.preventDefault();
  const allValid = Object.keys(rules).map(validate).every(Boolean);
  const termsOk = $("#terms").checked;
  $("#terms-msg").textContent = termsOk ? "" : "Please accept the terms.";
  $("#terms-msg").className = "msg error";

  if (allValid && termsOk) {
    setStatus(`🎉 Welcome, ${$("#username").value.trim()}! Account created (demo only).`);
    store.set("lastUser", $("#username").value.trim());
  } else {
    setStatus("⚠️ Please fix the highlighted fields.");
    document.querySelector("input.invalid")?.focus();
  }
});

$("#reset-btn").addEventListener("click", () => {
  $("#form").reset();
  document.querySelectorAll("input").forEach((i) => i.classList.remove("valid", "invalid"));
  document.querySelectorAll(".msg").forEach((m) => { m.textContent = ""; });
  $("#strength-bar").style.width = "0";
  setStatus("Form reset.");
});
