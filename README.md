# By Jumfar — Customer Service AI Chatbot & Admin Portal

A clean, mobile-friendly, zero-setup customer service chatbot and editable knowledge base built for **By Jumfar** (Shoes, Bags, Laces, Henna & Fabrics — Retail & Wholesale).

## Configured Business Details
- **Business name:** By Jumfar (`E-Commerce / Retail`)
- **Chatbot name:** By Jumfar Shopping Assistant
- **Location:** Kano, Nigeria
- **Opening hours:** Monday to Sunday, 24/7
- **Phone / WhatsApp:** `08167144480`
- **Gmail:** `maryamibrahimkhalil150@gmail.com`
- **Website brand colours:** Placeholder palette (Emerald & Champagne Gold) — editable live inside **Admin → Business & Brand**

## How to Open & Use

1. Open [index.html](file:///C:/Users/DELL/.gemini/antigravity/scratch/by-jumfar-chatbot/index.html) directly in any modern browser (Chrome, Edge, Safari, or mobile browser). No installation, server, or API key is required.
2. Click **Admin** in the top-right bar to customize remaining placeholders:
   - **Business & Brand**: Brand colours (4 presets + custom hex pickers applied live), delivery areas/timelines/fees in `₦`, approved payment methods, return policy, wholesale info, and forwarding WhatsApp/Gmail details.
   - **Products & Prices (₦)**: Manage Shoes, Bags, Laces, Henna, Fabrics (or add more items) with retail prices, wholesale prices, MOQ, stock availability, and keywords.
   - **FAQs**: Edit the 10 sample FAQs, uncheck **Placeholder** once replaced with approved details, or add/search FAQs.
   - **Bot Responses**: Edit welcome, fallback, unconfirmed info, human handoff, angry customer, refund/dispute, sensitive data warning, and order confirmation templates.
   - **Customer Requests**: View approved orders, bookings, wholesale inquiries, forwarded questions, and human escalations, update status (`New`, `Contacted`, `Completed`), and export CSV.
   - **Test Lab (20)**: Run all 20 realistic Nigerian customer test scenarios live against your updated knowledge base.
3. Use **Export Backup** / **Import Backup** in the Admin header to save or move your settings across devices.

## Forwarding Unknown Questions to WhatsApp or Gmail

Whenever the chatbot doesn't know an answer or a business detail is still unconfirmed, it **never guesses** — instead, it shows a transparent **Forward Question to By Jumfar** card with one-click buttons:
- **Forward to WhatsApp (`08167144480`)** — opens a pre-filled `wa.me/2348167144480` message with the customer's question.
- **Forward to Gmail (`maryamibrahimkhalil150@gmail.com`)** — opens a pre-filled Gmail compose window.
- **Email App** — `mailto:` fallback for mobile email apps.
- Every forwarded inquiry is also logged in **Admin → Customer Requests**.
- Messages containing sensitive data (card numbers, PINs, passwords, OTPs, CVVs, BVN/NIN) are **never** forwarded or stored unredacted.

> Note: Because this runs directly in the browser without a backend server, forwarding opens the customer's pre-filled WhatsApp or Gmail message rather than sending silently in the background. When you're ready to send emails silently without user clicks, connect the `forward_to_support` hook to a backend email API (e.g., Formspree, Resend, or a small Node/Python server).

## Files

- [index.html](file:///C:/Users/DELL/.gemini/antigravity/scratch/by-jumfar-chatbot/index.html) — Mobile-friendly chat UI & Admin portal shell
- [styles.css](file:///C:/Users/DELL/.gemini/antigravity/scratch/by-jumfar-chatbot/styles.css) — Responsive design system with live brand-colour CSS variables
- [data.js](file:///C:/Users/DELL/.gemini/antigravity/scratch/by-jumfar-chatbot/data.js) — Editable business details, placeholders, and brand colour presets
- [bot-engine.js](file:///C:/Users/DELL/.gemini/antigravity/scratch/by-jumfar-chatbot/bot-engine.js) — Strict rule-based engine with WhatsApp/Gmail forward link generation
- [app.js](file:///C:/Users/DELL/.gemini/antigravity/scratch/by-jumfar-chatbot/app.js) — Chat controller, history, forms, forwarding cards, approval flow, and Admin UI
- [tests.js](file:///C:/Users/DELL/.gemini/antigravity/scratch/by-jumfar-chatbot/tests.js) — 20 realistic Nigerian customer test scenarios (run inside **Admin → Test Lab (20)** or via `node tests.js`)
