# SCENT DISCOVERY — personal fragrance catalogue

A free, static fragrance catalogue you can run on your PC and publish online. No account, database, API key or paid service required.

## Included in this first version

- Search by fragrance name, brand, scent family, notes or description
- Min/max price filters in GBP, a maximum-price slider and quick price bands
- Brand, scent family, concentration, style, key-note, longevity and occasion filters
- Sort by price (low/high) and name
- Save favourites (stored in this browser using localStorage)
- Add fragrances, import a JSON catalogue and export your catalogue
- Responsive layout for desktop and mobile

## Important: starter prices

The 20 included fragrances are sample catalogue entries. Prices are illustrative starter values, **not verified live UK retailer prices**. The retailer field says “Sample price” to make this clear. Update the data in `data/fragrances.json` with prices, retailer names and product links you have checked.

This version does not scrape retailers or automatically refresh prices. Retailer scraping can break, violate site terms, or be blocked. A later live-price feature should use retailer affiliate feeds or permitted APIs.

## Run locally (Windows)

1. Install Node.js LTS from https://nodejs.org/ (if it is not already installed).
2. Open the `scent-discovery` folder in File Explorer.
3. Click the address bar, type `cmd`, and press Enter.
4. Run:

   ```bash
   npx serve .
   ```

5. Open the local URL printed in the terminal (usually `http://localhost:3000`).

You can also use VS Code: open this folder, install the **Live Server** extension, right-click `index.html`, and choose **Open with Live Server**.

Do not double-click `index.html` directly: the browser may block loading the JSON data file.

## Publish online for free

Recommended: GitHub Pages.

1. Create a free GitHub account at https://github.com/ if needed.
2. Create a new public repository, e.g. `scent-discovery`.
3. Upload the contents of this folder (keep `data/` as a folder).
4. In the repository, open **Settings → Pages**.
5. Under **Build and deployment**, select **Deploy from a branch**.
6. Choose `main` and `/ (root)`, then Save.
7. Wait for GitHub Pages to publish the site. Your site URL will be shown in the Pages settings.

This is a static website; it needs no server-side code. GitHub's official Vite deployment guide is also useful if you later upgrade the project to a React/Vite app: https://vite.dev/guide/static-deploy.html

## Data and privacy

- Your saved favourites are stored in localStorage in the browser you use.
- Adding a fragrance changes the current in-memory catalogue. Export JSON after making changes to keep them.
- Imported JSON replaces the current in-memory catalogue for that session.
- This first version does not sync data between your PC and phone. A shared online database can be added later, but would require a hosted backend account.

## Catalogue JSON format

Each item has `id`, `name`, `brand`, `price`, `size`, `concentration`, `family`, `notes`, `gender`, `season`, `occasion`, `longevity`, `retailer`, `url`, and `description`.

Example:

```json
{
  "id": "my-fragrance",
  "name": "My Fragrance",
  "brand": "Example House",
  "price": 55,
  "size": "100ml",
  "concentration": "EDP",
  "family": "Amber · Woody",
  "notes": ["Oud", "Vanilla", "Saffron"],
  "gender": "Unisex",
  "season": ["Autumn", "Winter"],
  "occasion": ["Evening"],
  "longevity": "Long",
  "retailer": "Retailer name",
  "url": "https://example.com/product",
  "description": "Short scent description."
}
```


## Professional catalogue upgrade

This version adds:
- Extended database search using the free Scento Perfume API (no key required).
- Detailed fragrance profile panels with source-linked top, heart and base notes, character, family, season and time-of-day data where supplied.
- General application guide covering moisturised skin, pulse points, avoiding wrist-rubbing, fabric testing and gradual application.
- Optional product image URL field for catalogue entries you add yourself.

The Scento API reports 1,400+ perfumes and verified note pyramids, but it does not provide retailer prices, stock, ratings or product images. The extended search requires an internet connection. It is a search integration, not a bulk copy of the source database; use reasonable request rates and follow its terms: https://www.scento.com/terms-of-service#perfume-api. Attribution: Scento Perfume API — https://www.scento.com/developers/perfume-api.

Images: no third-party product photographs are copied into this project. Add images you own, have licensed, or have permission to use in the “Product image URL” field. Until then, cards use an original CSS bottle illustration. Never hotlink retailer images without checking usage rights.

Application advice is general guidance. Actual performance and suitable application vary by formula, skin, climate and label instructions.
