# KamiliYou

The KamiliYou fashion catalogue for `kamiliyou.co.za`.

A responsive, dependency-free static website built with HTML, CSS and JavaScript. It includes the traditional fashion and satin bonnet catalogue, locally hosted fonts, responsive WebP product photography, product detail views, search, category filtering, favourites and enquiry controls.

## Run locally

From the repository root, start a static web server:

```sh
python -m http.server 8000
```

Open http://localhost:8000.

## Deploy

No build step or dependency installation is required. Deploy the repository root (including `assets/`) to any static hosting provider. For DirectAdmin, upload the website files into the domain's document root.

## Update the catalogue

- `index.html`: page structure and metadata
- `style.css`: responsive styles, typography and animations
- `app.js`: catalogue products and interactive behaviour
- `assets/`: product images, responsive image variants, local fonts and favicon

The featured Ankara Medallion Dress is priced at R350. Other products display price on request until their prices are confirmed. Set `orderWhatsApp` in `app.js` to the verified business WhatsApp number in international format (digits only) to enable direct WhatsApp enquiries. No payment processing or backend is included.

Inter font files are distributed under the SIL Open Font License included in `assets/fonts/OFL.txt`.
