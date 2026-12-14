# ORVÈNE — Skin & Scent

A mobile-first fragrance and skincare portfolio demo by Sugan Chandrasekar.

Run **npm start** with Node.js 22 or later and open http://127.0.0.1:4173. Run **npm test** for checkout tests. No dependencies or credentials required.

Select a product and choose View in 3D. Drag horizontally or use arrow keys. The canvas renderer projects simplified 3D models. Photos are generated concept artwork. Update the sample products and LKR prices in catalog.js.

Saved products and the bag stay in the browser. POST /api/checkout validates quantities and calculates a simulated receipt. It does not store orders, charge customers or arrange delivery.

Deploy the repository root on Vercel using Other with default settings. Keep api/checkout.js in its subdirectory.

Eight sample products, two display themes and a scroll-driven 3D story. Checkout validates the selected delivery rate on the server. Form fields stay in memory on the device. Only the last simulated receipt is saved locally.
