# AISW Kandivali website

This project keeps the existing black-and-gold website design and adds automatic photo-folder syncing.

## Run it

1. Install Node.js (LTS) if it is not already installed.
2. Open a terminal in this folder.
3. Run:

   ```bash
   npm install
   npm start
   ```

4. Open http://localhost:3000

## Add or remove photos

- Put image files in the `photos` folder.
- Supported formats: JPG, JPEG, PNG, WEBP, AVIF and GIF.
- Refresh the website. The gallery reads the folder each time `/api/gallery` is requested.
- The photos included with this project also display as a fallback when the page is hosted without the Node server. To sync newly added or removed photos, run the server.
- Delete an image from `photos` to remove it from the website.
- Use a filename such as `12-new-training-session.jpg` for a readable automatic caption.
- The first image alphabetically is used as the hero image; the second is used in the About section; the first six are also used as programme-card backgrounds. Keep the `01-`, `02-`, etc. prefixes to control the order.

## Important

A normal browser cannot inspect a visitor's computer folder. The website therefore needs its server running for automatic folder syncing. When you deploy the site online, deploy the `photos` folder and the Node server too, or adapt the `/api/gallery` route to your hosting platform.

The enquiry endpoint stores submitted enquiries in `data/leads.json` and the page also opens WhatsApp. Keep the `data` folder private and back it up. Do not publish `data/leads.json`.

## Existing website integration

The original page already requested `/api/gallery`; this package supplies that endpoint and keeps the existing `/api/leads` form endpoint working. Your navigation, typography, colors, sections and responsive layout have been preserved.
