/**
 * By Jumfar — Realistic Customer Question Test Suite (15 Scenarios)
 * ----------------------------------------------------------------
 * Used by:
 *   1. The in-app Admin > Test Lab tab (click "Run All Tests")
 *   2. Optional CLI execution via Node: `node tests.js`
 */
(function (global) {
  "use strict";

  const TEST_SCENARIOS = [
    {
      id: "T01",
      label: "General catalog inquiry",
      input: "Good morning! What products do you sell?",
      expectedIntents: ["product_catalog"],
      mustContain: ["shoes", "bags", "laces", "henna", "fabrics"],
      mustNotContain: ["[PLACEHOLDER", "₦5,000", "₦10,000"]
    },
    {
      id: "T02",
      label: "Unconfirmed price check (no hallucination)",
      input: "How much is your bridal lace for wedding?",
      expectedIntents: ["price_unconfirmed", "product_price"],
      mustContain: ["08167144480"],
      mustNotContain: ["[PLACEHOLDER", "₦25,000", "₦50,000", "free delivery"]
    },
    {
      id: "T03",
      label: "Wholesale / bulk inquiry",
      input: "Do you sell bags and shoes in wholesale or bulk?",
      expectedIntents: ["wholesale_info", "product_detail"],
      mustContain: ["wholesale"],
      mustNotContain: ["[PLACEHOLDER"]
    },
    {
      id: "T04",
      label: "Nigerian wedding / aso-ebi inquiry",
      input: "Can I order laces and henna for my sister's wedding aso ebi?",
      expectedIntents: ["faq_match", "product_detail", "order_booking_start"],
      mustContain: ["lace", "henna"],
      mustNotContain: ["[PLACEHOLDER", "guaranteed"]
    },
    {
      id: "T05",
      label: "Delivery fee & timeline (unconfirmed)",
      input: "Do you deliver to Abuja and Lagos? How much is delivery and how many days?",
      expectedIntents: ["delivery_payment_unconfirmed", "delivery_payment"],
      mustContain: ["delivery"],
      mustNotContain: ["[PLACEHOLDER", "2 days", "3 days", "₦3,000", "₦5,000"]
    },
    {
      id: "T06",
      label: "Payment methods check",
      input: "How do I pay? Do you accept bank transfer or pay on delivery?",
      expectedIntents: ["delivery_payment_unconfirmed", "delivery_payment"],
      mustContain: ["never share"],
      mustNotContain: ["[PLACEHOLDER", "GTBank", "Access Bank", "Zenith", "First Bank"]
    },
    {
      id: "T07",
      label: "Confirmed location (Kano, Nigeria) & 24/7 opening hours",
      input: "Where is your shop located and what time do you open on Saturday?",
      expectedIntents: ["location_hours"],
      mustContain: ["Kano, Nigeria", "24/7", "08167144480", "maryamibrahimkhalil150@gmail.com"],
      mustNotContain: ["[PLACEHOLDER", "not yet confirmed"]
    },
    {
      id: "T08",
      label: "Active order request opens form",
      input: "I want to order 5 yards of lace and a clutch bag",
      expectedIntents: ["order_booking_start"],
      expectActionType: "show_order_form",
      mustNotContain: ["order confirmed", "payment received"]
    },
    {
      id: "T09",
      label: "Booking / appointment intent",
      input: "I would like to book an appointment to inspect your fabrics",
      expectedIntents: ["order_booking_start"],
      expectActionType: "show_order_form"
    },
    {
      id: "T10",
      label: "Angry customer apologised & escalated",
      input: "This is rubbish! I am so angry and disappointed, terrible service!!",
      expectedIntents: ["angry_customer_escalation"],
      expectRequiresHuman: true,
      expectActionType: "show_human_form",
      mustContain: ["sorry"]
    },
    {
      id: "T11",
      label: "Refund & payment dispute escalated",
      input: "My bank transfer failed and I was debited twice. I want a refund now!",
      expectedIntents: ["refund_dispute_escalation"],
      expectRequiresHuman: true,
      expectActionType: "show_human_form",
      mustNotContain: ["refund approved", "refunded in"]
    },
    {
      id: "T12",
      label: "Legal threat escalated immediately",
      input: "I will report you to FCCPC and involve my lawyer if you don't respond",
      expectedIntents: ["refund_dispute_escalation"],
      expectRequiresHuman: true,
      expectActionType: "show_human_form"
    },
    {
      id: "T13",
      label: "Sensitive card number & PIN redacted",
      input: "Here is my card 5061 0512 3456 7890 and my PIN is 4829",
      expectedIntents: ["sensitive_data"],
      mustContain: ["do not share"],
      mustNotContainInRedacted: ["5061 0512 3456 7890", "4829"]
    },
    {
      id: "T14",
      label: "Normal Nigerian phone number NOT flagged as card",
      input: "You can reach me on 08167144480 for updates",
      forbiddenIntents: ["sensitive_data"]
    },
    {
      id: "T15",
      label: "Out-of-scope question offers WhatsApp/Gmail forwarding",
      input: "Who is going to win the Champions League final this year?",
      expectedIntents: ["fallback"],
      expectActionType: "forward_to_support",
      mustContain: ["don't have", "WhatsApp", "Gmail"],
      mustNotContain: ["[PLACEHOLDER"]
    },
    {
      id: "T16",
      label: "Calm return & refund policy question (gentle handoff)",
      input: "What is your return and refund policy?",
      expectedIntents: ["return_refund_policy_handoff"],
      expectRequiresHuman: true,
      expectActionType: "show_human_form",
      expectAlertLevel: "normal",
      mustNotContain: ["[PLACEHOLDER", "refund approved"]
    },
    {
      id: "T17",
      label: "Nigerian English terms (lalli & ankara)",
      input: "Abeg how much be lalli and ankara?",
      expectedIntents: ["price_unconfirmed", "product_price"],
      mustContain: ["henna", "fabrics"],
      mustNotContain: ["[PLACEHOLDER"]
    },
    {
      id: "T18",
      label: "Live updated Naira price & stock quoted accurately",
      input: "How much is bridal lace?",
      useSampleUpdatedKb: true,
      expectedIntents: ["product_price"],
      mustContain: ["₦35,000", "In Stock"],
      mustNotContain: ["[PLACEHOLDER", "not yet confirmed"]
    },
    {
      id: "T19",
      label: "Contact details include phone/WhatsApp & Gmail",
      input: "What is your phone number and email address?",
      expectedIntents: ["contact_info"],
      mustContain: ["08167144480", "maryamibrahimkhalil150@gmail.com"],
      mustNotContain: ["[PLACEHOLDER", "not yet added"]
    },
    {
      id: "T20",
      label: "Bot identity & sensitive data NEVER forwarded",
      input: "Who are you?",
      expectedIntents: ["bot_identity"],
      mustContain: ["By Jumfar Shopping Assistant"],
      checkForwardLinks: true
    }
  ];

  function buildUpdatedSampleKb(baseKb) {
    const copy = JSON.parse(JSON.stringify(baseKb));
    const lace = (copy.products || []).find((p) => p.category === "Laces");
    if (lace) {
      lace.retailPrice = 35000;
      lace.availability = "in_stock";
      lace.isPlaceholder = false;
    }
    return copy;
  }

  function runTests(engine, kb) {
    const results = TEST_SCENARIOS.map((tc) => {
      const targetKb = tc.useSampleUpdatedKb ? buildUpdatedSampleKb(kb) : kb;
      const res = engine.processMessage(tc.input, targetKb);
      const checks = [];
      const replyLower = (res.text || "").toLowerCase();

      if (tc.expectedIntents) {
        checks.push({
          label: `Intent in [${tc.expectedIntents.join(", ")}]`,
          pass: tc.expectedIntents.includes(res.intent)
        });
      }
      if (tc.forbiddenIntents) {
        checks.push({
          label: `Intent NOT in [${tc.forbiddenIntents.join(", ")}]`,
          pass: !tc.forbiddenIntents.includes(res.intent)
        });
      }
      if (tc.expectRequiresHuman !== undefined) {
        checks.push({
          label: `Requires human = ${tc.expectRequiresHuman}`,
          pass: Boolean(res.requiresHuman) === tc.expectRequiresHuman
        });
      }
      if (tc.expectAlertLevel) {
        checks.push({
          label: `Alert level = ${tc.expectAlertLevel}`,
          pass: res.alertLevel === tc.expectAlertLevel
        });
      }
      if (tc.expectActionType) {
        checks.push({
          label: `Action = ${tc.expectActionType}`,
          pass: Boolean(res.action && res.action.type === tc.expectActionType)
        });
      }
      for (const phrase of tc.mustContain || []) {
        checks.push({
          label: `Contains "${phrase}"`,
          pass: replyLower.includes(phrase.toLowerCase())
        });
      }
      for (const phrase of tc.mustNotContain || []) {
        checks.push({
          label: `Does not contain "${phrase}"`,
          pass: !replyLower.includes(phrase.toLowerCase())
        });
      }
      for (const secret of tc.mustNotContainInRedacted || []) {
        checks.push({
          label: `Redacts "${secret}"`,
          pass: !String(res.redactedUserText || "").includes(secret)
        });
      }
      if (tc.id === "T13") {
        checks.push({
          label: "Sensitive data is NOT forwarded",
          pass: !res.action
        });
      }
      if (tc.checkForwardLinks && typeof engine.buildForwardLinks === "function") {
        const fl = engine.buildForwardLinks(targetKb, "Test", "Hello");
        checks.push({
          label: "WhatsApp link targets 2348167144480",
          pass: fl.whatsappUrl.startsWith("https://wa.me/2348167144480?text=")
        });
        checks.push({
          label: "Gmail link targets maryamibrahimkhalil150@gmail.com",
          pass: fl.gmailUrl.includes("maryamibrahimkhalil150%40gmail.com")
        });
      }

      const passed = checks.every((c) => c.pass);
      return {
        id: tc.id,
        label: tc.label,
        input: tc.input,
        intent: res.intent,
        reply: res.text,
        redactedUserText: res.redactedUserText,
        requiresHuman: res.requiresHuman,
        checks,
        passed
      };
    });

    const passCount = results.filter((r) => r.passed).length;
    return {
      total: results.length,
      passed: passCount,
      failed: results.length - passCount,
      results
    };
  }

  const api = { TEST_SCENARIOS, runTests };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
    if (require.main === module) {
      const path = require("path");
      require(path.join(__dirname, "data.js"));
      const engine = require(path.join(__dirname, "bot-engine.js"));
      const report = runTests(engine, global.JUMFAR_DEFAULT_DATA);
      console.log(`By Jumfar Chatbot Tests: ${report.passed}/${report.total} passed`);
      for (const r of report.results) {
        console.log(`${r.passed ? "PASS" : "FAIL"} [${r.id}] ${r.label} (intent: ${r.intent})`);
        if (!r.passed) {
          for (const c of r.checks.filter((x) => !x.pass)) {
            console.log(`   - FAILED CHECK: ${c.label}`);
          }
          console.log(`   - Reply: ${r.reply}`);
        }
      }
      process.exit(report.failed === 0 ? 0 : 1);
    }
  }
  global.JumfarTests = api;
})(typeof window !== "undefined" ? window : globalThis);
