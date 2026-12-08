# Rent Receipt Generator

A Next.js App Router application for creating professional US rent receipts. The form, live preview, printing, and PDF generation run in the browser. Receipt entries are not submitted to or stored in a database.

## Technology

- Next.js and React
- TypeScript
- Tailwind CSS
- React Hook Form
- Zod
- jsPDF
- Lucide React

## Requirements

- Node.js 20.9 or newer

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production

Set `NEXT_PUBLIC_SITE_URL` to the public canonical site URL.

```bash
npm run lint
npm run build
npm start
```

## Main routes

- `/` - landing page
- `/rent-receipt-generator` - form, live preview, PDF download, and print
- `/rent-receipt-template`
- `/how-to-write-a-rent-receipt`
- `/about`
- `/contact`
- `/privacy-policy`
- `/terms`
- `/disclaimer`

The existing optional account and dashboard routes remain separate and do not receive receipt form data.
