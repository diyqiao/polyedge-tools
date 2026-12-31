(function () {
  "use strict";

  function applyTheme(theme) {
    var root = document.documentElement;
    root.setAttribute("data-theme", theme);
    var btns = document.querySelectorAll("[data-theme-toggle]");
    btns.forEach(function (btn) {
      btn.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
      btn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    });
  }

  function initTheme() {
    var saved = "";
    try {
      saved = localStorage.getItem("polyedge-theme") || "";
    } catch (e) {}
    var initial = saved === "dark" || saved === "light"
      ? saved
      : (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    applyTheme(initial);
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        try {
          localStorage.setItem("polyedge-theme", next);
        } catch (e) {}
        applyTheme(next);
      });
    });
  }

  function num(id, fallback) {
    var el = document.getElementById(id);
    if (!el) return fallback;
    var v = parseFloat(el.value);
    return Number.isFinite(v) ? v : fallback;
  }

  function setText(id, text, cls) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    if (cls !== undefined) {
      el.className = cls;
    }
  }

  function fmtUsd(v) {
    return (v < 0 ? "-$" : "$") + Math.abs(v).toFixed(2);
  }

  function fmtSignedUsd(v, digits) {
    var d = digits === undefined ? 2 : digits;
    var sign = v > 0 ? "+" : (v < 0 ? "-" : "");
    return sign + "$" + Math.abs(v).toFixed(d);
  }

  function fmtPct(v, digits) {
    var d = digits === undefined ? 2 : digits;
    return v.toFixed(d) + "%";
  }

  // Homepage quick edge & fee estimator
  function initQuickCalc() {
    var pEl = document.getElementById("q-price");
    if (!pEl) return;
    function update() {
      var p = Math.max(0.01, Math.min(0.99, num("q-price", 0.92)));
      var theta = Math.max(0, Math.min(0.10, num("q-theta", 0.05)));
      var est = Math.max(0.01, Math.min(0.999, num("q-est", 0.96)));
      var takerFee = theta * p * (1 - p);
      var costTaker = p + takerFee;
      var makerEv = (est - p) / p * 100;
      var takerEv = (est - costTaker) / costTaker * 100;
      setText("q-taker-fee", fmtUsd(takerFee) + " / share");
      setText("q-maker-ev", fmtPct(makerEv, 2), "metric-val " + (makerEv >= 0 ? "pos" : "neg"));
      setText("q-taker-ev", fmtPct(takerEv, 2), "metric-val " + (takerEv >= 0 ? "pos" : "neg"));
    }
    ["q-price", "q-theta", "q-est"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("input", update);
    });
    update();
  }

  // Dedicated Fee Curve Calculator
  function initFeeCalc() {
    var pEl = document.getElementById("fee-price");
    if (!pEl) return;
    function update() {
      var p = Math.max(0.01, Math.min(0.99, num("fee-price", 0.50)));
      var shares = Math.max(1, num("fee-shares", 1000));
      var theta = Math.max(0, Math.min(0.10, num("fee-theta", 0.05)));
      var feePerShare = theta * p * (1 - p);
      var totalTakerFee = feePerShare * shares;
      var breakevenTaker = Math.min(0.9999, p + feePerShare);
      var effRate = p > 0 ? (feePerShare / p) * 100 : 0;

      setText("fee-per-share", "$" + feePerShare.toFixed(4));
      setText("fee-total-taker", fmtUsd(totalTakerFee));
      setText("fee-breakeven", (breakevenTaker * 100).toFixed(2) + "%");
      setText("fee-eff-rate", fmtPct(effRate, 3));

      var chart = document.getElementById("fee-curve-chart");
      if (chart) {
        var pts = [0.05, 0.15, 0.25, 0.35, 0.50, 0.65, 0.75, 0.85, 0.95];
        var maxF = Math.max(0.0001, theta * 0.25);
        chart.innerHTML = pts.map(function (px) {
          var f = theta * px * (1 - px);
          var pctH = Math.max(3, Math.round((f / maxF) * 90));
          return '<div class="bar-col"><span>' + (f * 100).toFixed(2) + 'c</span><div class="bar-fill" style="height:' + pctH + 'px"></div><span>' + px.toFixed(2) + '</span></div>';
        }).join("");
      }
    }
    ["fee-price", "fee-shares", "fee-theta"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("input", update);
    });
    update();
  }

  // Binary & NegRisk Arbitrage Calculator
  function initArbCalc() {
    var container = document.getElementById("arb-rows");
    if (!container) return;
    var addBtn = document.getElementById("arb-add-leg");
    var presetBin = document.getElementById("arb-preset-binary");
    var presetNeg = document.getElementById("arb-preset-negrisk");

    function rowHtml(label, ask, depth) {
      return (
        '<div class="arb-row">' +
        '<input type="text" class="arb-lbl" value="' + label + '" aria-label="Outcome label" />' +
        '<input type="number" class="arb-ask" min="0.001" max="0.999" step="0.001" value="' + ask + '" aria-label="Best ask price" />' +
        '<input type="number" class="arb-depth" min="0" step="10" value="' + depth + '" aria-label="Available USD depth" />' +
        '<button type="button" class="btn arb-del" aria-label="Remove leg">Remove</button>' +
        '</div>'
      );
    }

    function bindRowEvents() {
      container.querySelectorAll("input").forEach(function (inp) {
        inp.addEventListener("input", recalc);
      });
      container.querySelectorAll(".arb-del").forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (container.children.length > 2) {
            btn.parentElement.remove();
            recalc();
          }
        });
      });
    }

    function loadRows(rows) {
      container.innerHTML = rows.map(function (r) { return rowHtml(r[0], r[1], r[2]); }).join("");
      bindRowEvents();
      recalc();
    }

    function recalc() {
      var feeMode = document.getElementById("arb-fee-mode").value;
      var theta = feeMode === "taker_5" ? 0.05 : feeMode === "taker_1" ? 0.01 : 0.0;
      var days = Math.max(0.25, num("arb-days", 14));
      var incomplete = document.getElementById("arb-incomplete").checked;
      var sumAsk = 0;
      var sumFee = 0;
      var minDepth = Infinity;

      container.querySelectorAll(".arb-row").forEach(function (row) {
        var ask = parseFloat(row.querySelector(".arb-ask").value) || 0;
        var depth = parseFloat(row.querySelector(".arb-depth").value) || 0;
        sumAsk += ask;
        sumFee += theta * ask * (1 - ask);
        if (depth < minDepth) minDepth = depth;
      });
      if (!Number.isFinite(minDepth)) minDepth = 0;

      var totalCost = sumAsk + sumFee;
      var netEdge = 1.0 - totalCost;
      var roi = totalCost > 0 ? (netEdge / totalCost) * 100 : 0;
      var apy = roi * (365 / days);

      setText("arb-sum-ask", fmtUsd(sumAsk));
      setText("arb-sum-fee", fmtUsd(sumFee));
      setText("arb-total-cost", fmtUsd(totalCost));
      setText("arb-net-edge", fmtSignedUsd(netEdge, 2), "metric-val " + (netEdge > 0 ? "pos" : "neg"));
      setText("arb-apy", (apy >= 0 ? "+" : "") + fmtPct(apy, 1), "metric-val " + (apy > 0 ? "pos" : "neg"));
      setText("arb-max-size", fmtUsd(minDepth));

      var banner = document.getElementById("arb-status");
      if (banner) {
        if (incomplete) {
          banner.className = "callout callout-risk";
          banner.textContent = "BLOCKED: Incomplete or augmented NegRisk event. Unlisted 'Other' outcomes break full-set redemption parity.";
        } else if (netEdge > 0.005) {
          banner.className = "callout callout-ok";
          banner.textContent = "Positive theoretical edge after modeled fees. Verify simultaneous fill depth across all legs before execution.";
        } else if (netEdge > 0) {
          banner.className = "callout callout-warn";
          banner.textContent = "Thin edge (<0.5%). Slippage or partial leg fills can turn this negative.";
        } else {
          banner.className = "callout callout-risk";
          banner.textContent = "No bundle arbitrage at current asks and fee mode (total cost >= $1.00).";
        }
      }
    }

    if (addBtn) {
      addBtn.addEventListener("click", function () {
        var idx = container.children.length + 1;
        container.insertAdjacentHTML("beforeend", rowHtml("Outcome " + idx, "0.10", "500"));
        bindRowEvents();
        recalc();
      });
    }
    if (presetBin) {
      presetBin.addEventListener("click", function () {
        document.getElementById("arb-incomplete").checked = false;
        loadRows([["YES", "0.48", "1200"], ["NO", "0.50", "950"]]);
      });
    }
    if (presetNeg) {
      presetNeg.addEventListener("click", function () {
        document.getElementById("arb-incomplete").checked = false;
        loadRows([["Candidate A", "0.41", "800"], ["Candidate B", "0.33", "600"], ["Candidate C", "0.24", "450"]]);
      });
    }
    ["arb-fee-mode", "arb-days", "arb-incomplete"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("input", recalc);
      if (el) el.addEventListener("change", recalc);
    });
    loadRows([["YES", "0.48", "1200"], ["NO", "0.50", "950"]]);
  }

  // Kelly Position Sizer
  function initKellyCalc() {
    var bEl = document.getElementById("k-bankroll");
    if (!bEl) return;
    function update() {
      var bankroll = Math.max(10, num("k-bankroll", 2000));
      var price = Math.max(0.01, Math.min(0.99, num("k-price", 0.90)));
      var pTrue = Math.max(0.01, Math.min(0.999, num("k-prob", 0.95)));
      var theta = Math.max(0, Math.min(0.10, num("k-theta", 0.01)));
      var slipBps = Math.max(0, Math.min(500, num("k-slip", 15)));
      var effCost = Math.min(0.999, price * (1 + slipBps / 10000) + theta * price * (1 - price));
      var b = (1 - effCost) / effCost;
      var fullKelly = b > 0 ? Math.max(0, (pTrue * b - (1 - pTrue)) / b) : 0;
      var halfK = fullKelly * 0.5;
      var qtrK = fullKelly * 0.25;
      var cappedPct = Math.min(qtrK, 0.10);
      var evShare = pTrue - effCost;

      setText("k-eff-cost", "$" + effCost.toFixed(4));
      setText("k-ev", fmtSignedUsd(evShare, 4), "metric-val " + (evShare > 0 ? "pos" : "neg"));
      setText("k-full", fmtPct(fullKelly * 100, 2) + " (" + fmtUsd(bankroll * fullKelly) + ")");
      setText("k-half", fmtPct(halfK * 100, 2) + " (" + fmtUsd(bankroll * halfK) + ")");
      setText("k-quarter", fmtPct(qtrK * 100, 2) + " (" + fmtUsd(bankroll * qtrK) + ")");
      setText("k-capped", fmtPct(cappedPct * 100, 2) + " (" + fmtUsd(bankroll * cappedPct) + ")", "metric-val pos");
    }
    ["k-bankroll", "k-price", "k-prob", "k-theta", "k-slip"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("input", update);
    });
    update();
  }

  // Tail-Carry Yield & UMA Ambiguity Scorer
  function initTailCalc() {
    var pEl = document.getElementById("t-price");
    if (!pEl) return;
    function update() {
      var ask = Math.max(0.50, Math.min(0.998, num("t-price", 0.96)));
      var days = Math.max(0.25, num("t-days", 7));
      var theta = Math.max(0, Math.min(0.10, num("t-theta", 0.01)));
      var fee = theta * ask * (1 - ask);
      var cost = Math.min(0.999, ask + fee);
      var riskCount = 0;
      document.querySelectorAll(".uma-flag").forEach(function (cb) {
        if (cb.checked) riskCount += 1;
      });
      // Conservative reversal haircut per flagged UMA risk item
      var revProb = 0.005 + riskCount * 0.018;
      var rawYield = (1 - cost) / cost;
      var rawApy = rawYield * (365 / days) * 100;
      var riskAdjEv = ((1 - revProb) * 1.0 - cost) / cost;
      var adjApy = riskAdjEv * (365 / days) * 100;

      setText("t-fee", "$" + fee.toFixed(4));
      setText("t-raw-apy", fmtPct(rawApy, 1), "metric-val pos");
      setText("t-rev-haircut", fmtPct(revProb * 100, 2), "metric-val " + (riskCount >= 2 ? "neg" : "warn"));
      setText("t-adj-ev", (riskAdjEv >= 0 ? "+" : "") + fmtPct(riskAdjEv * 100, 2) + " / trade", "metric-val " + (riskAdjEv > 0 ? "pos" : "neg"));
      setText("t-adj-apy", (adjApy >= 0 ? "+" : "") + fmtPct(adjApy, 1), "metric-val " + (adjApy > 0 ? "pos" : "neg"));

      var box = document.getElementById("t-verdict");
      if (box) {
        if (riskCount >= 3 || riskAdjEv <= 0) {
          box.className = "callout callout-risk";
          box.textContent = "REJECT: Too many oracle ambiguity flags or negative risk-adjusted EV. Skip high-probability bond trade.";
        } else if (riskCount >= 1) {
          box.className = "callout callout-warn";
          box.textContent = "WARN: Minor ambiguity detected (" + riskCount + " flag(s)). Read the exact primary resolution source before sizing.";
        } else {
          box.className = "callout callout-ok";
          box.textContent = "PASS (Checklist): Zero ambiguity flags selected. Verify orderbook exit liquidity before entering.";
        }
      }
    }
    ["t-price", "t-days", "t-theta"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("input", update);
    });
    document.querySelectorAll(".uma-flag").forEach(function (cb) {
      cb.addEventListener("change", update);
    });
    update();
  }

  // Honest monetization + live instant USDC checkout modal wiring
  function initMonetization() {
    var cfg = window.POLYEDGE_MONETIZATION;
    if (!cfg) return;

    var modal = document.getElementById("checkout-modal");
    var mTitle = document.getElementById("modal-title");
    var mBody = document.getElementById("modal-body");
    var mClose = document.getElementById("modal-close");

    function clearDynamic() {
      var prev = document.getElementById("usdc-dynamic-box");
      if (prev && prev.parentNode) prev.parentNode.removeChild(prev);
    }

    function showPending(title, note) {
      if (!modal) return;
      clearDynamic();
      mTitle.textContent = title + " — Pending Activation";
      mBody.textContent = note + " No payment has been charged and no fake order was created.";
      modal.classList.add("open");
    }

    function showUsdcCheckout(key, item) {
      if (!modal) return;
      clearDynamic();
      var isSol = key.toLowerCase().indexOf("solana") >= 0 || (item.network || "").toLowerCase().indexOf("solana") >= 0;
      var netKey = isSol ? "solana" : "polygon";
      var productId = item.productId || cfg.productId || "polyedge";
      var verifyUrl = cfg.verifyApiUrl || "";
      var supportEmail = cfg.supportEmail || "support@polyedgelab.com";
      var minAmt = Number(item.minUsd || (Number(item.priceUsd || 29) - 0.5)).toFixed(2);

      mTitle.textContent = item.label || "Instant USDC Checkout";
      mBody.textContent = "Send $" + item.priceUsd + " USDC on " + item.network + " to the address below, then paste your transaction hash to verify on-chain and unlock instant download.";

      var wrap = document.createElement("div");
      wrap.id = "usdc-dynamic-box";
      wrap.className = "usdc-box";

      var addrLbl = document.createElement("label");
      addrLbl.className = "usdc-label";
      addrLbl.setAttribute("for", "usdc-addr-input");
      addrLbl.textContent = item.network + " receiving address";
      wrap.appendChild(addrLbl);

      var addrRow = document.createElement("div");
      addrRow.className = "usdc-addr-row";
      var addrInp = document.createElement("input");
      addrInp.id = "usdc-addr-input";
      addrInp.type = "text";
      addrInp.readOnly = true;
      addrInp.value = item.address;
      addrRow.appendChild(addrInp);

      var copyBtn = document.createElement("button");
      copyBtn.id = "usdc-copy-btn";
      copyBtn.type = "button";
      copyBtn.className = "btn";
      copyBtn.textContent = "Copy";
      copyBtn.addEventListener("click", function () {
        var val = addrInp.value;
        function done() {
          copyBtn.textContent = "Copied";
          setTimeout(function () { copyBtn.textContent = "Copy"; }, 1500);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(val).then(done).catch(function () {
            addrInp.select();
            try { document.execCommand("copy"); } catch (e) {}
            done();
          });
        } else {
          addrInp.select();
          try { document.execCommand("copy"); } catch (e) {}
          done();
        }
      });
      addrRow.appendChild(copyBtn);
      wrap.appendChild(addrRow);

      var txLbl = document.createElement("label");
      txLbl.className = "usdc-label";
      txLbl.setAttribute("for", "usdc-tx-input");
      txLbl.textContent = isSol ? "Solana transaction signature" : "Polygon transaction hash (0x...)";
      wrap.appendChild(txLbl);

      var txInp = document.createElement("input");
      txInp.id = "usdc-tx-input";
      txInp.className = "usdc-input";
      txInp.type = "text";
      txInp.placeholder = isSol ? "Paste base58 signature after sending" : "0x... (66 characters)";
      wrap.appendChild(txInp);

      var emailInp = document.createElement("input");
      emailInp.id = "usdc-email-input";
      emailInp.className = "usdc-input";
      emailInp.type = "email";
      emailInp.placeholder = "Optional receipt email (for manual support)";
      wrap.appendChild(emailInp);

      var verifyBtn = document.createElement("button");
      verifyBtn.id = "usdc-verify-btn";
      verifyBtn.type = "button";
      verifyBtn.className = "btn btn-primary";
      verifyBtn.textContent = "Verify Payment & Unlock Download";
      wrap.appendChild(verifyBtn);

      var statusBox = document.createElement("div");
      statusBox.id = "usdc-status-box";
      statusBox.className = "callout";
      statusBox.textContent = "Minimum accepted: $" + minAmt + " USDC. Support: " + supportEmail + ".";
      wrap.appendChild(statusBox);

      verifyBtn.addEventListener("click", function () {
        var tx = (txInp.value || "").trim();
        var email = (emailInp.value || "").trim();
        if (!tx) {
          statusBox.className = "callout callout-risk";
          statusBox.textContent = "Enter your transaction hash first. No order has been created.";
          return;
        }
        if (!verifyUrl) {
          statusBox.className = "callout callout-warn";
          statusBox.textContent = "Automated verification endpoint is offline. Email " + supportEmail + " with txHash " + tx + ".";
          return;
        }
        verifyBtn.disabled = true;
        verifyBtn.textContent = "Checking on-chain...";
        statusBox.className = "callout";
        statusBox.textContent = "Querying " + item.network + " mainnet...";

        fetch(verifyUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ product: productId, network: netKey, tx_hash: tx, email: email })
        })
          .then(function (resp) {
            return resp.json().then(function (data) { return { ok: resp.ok, status: resp.status, data: data }; });
          })
          .then(function (res) {
            if (res.ok && res.data && res.data.ok && Array.isArray(res.data.downloads)) {
              statusBox.className = "callout callout-ok";
              statusBox.textContent = "Verified $" + Number(res.data.amount_usdc).toFixed(2) + " USDC on " + res.data.network + ". Download link(s) expire in 24 hours:";
              var dlWrap = document.createElement("div");
              dlWrap.className = "usdc-downloads";
              res.data.downloads.forEach(function (dl) {
                var a = document.createElement("a");
                a.className = "btn btn-primary";
                a.href = dl.url;
                a.rel = "noopener";
                a.textContent = "Download " + dl.filename;
                dlWrap.appendChild(a);
              });
              statusBox.appendChild(dlWrap);
            } else {
              statusBox.className = "callout callout-risk";
              var msg = (res.data && res.data.error) ? res.data.error : "Payment could not be verified yet.";
              statusBox.textContent = msg + " If you already sent funds, email " + supportEmail + " with your txHash.";
            }
          })
          .catch(function () {
            statusBox.className = "callout callout-warn";
            statusBox.textContent = "Could not reach verification server. Please retry or email " + supportEmail + " with your txHash.";
          })
          .finally(function () {
            verifyBtn.disabled = false;
            verifyBtn.textContent = "Verify Payment & Unlock Download";
          });
      });

      mBody.insertAdjacentElement("afterend", wrap);
      modal.classList.add("open");
    }

    if (mClose && modal) {
      mClose.addEventListener("click", function () { modal.classList.remove("open"); });
      modal.addEventListener("click", function (ev) {
        if (ev.target === modal) modal.classList.remove("open");
      });
    }

    document.querySelectorAll("[data-checkout]").forEach(function (btn) {
      var key = btn.getAttribute("data-checkout");
      var item = cfg.checkouts && cfg.checkouts[key];
      if (!item) return;
      btn.addEventListener("click", function (ev) {
        ev.preventDefault();
        if (item.activated && item.url) {
          window.open(item.url, "_blank", "noopener,noreferrer");
        } else if (item.activated && item.address) {
          showUsdcCheckout(key, item);
        } else {
          showPending(item.label, item.note || "This checkout rail is not yet live.");
        }
      });
    });

    var affGrid = document.getElementById("affiliate-grid");
    if (affGrid && Array.isArray(cfg.affiliates)) {
      affGrid.innerHTML = cfg.affiliates.map(function (a) {
        var actionHtml = a.activated && a.url
          ? '<a class="btn" href="' + a.url + '" target="_blank" rel="sponsored noopener noreferrer">Visit Partner</a>'
          : '<button type="button" class="btn" data-partner-pending="' + a.name + '">Pending Partner Link</button>';
        return (
          '<article class="card">' +
          '<span class="badge badge-warn">' + a.category + '</span>' +
          '<h3 style="margin-top:8px">' + a.name + '</h3>' +
          '<p style="font-size:14px;color:var(--text-muted);margin:0 0 12px">' + a.desc + '</p>' +
          actionHtml +
          '</article>'
        );
      }).join("");
      affGrid.querySelectorAll("[data-partner-pending]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          showPending(btn.getAttribute("data-partner-pending"), "Affiliate partner link will appear here after commercial approval.");
        });
      });
    }
  }

  // Implied Probability, Odds & No-Vig Converter
  function gcd(a, b) {
    a = Math.abs(Math.round(a));
    b = Math.abs(Math.round(b));
    while (b !== 0) {
      var t = b;
      b = a % b;
      a = t;
    }
    return a || 1;
  }

  function toAmerican(p) {
    if (p <= 0.5) {
      return "+" + Math.round(((1 / p) - 1) * 100);
    }
    return "-" + Math.round((p / (1 - p)) * 100);
  }

  function parseAmerican(txt) {
    var s = String(txt || "").trim().replace(/\s+/g, "");
    var v = parseFloat(s);
    if (!Number.isFinite(v) || Math.abs(v) < 100) return NaN;
    if (v > 0) return 100 / (v + 100);
    var absV = Math.abs(v);
    return absV / (absV + 100);
  }

  function toFractional(p) {
    var numRaw = Math.round((1 - p) * 100);
    var denRaw = Math.round(p * 100);
    if (denRaw <= 0 || numRaw <= 0) return "—";
    var g = gcd(numRaw, denRaw);
    return (numRaw / g) + "/" + (denRaw / g);
  }

  function initOddsConverter() {
    var priceEl = document.getElementById("oc-price");
    if (!priceEl) return;
    var probEl = document.getElementById("oc-prob");
    var decEl = document.getElementById("oc-dec");
    var usEl = document.getElementById("oc-us");
    var syncing = false;

    function renderFromProb(p, source) {
      if (syncing) return;
      syncing = true;
      p = Math.max(0.01, Math.min(0.99, p));
      if (source !== "price") priceEl.value = p.toFixed(2);
      if (source !== "prob") probEl.value = (p * 100).toFixed(2);
      if (source !== "dec") decEl.value = (1 / p).toFixed(2);
      if (source !== "us") usEl.value = toAmerican(p);
      setText("oc-frac", toFractional(p));
      setText("oc-be-1", fmtPct(Math.min(0.9999, p + 0.01 * p * (1 - p)) * 100, 2));
      setText("oc-be-5", fmtPct(Math.min(0.9999, p + 0.05 * p * (1 - p)) * 100, 2));
      syncing = false;
    }

    priceEl.addEventListener("input", function () {
      var v = parseFloat(priceEl.value);
      if (Number.isFinite(v)) renderFromProb(v, "price");
    });
    probEl.addEventListener("input", function () {
      var v = parseFloat(probEl.value);
      if (Number.isFinite(v)) renderFromProb(v / 100, "prob");
    });
    decEl.addEventListener("input", function () {
      var v = parseFloat(decEl.value);
      if (Number.isFinite(v) && v > 1.01) renderFromProb(1 / v, "dec");
    });
    usEl.addEventListener("input", function () {
      var p = parseAmerican(usEl.value);
      if (Number.isFinite(p)) renderFromProb(p, "us");
    });
    renderFromProb(0.50, "init");

    function updateNoVig() {
      var a = Math.max(1.01, num("nv-a", 1.91));
      var b = Math.max(1.01, num("nv-b", 1.91));
      var cRaw = document.getElementById("nv-c") ? document.getElementById("nv-c").value.trim() : "";
      var c = cRaw ? parseFloat(cRaw) : 0;
      var impA = 1 / a;
      var impB = 1 / b;
      var impC = (Number.isFinite(c) && c > 1.01) ? (1 / c) : 0;
      var totalImp = impA + impB + impC;
      var vig = (totalImp - 1) * 100;
      var fairA = impA / totalImp;
      var ask = Math.max(0.01, Math.min(0.99, num("nv-poly", 0.48)));
      var theta = Math.max(0, Math.min(0.10, num("nv-theta", 0.05)));
      var takerCost = Math.min(0.999, ask + theta * ask * (1 - ask));
      var makerEv = ((fairA - ask) / ask) * 100;
      var takerEv = ((fairA - takerCost) / takerCost) * 100;

      setText("nv-vig", fmtPct(vig, 2));
      setText("nv-fair-a", fmtPct(fairA * 100, 2));
      setText("nv-maker-ev", (makerEv >= 0 ? "+" : "") + fmtPct(makerEv, 2), "metric-val " + (makerEv >= 0 ? "pos" : "neg"));
      setText("nv-taker-ev", (takerEv >= 0 ? "+" : "") + fmtPct(takerEv, 2), "metric-val " + (takerEv >= 0 ? "pos" : "neg"));

      var box = document.getElementById("nv-verdict");
      if (box) {
        if (takerEv > 0.5) {
          box.className = "callout callout-ok";
          box.textContent = "Positive expected value even as a Taker after stripping sportsbook vig and modeled fees.";
        } else if (makerEv > 0.5) {
          box.className = "callout callout-warn";
          box.textContent = "Maker-only edge: Taker fees erase the edge, so rest a 0% limit order instead of crossing the spread.";
        } else {
          box.className = "callout callout-risk";
          box.textContent = "Negative edge against no-vig benchmark. Wait for a better ask or skip.";
        }
      }
    }

    ["nv-a", "nv-b", "nv-c", "nv-poly", "nv-theta"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", updateNoVig);
        el.addEventListener("change", updateNoVig);
      }
    });
    updateNoVig();
  }

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    initQuickCalc();
    initFeeCalc();
    initArbCalc();
    initKellyCalc();
    initTailCalc();
    initOddsConverter();
    initMonetization();
  });
})();
