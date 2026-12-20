/**
 * By Jumfar — Strict Knowledge-Base Customer Service Chatbot Engine
 * -----------------------------------------------------------------
 * Guarantees:
 * 1. ONLY answers using the supplied `kb` (business, products, faqs, responses).
 * 2. NEVER invents prices, stock availability, policies, delivery times, or order details.
 * 3. Never displays internal "[PLACEHOLDER: ...]" notes directly to customers.
 * 4. Detects & redacts sensitive data (card numbers, PINs, passwords, OTPs, CVVs, BVN/NIN).
 * 5. Apologises & escalates angry customers, refunds, disputes, legal matters, and urgent complaints.
 * 6. Uses Nigerian English and Nigerian Naira (₦) formatting where relevant.
 */
(function (global) {
  "use strict";

  const STOPWORDS = new Set([
    "a", "an", "the", "is", "are", "was", "were", "am", "be", "been", "being",
    "do", "does", "did", "have", "has", "had", "can", "could", "will", "would",
    "shall", "should", "may", "might", "must", "to", "of", "in", "for", "on",
    "with", "at", "by", "from", "as", "into", "about", "like", "through", "after",
    "over", "between", "out", "against", "during", "without", "before", "under",
    "around", "among", "and", "or", "but", "if", "because", "while", "what",
    "which", "who", "whom", "this", "that", "these", "those", "it", "its", "my",
    "your", "our", "their", "me", "you", "us", "them", "i", "we", "they", "please",
    "abeg", "una", "dey", "kindly", "tell", "know", "want", "need", "get", "give",
    "just", "really", "very", "also", "any", "some", "there", "here"
  ]);

  function normalizeText(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[’']/g, "'")
      .replace(/[^a-z0-9₦\s-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function tokenize(str) {
    return normalizeText(str)
      .split(/[\s-]+/)
      .filter((t) => t.length >= 2 && !STOPWORDS.has(t));
  }

  function formatNaira(value) {
    if (value === null || value === undefined || value === "") return null;
    const num = Number(String(value).replace(/[,₦\s]/g, ""));
    if (!Number.isFinite(num) || num < 0) {
      return String(value).trim() || null;
    }
    try {
      return "₦" + num.toLocaleString("en-NG");
    } catch (_) {
      return "₦" + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }
  }

  function isPlaceholderValue(val) {
    if (val === null || val === undefined) return true;
    const s = String(val).trim();
    if (!s) return true;
    return /\[placeholder\b|\[add\b|\[your\b|\[days and times\]|\[city\/country\]|\[colours\]/i.test(s);
  }

  function availabilityLabel(status) {
    switch (status) {
      case "in_stock":
        return { label: "In Stock", tone: "green", confirmed: true };
      case "limited":
        return { label: "Limited Stock", tone: "amber", confirmed: true };
      case "out_of_stock":
        return { label: "Out of Stock", tone: "red", confirmed: true };
      default:
        return { label: "Availability not yet confirmed", tone: "neutral", confirmed: false };
    }
  }

  function normalizeWhatsAppNumber(phone) {
    const digits = String(phone || "").replace(/\D/g, "");
    if (!digits) return "";
    if (digits.startsWith("234") && digits.length >= 13) return digits;
    if (digits.startsWith("0") && digits.length === 11) return "234" + digits.slice(1);
    return digits;
  }

  function buildForwardLinks(kb, subject, body) {
    const vars = buildContactVars(kb);
    const waDigits = normalizeWhatsAppNumber(vars.whatsapp || vars.phone);
    const email = vars.email || "";
    const safeSubject = String(subject || "By Jumfar Customer Inquiry").trim();
    const safeBody = String(body || "").trim();

    const waText = safeSubject ? `${safeSubject}\n\n${safeBody}` : safeBody;
    return {
      whatsappNumber: vars.whatsapp || vars.phone,
      email,
      whatsappUrl: waDigits
        ? `https://wa.me/${waDigits}?text=${encodeURIComponent(waText)}`
        : "",
      gmailUrl: email
        ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent(safeSubject)}&body=${encodeURIComponent(safeBody)}`
        : "",
      mailtoUrl: email
        ? `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(safeSubject)}&body=${encodeURIComponent(safeBody)}`
        : ""
    };
  }

  function buildForwardAction(topic, questionText) {
    return {
      type: "forward_to_support",
      topic: topic || "Unanswered Customer Question",
      question: String(questionText || "").trim()
    };
  }

  function fillTemplate(template, vars) {
    return String(template || "").replace(/\{(\w+)\}/g, function (_, key) {
      return Object.prototype.hasOwnProperty.call(vars, key) ? vars[key] : "";
    });
  }

  function buildContactVars(kb) {
    const biz = kb.business || {};
    const phone = biz.phone && !isPlaceholderValue(biz.phone) ? biz.phone.trim() : "08167144480";
    const whatsapp = biz.whatsapp && !isPlaceholderValue(biz.whatsapp) ? biz.whatsapp.trim() : phone;
    const hasEmail = biz.email && !isPlaceholderValue(biz.email);
    return {
      botName: biz.botName && !isPlaceholderValue(biz.botName) ? biz.botName.trim() : "By Jumfar Shopping Assistant",
      businessName: biz.name || "By Jumfar",
      phone,
      whatsapp,
      email: hasEmail ? biz.email.trim() : "",
      emailLine: hasEmail ? `, or email **${biz.email.trim()}**` : "",
      contactHint: phone ? ` on **${phone}**` : ""
    };
  }

  /**
   * Detect sensitive financial or authentication data.
   * Carefully avoids falsely flagging normal Nigerian phone numbers (e.g., 08167144480 or +2348167144480).
   */
  function detectSensitiveData(rawText) {
    const text = String(rawText || "");
    if (!text.trim()) return { detected: false, reasons: [], redactedText: text };

    const reasons = [];
    let redacted = text;

    // 1. Explicit password / passcode / PIN / OTP / CVV / BVN / NIN labels with values
    const labeledPatterns = [
      { label: "password", re: /\b(password|passcode|login\s*details|bank\s*login)\s*(is|:|=)\s*([^\s,]{2,})/gi },
      { label: "PIN", re: /\b(atm\s*pin|card\s*pin|transfer\s*pin|my\s*pin|pin)\s*(is|:|=)\s*([0-9a-zA-Z*]{3,8})/gi },
      { label: "OTP", re: /\b(otp|one[\s-]?time\s*password|verification\s*code)\s*(is|:|=)?\s*(\d{4,8})/gi },
      { label: "CVV", re: /\b(cvv|cvc|security\s*code)\s*(is|:|=)?\s*(\d{3,4})/gi },
      { label: "BVN/NIN", re: /\b(bvn|nin)\s*(is|:|=)?\s*(\d{10,12})/gi }
    ];

    for (const item of labeledPatterns) {
      if (item.re.test(text)) {
        reasons.push(item.label);
        item.re.lastIndex = 0;
        redacted = redacted.replace(item.re, function (_, key, sep) {
          return key + (sep ? " " + sep + " " : " ") + "[REDACTED]";
        });
      }
    }

    // 2. Payment card numbers (13 to 19 contiguous/grouped digits, ignoring +234 / 08x phone numbers)
    const digitGroups = text.match(/(?:\+?\d[\d\s-]{11,22}\d)/g) || [];
    for (const grp of digitGroups) {
      const digitsOnly = grp.replace(/\D/g, "");
      const looksLikeNgPhone =
        (digitsOnly.length === 11 && /^0[789][01]/.test(digitsOnly)) ||
        (digitsOnly.length === 13 && /^234[789][01]/.test(digitsOnly));
      if (!looksLikeNgPhone && digitsOnly.length >= 13 && digitsOnly.length <= 19) {
        if (!reasons.includes("card number")) reasons.push("card number");
        redacted = redacted.split(grp).join("[REDACTED CARD NUMBER]");
      }
    }

    // 3. Bare 4-digit PIN phrasing without separator, e.g., "pin 1234"
    if (!reasons.includes("PIN") && /\b(pin)\s+(\d{4,6})\b/i.test(text)) {
      reasons.push("PIN");
      redacted = redacted.replace(/\b(pin)\s+(\d{4,6})\b/gi, "$1 [REDACTED]");
    }

    return {
      detected: reasons.length > 0,
      reasons,
      redactedText: redacted
    };
  }

  function hasPhrase(normText, phrases) {
    return phrases.some((p) => {
      const np = normalizeText(p);
      if (!np) return false;
      const escaped = np.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp("(^|\\s)" + escaped + "(\\s|$)").test(normText);
    });
  }

  function detectDisputeOrLegal(normText) {
    const disputePhrases = [
      "refund", "my money back", "money back", "chargeback", "debited twice",
      "double charge", "double debit", "charged twice", "payment dispute",
      "dispute", "failed transfer", "transfer failed", "sent money",
      "i paid and", "paid but", "never received my order", "did not receive my order",
      "didn't receive my order", "missing order", "wrong order delivered",
      "damaged item", "item arrived damaged", "urgent complaint", "formal complaint",
      "lawyer", "legal", "legal action", "sue", "lawsuit", "court", "police",
      "efcc", "fccpc", "consumer protection", "report this", "report you",
      "return this broken", "want to return my order", "faulty item"
    ];
    return hasPhrase(normText, disputePhrases);
  }

  function detectAngryCustomer(rawText, normText) {
    const angryPhrases = [
      "angry", "furious", "annoyed", "irritated", "frustrated", "fed up",
      "disappointed", "unacceptable", "terrible", "horrible", "worst",
      "rubbish", "nonsense", "useless", "stupid", "ridiculous", "pathetic",
      "disgusting", "scam", "scammer", "scammers", "fraud", "fraudster",
      "cheat", "cheated", "thief", "thieves", "fake", "liar", "lying",
      "bad service", "very bad", "poor service", "awful", "sick of",
      "waste of money", "waste of time", "never buy", "shame on",
      "bloody", "foolish", "crazy service", "what kind of service"
    ];
    if (hasPhrase(normText, angryPhrases)) return true;

    const letters = rawText.replace(/[^a-zA-Z]/g, "");
    const upper = rawText.replace(/[^A-Z]/g, "");
    const hasShouting =
      letters.length >= 12 &&
      upper.length / letters.length > 0.72 &&
      (/[!?]{2,}/.test(rawText) || /\b(NO|NOT|NEVER|STOP|WHERE|WHY|BAD|WORST|FIX|NOW)\b/.test(rawText));
    return hasShouting;
  }

  function detectHumanRequest(rawText, normText) {
    if (rawText === "__HUMAN_HANDOFF__") return true;
    const phrases = [
      "speak to a human", "talk to a human", "speak with a human", "talk with a human",
      "human agent", "human support", "real person", "live agent", "live person",
      "speak to someone", "talk to someone", "talk to agent", "speak to agent",
      "customer care", "customer service", "support agent", "representative",
      "call me", "manager", "owner", "speak with staff", "talk to staff",
      "human", "agent please"
    ];
    return hasPhrase(normText, phrases);
  }

  function matchProducts(normText, tokens, products) {
    const matches = [];
    for (const prod of products || []) {
      let score = 0;
      const catNorm = normalizeText(prod.category);
      const nameNorm = normalizeText(prod.name);

      if (catNorm && hasPhrase(normText, [catNorm, catNorm.replace(/s$/, "")])) {
        score += 6;
      }
      if (nameNorm && hasPhrase(normText, [nameNorm])) {
        score += 8;
      }
      for (const kw of prod.keywords || []) {
        const kwNorm = normalizeText(kw);
        if (!kwNorm) continue;
        if (kwNorm.includes(" ")) {
          if (hasPhrase(normText, [kwNorm])) score += 7;
        } else if (tokens.includes(kwNorm) || hasPhrase(normText, [kwNorm])) {
          score += 5;
        }
      }
      if (score > 0) matches.push({ product: prod, score });
    }
    return matches.sort((a, b) => b.score - a.score).map((m) => m.product);
  }

  function buildProductSummaryLine(prod, kb) {
    const avail = availabilityLabel(prod.availability);
    const retail = formatNaira(prod.retailPrice);
    const wholesale = formatNaira(prod.wholesalePrice);
    const parts = [];

    if (retail) parts.push(`Retail: **${retail}**`);
    if (wholesale) parts.push(`Wholesale: **${wholesale}**` + (prod.moq ? ` (MOQ: ${prod.moq})` : ""));
    if (!retail && !wholesale) parts.push("Price: *not yet confirmed*");
    parts.push(`Status: *${avail.label}*`);

    return `• **${prod.name}** — ${parts.join(" • ")}`;
  }

  function detectPriceOrAvailabilityIntent(normText) {
    return hasPhrase(normText, [
      "how much", "price", "prices", "pricing", "cost", "costs", "rate",
      "amount", "naira", "₦", "budget", "cheap", "affordable", "expensive",
      "discount", "promo", "available", "availability", "in stock",
      "out of stock", "do you have", "still have", "got any", "sell", "how much is"
    ]);
  }

  function detectSpecificPriceAsk(normText) {
    return hasPhrase(normText, [
      "how much", "price", "prices", "pricing", "cost", "costs", "rate",
      "naira", "₦", "discount", "promo", "quote", "quotation",
      "available", "availability", "in stock", "out of stock", "still have"
    ]);
  }

  function detectActiveOrderOrBookingIntent(normText) {
    // Exclude pure policy questions like "Can I book a consultation?" when phrased only as FAQ
    const isPolicyQuestion = /^(can i|do you|how do i|is it possible|what is|where)/.test(normText) &&
      !hasPhrase(normText, ["i want to", "i would like to", "i'd like to", "please book", "take my order", "place an order"]);

    if (isPolicyQuestion) return null;

    if (hasPhrase(normText, ["book an appointment", "book a consultation", "book appointment", "schedule a visit", "schedule consultation", "make an appointment", "book fitting", "appointment for", "book me"])) {
      return "Booking / Appointment";
    }
    if (hasPhrase(normText, ["wholesale order", "bulk order", "order bulk", "buy in bulk", "buy wholesale", "supply me", "want wholesale"])) {
      return "Wholesale Order Inquiry";
    }
    if (hasPhrase(normText, [
      "place an order", "place order", "i want to order", "want to order",
      "i'd like to order", "i would like to order", "take my order", "make an order",
      "i want to buy", "would like to buy", "i'd like to buy", "order now", "start an order",
      "buy now", "order shoes", "order bags", "order lace", "order laces", "order henna", "order fabric"
    ])) {
      return "Retail Order Request";
    }
    return null;
  }

  function matchFaq(normText, tokens, faqs) {
    let best = null;
    for (const faq of faqs || []) {
      let score = 0;
      const qTokens = tokenize(faq.question);

      for (const kw of faq.keywords || []) {
        const kwNorm = normalizeText(kw);
        if (!kwNorm) continue;
        if (kwNorm.includes(" ")) {
          if (hasPhrase(normText, [kwNorm])) score += 8;
        } else if (tokens.includes(kwNorm) || hasPhrase(normText, [kwNorm])) {
          score += 4;
        }
      }

      for (const qt of qTokens) {
        if (tokens.includes(qt)) score += 2.5;
      }

      const normQ = normalizeText(faq.question);
      if (normQ && (normText === normQ || normQ.includes(normText) && normText.length >= 10)) {
        score += 10;
      }

      if (!best || score > best.score) {
        best = { faq, score };
      }
    }
    return best && best.score >= 4 ? best : null;
  }

  function unconfirmedReply(kb, topic) {
    const vars = buildContactVars(kb);
    return fillTemplate(kb.responses.unconfirmedInfo, {
      topic,
      contactHint: vars.contactHint
    });
  }

  function processMessage(rawMessage, kb) {
    const input = String(rawMessage || "").trim();
    const vars = buildContactVars(kb);

    if (!input) {
      return {
        intent: "empty",
        text: "Please type a question or tap one of the quick-reply buttons below so I can assist you.",
        redactedUserText: "",
        alertLevel: "normal",
        requiresHuman: false,
        action: null,
        suggestions: ["What products do you sell?", "How much are your products?", "Place an order", "Speak to a human"]
      };
    }

    // 1. Sensitive data protection (cards, PIN, password, OTP, CVV, BVN/NIN)
    const sensitive = detectSensitiveData(input);
    if (sensitive.detected) {
      return {
        intent: "sensitive_data",
        text: fillTemplate(kb.responses.sensitiveDataWarning, vars),
        redactedUserText: sensitive.redactedText,
        alertLevel: "warning",
        requiresHuman: false,
        sensitiveReasons: sensitive.reasons,
        badge: "Safety Notice",
        action: null,
        suggestions: ["Delivery & payment", "Speak to a human"]
      };
    }

    const norm = normalizeText(input);
    const tokens = tokenize(input);

    // 2. Explicit Human Handoff
    if (detectHumanRequest(input, norm)) {
      return {
        intent: "human_handoff",
        text: fillTemplate(kb.responses.humanHandoff, vars),
        redactedUserText: input,
        alertLevel: "normal",
        requiresHuman: true,
        badge: "Human Support",
        action: {
          type: "show_human_form",
          reason: "Customer requested human support",
          priority: "Normal"
        },
        suggestions: []
      };
    }

    // 2b. Calm Return & Refund Policy question -> answer policy status politely + gentle human handoff (not an urgent alarm)
    if (
      hasPhrase(norm, ["return and refund policy", "refund policy", "returns and refunds", "return policy", "exchange policy", "can i return", "can i exchange", "size change", "swap"]) &&
      !hasPhrase(norm, ["i want a refund", "give me a refund", "need a refund", "money back", "debited", "failed transfer", "wrong item", "damaged", "broken", "scam", "lawyer", "court", "fccpc", "report you"])
    ) {
      const asksRefundToo = hasPhrase(norm, ["refund", "refunds"]);
      const retVal = !isPlaceholderValue(kb.business.returnPolicy) ? kb.business.returnPolicy.trim() : null;
      const retFaq = (kb.faqs || []).find((f) => f.id === "faq-returns" && !f.isPlaceholder && !isPlaceholderValue(f.answer));
      const finalRet = retVal || (retFaq ? retFaq.answer : null);
      const policyLine = finalRet
        ? finalRet
        : unconfirmedReply(kb, "return and exchange policy");

      return {
        intent: asksRefundToo ? "return_refund_policy_handoff" : (finalRet ? "return_policy" : "return_policy_unconfirmed"),
        text: asksRefundToo
          ? `${policyLine}\n\nBecause refund requests are always handled directly by our team (without automated promises), I have opened the human support option below so an agent can assist you personally.`
          : `${policyLine}\n\n*For any refund request, wrong item, or complaint, please tap **Speak to a human** so our team can handle it directly.*`,
        redactedUserText: input,
        alertLevel: "normal",
        requiresHuman: asksRefundToo,
        badge: asksRefundToo ? "Human Support" : "",
        action: asksRefundToo
          ? { type: "show_human_form", reason: "Refund policy / request assistance", priority: "Normal" }
          : null,
        suggestions: asksRefundToo ? [] : ["Speak to a human", "What products do you sell?"]
      };
    }

    // 3. Refunds, Payment Disputes, Legal Matters & Urgent Complaints -> Always escalate
    if (detectDisputeOrLegal(norm)) {
      return {
        intent: "refund_dispute_escalation",
        text: fillTemplate(kb.responses.refundDispute, vars),
        redactedUserText: input,
        alertLevel: "danger",
        requiresHuman: true,
        badge: "Escalated to Human",
        action: {
          type: "show_human_form",
          reason: "Refund / Payment Dispute / Legal / Urgent Complaint",
          priority: "Urgent"
        },
        suggestions: []
      };
    }

    // 4. Angry / Frustrated Customer -> Apologise politely, acknowledge, escalate
    if (detectAngryCustomer(input, norm)) {
      return {
        intent: "angry_customer_escalation",
        text: fillTemplate(kb.responses.angryCustomer, vars),
        redactedUserText: input,
        alertLevel: "danger",
        requiresHuman: true,
        badge: "Escalated to Human",
        action: {
          type: "show_human_form",
          reason: "Dissatisfied / Angry Customer",
          priority: "High"
        },
        suggestions: []
      };
    }

    // 5. Greetings / Gratitude / Goodbye / Bot Identity
    if (hasPhrase(norm, ["thank you", "thanks", "thank u", "god bless", "well done", "appreciate", "ese", "nagode", "daalu"])) {
      return {
        intent: "thanks",
        text: `You are very welcome! Thank you for reaching out to **${vars.businessName}**. Is there anything else I can assist you with today?`,
        redactedUserText: input,
        alertLevel: "normal",
        requiresHuman: false,
        action: null,
        suggestions: ["Products we sell", "Place an order", "Speak to a human"]
      };
    }

    if (hasPhrase(norm, ["bye", "goodbye", "good night", "see you", "that is all", "that's all", "no thanks", "nothing else"])) {
      return {
        intent: "goodbye",
        text: `Thank you for chatting with **${vars.businessName}**! Have a wonderful day ahead. Remember, you can always reach us on **${vars.phone}** whenever you need help.`,
        redactedUserText: input,
        alertLevel: "normal",
        requiresHuman: false,
        action: null,
        suggestions: ["Start a new question", "Speak to a human"]
      };
    }

    const hasQuestionOrTopicAfterGreeting = hasPhrase(norm, [
      "what", "how", "where", "when", "which", "sell", "products", "product",
      "price", "prices", "cost", "order", "buy", "book", "appointment",
      "deliver", "delivery", "shipping", "pay", "payment", "transfer",
      "return", "exchange", "location", "address", "shop", "store", "open",
      "hours", "wholesale", "bulk", "contact", "phone", "whatsapp", "email",
      "shoe", "shoes", "bag", "bags", "lace", "laces", "henna", "fabric", "fabrics"
    ]);
    if (
      /^(hi|hello|hey|good morning|good afternoon|good evening|good day|salam|salaam|assalamu alaikum|how far|greetings|welcome|start)\b/.test(norm) &&
      tokens.length <= 4 &&
      !hasQuestionOrTopicAfterGreeting &&
      !detectSpecificPriceAsk(norm) &&
      !detectActiveOrderOrBookingIntent(norm)
    ) {
      return {
        intent: "greeting",
        text: `Good day! You are warmly welcome to **${vars.businessName}**. I am **${vars.botName}**. How may I assist you today — products, prices, orders, wholesale inquiries, delivery details, or speaking with our team?`,
        redactedUserText: input,
        alertLevel: "normal",
        requiresHuman: false,
        action: null,
        suggestions: ["What products do you sell?", "Prices & availability", "Place an order", "Wholesale / bulk"]
      };
    }

    if (hasPhrase(norm, ["who are you", "your name", "are you a bot", "are you ai", "are you human", "are you real"])) {
      return {
        intent: "bot_identity",
        text: `I am **${vars.botName}**, the virtual customer service assistant for **${vars.businessName}**. I can help with our product categories, confirmed prices, FAQs, order requests, and store details. If you prefer to speak with a real person, just tap **Speak to a human** anytime.`,
        redactedUserText: input,
        alertLevel: "normal",
        requiresHuman: false,
        action: null,
        suggestions: ["What products do you sell?", "Speak to a human"]
      };
    }

    // 6. Active Order / Wholesale Order / Booking Request -> Show form, then require confirmation
    const orderType = detectActiveOrderOrBookingIntent(norm);
    if (orderType) {
      const matchedProds = matchProducts(norm, tokens, kb.products);
      const itemHint = matchedProds.length ? matchedProds.map((p) => p.name).join(", ") : "";
      return {
        intent: "order_booking_start",
        text: fillTemplate(kb.responses.orderPrompt, vars),
        redactedUserText: input,
        alertLevel: "normal",
        requiresHuman: false,
        badge: orderType,
        action: {
          type: "show_order_form",
          requestType: orderType,
          itemHint
        },
        suggestions: []
      };
    }

    // 7. Store Location & Opening Hours (uses live business settings!)
    const asksLocation = hasPhrase(norm, ["where", "location", "address", "shop", "store", "office", "located", "city", "state", "direction", "come to your shop", "visit your shop"]);
    const asksHours = hasPhrase(norm, ["open", "opening", "close", "closing", "hours", "working hours", "business hours", "what time", "days", "weekend", "sunday", "saturday"]);
    if (asksLocation || asksHours) {
      const loc = !isPlaceholderValue(kb.business.location) ? kb.business.location.trim() : null;
      const hrs = !isPlaceholderValue(kb.business.openingHours) ? kb.business.openingHours.trim() : null;

      if (loc && hrs) {
        return {
          intent: "location_hours",
          text: `Here are **${vars.businessName}**'s current details:\n\n• **Location:** ${loc}\n• **Opening Hours:** ${hrs}\n• **Phone / WhatsApp:** ${vars.phone}${vars.email ? `\n• **Email:** ${vars.email}` : ""}`,
          redactedUserText: input,
          alertLevel: "normal",
          requiresHuman: false,
          action: null,
          suggestions: ["Place an order", "What products do you sell?", "Speak to a human"]
        };
      }

      const lines = [];
      if (loc) lines.push(`• **Location:** ${loc}`);
      else lines.push("• **Location:** *Not yet confirmed in our system.*");

      if (hrs) lines.push(`• **Opening Hours:** ${hrs}`);
      else lines.push("• **Opening Hours:** *Not yet confirmed in our system.*");

      lines.push(`• **Phone / WhatsApp:** ${vars.phone}`);
      if (vars.email) lines.push(`• **Email:** ${vars.email}`);

      return {
        intent: "location_hours_unconfirmed",
        text: `Here is what I currently have confirmed for **${vars.businessName}**:\n\n${lines.join("\n")}\n\nI don't want to guess any missing details. Please forward your question on WhatsApp/Gmail below or tap **Speak to a human** to confirm directly.`,
        redactedUserText: input,
        alertLevel: "normal",
        requiresHuman: false,
        action: buildForwardAction("Location / Opening Hours Inquiry", input),
        suggestions: ["Speak to a human", "What products do you sell?"]
      };
    }

    // 8. Contact details request
    if (hasPhrase(norm, ["phone number", "contact", "whatsapp", "email", "how to reach", "reach you", "your number", "call you"])) {
      const emailPart = vars.email ? `\n• **Email:** ${vars.email}` : `\n• **Email:** *Not yet added to our profile.*`;
      return {
        intent: "contact_info",
        text: `You can reach **${vars.businessName}** directly using:\n\n• **Phone / WhatsApp:** ${vars.phone}${emailPart}\n\nYou can also tap **Speak to a human** to leave your name, phone number, and email for a callback.`,
        redactedUserText: input,
        alertLevel: "normal",
        requiresHuman: false,
        action: null,
        suggestions: ["Speak to a human", "Place an order"]
      };
    }

    // 9. Delivery & Payment info (strict: never invent fees, days, or account numbers)
    const asksDelivery = hasPhrase(norm, ["delivery", "deliver", "shipping", "dispatch", "rider", "waybill", "park", "nationwide", "lagos", "abuja", "kano", "kaduna", "ibadan", "port harcourt", "how long", "delivery fee"]);
    const asksPayment = hasPhrase(norm, ["payment", "pay", "bank transfer", "transfer", "pos", "cash", "pay on delivery", "pod", "account number", "account details", "how do i pay"]);

    if (asksDelivery || asksPayment) {
      const deliveryVal = !isPlaceholderValue(kb.business.deliveryInfo) ? kb.business.deliveryInfo.trim() : null;
      const paymentVal = !isPlaceholderValue(kb.business.paymentMethods) ? kb.business.paymentMethods.trim() : null;
      const delFaq = (kb.faqs || []).find((f) => f.id === "faq-delivery" && !f.isPlaceholder && !isPlaceholderValue(f.answer));
      const payFaq = (kb.faqs || []).find((f) => f.id === "faq-payment" && !f.isPlaceholder && !isPlaceholderValue(f.answer));

      const finalDelivery = deliveryVal || (delFaq ? delFaq.answer : null);
      const finalPayment = paymentVal || (payFaq ? payFaq.answer : null);

      const parts = [];
      let hasMissing = false;

      if (asksDelivery) {
        if (finalDelivery) parts.push(`**Delivery:** ${finalDelivery}`);
        else {
          hasMissing = true;
          parts.push(`**Delivery:** ${unconfirmedReply(kb, "delivery areas, timelines, or delivery fees (in ₦)")}`);
        }
      }
      if (asksPayment) {
        if (finalPayment) parts.push(`**Payment Methods:** ${finalPayment}`);
        else {
          hasMissing = true;
          parts.push(`**Payment Methods:** ${unconfirmedReply(kb, "approved payment methods")}`);
        }
        parts.push("*(For your safety, never share passwords, PINs, OTPs, CVVs, or card numbers in this chat.)*");
      }

      return {
        intent: hasMissing ? "delivery_payment_unconfirmed" : "delivery_payment",
        text: parts.join("\n\n"),
        redactedUserText: input,
        alertLevel: "normal",
        requiresHuman: false,
        action: hasMissing ? buildForwardAction("Delivery / Payment Question", input) : null,
        suggestions: ["Place an order", "Speak to a human", "What products do you sell?"]
      };
    }

    // 10. General Return/Exchange Policy (non-refund/non-dispute)
    if (hasPhrase(norm, ["return policy", "exchange policy", "can i return", "can i exchange", "size change", "swap"])) {
      const retVal = !isPlaceholderValue(kb.business.returnPolicy) ? kb.business.returnPolicy.trim() : null;
      const retFaq = (kb.faqs || []).find((f) => f.id === "faq-returns" && !f.isPlaceholder && !isPlaceholderValue(f.answer));
      const finalRet = retVal || (retFaq ? retFaq.answer : null);
      const text = finalRet
        ? `${finalRet}\n\n*Please note: if you need help with an actual refund, wrong item, or complaint, tap **Speak to a human** so our team can assist you directly.*`
        : `${unconfirmedReply(kb, "return and exchange policy")}\n\n*For any refund request or complaint, our human support team handles those directly.*`;

      return {
        intent: finalRet ? "return_policy" : "return_policy_unconfirmed",
        text,
        redactedUserText: input,
        alertLevel: "normal",
        requiresHuman: false,
        action: finalRet ? null : buildForwardAction("Return / Exchange Policy Question", input),
        suggestions: ["Speak to a human", "What products do you sell?"]
      };
    }

    // 11. Product-specific or general price/availability lookup
    const matchedProducts = matchProducts(norm, tokens, kb.products);
    const wantsPrices = detectSpecificPriceAsk(norm);

    if (wantsPrices && matchedProducts.length > 0) {
      const allUnconfirmed = matchedProducts.every((p) => !formatNaira(p.retailPrice) && !formatNaira(p.wholesalePrice) && !availabilityLabel(p.availability).confirmed);
      const lines = matchedProducts.map((p) => buildProductSummaryLine(p, kb)).join("\n");
      const tail = allUnconfirmed
        ? `\n\nI don't have confirmed prices or live stock counts for ${matchedProducts.length === 1 ? "this item" : "these items"} yet, so I won't guess. Please tap **Speak to a human** or call/WhatsApp **${vars.phone}** for exact pricing in Nigerian Naira (₦) and current availability.`
        : `\n\nWould you like to place an order request or ask about wholesale quantities?`;

      return {
        intent: allUnconfirmed ? "price_unconfirmed" : "product_price",
        text: `Here is the current information I have for you:\n\n${lines}${tail}`,
        redactedUserText: input,
        alertLevel: "normal",
        requiresHuman: false,
        products: matchedProducts,
        action: allUnconfirmed ? buildForwardAction("Price & Availability Inquiry", input) : null,
        suggestions: ["Place an order", "Wholesale / bulk", "Speak to a human"]
      };
    }

    if (wantsPrices && matchedProducts.length === 0) {
      const allProducts = kb.products || [];
      const anyConfirmed = allProducts.some((p) => formatNaira(p.retailPrice) || formatNaira(p.wholesalePrice));
      const lines = allProducts.map((p) => buildProductSummaryLine(p, kb)).join("\n");
      return {
        intent: anyConfirmed ? "catalog_prices" : "price_unconfirmed",
        text: anyConfirmed
          ? `Here is our current catalog with confirmed details in Nigerian Naira (₦):\n\n${lines}\n\nTell me which category you are interested in, or tap **Place an order** to send a request.`
          : `Here are the categories available at **${vars.businessName}**:\n\n${lines}\n\nOur team hasn't entered confirmed prices and live stock counts into this catalog yet, so I cannot quote a figure right now. Forward this inquiry to our team on WhatsApp or Gmail below for current prices in Nigerian Naira (₦).`,
        redactedUserText: input,
        alertLevel: "normal",
        requiresHuman: false,
        products: allProducts,
        action: anyConfirmed ? null : buildForwardAction("Catalog Price & Availability Inquiry", input),
        suggestions: ["Place an order", "Wholesale / bulk", "Speak to a human"]
      };
    }

    // 12. Asking specifically about Wholesale / Bulk
    if (hasPhrase(norm, ["wholesale", "bulk", "reseller", "distributor", "moq", "minimum order", "dozen"])) {
      const wInfo = !isPlaceholderValue(kb.business.wholesaleInfo) ? kb.business.wholesaleInfo.trim() : null;
      return {
        intent: "wholesale_info",
        text: wInfo
          ? `${wInfo}\n\nPlease note that I don't have confirmed wholesale prices or minimum order quantities unless listed in our catalog. Would you like to start a wholesale inquiry or speak with our team on **${vars.phone}**?`
          : unconfirmedReply(kb, "wholesale pricing and minimum order quantities"),
        redactedUserText: input,
        alertLevel: "normal",
        requiresHuman: false,
        action: null,
        suggestions: ["Wholesale order inquiry", "Products we sell", "Speak to a human"]
      };
    }

    // 13. Asking about general catalog or specific product category without price words
    if (hasPhrase(norm, ["what do you sell", "products", "catalog", "catalogue", "categories", "items you sell"])) {
      const allProducts = kb.products || [];
      return {
        intent: "product_catalog",
        text: `At **${vars.businessName}**, we offer quality **shoes, bags, laces, henna, and fabrics** for women, men, and fashion enthusiasts — ideal for personal use, weddings, and special occasions (both retail and wholesale).\n\nHere are our categories:`,
        redactedUserText: input,
        alertLevel: "normal",
        requiresHuman: false,
        products: allProducts,
        action: null,
        suggestions: ["Prices & availability", "Wholesale / bulk", "Place an order"]
      };
    }

    if (matchedProducts.length > 0 && !detectPriceOrAvailabilityIntent(norm)) {
      const lines = matchedProducts.map((p) => buildProductSummaryLine(p, kb)).join("\n");
      return {
        intent: "product_detail",
        text: `Here is what I currently have in our catalog for ${matchedProducts.length === 1 ? "this category" : "these categories"} at **${vars.businessName}**:\n\n${lines}\n\nWould you like to submit an inquiry/order request or speak to our team on **${vars.phone}** for current designs, colours, and exact pricing?`,
        redactedUserText: input,
        alertLevel: "normal",
        requiresHuman: false,
        products: matchedProducts,
        action: null,
        suggestions: ["Place an order", "Delivery & payment", "Speak to a human"]
      };
    }

    // 14. FAQ Matching (never leak internal "[PLACEHOLDER: ...]" text to customers!)
    const faqMatch = matchFaq(norm, tokens, kb.faqs);
    if (faqMatch) {
      const faq = faqMatch.faq;
      if (faq.isPlaceholder || isPlaceholderValue(faq.answer)) {
        return {
          intent: "faq_unconfirmed",
          matchedFaqId: faq.id,
          text: unconfirmedReply(kb, `details about "${faq.question}"`),
          redactedUserText: input,
          alertLevel: "normal",
          requiresHuman: false,
          badge: "Forward to Team",
          action: buildForwardAction(faq.question, input),
          suggestions: ["What products do you sell?", "Speak to a human"]
        };
      }
      return {
        intent: "faq_match",
        matchedFaqId: faq.id,
        text: faq.answer,
        redactedUserText: input,
        alertLevel: "normal",
        requiresHuman: false,
        action: null,
        suggestions: ["Prices & availability", "Place an order", "Speak to a human"]
      };
    }

    // 15. Product mention fallback (e.g., "Do you have lace?")
    if (matchedProducts.length > 0) {
      const lines = matchedProducts.map((p) => buildProductSummaryLine(p, kb)).join("\n");
      return {
        intent: "product_detail",
        text: `Here is what I currently have in our catalog for that category at **${vars.businessName}**:\n\n${lines}\n\nTap **Speak to a human** or call/WhatsApp **${vars.phone}** if you'd like exact confirmed pricing and stock availability.`,
        redactedUserText: input,
        alertLevel: "normal",
        requiresHuman: false,
        products: matchedProducts,
        action: null,
        suggestions: ["Place an order", "Speak to a human"]
      };
    }

    // 16. Safe, honest fallback -> offer one-click forward to Gmail or WhatsApp
    return {
      intent: "fallback",
      text: fillTemplate(kb.responses.fallback, vars),
      redactedUserText: input,
      alertLevel: "normal",
      requiresHuman: false,
      badge: "Forward to Team",
      action: buildForwardAction("Unanswered Customer Question", input),
      suggestions: ["Products we sell", "Delivery & payment", "Location & hours", "Speak to a human"]
    };
  }

  const engine = {
    processMessage,
    detectSensitiveData,
    formatNaira,
    isPlaceholderValue,
    availabilityLabel,
    fillTemplate,
    buildContactVars,
    buildForwardLinks,
    normalizeWhatsAppNumber
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = engine;
  }
  global.JumfarBotEngine = engine;
})(typeof window !== "undefined" ? window : globalThis);
