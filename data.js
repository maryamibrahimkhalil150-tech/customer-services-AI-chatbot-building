/**
 * By Jumfar - Editable Default Knowledge Base & Configuration
 * -----------------------------------------------------------
 * Any field set to empty string ("") or null is treated by the chatbot as
 * UNCONFIRMED placeholder data. The bot will NEVER invent missing details;
 * instead, it will honestly tell the customer it doesn't have that info yet
 * and offer to connect them with a human support agent.
 */
(function (global) {
  "use strict";

  const BRAND_PRESETS = [
    {
      id: "emerald-gold",
      name: "Emerald & Champagne (Default)",
      primary: "#124E3B",
      primaryDark: "#0B3327",
      accent: "#C59B3B",
      background: "#FAF7F2",
      surface: "#FFFFFF",
      text: "#1E2421"
    },
    {
      id: "burgundy-rose",
      name: "Royal Burgundy & Rose Gold",
      primary: "#6D1B34",
      primaryDark: "#4B1022",
      accent: "#C78A6E",
      background: "#FCF8F6",
      surface: "#FFFFFF",
      text: "#261B1E"
    },
    {
      id: "navy-gold",
      name: "Midnight Navy & Antique Gold",
      primary: "#182B49",
      primaryDark: "#0E1A2E",
      accent: "#C9A14A",
      background: "#F7F8FA",
      surface: "#FFFFFF",
      text: "#1C222B"
    },
    {
      id: "espresso-terracotta",
      name: "Espresso & Terracotta",
      primary: "#3B261E",
      primaryDark: "#241611",
      accent: "#B86A4B",
      background: "#FAF6F3",
      surface: "#FFFFFF",
      text: "#241C18"
    }
  ];

  const DEFAULT_DATA = {
    schemaVersion: 2,
    business: {
      name: "By Jumfar",
      type: "E-Commerce / Retail",
      tagline: "Quality Shoes, Bags, Laces, Henna & Fabrics",
      targetCustomers:
        "Our target customers are women, men, fashion enthusiasts, and individuals looking for quality shoes, bags, laces, henna and fabrics for personal use, weddings and special occasions. We also serve wholesale and retail buyers.",
      botName: "By Jumfar Shopping Assistant",
      botSubtitle: "Customer Care • 24/7",
      currency: "NGN",
      currencySymbol: "₦",
      phone: "08167144480",
      whatsapp: "08167144480",
      email: "maryamibrahimkhalil150@gmail.com",
      location: "Kano, Nigeria",
      openingHours: "Monday to Sunday, 24/7",
      website: "",
      instagram: "",
      deliveryInfo: "",
      paymentMethods: "",
      returnPolicy: "",
      wholesaleInfo:
        "We serve both retail and wholesale buyers across our shoes, bags, laces, henna, and fabrics categories. Contact our team for current wholesale pricing and minimum order quantities.",
      appointmentInfo: ""
    },

    brand: {
      presetId: "emerald-gold",
      primary: "#124E3B",
      primaryDark: "#0B3327",
      accent: "#C59B3B",
      background: "#FAF7F2",
      surface: "#FFFFFF",
      text: "#1E2421",
      usingPlaceholderColors: true
    },

    products: [
      {
        id: "prod-shoes",
        name: "Quality Shoes (Women & Men)",
        category: "Shoes",
        description:
          "Stylish footwear suitable for personal wear, weddings, and special occasions. Available for retail and wholesale inquiries.",
        retailPrice: null,
        wholesalePrice: null,
        moq: "",
        availability: "unconfirmed",
        occasions: "Personal use, weddings, special occasions",
        keywords: ["shoe", "shoes", "heels", "sandals", "slippers", "flats", "footwear", "men shoes", "women shoes"],
        isPlaceholder: true
      },
      {
        id: "prod-bags",
        name: "Fashion Bags & Clutches",
        category: "Bags",
        description:
          "Quality bags and event clutches curated to match everyday outfits, weddings, and special occasions. Retail and wholesale orders welcome.",
        retailPrice: null,
        wholesalePrice: null,
        moq: "",
        availability: "unconfirmed",
        occasions: "Everyday wear, weddings, parties, special occasions",
        keywords: ["bag", "bags", "handbag", "clutch", "purse", "tote", "wedding bag"],
        isPlaceholder: true
      },
      {
        id: "prod-laces",
        name: "Laces (Aso-Ebi & Occasion)",
        category: "Laces",
        description:
          "Fine lace materials ideal for weddings, aso-ebi, traditional ceremonies, and special occasions. Available for retail and wholesale buyers.",
        retailPrice: null,
        wholesalePrice: null,
        moq: "",
        availability: "unconfirmed",
        occasions: "Weddings, aso-ebi, traditional events, celebrations",
        keywords: ["lace", "laces", "aso ebi", "aso-ebi", "cord lace", "voile", "net lace", "bridal lace", "5 yards", "yards"],
        isPlaceholder: true
      },
      {
        id: "prod-henna",
        name: "Henna & Bridal Henna Supplies",
        category: "Henna",
        description:
          "Henna products for personal beauty, bridal events, and special occasions. Retail and wholesale inquiries welcome.",
        retailPrice: null,
        wholesalePrice: null,
        moq: "",
        availability: "unconfirmed",
        occasions: "Bridal prep, festivals, personal use, special occasions",
        keywords: ["henna", "lalli", "laali", "bridal henna", "henna cone", "cones", "mehndi"],
        isPlaceholder: true
      },
      {
        id: "prod-fabrics",
        name: "Quality Fabrics",
        category: "Fabrics",
        description:
          "Carefully selected fabrics for men and women, tailored for everyday elegance, weddings, and special occasions. Retail and wholesale available.",
        retailPrice: null,
        wholesalePrice: null,
        moq: "",
        availability: "unconfirmed",
        occasions: "Personal use, weddings, tailoring, special occasions",
        keywords: ["fabric", "fabrics", "material", "materials", "ankara", "atiku", "silk", "cotton", "cloth", "wrapper"],
        isPlaceholder: true
      }
    ],

    faqs: [
      {
        id: "faq-what-sell",
        category: "Products",
        question: "What products does By Jumfar sell?",
        keywords: ["what do you sell", "products", "items", "catalog", "catalogue", "categories", "stock", "sell"],
        answer:
          "By Jumfar sells quality shoes, bags, laces, henna, and fabrics for women, men, and fashion enthusiasts. Our items are suitable for personal use, weddings, and special occasions, and we serve both retail and wholesale buyers.",
        isPlaceholder: false
      },
      {
        id: "faq-wholesale",
        category: "Wholesale",
        question: "Do you sell in wholesale or bulk quantities?",
        keywords: ["wholesale", "bulk", "reseller", "distributor", "dozen", "moq", "minimum order", "aso ebi bulk", "supply"],
        answer:
          "Yes, we serve both wholesale and retail buyers. For confirmed wholesale prices and minimum order quantities (MOQ), please share the item you are interested in or click 'Speak to a human' so our team can assist you directly.",
        isPlaceholder: true
      },
      {
        id: "faq-wedding",
        category: "Orders",
        question: "Can I order for a wedding or special occasion?",
        keywords: ["wedding", "bride", "bridal", "aso ebi", "aso-ebi", "occasion", "event", "party", "owambe", "traditional"],
        answer:
          "Yes! Our shoes, bags, laces, henna, and fabrics are well suited for weddings, traditional events, and special occasions. Tell us what items and quantities you need, and we can take your inquiry for confirmation with our team.",
        isPlaceholder: false
      },
      {
        id: "faq-delivery",
        category: "Delivery",
        question: "Do you deliver, and how much is delivery?",
        keywords: ["delivery", "deliver", "shipping", "dispatch", "rider", "waybill", "park", "nationwide", "lagos", "abuja", "kano", "kaduna", "port harcourt", "ibadan", "how long", "days"],
        answer:
          "[PLACEHOLDER: Update your delivery locations, dispatch timelines, and delivery fees in Nigerian Naira (₦) inside Admin > Business & Brand or this FAQ.]",
        isPlaceholder: true
      },
      {
        id: "faq-payment",
        category: "Payment",
        question: "What payment methods do you accept?",
        keywords: ["payment", "pay", "transfer", "bank transfer", "pos", "cash", "pay on delivery", "pod", "account", "account number", "card"],
        answer:
          "[PLACEHOLDER: Update your approved payment methods here — e.g., Bank Transfer, POS, or Cash on Pickup. Note: never share passwords, PINs, or card details in chat.]",
        isPlaceholder: true
      },
      {
        id: "faq-returns",
        category: "Returns",
        question: "What is your return and exchange policy?",
        keywords: ["return", "exchange", "wrong item", "damaged", "size change", "swap", "policy"],
        answer:
          "[PLACEHOLDER: Add your approved return/exchange rules and timeframe here. For refund requests or complaints, our human support team handles them directly.]",
        isPlaceholder: true
      },
      {
        id: "faq-location-hours",
        category: "Store Info",
        question: "Where is your store located and what are your opening hours?",
        keywords: ["where", "location", "address", "shop", "store", "office", "city", "open", "opening", "close", "closing", "hours", "time", "days", "weekend", "sunday", "kano"],
        answer:
          "By Jumfar is located in **Kano, Nigeria**, and we are open **Monday to Sunday, 24/7**. Feel free to reach out anytime on phone/WhatsApp (**08167144480**) or email (**maryamibrahimkhalil150@gmail.com**).",
        isPlaceholder: false
      },
      {
        id: "faq-contact",
        category: "Contact",
        question: "How can I contact By Jumfar directly?",
        keywords: ["contact", "phone", "number", "call", "whatsapp", "email", "reach you", "speak", "agent", "human"],
        answer:
          "You can reach By Jumfar directly anytime (Monday to Sunday, 24/7) via:\n• **Phone / WhatsApp:** 08167144480\n• **Email:** maryamibrahimkhalil150@gmail.com\n\nYou can also tap **Speak to a human** to leave your details for prompt assistance.",
        isPlaceholder: false
      },
      {
        id: "faq-sizes",
        category: "Products",
        question: "Do you have size guides or colour options available?",
        keywords: ["size", "sizes", "colour", "color", "colours", "colors", "design", "pattern", "available colours"],
        answer:
          "[PLACEHOLDER: Add details about your available shoe sizes, lace yardage, bag styles, and colour availability here.]",
        isPlaceholder: true
      },
      {
        id: "faq-booking",
        category: "Orders",
        question: "Can I book a consultation or appointment before buying?",
        keywords: ["book", "booking", "appointment", "consultation", "visit", "schedule", "inspect", "see in person"],
        answer:
          "[PLACEHOLDER: Confirm whether you accept in-store visits, video inspections, or wedding consultations, and what days/times are available.]",
        isPlaceholder: true
      }
    ],

    responses: {
      welcome:
        "Good day and warmly welcome to **By Jumfar**! I am **{botName}**, your virtual customer care assistant.\n\nHow may I help you today? I can assist with our shoes, bags, laces, henna, and fabrics (retail & wholesale), FAQs, orders, bookings, delivery details, or connect you with our team.",
      fallback:
        "I am sorry, I don't have that exact information in our system right now, and I don't want to guess or give you incorrect details.\n\nYou can forward your question directly to our team on **WhatsApp ({whatsapp})** or **Gmail ({email})** using the buttons below, or tap **Speak to a human** for assistance.",
      unconfirmedInfo:
        "I don't have the confirmed {topic} yet — our team is still updating that information. So I don't mislead you, you can forward this question straight to our team{contactHint} via WhatsApp or Gmail below.",
      humanHandoff:
        "Of course! I will gladly connect you with a human support agent from **By Jumfar**.\n\nWe are available **Monday to Sunday, 24/7**. You can call or WhatsApp us on **{phone}**{emailLine}, or fill in the short form below so our team can reach out to you promptly.",
      angryCustomer:
        "I am truly sorry about the experience you have had, and I completely understand your frustration. Thank you for letting us know.\n\nI want to make sure this is handled properly by a member of our team right away. I am escalating this to a human support agent — please share your contact details below (or reach us directly on **{phone}**{emailLine}) so we can resolve it with care.",
      refundDispute:
        "I understand how important this is. Because refunds, payment disputes, legal concerns, and urgent complaints need careful review, I cannot handle or promise an outcome on these automatically.\n\nLet me transfer you to a human support agent immediately. Please complete the form below or contact us directly on **{phone}**{emailLine}.",
      sensitiveDataWarning:
        "For your safety, please **do not share** passwords, PINs, OTPs, CVV codes, BVN/NIN, or card numbers in this chat. **By Jumfar** will never request sensitive financial or login details here.\n\nI have not saved that sensitive information. Please feel free to continue your inquiry without sharing those details, or tap **Speak to a human** if you need safe assistance with a payment question.",
      orderPrompt:
        "I would be happy to help you start an **order, wholesale inquiry, or booking request**!\n\nPlease fill in your details below so I can show you a summary to review and approve before anything is submitted. *(Note: No payment is taken here, and our team will confirm final price and availability with you.)*",
      orderConfirmationQuestion:
        "Thank you, **{name}**! Before I submit your {requestType}, please review all your details carefully below.\n\nDo you approve and confirm that we should send this request to the **By Jumfar** team?",
      orderConfirmed:
        "Your {requestType} has been submitted! Reference: **{ref}**.\n\nThank you for choosing **By Jumfar**. A member of our team will contact you using your provided details to confirm availability, final pricing in Nigerian Naira (₦), and next steps. No payment or delivery date has been confirmed yet until our team speaks with you.",
      orderCancelled:
        "No worries at all — I have cancelled that draft request, and nothing has been submitted. Let me know whenever you would like to start again or if there is anything else I can help with.",
      storageError:
        "We had trouble saving your data in this browser (storage may be full or restricted). Your current message is still visible, and you can also reach us directly on 08167144480.",
      genericError:
        "Sorry, something went wrong while processing your message. Please try again, or tap **Speak to a human** to reach us on 08167144480."
    },

    quickReplies: [
      { id: "qr-products", label: "Products we sell", message: "What products do you sell?" },
      { id: "qr-prices", label: "Prices & availability", message: "How much are your products and what is available?" },
      { id: "qr-order", label: "Place an order", message: "I want to place an order" },
      { id: "qr-wholesale", label: "Wholesale / bulk", message: "Do you sell in wholesale?" },
      { id: "qr-delivery", label: "Delivery & payment", message: "How do delivery and payment work?" },
      { id: "qr-hours", label: "Location & hours", message: "Where is your store located and what are your opening hours?" },
      { id: "qr-returns", label: "Returns & refunds", message: "What is your return and refund policy?" },
      { id: "qr-human", label: "Speak to a human", message: "__HUMAN_HANDOFF__" }
    ]
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  global.JUMFAR_BRAND_PRESETS = BRAND_PRESETS;
  global.JUMFAR_DEFAULT_DATA = DEFAULT_DATA;
  global.JUMFAR_CLONE = deepClone;
})(typeof window !== "undefined" ? window : globalThis);
