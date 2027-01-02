/*
 * PolyEdge Tools monetization configuration.
 * Replace placeholder URLs/addresses ONLY after live merchant verification.
 * While `activated` is false, UI buttons display an honest "Pending Activation" modal
 * and never simulate a completed payment.
 */
window.POLYEDGE_MONETIZATION = {
  "brand": "PolyEdge Tools",
  "version": "2026.12",
  "contactLabel": "Support: support@polyedgelab.com",
  "checkouts": {
    "gumroadPro": {
      "label": "Buy Pro Toolkit via Card / PayPal / Apple Pay (Gumroad)",
      "priceUsd": 4.99,
      "feeSummary": "Merchant of Record checkout via Gumroad | Cards, Apple Pay & PayPal",
      "url": "https://quantedgelab.gumroad.com/l/polyedge-pro-toolkit?utm_campaign=toolkitpath&utm_medium=website&utm_source=polyedgelab",
      "activated": true,
      "note": "Live Gumroad Merchant-of-Record checkout."
    },
    "gumroadBundle": {
      "label": "Buy Both Packs via Card / PayPal ($9.90 — Gumroad)",
      "productId": "bundle",
      "priceUsd": 9.90,
      "feeSummary": "PolyEdge + FundingEdge v2.0 ZIPs | Save $1.08",
      "url": "https://quantedgelab.gumroad.com/l/quant-research-bundle?utm_campaign=bundlepath&utm_medium=website&utm_source=polyedgelab",
      "activated": true,
      "note": "Live Gumroad bundle checkout."
    },
    "dodoPro": {
      "label": "Backup Card Checkout via Dodo Payments",
      "priceUsd": 4.99,
      "feeSummary": "MoR fee: 4.0% + $0.40 | Cards & local wallets",
      "url": "",
      "activated": false,
      "note": "Dodo Payments Merchant-of-Record onboarding is in identity verification."
    },
    "creemPro": {
      "label": "Buy Pro Toolkit via Creem.io (Card / Apple Pay)",
      "priceUsd": 4.99,
      "feeSummary": "MoR fee: 3.9% + $0.40 | Supports Polygon USDC & bank payouts",
      "url": "",
      "activated": false,
      "note": "Creem.io Merchant-of-Record verification is pending human review."
    },
    "paddlePro": {
      "label": "Backup Checkout via Paddle",
      "priceUsd": 4.99,
      "feeSummary": "MoR fee: 5% + $0.50 | Monthly payout via Payoneer or SWIFT",
      "url": "",
      "activated": false,
      "note": "Paddle backup checkout URL is pending live approval."
    },
    "usdcPolygon": {
      "label": "Pay $4.99 USDC (Polygon Network)",
      "priceUsd": 4.99,
      "network": "Polygon PoS (USDC native)",
      "address": "0x203DDb3f17871B98f3a86B4623401AF5404E5608",
      "activated": true,
      "note": "Polygon PoS native USDC rail active."
    },
    "usdcSolana": {
      "label": "Pay $4.99 USDC (Solana Network)",
      "priceUsd": 4.99,
      "network": "Solana (SPL USDC)",
      "address": "HmVnYEi7t2bNhZMpLUAbW38WeduMd1mkzF3dXq3AfwGi",
      "activated": true,
      "note": "Solana SPL USDC rail active."
    },
    "bundlePolygon": {
      "label": "Buy Both Packs \u2014 $9.90 USDC (Polygon Network)",
      "productId": "bundle",
      "priceUsd": 9.90,
      "minUsd": 9.90,
      "network": "Polygon PoS (USDC native)",
      "address": "0x203DDb3f17871B98f3a86B4623401AF5404E5608",
      "activated": true,
      "note": "Cross-pack bundle Polygon PoS native USDC rail active."
    },
    "bundleSolana": {
      "label": "Buy Both Packs \u2014 $9.90 USDC (Solana Network)",
      "productId": "bundle",
      "priceUsd": 9.90,
      "minUsd": 9.90,
      "network": "Solana (SPL USDC)",
      "address": "HmVnYEi7t2bNhZMpLUAbW38WeduMd1mkzF3dXq3AfwGi",
      "activated": true,
      "note": "Cross-pack bundle Solana SPL USDC rail active."
    }
  },
  "affiliates": [
    {
      "name": "Charting & Event Alerting Workspace",
      "category": "Analytics",
      "desc": "Multi-timeframe overlays and webhook alerts for macro catalysts driving prediction odds.",
      "tag": "Partner Slot",
      "url": "",
      "activated": false
    },
    {
      "name": "Low-Latency Polygon RPC Provider",
      "category": "Infrastructure",
      "desc": "Dedicated archive and WebSocket nodes for orderbook indexing and settlement tracking.",
      "tag": "Partner Slot",
      "url": "",
      "activated": false
    },
    {
      "name": "Hardware Wallet Cold Storage",
      "category": "Security",
      "desc": "Air-gapped signing devices to isolate long-term USDC reserves from hot trading keys.",
      "tag": "Partner Slot",
      "url": "",
      "activated": false
    }
  ],
  "supportEmail": "support@polyedgelab.com",
  "verifyApiUrl": "https://lisahost-us3.taild78432.ts.net/api/usdc-verify",
  "productId": "polyedge"
};
