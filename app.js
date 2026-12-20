/**
 * By Jumfar — Chat Interface & Admin Knowledge Base Controller
 */
(function () {
  "use strict";

  const STORAGE_KEYS = {
    kb: "by_jumfar_kb_v2",
    conversations: "by_jumfar_conversations_v2",
    requests: "by_jumfar_requests_v1"
  };

  const Engine = window.JumfarBotEngine;
  const Tests = window.JumfarTests;
  const clone = window.JUMFAR_CLONE;

  const state = {
    kb: loadJson(STORAGE_KEYS.kb, clone(window.JUMFAR_DEFAULT_DATA)),
    conversations: loadJson(STORAGE_KEYS.conversations, []),
    requests: loadJson(STORAGE_KEYS.requests, []),
    activeConversationId: null,
    activeView: "chat",
    adminTab: "business",
    isTyping: false,
    faqSearch: "",
    lastTestReport: null
  };

  // DOM refs
  const el = {
    brandMark: document.getElementById("brandMark"),
    topbarBizName: document.getElementById("topbarBizName"),
    topbarBotSubtitle: document.getElementById("topbarBotSubtitle"),
    humanTopBtn: document.getElementById("humanTopBtn"),
    humanSidebarBtn: document.getElementById("humanSidebarBtn"),
    toggleAdminBtn: document.getElementById("toggleAdminBtn"),
    toggleAdminLabel: document.getElementById("toggleAdminLabel"),
    mobileMenuBtn: document.getElementById("mobileMenuBtn"),
    sidebar: document.getElementById("sidebar"),
    sidebarBackdrop: document.getElementById("sidebarBackdrop"),
    sidebarBizCard: document.getElementById("sidebarBizCard"),
    newChatBtn: document.getElementById("newChatBtn"),
    historyList: document.getElementById("historyList"),
    historyCount: document.getElementById("historyCount"),
    chatView: document.getElementById("chatView"),
    adminView: document.getElementById("adminView"),
    placeholderBanner: document.getElementById("placeholderBanner"),
    bannerAdminBtn: document.getElementById("bannerAdminBtn"),
    messagesScroll: document.getElementById("messagesScroll"),
    messagesInner: document.getElementById("messagesInner"),
    quickReplies: document.getElementById("quickReplies"),
    chatForm: document.getElementById("chatForm"),
    chatInput: document.getElementById("chatInput"),
    footnoteContact: document.getElementById("footnoteContact"),
    adminContainer: document.getElementById("adminContainer"),
    tabCountProducts: document.getElementById("tabCountProducts"),
    tabCountFaqs: document.getElementById("tabCountFaqs"),
    tabCountRequests: document.getElementById("tabCountRequests"),
    exportJsonBtn: document.getElementById("exportJsonBtn"),
    importJsonInput: document.getElementById("importJsonInput"),
    resetDefaultsBtn: document.getElementById("resetDefaultsBtn"),
    toastContainer: document.getElementById("toastContainer")
  };

  /* ---------------- Safe Storage Helpers ---------------- */

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed || fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_) {
      showToast(state.kb.responses.storageError, "error");
      return false;
    }
  }

  function uid(prefix) {
    return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
  }

  function showToast(msg, type) {
    const t = document.createElement("div");
    t.className = "toast" + (type ? " " + type : "");
    t.textContent = msg;
    el.toastContainer.appendChild(t);
    setTimeout(() => {
      t.remove();
    }, 3400);
  }

  /* ---------------- Formatting & XSS Safety ---------------- */

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderMarkdown(text) {
    const safe = escapeHtml(text);
    const withFormatting = safe
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[\s(])\*([^*\n]+?)\*(?=[\s).,!?]|$)/g, "$1<em>$2</em>");

    const blocks = withFormatting.split(/\n{2,}/);
    return blocks
      .map((block) => `<p>${block.replace(/\n/g, "<br />")}</p>`)
      .join("");
  }

  function formatTime(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" });
    } catch (_) {
      return "";
    }
  }

  function formatDateShort(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString("en-NG", { day: "numeric", month: "short" }) + " · " + formatTime(iso);
    } catch (_) {
      return "";
    }
  }

  function hexToRgba(hex, alpha) {
    const clean = String(hex || "").replace("#", "");
    if (clean.length !== 6) return `rgba(18,78,59,${alpha})`;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function darkenHex(hex, factor) {
    const clean = String(hex || "").replace("#", "");
    if (clean.length !== 6) return "#0B3327";
    const r = Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor));
    const g = Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor));
    const b = Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor));
    return "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("");
  }

  function getInitials(name) {
    const parts = String(name || "BJ").trim().split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  /* ---------------- Live Branding & Header Sync ---------------- */

  function applyBrandTheme() {
    const b = state.kb.brand || {};
    const root = document.documentElement.style;
    const primary = b.primary || "#124E3B";
    const primaryDark = b.primaryDark || darkenHex(primary, 0.72);
    const accent = b.accent || "#C59B3B";
    const bg = b.background || "#FAF7F2";
    const surface = b.surface || "#FFFFFF";
    const text = b.text || "#1E2421";

    root.setProperty("--brand-primary", primary);
    root.setProperty("--brand-primary-dark", primaryDark);
    root.setProperty("--brand-primary-soft", hexToRgba(primary, 0.08));
    root.setProperty("--brand-primary-mid", hexToRgba(primary, 0.18));
    root.setProperty("--brand-accent", accent);
    root.setProperty("--brand-accent-soft", hexToRgba(accent, 0.15));
    root.setProperty("--bg-app", bg);
    root.setProperty("--bg-surface", surface);
    root.setProperty("--text-main", text);
  }

  function hasUnconfirmedPlaceholders() {
    const biz = state.kb.business || {};
    const anyBizMissing =
      Engine.isPlaceholderValue(biz.email) ||
      Engine.isPlaceholderValue(biz.location) ||
      Engine.isPlaceholderValue(biz.openingHours) ||
      Engine.isPlaceholderValue(biz.deliveryInfo) ||
      Engine.isPlaceholderValue(biz.paymentMethods);
    const anyProdUnconfirmed = (state.kb.products || []).some((p) => p.isPlaceholder);
    return anyBizMissing || anyProdUnconfirmed || Boolean(state.kb.brand && state.kb.brand.usingPlaceholderColors);
  }

  function syncChrome() {
    applyBrandTheme();
    const biz = state.kb.business || {};
    const bizName = biz.name || "By Jumfar";
    const botName = !Engine.isPlaceholderValue(biz.botName) ? biz.botName : "By Jumfar Shopping Assistant";
    const phone = biz.phone || "08167144480";
    const email = !Engine.isPlaceholderValue(biz.email) ? biz.email : "";
    const location = !Engine.isPlaceholderValue(biz.location) ? biz.location : "";
    const hours = !Engine.isPlaceholderValue(biz.openingHours) ? biz.openingHours : "";

    document.title = `${bizName} — ${botName}`;
    el.brandMark.textContent = getInitials(bizName);
    el.topbarBizName.textContent = bizName;
    el.topbarBotSubtitle.textContent = `${botName} • 24/7`;
    el.footnoteContact.textContent = `WhatsApp: ${phone}${email ? ` • ${email}` : ""}`;

    el.placeholderBanner.classList.toggle("hidden", !hasUnconfirmedPlaceholders());

    el.sidebarBizCard.innerHTML = `
      <div class="biz-card-title">
        <span>${escapeHtml(bizName)}</span>
        <span class="pill pill-neutral" style="font-size:10px;">Retail &amp; Wholesale</span>
      </div>
      <div class="biz-card-row"><strong>Phone/WA:</strong> <span>${escapeHtml(phone)}</span></div>
      <div class="biz-card-row"><strong>Email:</strong> ${email ? `<span>${escapeHtml(email)}</span>` : `<span class="muted">Not set yet</span>`}</div>
      <div class="biz-card-row"><strong>Hours:</strong> ${hours ? `<span>${escapeHtml(hours)}</span>` : `<span class="muted">Not set yet</span>`}</div>
      <div class="biz-card-row"><strong>Location:</strong> ${location ? `<span>${escapeHtml(location)}</span>` : `<span class="muted">Not set yet</span>`}</div>
    `;

    el.tabCountProducts.textContent = String((state.kb.products || []).length);
    el.tabCountFaqs.textContent = String((state.kb.faqs || []).length);
    el.tabCountRequests.textContent = String((state.requests || []).length);
  }

  /* ---------------- Conversations ---------------- */

  function getActiveConversation() {
    return state.conversations.find((c) => c.id === state.activeConversationId) || null;
  }

  function createWelcomeMessage() {
    const vars = Engine.buildContactVars(state.kb);
    return {
      id: uid("msg"),
      sender: "bot",
      text: Engine.fillTemplate(state.kb.responses.welcome, vars),
      timestamp: new Date().toISOString(),
      alertLevel: "normal",
      suggestions: ["What products do you sell?", "Prices & availability", "Place an order", "Delivery & payment"]
    };
  }

  function createNewConversation() {
    const conv = {
      id: uid("conv"),
      title: "New chat",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [createWelcomeMessage()]
    };
    state.conversations.unshift(conv);
    state.activeConversationId = conv.id;
    saveJson(STORAGE_KEYS.conversations, state.conversations);
    renderHistory();
    renderMessages();
    closeMobileSidebar();
    el.chatInput.focus();
  }

  function ensureInitialConversation() {
    if (!Array.isArray(state.conversations) || state.conversations.length === 0) {
      createNewConversation();
    } else {
      state.activeConversationId = state.conversations[0].id;
    }
  }

  function deleteConversation(id) {
    state.conversations = state.conversations.filter((c) => c.id !== id);
    if (state.conversations.length === 0) {
      createNewConversation();
      return;
    }
    if (state.activeConversationId === id) {
      state.activeConversationId = state.conversations[0].id;
    }
    saveJson(STORAGE_KEYS.conversations, state.conversations);
    renderHistory();
    renderMessages();
  }

  function renderHistory() {
    el.historyCount.textContent = String(state.conversations.length);
    el.historyList.innerHTML = "";
    state.conversations.forEach((conv) => {
      const btn = document.createElement("div");
      btn.className = "history-item" + (conv.id === state.activeConversationId ? " active" : "");
      btn.setAttribute("role", "button");
      btn.setAttribute("tabindex", "0");
      const msgCount = conv.messages.filter((m) => m.sender === "user").length;
      btn.innerHTML = `
        <div class="history-item-content">
          <div class="history-item-title">${escapeHtml(conv.title)}</div>
          <div class="history-item-meta">${escapeHtml(formatDateShort(conv.updatedAt))} · ${msgCount} msg${msgCount === 1 ? "" : "s"}</div>
        </div>
        <button class="history-delete" type="button" title="Delete conversation" aria-label="Delete conversation">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>
        </button>
      `;
      btn.addEventListener("click", (e) => {
        if (e.target.closest(".history-delete")) return;
        state.activeConversationId = conv.id;
        renderHistory();
        renderMessages();
        closeMobileSidebar();
      });
      btn.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          state.activeConversationId = conv.id;
          renderHistory();
          renderMessages();
          closeMobileSidebar();
        }
      });
      btn.querySelector(".history-delete").addEventListener("click", (e) => {
        e.stopPropagation();
        deleteConversation(conv.id);
      });
      el.historyList.appendChild(btn);
    });
  }

  function renderQuickReplies() {
    const replies = state.kb.quickReplies || [];
    el.quickReplies.innerHTML = "";
    replies.forEach((qr) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip" + (qr.message === "__HUMAN_HANDOFF__" ? " chip-human" : "");
      chip.textContent = qr.label;
      chip.addEventListener("click", () => {
        if (qr.message === "__HUMAN_HANDOFF__") {
          triggerHumanHandoff();
        } else {
          handleUserMessage(qr.message);
        }
      });
      el.quickReplies.appendChild(chip);
    });
  }

  /* ---------------- Chat Rendering ---------------- */

  function renderMessages() {
    const conv = getActiveConversation();
    el.messagesInner.innerHTML = "";
    if (!conv) return;

    const botInitials = getInitials(state.kb.business.botName || state.kb.business.name || "BJ");

    conv.messages.forEach((msg) => {
      const row = document.createElement("div");
      const alertClass =
        msg.alertLevel === "danger"
          ? " alert-danger"
          : msg.alertLevel === "warning"
          ? " alert-warning"
          : msg.alertLevel === "success"
          ? " alert-success"
          : "";
      row.className = `msg-row ${msg.sender}${alertClass}`;

      if (msg.sender === "bot") {
        const avatar = document.createElement("div");
        avatar.className = "msg-avatar";
        avatar.textContent = botInitials;
        row.appendChild(avatar);
      }

      const group = document.createElement("div");
      group.className = "msg-group";

      const bubble = document.createElement("div");
      bubble.className = "msg-bubble";
      bubble.innerHTML = renderMarkdown(msg.text);
      group.appendChild(bubble);

      // Optional product cards
      if (Array.isArray(msg.products) && msg.products.length > 0) {
        group.appendChild(buildProductCardsEl(msg.products));
      }

      // Optional interactive action card
      if (msg.action) {
        if (msg.action.type === "show_human_form") {
          group.appendChild(buildHumanFormCard(msg));
        } else if (msg.action.type === "show_order_form") {
          group.appendChild(buildOrderFormCard(msg));
        } else if (msg.action.type === "confirm_order_summary") {
          group.appendChild(buildOrderConfirmCard(msg));
        } else if (msg.action.type === "forward_to_support") {
          group.appendChild(buildForwardCard(msg));
        } else if (msg.action.type === "send_ref_links") {
          group.appendChild(buildRefForwardCard(msg));
        }
      }

      // Optional inline follow-up suggestions
      if (Array.isArray(msg.suggestions) && msg.suggestions.length > 0) {
        const sugWrap = document.createElement("div");
        sugWrap.className = "inline-suggestions";
        msg.suggestions.forEach((s) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "chip" + (/human/i.test(s) ? " chip-human" : "");
          btn.textContent = s;
          btn.addEventListener("click", () => {
            if (/speak to a human/i.test(s)) {
              triggerHumanHandoff();
            } else if (/start a new question/i.test(s)) {
              el.chatInput.focus();
            } else {
              handleUserMessage(s);
            }
          });
          sugWrap.appendChild(btn);
        });
        group.appendChild(sugWrap);
      }

      const meta = document.createElement("div");
      meta.className = "msg-meta";
      const timeSpan = document.createElement("span");
      timeSpan.textContent = formatTime(msg.timestamp);
      meta.appendChild(timeSpan);

      if (msg.badge) {
        const b = document.createElement("span");
        const bClass =
          msg.alertLevel === "danger"
            ? " escalated"
            : msg.alertLevel === "warning"
            ? " safe"
            : msg.alertLevel === "success"
            ? " confirmed"
            : "";
        b.className = "msg-badge" + bClass;
        b.textContent = msg.badge;
        meta.appendChild(b);
      }

      group.appendChild(meta);
      row.appendChild(group);
      el.messagesInner.appendChild(row);
    });

    if (state.isTyping) {
      const typingRow = document.createElement("div");
      typingRow.className = "msg-row bot";
      typingRow.innerHTML = `
        <div class="msg-avatar">${escapeHtml(botInitials)}</div>
        <div class="typing-bubble" aria-label="Typing">
          <span class="typing-dot"></span>
          <span class="typing-dot"></span>
          <span class="typing-dot"></span>
        </div>
      `;
      el.messagesInner.appendChild(typingRow);
    }

    scrollToBottom();
  }

  function scrollToBottom() {
    requestAnimationFrame(() => {
      el.messagesScroll.scrollTop = el.messagesScroll.scrollHeight;
    });
  }

  function buildProductCardsEl(products) {
    const card = document.createElement("div");
    card.className = "chat-card";
    card.innerHTML = `<div class="chat-card-title"><span>Catalog Details</span><span class="pill pill-neutral">₦ NGN</span></div>`;
    const grid = document.createElement("div");
    grid.className = "product-grid";

    products.forEach((p) => {
      const avail = Engine.availabilityLabel(p.availability);
      const retail = Engine.formatNaira(p.retailPrice);
      const wholesale = Engine.formatNaira(p.wholesalePrice);
      const item = document.createElement("div");
      item.className = "product-mini-card";
      item.innerHTML = `
        <div class="product-mini-cat">${escapeHtml(p.category)}</div>
        <div class="product-mini-name">${escapeHtml(p.name)}</div>
        <div class="product-mini-desc">${escapeHtml(p.description)}</div>
        <div class="product-mini-meta">
          <span><strong>Retail:</strong> ${retail ? escapeHtml(retail) : "<em>Not confirmed yet</em>"}</span>
          <span><strong>Wholesale:</strong> ${wholesale ? escapeHtml(wholesale) + (p.moq ? ` (MOQ: ${escapeHtml(p.moq)})` : "") : "<em>Ask for quote</em>"}</span>
        </div>
        <span class="pill pill-${avail.tone}">${escapeHtml(avail.label)}</span>
      `;
      grid.appendChild(item);
    });

    card.appendChild(grid);
    return card;
  }

  function validateContactFields(name, phone, email) {
    if (!name.trim() || name.trim().length < 2) return "Please enter your full name.";
    const phoneDigits = phone.replace(/\D/g, "");
    if (phoneDigits.length < 7 || phoneDigits.length > 15) return "Please enter a valid phone number (e.g., 08167144480).";
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return "Please enter a valid email address.";
    return null;
  }

  function logForwardedInquiry(channel, topic, questionText, refOverride) {
    const ref = refOverride || "BJ-" + Math.floor(1000 + Math.random() * 9000);
    state.requests.unshift({
      id: uid("req"),
      ref,
      type: "escalation",
      requestType: `Forwarded to ${channel} — ${topic}`,
      priority: "Normal",
      status: "New",
      createdAt: new Date().toISOString(),
      customer: { name: "Chat Visitor", phone: "Pending reply", email: "Pending reply" },
      details: questionText
    });
    saveJson(STORAGE_KEYS.requests, state.requests);
    syncChrome();
    return ref;
  }

  function buildForwardCard(msg) {
    const card = document.createElement("div");
    card.className = "chat-card";
    const topic = msg.action.topic || "Unanswered Customer Question";
    const question = msg.action.question || "";
    const subject = `[By Jumfar Chatbot] ${topic}`;
    const body = `Hello By Jumfar team,\n\nA customer asked a question the shopping assistant could not answer directly:\n\n"${question}"\n\nPlease assist with the confirmed details.\n\nSent via ${state.kb.business.botName || "By Jumfar Shopping Assistant"}.`;
    const links = Engine.buildForwardLinks(state.kb, subject, body);

    card.innerHTML = `
      <div class="chat-card-title">
        <span>Forward Question to By Jumfar</span>
        <span class="pill pill-amber">WhatsApp / Gmail</span>
      </div>
      <div class="form-note" style="margin-bottom:10px;">
        <strong>Question to forward:</strong> “${escapeHtml(question)}”
        <br /><span style="font-size:11px;">Opens your pre-filled WhatsApp or Gmail message — nothing is sent automatically behind the scenes.</span>
      </div>
      <div class="btn-row">
        ${links.whatsappUrl ? `<a class="btn btn-whatsapp btn-sm" data-forward-channel="WhatsApp" href="${escapeHtml(links.whatsappUrl)}" target="_blank" rel="noopener noreferrer">Forward to WhatsApp (${escapeHtml(links.whatsappNumber)})</a>` : ""}
        ${links.gmailUrl ? `<a class="btn btn-gmail btn-sm" data-forward-channel="Gmail" href="${escapeHtml(links.gmailUrl)}" target="_blank" rel="noopener noreferrer">Forward to Gmail</a>` : ""}
        ${links.mailtoUrl ? `<a class="btn btn-link btn-sm" data-forward-channel="Email" href="${escapeHtml(links.mailtoUrl)}">Email App</a>` : ""}
        <button type="button" class="btn btn-sm leave-details-btn">Leave My Details</button>
      </div>
    `;

    card.querySelectorAll("[data-forward-channel]").forEach((anchor) => {
      anchor.addEventListener("click", () => {
        const ch = anchor.dataset.forwardChannel;
        if (!msg.action.loggedRef) {
          msg.action.loggedRef = logForwardedInquiry(ch, topic, question);
          saveJson(STORAGE_KEYS.conversations, state.conversations);
          showToast(`Logged (${msg.action.loggedRef}) & opening ${ch}.`, "success");
        } else {
          showToast(`Opening ${ch} with your question pre-filled.`, "success");
        }
      });
    });

    card.querySelector(".leave-details-btn").addEventListener("click", () => {
      triggerHumanHandoff();
    });

    return card;
  }

  function buildRefForwardCard(msg) {
    const card = document.createElement("div");
    card.className = "chat-card";
    const links = Engine.buildForwardLinks(state.kb, msg.action.subject, msg.action.body);
    card.innerHTML = `
      <div class="chat-card-title">
        <span>Send Copy to Team (${escapeHtml(msg.action.ref)})</span>
        <span class="pill pill-green">Optional</span>
      </div>
      <div style="font-size:12.5px; color:var(--text-muted); margin-bottom:8px;">Want a faster reply? You can also tap below to send your confirmed reference straight to our WhatsApp or Gmail.</div>
      <div class="btn-row">
        ${links.whatsappUrl ? `<a class="btn btn-whatsapp btn-sm" href="${escapeHtml(links.whatsappUrl)}" target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>` : ""}
        ${links.gmailUrl ? `<a class="btn btn-gmail btn-sm" href="${escapeHtml(links.gmailUrl)}" target="_blank" rel="noopener noreferrer">Send via Gmail</a>` : ""}
        ${links.mailtoUrl ? `<a class="btn btn-link btn-sm" href="${escapeHtml(links.mailtoUrl)}">Email App</a>` : ""}
      </div>
    `;
    return card;
  }

  function buildHumanFormCard(msg) {
    const card = document.createElement("div");
    card.className = "chat-card";
    const completed = Boolean(msg.action.submittedRef);

    if (completed) {
      card.innerHTML = `
        <div class="chat-card-title"><span>Support Request Sent</span><span class="pill pill-green">${escapeHtml(msg.action.submittedRef)}</span></div>
        <div style="font-size:13px; color:var(--text-muted);">Our team has received your contact request and will reach out promptly. You can also call or WhatsApp <strong>${escapeHtml(state.kb.business.phone || "08167144480")}</strong>.</div>
      `;
      return card;
    }

    const reason = msg.action.reason || "Human Support Request";
    const priority = msg.action.priority || "Normal";

    card.innerHTML = `
      <div class="chat-card-title">
        <span>Speak to a Human Agent</span>
        <span class="pill ${priority === "Urgent" || priority === "High" ? "pill-red" : "pill-amber"}">${escapeHtml(priority)}</span>
      </div>
      <form class="inline-form">
        <div class="form-note">For your safety, please <strong>do not</strong> enter passwords, PINs, OTPs, or card numbers.</div>
        <div class="form-grid-2">
          <div class="field">
            <label>Full Name *</label>
            <input name="name" type="text" placeholder="e.g. Amina Yusuf" required />
          </div>
          <div class="field">
            <label>Phone / WhatsApp *</label>
            <input name="phone" type="tel" placeholder="e.g. 08031234567" required />
          </div>
        </div>
        <div class="field">
          <label>Email Address *</label>
          <input name="email" type="email" placeholder="e.g. amina@example.com" required />
        </div>
        <div class="field">
          <label>How can our team help? *</label>
          <textarea name="details" rows="2" placeholder="Briefly describe your question, complaint, or request..." required></textarea>
        </div>
        <div class="form-error" style="display:none;"></div>
        <div class="btn-row">
          <button type="submit" class="btn btn-primary">Request Human Support</button>
          <a class="btn btn-accent btn-link" href="tel:${escapeHtml((state.kb.business.phone || "08167144480").replace(/\s/g, ""))}">Call ${escapeHtml(state.kb.business.phone || "08167144480")}</a>
          <a class="btn btn-whatsapp btn-sm" href="${escapeHtml(Engine.buildForwardLinks(state.kb, "[By Jumfar] Human Support Request", "Hello By Jumfar team, I need assistance from a human support agent.").whatsappUrl)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
          ${!Engine.isPlaceholderValue(state.kb.business.email) ? `<a class="btn btn-gmail btn-sm" href="${escapeHtml(Engine.buildForwardLinks(state.kb, "[By Jumfar] Human Support Request", "Hello By Jumfar team, I need assistance from a human support agent.").gmailUrl)}" target="_blank" rel="noopener noreferrer">Gmail</a>` : ""}
        </div>
      </form>
    `;

    const form = card.querySelector("form");
    const errBox = card.querySelector(".form-error");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const phone = form.phone.value.trim();
      const email = form.email.value.trim();
      const details = form.details.value.trim();

      const sens = Engine.detectSensitiveData(details);
      if (sens.detected) {
        errBox.style.display = "block";
        errBox.textContent = "Please remove sensitive details (passwords, PINs, OTPs, BVN, or card numbers) before submitting.";
        return;
      }
      const contactErr = validateContactFields(name, phone, email);
      if (contactErr) {
        errBox.style.display = "block";
        errBox.textContent = contactErr;
        return;
      }
      if (!details) {
        errBox.style.display = "block";
        errBox.textContent = "Please tell us briefly how our team can help.";
        return;
      }

      errBox.style.display = "none";
      const ref = "BJ-" + Math.floor(1000 + Math.random() * 9000);
      const req = {
        id: uid("req"),
        ref,
        type: priority === "Urgent" || priority === "High" ? "complaint" : "escalation",
        requestType: reason,
        priority,
        status: "New",
        createdAt: new Date().toISOString(),
        customer: { name, phone, email },
        details
      };
      state.requests.unshift(req);
      saveJson(STORAGE_KEYS.requests, state.requests);
      msg.action.submittedRef = ref;

      const conv = getActiveConversation();
      if (conv) {
        const refSubject = `[By Jumfar] ${reason} (${ref})`;
        const refBody = `Hello By Jumfar team,\n\nReference: ${ref}\nPriority: ${priority}\nName: ${name}\nPhone: ${phone}\nEmail: ${email}\n\nDetails:\n${details}`;
        conv.messages.push({
          id: uid("msg"),
          sender: "bot",
          text: `Thank you, **${name}**. Your support request has been logged with reference **${ref}**.\n\nA human team member from **${state.kb.business.name || "By Jumfar"}** will contact you via phone/WhatsApp (**${phone}**) or email (**${email}**). You can also send this request straight to our WhatsApp or Gmail below.`,
          timestamp: new Date().toISOString(),
          alertLevel: "success",
          badge: "Request Logged",
          action: {
            type: "send_ref_links",
            ref,
            subject: refSubject,
            body: refBody
          }
        });
        conv.updatedAt = new Date().toISOString();
        saveJson(STORAGE_KEYS.conversations, state.conversations);
      }

      syncChrome();
      renderMessages();
      showToast("Support request logged: " + ref, "success");
    });

    return card;
  }

  function buildOrderFormCard(msg) {
    const card = document.createElement("div");
    card.className = "chat-card";

    if (msg.action.submitted) {
      card.innerHTML = `
        <div class="chat-card-title"><span>Draft Details Collected</span><span class="pill pill-green">Sent for Review</span></div>
        <div style="font-size:13px; color:var(--text-muted);">Please review the confirmation summary below before submission.</div>
      `;
      return card;
    }

    const d = msg.action.draft || {};
    const requestType = d.requestType || msg.action.requestType || "Retail Order Request";
    const itemHint = d.items || msg.action.itemHint || "";

    card.innerHTML = `
      <div class="chat-card-title">
        <span>${escapeHtml(requestType)}</span>
        <span class="pill pill-amber">Step 1 of 2</span>
      </div>
      <form class="inline-form">
        <div class="form-note">Nothing is submitted yet — we will show you a summary and ask for your approval in the next step.</div>
        <div class="form-grid-2">
          <div class="field">
            <label>Request Type</label>
            <select name="requestType">
              <option value="Retail Order Request"${requestType === "Retail Order Request" ? " selected" : ""}>Retail Order Request</option>
              <option value="Wholesale Order Inquiry"${requestType === "Wholesale Order Inquiry" ? " selected" : ""}>Wholesale Order Inquiry</option>
              <option value="Booking / Appointment"${requestType === "Booking / Appointment" ? " selected" : ""}>Booking / Appointment</option>
            </select>
          </div>
          <div class="field">
            <label>Quantity / Pieces</label>
            <input name="quantity" type="text" placeholder="e.g. 5 yards, 2 pairs" value="${escapeHtml(d.quantity || "")}" />
          </div>
        </div>
        <div class="field">
          <label>Items / Service Details *</label>
          <input name="items" type="text" placeholder="e.g. Bridal Lace, Wedding Clutch Bag, Henna" value="${escapeHtml(itemHint)}" required />
        </div>
        <div class="form-grid-2">
          <div class="field">
            <label>Full Name *</label>
            <input name="name" type="text" placeholder="e.g. Zainab Bello" value="${escapeHtml(d.name || "")}" required />
          </div>
          <div class="field">
            <label>Phone / WhatsApp *</label>
            <input name="phone" type="tel" placeholder="e.g. 08031234567" value="${escapeHtml(d.phone || "")}" required />
          </div>
        </div>
        <div class="field">
          <label>Email Address *</label>
          <input name="email" type="email" placeholder="e.g. zainab@example.com" value="${escapeHtml(d.email || "")}" required />
        </div>
        <div class="field">
          <label>Preferred Date / Delivery Location / Notes (Optional)</label>
          <textarea name="notes" rows="2" placeholder="Optional — colour preference, event date, or city">${escapeHtml(d.notes || "")}</textarea>
        </div>
        <div class="form-error" style="display:none;"></div>
        <div class="btn-row">
          <button type="submit" class="btn btn-primary">Review Details Before Submitting</button>
          <button type="button" class="btn cancel-draft-btn">Cancel</button>
        </div>
      </form>
    `;

    const form = card.querySelector("form");
    const errBox = card.querySelector(".form-error");

    card.querySelector(".cancel-draft-btn").addEventListener("click", () => {
      msg.action.submitted = true;
      const conv = getActiveConversation();
      if (conv) {
        conv.messages.push({
          id: uid("msg"),
          sender: "bot",
          text: state.kb.responses.orderCancelled,
          timestamp: new Date().toISOString(),
          alertLevel: "normal"
        });
        saveJson(STORAGE_KEYS.conversations, state.conversations);
      }
      renderMessages();
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const draft = {
        requestType: form.requestType.value,
        items: form.items.value.trim(),
        quantity: form.quantity.value.trim() || "To be confirmed",
        name: form.name.value.trim(),
        phone: form.phone.value.trim(),
        email: form.email.value.trim(),
        notes: form.notes.value.trim()
      };

      const sens = Engine.detectSensitiveData(draft.items + " " + draft.notes);
      if (sens.detected) {
        errBox.style.display = "block";
        errBox.textContent = "Please do not enter passwords, PINs, OTPs, BVN, or card numbers in your request.";
        return;
      }
      const contactErr = validateContactFields(draft.name, draft.phone, draft.email);
      if (contactErr) {
        errBox.style.display = "block";
        errBox.textContent = contactErr;
        return;
      }
      if (!draft.items) {
        errBox.style.display = "block";
        errBox.textContent = "Please tell us which product(s) or service you are interested in.";
        return;
      }

      errBox.style.display = "none";
      msg.action.submitted = true;

      const conv = getActiveConversation();
      if (conv) {
        conv.messages.push({
          id: uid("msg"),
          sender: "bot",
          text: Engine.fillTemplate(state.kb.responses.orderConfirmationQuestion, {
            name: draft.name,
            requestType: draft.requestType
          }),
          timestamp: new Date().toISOString(),
          alertLevel: "warning",
          badge: "Approval Needed",
          action: {
            type: "confirm_order_summary",
            draft,
            decision: null
          }
        });
        conv.updatedAt = new Date().toISOString();
        saveJson(STORAGE_KEYS.conversations, state.conversations);
      }
      renderMessages();
    });

    return card;
  }

  function buildOrderConfirmCard(msg) {
    const d = msg.action.draft;
    const card = document.createElement("div");
    card.className = "chat-card";

    const statusBadge =
      msg.action.decision === "confirmed"
        ? `<span class="pill pill-green">Confirmed • ${escapeHtml(msg.action.ref || "")}</span>`
        : msg.action.decision === "cancelled"
        ? `<span class="pill pill-neutral">Cancelled</span>`
        : msg.action.decision === "editing"
        ? `<span class="pill pill-amber">Editing</span>`
        : `<span class="pill pill-amber">Step 2 of 2: Approve</span>`;

    card.innerHTML = `
      <div class="chat-card-title">
        <span>Confirm Your Details</span>
        ${statusBadge}
      </div>
      <dl class="summary-table">
        <dt>Type</dt><dd>${escapeHtml(d.requestType)}</dd>
        <dt>Items</dt><dd>${escapeHtml(d.items)}</dd>
        <dt>Quantity</dt><dd>${escapeHtml(d.quantity)}</dd>
        <dt>Name</dt><dd>${escapeHtml(d.name)}</dd>
        <dt>Phone</dt><dd>${escapeHtml(d.phone)}</dd>
        <dt>Email</dt><dd>${escapeHtml(d.email)}</dd>
        ${d.notes ? `<dt>Notes</dt><dd>${escapeHtml(d.notes)}</dd>` : ""}
      </dl>
      <div class="form-note">By clicking confirm, you approve sending this request to ${escapeHtml(state.kb.business.name || "By Jumfar")}. No payment is taken, and prices/availability will be confirmed directly by our team.</div>
    `;

    if (!msg.action.decision) {
      const btnRow = document.createElement("div");
      btnRow.className = "btn-row";
      btnRow.style.marginTop = "10px";

      const confirmBtn = document.createElement("button");
      confirmBtn.type = "button";
      confirmBtn.className = "btn btn-primary";
      confirmBtn.textContent = "Yes, Confirm & Submit";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn";
      editBtn.textContent = "Edit Details";

      const cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "btn btn-danger";
      cancelBtn.textContent = "Cancel";

      confirmBtn.addEventListener("click", () => {
        const ref = "BJ-" + Math.floor(1000 + Math.random() * 9000);
        msg.action.decision = "confirmed";
        msg.action.ref = ref;

        state.requests.unshift({
          id: uid("req"),
          ref,
          type: "order",
          requestType: d.requestType,
          priority: "Normal",
          status: "New",
          createdAt: new Date().toISOString(),
          customer: { name: d.name, phone: d.phone, email: d.email },
          details: `${d.items} | Qty: ${d.quantity}${d.notes ? " | Notes: " + d.notes : ""}`
        });
        saveJson(STORAGE_KEYS.requests, state.requests);

        const conv = getActiveConversation();
        if (conv) {
          const orderSubject = `[By Jumfar] ${d.requestType} (${ref})`;
          const orderBody = `Hello By Jumfar team,\n\nReference: ${ref}\nType: ${d.requestType}\nItems: ${d.items}\nQuantity: ${d.quantity}\nCustomer: ${d.name}\nPhone: ${d.phone}\nEmail: ${d.email}${d.notes ? `\nNotes: ${d.notes}` : ""}\n\nPlease confirm availability and final price in Nigerian Naira (₦).`;
          conv.messages.push({
            id: uid("msg"),
            sender: "bot",
            text: Engine.fillTemplate(state.kb.responses.orderConfirmed, {
              requestType: d.requestType,
              ref
            }),
            timestamp: new Date().toISOString(),
            alertLevel: "success",
            badge: "Submitted • " + ref,
            action: {
              type: "send_ref_links",
              ref,
              subject: orderSubject,
              body: orderBody
            },
            suggestions: ["What products do you sell?", "Speak to a human"]
          });
          conv.updatedAt = new Date().toISOString();
          saveJson(STORAGE_KEYS.conversations, state.conversations);
        }
        syncChrome();
        renderMessages();
        showToast(`${d.requestType} submitted (${ref})`, "success");
      });

      editBtn.addEventListener("click", () => {
        msg.action.decision = "editing";
        const conv = getActiveConversation();
        if (conv) {
          conv.messages.push({
            id: uid("msg"),
            sender: "bot",
            text: "No problem! You can update your details below and review them again before submitting.",
            timestamp: new Date().toISOString(),
            alertLevel: "normal",
            action: {
              type: "show_order_form",
              requestType: d.requestType,
              draft: clone(d)
            }
          });
          saveJson(STORAGE_KEYS.conversations, state.conversations);
        }
        renderMessages();
      });

      cancelBtn.addEventListener("click", () => {
        msg.action.decision = "cancelled";
        const conv = getActiveConversation();
        if (conv) {
          conv.messages.push({
            id: uid("msg"),
            sender: "bot",
            text: state.kb.responses.orderCancelled,
            timestamp: new Date().toISOString(),
            alertLevel: "normal"
          });
          saveJson(STORAGE_KEYS.conversations, state.conversations);
        }
        renderMessages();
      });

      btnRow.appendChild(confirmBtn);
      btnRow.appendChild(editBtn);
      btnRow.appendChild(cancelBtn);
      card.appendChild(btnRow);
    }

    return card;
  }

  /* ---------------- Message Handling ---------------- */

  function triggerHumanHandoff() {
    if (state.activeView !== "chat") switchView("chat");
    handleUserMessage("I would like to speak to a human support agent");
  }

  function handleUserMessage(rawText) {
    if (state.isTyping) return;
    const conv = getActiveConversation();
    if (!conv) return;

    const clean = String(rawText || "").trim();
    if (!clean) return;

    let result;
    try {
      result = Engine.processMessage(clean, state.kb);
    } catch (_) {
      result = {
        intent: "error",
        text: state.kb.responses.genericError,
        redactedUserText: clean,
        alertLevel: "danger",
        requiresHuman: true,
        action: { type: "show_human_form", reason: "System error fallback", priority: "Normal" }
      };
    }

    // Store REDACTED user text if sensitive info was detected!
    const storedUserText = result.redactedUserText !== undefined ? result.redactedUserText : clean;
    conv.messages.push({
      id: uid("msg"),
      sender: "user",
      text: storedUserText,
      timestamp: new Date().toISOString()
    });

    if (conv.title === "New chat") {
      conv.title = storedUserText.slice(0, 38) + (storedUserText.length > 38 ? "..." : "");
    }
    conv.updatedAt = new Date().toISOString();

    state.isTyping = true;
    el.chatInput.value = "";
    autoResizeInput();
    saveJson(STORAGE_KEYS.conversations, state.conversations);
    renderHistory();
    renderMessages();

    const delay = Math.min(950, Math.max(420, clean.length * 10));
    setTimeout(() => {
      state.isTyping = false;
      conv.messages.push({
        id: uid("msg"),
        sender: "bot",
        text: result.text,
        timestamp: new Date().toISOString(),
        alertLevel: result.alertLevel || "normal",
        badge: result.badge || "",
        products: result.products || null,
        action: result.action ? clone(result.action) : null,
        suggestions: result.suggestions || []
      });
      conv.updatedAt = new Date().toISOString();
      saveJson(STORAGE_KEYS.conversations, state.conversations);
      renderHistory();
      renderMessages();
    }, delay);
  }

  function autoResizeInput() {
    el.chatInput.style.height = "auto";
    el.chatInput.style.height = Math.min(110, el.chatInput.scrollHeight) + "px";
  }

  /* ---------------- View & Mobile Sidebar ---------------- */

  function switchView(view) {
    state.activeView = view;
    const isAdmin = view === "admin";
    el.chatView.classList.toggle("active", !isAdmin);
    el.adminView.classList.toggle("active", isAdmin);
    el.toggleAdminBtn.classList.toggle("active", isAdmin);
    el.toggleAdminBtn.setAttribute("aria-pressed", String(isAdmin));
    el.toggleAdminLabel.textContent = isAdmin ? "Back to Chat" : "Admin";
    closeMobileSidebar();
    if (isAdmin) renderAdmin();
  }

  function openMobileSidebar() {
    el.sidebar.classList.add("open");
    el.sidebarBackdrop.classList.add("open");
  }

  function closeMobileSidebar() {
    el.sidebar.classList.remove("open");
    el.sidebarBackdrop.classList.remove("open");
  }

  /* ---------------- Admin Portal ---------------- */

  function renderAdmin() {
    document.querySelectorAll(".admin-tab").forEach((tab) => {
      const active = tab.dataset.tab === state.adminTab;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    el.adminContainer.innerHTML = "";
    switch (state.adminTab) {
      case "business":
        renderAdminBusiness();
        break;
      case "products":
        renderAdminProducts();
        break;
      case "faqs":
        renderAdminFaqs();
        break;
      case "responses":
        renderAdminResponses();
        break;
      case "requests":
        renderAdminRequests();
        break;
      case "tests":
        renderAdminTests();
        break;
    }
  }

  function saveKbAndNotify(message) {
    saveJson(STORAGE_KEYS.kb, state.kb);
    syncChrome();
    renderMessages();
    if (message) showToast(message, "success");
  }

  function renderAdminBusiness() {
    const biz = state.kb.business;
    const brand = state.kb.brand;
    const presets = window.JUMFAR_BRAND_PRESETS || [];

    const infoCard = document.createElement("div");
    infoCard.className = "admin-card";
    infoCard.innerHTML = `
      <h3>Business Information &amp; Contact Details</h3>
      <p class="hint">Any field left blank is treated as unconfirmed — the chatbot will never invent missing information and will politely offer human support instead.</p>
      <form id="bizForm" class="inline-form">
        <div class="form-grid-2">
          <div class="field"><label>Business Name</label><input name="name" value="${escapeHtml(biz.name)}" /></div>
          <div class="field"><label>Chatbot Name</label><input name="botName" value="${escapeHtml(biz.botName)}" placeholder="e.g. Jumfar Assistant" /></div>
        </div>
        <div class="form-grid-2">
          <div class="field"><label>Phone Number</label><input name="phone" value="${escapeHtml(biz.phone)}" placeholder="e.g. 08167144480" /></div>
          <div class="field"><label>WhatsApp Number</label><input name="whatsapp" value="${escapeHtml(biz.whatsapp)}" placeholder="e.g. 08167144480" /></div>
        </div>
        <div class="form-grid-2">
          <div class="field"><label>Business Email <span style="color:var(--warning);font-weight:500;">(placeholder if blank)</span></label><input name="email" type="email" value="${escapeHtml(biz.email)}" placeholder="e.g. hello@byjumfar.com" /></div>
          <div class="field"><label>Tagline</label><input name="tagline" value="${escapeHtml(biz.tagline)}" /></div>
        </div>
        <div class="form-grid-2">
          <div class="field"><label>Store Location (City / State / Address)</label><input name="location" value="${escapeHtml(biz.location)}" placeholder="e.g. Abuja, Nigeria — [Add shop address]" /></div>
          <div class="field"><label>Opening Days &amp; Hours</label><input name="openingHours" value="${escapeHtml(biz.openingHours)}" placeholder="e.g. Mon–Sat, 9:00 AM – 6:00 PM" /></div>
        </div>
        <div class="field">
          <label>Delivery Information (areas, timelines &amp; fees in ₦)</label>
          <textarea name="deliveryInfo" rows="2" placeholder="Leave blank until confirmed, or enter e.g. Nationwide delivery via dispatch/waybill. Fees confirmed per location in ₦.">${escapeHtml(biz.deliveryInfo)}</textarea>
        </div>
        <div class="field">
          <label>Approved Payment Methods</label>
          <textarea name="paymentMethods" rows="2" placeholder="e.g. Bank Transfer and POS in-store. (Never enter private bank login details here.)">${escapeHtml(biz.paymentMethods)}</textarea>
        </div>
        <div class="field">
          <label>Return &amp; Exchange Policy</label>
          <textarea name="returnPolicy" rows="2" placeholder="Enter your approved return/exchange policy and timeframe.">${escapeHtml(biz.returnPolicy)}</textarea>
        </div>
        <div class="field">
          <label>Wholesale / Bulk Information</label>
          <textarea name="wholesaleInfo" rows="2">${escapeHtml(biz.wholesaleInfo)}</textarea>
        </div>
        <div class="btn-row">
          <button type="submit" class="btn btn-primary">Save Business Details</button>
        </div>
      </form>
    `;

    infoCard.querySelector("#bizForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target;
      biz.name = f.name.value.trim() || "By Jumfar";
      biz.botName = f.botName.value.trim() || "By Jumfar Shopping Assistant";
      biz.phone = f.phone.value.trim();
      biz.whatsapp = f.whatsapp.value.trim();
      biz.email = f.email.value.trim();
      biz.tagline = f.tagline.value.trim();
      biz.location = f.location.value.trim();
      biz.openingHours = f.openingHours.value.trim();
      biz.deliveryInfo = f.deliveryInfo.value.trim();
      biz.paymentMethods = f.paymentMethods.value.trim();
      biz.returnPolicy = f.returnPolicy.value.trim();
      biz.wholesaleInfo = f.wholesaleInfo.value.trim();
      saveKbAndNotify("Business details saved and live in chat!");
    });

    const colorCard = document.createElement("div");
    colorCard.className = "admin-card";
    colorCard.innerHTML = `
      <h3>Website Brand Colours</h3>
      <p class="hint">Pick one of the fashion-boutique presets below or paste your exact website brand hex codes. Changes apply live immediately.</p>
      <div class="preset-grid">
        ${presets
          .map(
            (p) => `
          <button type="button" class="preset-btn${brand.presetId === p.id ? " active" : ""}" data-preset="${escapeHtml(p.id)}">
            <div class="swatches">
              <span class="swatch" style="background:${escapeHtml(p.primary)};"></span>
              <span class="swatch" style="background:${escapeHtml(p.accent)};"></span>
              <span class="swatch" style="background:${escapeHtml(p.background)};"></span>
            </div>
            <span style="font-size:12.5px;font-weight:600;">${escapeHtml(p.name)}</span>
          </button>`
          )
          .join("")}
      </div>
      <div class="color-pickers">
        ${colorFieldHtml("primary", "Primary Colour", brand.primary)}
        ${colorFieldHtml("accent", "Accent Colour", brand.accent)}
        ${colorFieldHtml("background", "Background", brand.background)}
        ${colorFieldHtml("surface", "Card Surface", brand.surface)}
      </div>
      <div class="btn-row" style="margin-top:14px;">
        <button id="saveBrandColorsBtn" type="button" class="btn btn-primary">Save Custom Brand Colours</button>
      </div>
    `;

    colorCard.querySelectorAll(".preset-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = presets.find((p) => p.id === btn.dataset.preset);
        if (!preset) return;
        state.kb.brand = {
          presetId: preset.id,
          primary: preset.primary,
          primaryDark: preset.primaryDark,
          accent: preset.accent,
          background: preset.background,
          surface: preset.surface,
          text: preset.text,
          usingPlaceholderColors: false
        };
        saveKbAndNotify(`Applied "${preset.name}" brand colours!`);
        renderAdminBusiness();
      });
    });

    ["primary", "accent", "background", "surface"].forEach((key) => {
      const picker = colorCard.querySelector(`[data-picker="${key}"]`);
      const textInput = colorCard.querySelector(`[data-hex="${key}"]`);
      picker.addEventListener("input", () => {
        textInput.value = picker.value;
        state.kb.brand[key] = picker.value;
        if (key === "primary") state.kb.brand.primaryDark = darkenHex(picker.value, 0.72);
        applyBrandTheme();
      });
      picker.addEventListener("change", () => {
        state.kb.brand.presetId = "custom";
        state.kb.brand.usingPlaceholderColors = false;
        saveJson(STORAGE_KEYS.kb, state.kb);
        syncChrome();
      });
      textInput.addEventListener("input", () => {
        if (/^#[0-9a-fA-F]{6}$/.test(textInput.value.trim())) {
          picker.value = textInput.value.trim();
          state.kb.brand[key] = picker.value;
          if (key === "primary") state.kb.brand.primaryDark = darkenHex(picker.value, 0.72);
          state.kb.brand.presetId = "custom";
          state.kb.brand.usingPlaceholderColors = false;
          applyBrandTheme();
          saveJson(STORAGE_KEYS.kb, state.kb);
          syncChrome();
        }
      });
    });

    colorCard.querySelector("#saveBrandColorsBtn").addEventListener("click", () => {
      state.kb.brand.presetId = "custom";
      state.kb.brand.usingPlaceholderColors = false;
      saveKbAndNotify("Brand colours saved!");
    });

    el.adminContainer.appendChild(infoCard);
    el.adminContainer.appendChild(colorCard);
  }

  function colorFieldHtml(key, label, value) {
    return `
      <div class="color-field">
        <label>${escapeHtml(label)}</label>
        <div class="color-input-wrap">
          <input type="color" data-picker="${key}" value="${escapeHtml(value)}" />
          <input type="text" data-hex="${key}" value="${escapeHtml(value)}" maxlength="7" />
        </div>
      </div>
    `;
  }

  function renderAdminProducts() {
    const card = document.createElement("div");
    card.className = "admin-card";
    card.innerHTML = `
      <div class="edit-row-header" style="margin-bottom:8px;">
        <div>
          <h3>Products, Prices (₦) &amp; Availability</h3>
          <p class="hint" style="margin-bottom:0;">Leave prices blank or status set to "Unconfirmed" until ready. Once updated, the chatbot quotes your exact Naira (₦) prices immediately.</p>
        </div>
        <button id="addProductBtn" type="button" class="btn btn-primary btn-sm">+ Add Product</button>
      </div>
      <div id="productEditList" class="item-list"></div>
    `;

    const list = card.querySelector("#productEditList");
    state.kb.products.forEach((p, idx) => {
      const row = document.createElement("div");
      row.className = "edit-row-card";
      row.innerHTML = `
        <div class="edit-row-header">
          <strong>${escapeHtml(p.name)}</strong>
          <div class="btn-row" style="margin:0;">
            <label class="checkbox-label">
              <input type="checkbox" data-field="isPlaceholder"${p.isPlaceholder ? " checked" : ""} />
              Placeholder
            </label>
            <button type="button" class="btn btn-danger btn-sm" data-del="${idx}">Delete</button>
          </div>
        </div>
        <div class="form-grid-2">
          <div class="field"><label>Product Name</label><input data-field="name" value="${escapeHtml(p.name)}" /></div>
          <div class="field"><label>Category</label>
            <select data-field="category">
              ${["Shoes", "Bags", "Laces", "Henna", "Fabrics", "Accessories", "Bundles"]
                .map((c) => `<option value="${c}"${p.category === c ? " selected" : ""}>${c}</option>`)
                .join("")}
            </select>
          </div>
        </div>
        <div class="field"><label>Description</label><textarea data-field="description" rows="2">${escapeHtml(p.description)}</textarea></div>
        <div class="form-grid-2">
          <div class="field"><label>Retail Price (₦ Naira, blank = unconfirmed)</label><input data-field="retailPrice" type="number" min="0" placeholder="e.g. 25000" value="${p.retailPrice === null || p.retailPrice === undefined ? "" : escapeHtml(p.retailPrice)}" /></div>
          <div class="field"><label>Wholesale Price (₦ Naira, optional)</label><input data-field="wholesalePrice" type="number" min="0" placeholder="e.g. 20000" value="${p.wholesalePrice === null || p.wholesalePrice === undefined ? "" : escapeHtml(p.wholesalePrice)}" /></div>
        </div>
        <div class="form-grid-2">
          <div class="field"><label>Availability</label>
            <select data-field="availability">
              <option value="unconfirmed"${p.availability === "unconfirmed" ? " selected" : ""}>Not yet confirmed</option>
              <option value="in_stock"${p.availability === "in_stock" ? " selected" : ""}>In Stock</option>
              <option value="limited"${p.availability === "limited" ? " selected" : ""}>Limited Stock</option>
              <option value="out_of_stock"${p.availability === "out_of_stock" ? " selected" : ""}>Out of Stock</option>
            </select>
          </div>
          <div class="field"><label>Wholesale MOQ (optional)</label><input data-field="moq" placeholder="e.g. 6 pieces" value="${escapeHtml(p.moq || "")}" /></div>
        </div>
        <div class="field"><label>Keywords (comma-separated)</label><input data-field="keywords" value="${escapeHtml((p.keywords || []).join(", "))}" /></div>
        <div class="btn-row">
          <button type="button" class="btn btn-primary btn-sm" data-save="${idx}">Save Item</button>
        </div>
      `;

      row.querySelector(`[data-save="${idx}"]`).addEventListener("click", () => {
        const retailRaw = row.querySelector('[data-field="retailPrice"]').value.trim();
        const wholesaleRaw = row.querySelector('[data-field="wholesalePrice"]').value.trim();
        p.name = row.querySelector('[data-field="name"]').value.trim() || p.name;
        p.category = row.querySelector('[data-field="category"]').value;
        p.description = row.querySelector('[data-field="description"]').value.trim();
        p.retailPrice = retailRaw === "" ? null : Number(retailRaw);
        p.wholesalePrice = wholesaleRaw === "" ? null : Number(wholesaleRaw);
        p.availability = row.querySelector('[data-field="availability"]').value;
        p.moq = row.querySelector('[data-field="moq"]').value.trim();
        p.keywords = row
          .querySelector('[data-field="keywords"]')
          .value.split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        p.isPlaceholder = row.querySelector('[data-field="isPlaceholder"]').checked;
        saveKbAndNotify(`Saved "${p.name}"!`);
        renderAdminProducts();
      });

      row.querySelector(`[data-del="${idx}"]`).addEventListener("click", () => {
        if (!confirm(`Delete "${p.name}"?`)) return;
        state.kb.products.splice(idx, 1);
        saveKbAndNotify("Product deleted.");
        renderAdminProducts();
      });

      list.appendChild(row);
    });

    card.querySelector("#addProductBtn").addEventListener("click", () => {
      state.kb.products.unshift({
        id: uid("prod"),
        name: "New Product Item",
        category: "Shoes",
        description: "Describe this product clearly for your customers.",
        retailPrice: null,
        wholesalePrice: null,
        moq: "",
        availability: "unconfirmed",
        keywords: ["new"],
        isPlaceholder: true
      });
      saveKbAndNotify("New product row added.");
      renderAdminProducts();
    });

    el.adminContainer.appendChild(card);
  }

  function renderAdminFaqs() {
    const card = document.createElement("div");
    card.className = "admin-card";
    card.innerHTML = `
      <div class="edit-row-header" style="margin-bottom:10px;">
        <div>
          <h3>Frequently Asked Questions (FAQs)</h3>
          <p class="hint" style="margin-bottom:0;">Uncheck "Placeholder" once you replace placeholder text with approved business facts. Internal [PLACEHOLDER] notes are never shown directly to customers.</p>
        </div>
        <button id="addFaqBtn" type="button" class="btn btn-primary btn-sm">+ Add FAQ</button>
      </div>
      <div class="field" style="margin-bottom:14px;">
        <input id="faqSearchInput" type="search" placeholder="Search FAQs..." value="${escapeHtml(state.faqSearch)}" />
      </div>
      <div id="faqEditList" class="item-list"></div>
    `;

    const list = card.querySelector("#faqEditList");
    const q = state.faqSearch.toLowerCase();
    const filtered = state.kb.faqs
      .map((faq, idx) => ({ faq, idx }))
      .filter(
        ({ faq }) =>
          !q ||
          faq.question.toLowerCase().includes(q) ||
          faq.answer.toLowerCase().includes(q) ||
          faq.category.toLowerCase().includes(q)
      );

    filtered.forEach(({ faq, idx }) => {
      const row = document.createElement("div");
      row.className = "edit-row-card";
      row.innerHTML = `
        <div class="edit-row-header">
          <span class="pill ${faq.isPlaceholder ? "pill-amber" : "pill-green"}">${faq.isPlaceholder ? "Placeholder (Not shown verbatim)" : "Active FAQ"}</span>
          <div class="btn-row" style="margin:0;">
            <label class="checkbox-label">
              <input type="checkbox" data-field="isPlaceholder"${faq.isPlaceholder ? " checked" : ""} />
              Placeholder
            </label>
            <button type="button" class="btn btn-danger btn-sm" data-del="${idx}">Delete</button>
          </div>
        </div>
        <div class="form-grid-2">
          <div class="field"><label>Question</label><input data-field="question" value="${escapeHtml(faq.question)}" /></div>
          <div class="field"><label>Category</label><input data-field="category" value="${escapeHtml(faq.category)}" /></div>
        </div>
        <div class="field"><label>Keywords (comma-separated)</label><input data-field="keywords" value="${escapeHtml((faq.keywords || []).join(", "))}" /></div>
        <div class="field"><label>Answer</label><textarea data-field="answer" rows="3">${escapeHtml(faq.answer)}</textarea></div>
        <div class="btn-row">
          <button type="button" class="btn btn-primary btn-sm" data-save="${idx}">Save FAQ</button>
        </div>
      `;

      row.querySelector(`[data-save="${idx}"]`).addEventListener("click", () => {
        faq.question = row.querySelector('[data-field="question"]').value.trim() || faq.question;
        faq.category = row.querySelector('[data-field="category"]').value.trim() || "General";
        faq.keywords = row
          .querySelector('[data-field="keywords"]')
          .value.split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        faq.answer = row.querySelector('[data-field="answer"]').value.trim();
        faq.isPlaceholder = row.querySelector('[data-field="isPlaceholder"]').checked;
        saveKbAndNotify("FAQ saved!");
        renderAdminFaqs();
      });

      row.querySelector(`[data-del="${idx}"]`).addEventListener("click", () => {
        if (!confirm(`Delete FAQ "${faq.question}"?`)) return;
        state.kb.faqs.splice(idx, 1);
        saveKbAndNotify("FAQ deleted.");
        renderAdminFaqs();
      });

      list.appendChild(row);
    });

    card.querySelector("#faqSearchInput").addEventListener("input", (e) => {
      state.faqSearch = e.target.value;
      const cursor = e.target.selectionStart;
      renderAdminFaqs();
      const input = el.adminContainer.querySelector("#faqSearchInput");
      if (input) {
        input.focus();
        input.setSelectionRange(cursor, cursor);
      }
    });

    card.querySelector("#addFaqBtn").addEventListener("click", () => {
      state.kb.faqs.unshift({
        id: uid("faq"),
        category: "General",
        question: "New Frequently Asked Question",
        keywords: [],
        answer: "Write your approved answer here.",
        isPlaceholder: false
      });
      state.faqSearch = "";
      saveKbAndNotify("New FAQ added.");
      renderAdminFaqs();
    });

    el.adminContainer.appendChild(card);
  }

  function renderAdminResponses() {
    const r = state.kb.responses;
    const fields = [
      { key: "welcome", label: "Welcome Message", hint: "Variables: {botName}, {businessName}" },
      { key: "fallback", label: "Fallback (Unknown Question)", hint: "Shown when the bot cannot find a confirmed answer." },
      { key: "unconfirmedInfo", label: "Unconfirmed Information Reply", hint: "Variables: {topic}, {contactHint}" },
      { key: "humanHandoff", label: "Human Handoff Message", hint: "Variables: {phone}, {emailLine}" },
      { key: "angryCustomer", label: "Angry Customer Escalation", hint: "Always apologise, acknowledge, and escalate. Variables: {phone}, {emailLine}" },
      { key: "refundDispute", label: "Refund / Dispute / Legal Escalation", hint: "Variables: {phone}, {emailLine}" },
      { key: "sensitiveDataWarning", label: "Sensitive Information Safety Warning", hint: "Shown when a user pastes card numbers, PINs, OTPs, BVN, or passwords." },
      { key: "orderPrompt", label: "Order / Booking Form Prompt", hint: "Shown before collecting details." },
      { key: "orderConfirmationQuestion", label: "Order Approval Confirmation Prompt", hint: "Variables: {name}, {requestType}" },
      { key: "orderConfirmed", label: "Order Submitted Confirmation", hint: "Variables: {requestType}, {ref}" },
      { key: "orderCancelled", label: "Order Cancelled Reply", hint: "Shown when a user cancels a draft order." }
    ];

    const card = document.createElement("div");
    card.className = "admin-card";
    card.innerHTML = `
      <h3>Chatbot Response Templates</h3>
      <p class="hint">Customize the tone and wording of key chatbot messages while keeping replies polite, respectful, and honest.</p>
      <form id="respForm" class="inline-form">
        ${fields
          .map(
            (f) => `
          <div class="field">
            <label>${escapeHtml(f.label)} <span style="font-weight:400;color:var(--text-muted);font-size:11.5px;">— ${escapeHtml(f.hint)}</span></label>
            <textarea name="${f.key}" rows="3">${escapeHtml(r[f.key] || "")}</textarea>
          </div>`
          )
          .join("")}
        <div class="btn-row">
          <button type="submit" class="btn btn-primary">Save All Chatbot Responses</button>
        </div>
      </form>
    `;

    card.querySelector("#respForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const form = e.target;
      fields.forEach((f) => {
        state.kb.responses[f.key] = form[f.key].value.trim();
      });
      saveKbAndNotify("Chatbot responses updated!");
    });

    el.adminContainer.appendChild(card);
  }

  function renderAdminRequests() {
    const card = document.createElement("div");
    card.className = "admin-card";
    card.innerHTML = `
      <div class="edit-row-header" style="margin-bottom:10px;">
        <div>
          <h3>Customer Orders, Bookings &amp; Escalations</h3>
          <p class="hint" style="margin-bottom:0;">Only orders explicitly approved by customers and human support/complaint requests appear here.</p>
        </div>
        <button id="exportCsvBtn" type="button" class="btn btn-sm"${state.requests.length ? "" : " disabled"}>Export CSV</button>
      </div>
      <div id="requestsList" class="item-list"></div>
    `;

    const list = card.querySelector("#requestsList");
    if (state.requests.length === 0) {
      list.innerHTML = `<div style="text-align:center;padding:24px;color:var(--text-muted);font-size:13.5px;">No customer requests yet. Try placing an order or clicking <strong>Speak to a human</strong> in the chat to test this inbox.</div>`;
    } else {
      state.requests.forEach((req, idx) => {
        const div = document.createElement("div");
        div.className = `req-card type-${escapeHtml(req.type)}`;
        div.innerHTML = `
          <div class="req-header">
            <div>
              <strong>${escapeHtml(req.ref)} — ${escapeHtml(req.requestType)}</strong>
              <span class="pill ${req.priority === "Urgent" || req.priority === "High" ? "pill-red" : "pill-neutral"}" style="margin-left:6px;">${escapeHtml(req.priority)}</span>
            </div>
            <div class="btn-row" style="margin:0;align-items:center;">
              <select data-status="${idx}" style="padding:5px 8px;border-radius:6px;border:1px solid var(--border-strong);font-size:12px;background:#fff;">
                ${["New", "Contacted", "Completed"]
                  .map((s) => `<option value="${s}"${req.status === s ? " selected" : ""}>${s}</option>`)
                  .join("")}
              </select>
              <button type="button" class="btn btn-danger btn-sm" data-del="${idx}">Delete</button>
            </div>
          </div>
          <div class="req-meta">${escapeHtml(formatDateShort(req.createdAt))} · <strong>${escapeHtml(req.customer.name)}</strong> · ${escapeHtml(req.customer.phone)} · ${escapeHtml(req.customer.email)}</div>
          <div style="font-size:13px;">${escapeHtml(req.details)}</div>
        `;
        div.querySelector(`[data-status="${idx}"]`).addEventListener("change", (e) => {
          req.status = e.target.value;
          saveJson(STORAGE_KEYS.requests, state.requests);
          showToast(`Updated ${req.ref} to ${req.status}`, "success");
        });
        div.querySelector(`[data-del="${idx}"]`).addEventListener("click", () => {
          state.requests.splice(idx, 1);
          saveJson(STORAGE_KEYS.requests, state.requests);
          syncChrome();
          renderAdminRequests();
        });
        list.appendChild(div);
      });
    }

    card.querySelector("#exportCsvBtn").addEventListener("click", exportRequestsCsv);
    el.adminContainer.appendChild(card);
  }

  function exportRequestsCsv() {
    const header = ["Ref", "Date", "Type", "Priority", "Status", "Name", "Phone", "Email", "Details"];
    const rows = state.requests.map((r) => [
      r.ref,
      r.createdAt,
      r.requestType,
      r.priority,
      r.status,
      r.customer.name,
      r.customer.phone,
      r.customer.email,
      r.details
    ]);
    const csv = [header, ...rows]
      .map((line) => line.map((cell) => `"${String(cell || "").replace(/"/g, '""')}"`).join(","))
      .join("\r\n");
    downloadFile(csv, "by-jumfar-requests.csv", "text/csv;charset=utf-8");
  }

  function renderAdminTests() {
    const card = document.createElement("div");
    card.className = "admin-card";
    card.innerHTML = `
      <div class="edit-row-header" style="margin-bottom:10px;">
        <div>
          <h3>Automated Chatbot Test Lab (20 Realistic Customer Questions)</h3>
          <p class="hint" style="margin-bottom:0;">Verifies that the chatbot obeys all rules against your <strong>live</strong> knowledge base — no invented prices, no placeholder leaks, redacts sensitive data, escalates angry/refund/legal messages, and forwards unknown questions to WhatsApp or Gmail.</p>
        </div>
        <button id="runTestsBtn" type="button" class="btn btn-primary">Run All 20 Tests</button>
      </div>
      <div id="testReportArea"></div>
    `;

    const area = card.querySelector("#testReportArea");

    function paintReport(report) {
      area.innerHTML = `
        <div class="test-summary">
          <div class="stat-box"><div class="stat-num">${report.total}</div><div class="stat-label">Total Tests</div></div>
          <div class="stat-box"><div class="stat-num" style="color:var(--success);">${report.passed}</div><div class="stat-label">Passed</div></div>
          <div class="stat-box"><div class="stat-num" style="color:${report.failed ? "var(--danger)" : "var(--text-muted)"};">${report.failed}</div><div class="stat-label">Failed</div></div>
        </div>
        <div class="item-list">
          ${report.results
            .map(
              (r) => `
            <div class="test-result-card ${r.passed ? "pass" : "fail"}">
              <div class="edit-row-header">
                <span class="test-q">${escapeHtml(r.id)}: ${escapeHtml(r.label)}</span>
                <span class="pill ${r.passed ? "pill-green" : "pill-red"}">${r.passed ? "PASS" : "FAIL"} · intent: ${escapeHtml(r.intent)}</span>
              </div>
              <div style="font-size:12.5px;color:var(--text-muted);"><strong>Customer:</strong> "${escapeHtml(r.input)}"</div>
              <div class="test-reply">${escapeHtml(r.reply)}</div>
              <div class="test-checks">
                ${r.checks.map((c) => `<span class="pill ${c.pass ? "pill-green" : "pill-red"}">${c.pass ? "✓" : "✗"} ${escapeHtml(c.label)}</span>`).join("")}
              </div>
            </div>`
            )
            .join("")}
        </div>
      `;
    }

    if (state.lastTestReport) paintReport(state.lastTestReport);

    card.querySelector("#runTestsBtn").addEventListener("click", () => {
      state.lastTestReport = Tests.runTests(Engine, state.kb);
      paintReport(state.lastTestReport);
      showToast(
        `Tests complete: ${state.lastTestReport.passed}/${state.lastTestReport.total} passed`,
        state.lastTestReport.failed === 0 ? "success" : "error"
      );
    });

    el.adminContainer.appendChild(card);
  }

  /* ---------------- Export / Import / Reset ---------------- */

  function downloadFile(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  /* ---------------- Event Binding & Init ---------------- */

  function bindEvents() {
    el.chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      handleUserMessage(el.chatInput.value);
    });

    el.chatInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleUserMessage(el.chatInput.value);
      }
    });

    el.chatInput.addEventListener("input", autoResizeInput);

    el.humanTopBtn.addEventListener("click", triggerHumanHandoff);
    el.humanSidebarBtn.addEventListener("click", triggerHumanHandoff);
    el.newChatBtn.addEventListener("click", createNewConversation);

    el.toggleAdminBtn.addEventListener("click", () => {
      switchView(state.activeView === "chat" ? "admin" : "chat");
    });

    el.bannerAdminBtn.addEventListener("click", () => {
      state.adminTab = "business";
      switchView("admin");
    });

    el.mobileMenuBtn.addEventListener("click", openMobileSidebar);
    el.sidebarBackdrop.addEventListener("click", closeMobileSidebar);

    document.querySelectorAll(".admin-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        state.adminTab = tab.dataset.tab;
        renderAdmin();
      });
    });

    el.exportJsonBtn.addEventListener("click", () => {
      downloadFile(JSON.stringify(state.kb, null, 2), "by-jumfar-knowledge-base.json", "application/json");
      showToast("Knowledge base backup exported.", "success");
    });

    el.importJsonInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed.business || !Array.isArray(parsed.products) || !Array.isArray(parsed.faqs)) {
            throw new Error("Invalid backup structure");
          }
          state.kb = parsed;
          saveKbAndNotify("Knowledge base imported successfully!");
          renderQuickReplies();
          renderAdmin();
        } catch (_) {
          showToast("Invalid JSON backup file. Please export a valid backup first.", "error");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });

    el.resetDefaultsBtn.addEventListener("click", () => {
      if (!confirm("Reset all business settings, products, FAQs, and responses back to default placeholders?")) return;
      state.kb = clone(window.JUMFAR_DEFAULT_DATA);
      saveKbAndNotify("Reset to default placeholders.");
      renderQuickReplies();
      renderAdmin();
    });
  }

  function init() {
    ensureInitialConversation();
    syncChrome();
    renderHistory();
    renderQuickReplies();
    renderMessages();
    bindEvents();
  }

  init();
})();
