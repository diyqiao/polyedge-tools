/*
 * PolyEdge Tools monetization configuration.
 * Replace placeholder URLs/addresses ONLY after live merchant verification.
 * While `activated` is false, UI buttons display an honest "Pending Activation" modal
 * and never simulate a completed payment.
 */
window.POLYEDGE_MONETIZATION = {
  brand: "PolyEdge Tools",
  version: "2026.12",
  contactLabel: "Support channel opens upon merchant activation",
  checkouts: {
    creemPro: {
      label: "Buy Pro Toolkit via Creem.io (Card / Apple Pay)",
      priceUsd: 29,
      feeSummary: "MoR fee: 3.9% + $0.40 | Supports Polygon USDC & bank payouts",
      url: "",
      activated: false,
      note: "Creem.io Merchant-of-Record checkout link is pending live approval."
    },
    paddlePro: {
      label: "Backup Checkout via Paddle",
      priceUsd: 29,
      feeSummary: "MoR fee: 5% + $0.50 | Monthly payout via Payoneer or SWIFT",
      url: "",
      activated: false,
      note: "Paddle backup checkout URL is pending live approval."
    },
    usdcPolygon: {
      label: "Pay $29 USDC (Polygon Network)",
      priceUsd: 29,
      network: "Polygon PoS (USDC native)",
      address: "",
      activated: false,
      note: "Dedicated receiving address is pending deployment of the order verification webhook."
    },
    usdcSolana: {
      label: "Pay $29 USDC (Solana Network)",
      priceUsd: 29,
      network: "Solana (SPL USDC)",
      address: "",
      activated: false,
      note: "Dedicated Solana USDC address is pending deployment."
    }
  },
  affiliates: [
    {
      name: "Charting & Event Alerting Workspace",
      category: "Analytics",
      desc: "Multi-timeframe overlays and webhook alerts for macro catalysts driving prediction odds.",
      tag: "Partner Slot",
      url: "",
      activated: false
    },
    {
      name: "Low-Latency Polygon RPC Provider",
      category: "Infrastructure",
      desc: "Dedicated archive and WebSocket nodes for orderbook indexing and settlement tracking.",
      tag: "Partner Slot",
      url: "",
      activated: false
    },
    {
      name: "Hardware Wallet Cold Storage",
      category: "Security",
      desc: "Air-gapped signing devices to isolate long-term USDC reserves from hot trading keys.",
      tag: "Partner Slot",
      url: "",
      activated: false
    }
  ]
};
