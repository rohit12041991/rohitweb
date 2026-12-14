(function () {
  "use strict";

  const root = document.documentElement;
  const toastEl = document.getElementById("toast");

  // Email is assembled at runtime so Cloudflare's email obfuscation can't rewrite it
  const EMAIL = ["rhtwadgaonkar", "gmail.com"].join("@");
  document.querySelectorAll(".js-email").forEach((a) => {
    a.textContent = EMAIL;
    a.setAttribute("href", `mailto:${EMAIL}`);
  });
  document.querySelectorAll("[data-copy-email]").forEach((b) => b.setAttribute("data-copy", EMAIL));

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2400);
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg || "Copied to clipboard");
    } catch (_) {
      const tmp = document.createElement("textarea");
      tmp.value = text;
      tmp.style.position = "fixed";
      tmp.style.opacity = "0";
      document.body.appendChild(tmp);
      tmp.select();
      try {
        document.execCommand("copy");
        showToast(successMsg || "Copied to clipboard");
      } catch (__) {
        showToast(text);
      }
      document.body.removeChild(tmp);
    }
  }

  /* ----------------------------------------
   * 1. Year & Live IST Clock
   * -------------------------------------- */
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const istClockEl = document.getElementById("istClock");
  function updateIstClock() {
    if (!istClockEl) return;
    try {
      const now = new Date();
      const formatted = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(now);
      istClockEl.textContent = `IST ${formatted}`;
    } catch (_) {
      istClockEl.textContent = "IST";
    }
  }
  updateIstClock();
  setInterval(updateIstClock, 1000);

  /* ----------------------------------------
   * 2. Theme Toggle & Persistence
   * -------------------------------------- */
  const themeBtn = document.getElementById("themeBtn");
  const sunIcon = document.getElementById("sunIcon");
  const moonIcon = document.getElementById("moonIcon");

  function syncThemeIcons() {
    const isDark = root.classList.contains("dark");
    if (sunIcon) sunIcon.style.display = isDark ? "inline" : "none";
    if (moonIcon) moonIcon.style.display = isDark ? "none" : "inline";
  }

  function applyTheme(mode) {
    if (mode === "light") {
      root.classList.remove("dark");
    } else {
      root.classList.add("dark");
    }
    localStorage.setItem("kp_theme", mode);
    syncThemeIcons();
  }

  const savedTheme = localStorage.getItem("kp_theme");
  applyTheme(savedTheme === "light" ? "light" : "dark");

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.classList.contains("dark") ? "light" : "dark";
      applyTheme(next);
      showToast(`Switched to ${next} theme`);
    });
  }

  /* ----------------------------------------
   * 2b. Visitor-selectable colour palettes
   * -------------------------------------- */
  const PALETTES = { noir: "Black & Yellow", sage: "Grey & Green", slate: "Slate Blue", amber: "Warm Amber", violet: "Soft Violet", ocean: "Ocean Teal" };
  const paletteBtn = document.getElementById("paletteBtn");
  const palettePop = document.getElementById("palettePop");
  const paletteOpts = document.querySelectorAll(".palette-opt");

  function applyPalette(key, announce) {
    if (!PALETTES[key]) key = "noir";
    if (key === "noir") root.removeAttribute("data-palette");
    else root.setAttribute("data-palette", key);
    paletteOpts.forEach((b) => b.setAttribute("aria-pressed", b.dataset.palette === key ? "true" : "false"));
    try { localStorage.setItem("kp_palette_v2", key); } catch (e) {}
    if (announce) showToast(`Palette: ${PALETTES[key]}`);
  }

  function setPalettePop(open) {
    if (!palettePop || !paletteBtn) return;
    palettePop.classList.toggle("open", open);
    paletteBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  let savedPalette = "noir";
  try { savedPalette = localStorage.getItem("kp_palette_v2") || "noir"; } catch (e) {}
  applyPalette(savedPalette, false);

  if (paletteBtn && palettePop) {
    paletteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setPalettePop(!palettePop.classList.contains("open"));
    });
    paletteOpts.forEach((b) => b.addEventListener("click", () => applyPalette(b.dataset.palette, true)));
    document.addEventListener("click", (e) => {
      if (!palettePop.contains(e.target) && e.target !== paletteBtn) setPalettePop(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && palettePop.classList.contains("open")) { setPalettePop(false); paletteBtn.focus(); }
    });
  }


  /* ----------------------------------------
   * 2c. "Connect me" button -> jumps to the recruiter / role message form
   * -------------------------------------- */
  const connectBtn = document.getElementById("connectBtn");
  const composerCard = document.getElementById("inquiryForm");
  if (connectBtn) {
    connectBtn.addEventListener("click", (e) => {
      e.preventDefault();
      const target = composerCard || document.getElementById("contact");
      if (!target) return;
      target.scrollIntoView({ behavior: "smooth", block: "center" });
      if (composerCard) {
        composerCard.classList.remove("composer-flash");
        void composerCard.offsetWidth; // restart the highlight animation
        composerCard.classList.add("composer-flash");
        setTimeout(() => composerCard.classList.remove("composer-flash"), 2300);
        const nameInput = document.getElementById("inqName");
        if (nameInput && window.matchMedia("(hover: hover)").matches) {
          setTimeout(() => nameInput.focus({ preventScroll: true }), 800);
        }
      }
    });
    // hide the button once the contact area is on screen
    const contactSection = document.getElementById("contact");
    if (contactSection && "IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        entries.forEach((en) => connectBtn.classList.toggle("is-hidden", en.isIntersecting));
      }, { threshold: 0.25 }).observe(contactSection);
    }
  }


  /* ----------------------------------------
   * 3. Scroll Progress & Section Scroll Spy
   * -------------------------------------- */
  const scrollProgress = document.getElementById("scrollProgress");
  const navLinks = Array.from(document.querySelectorAll(".nav-link, .dock-item, .mobile-drawer-link"));
  const trackedSections = ["top", "summary", "architecture", "experience", "playbook", "credentials", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      scrollProgress.style.width = `${pct.toFixed(1)}%`;
    }

    let currentId = "top";
    const offset = 130;
    for (const sec of trackedSections) {
      if (sec.offsetTop - offset <= scrollTop) {
        currentId = sec.id;
      }
    }

    navLinks.forEach((link) => {
      const target = link.getAttribute("data-section");
      if (target) {
        link.classList.toggle("active", target === currentId);
      }
    });
  }

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  /* ----------------------------------------
   * 4. Mobile Drawer Navigation
   * -------------------------------------- */
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");

  function setDrawerOpen(isOpen) {
    if (!mobileDrawer || !mobileMenuBtn) return;
    mobileDrawer.classList.toggle("open", isOpen);
    mobileMenuBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    document.body.style.overflow = isOpen ? "hidden" : "";
  }

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener("click", () => {
      setDrawerOpen(!mobileDrawer.classList.contains("open"));
    });

    mobileDrawer.addEventListener("click", (e) => {
      if (e.target === mobileDrawer) {
        setDrawerOpen(false);
      }
    });

    mobileDrawer.querySelectorAll("a, button[data-close-drawer]").forEach((el) => {
      el.addEventListener("click", () => setDrawerOpen(false));
    });
  }

  /* ----------------------------------------
   * 5. Hero Interactive Focus Switcher
   * -------------------------------------- */
  const focusData = {
    availability: "Focused on high-availability Linux production environments for business-critical financial and trading platforms, minimizing service disruption.",
    diagnostics: "Hands-on system diagnostics, deep log analysis, and live performance monitoring to isolate root causes rapidly under market-hour pressure.",
    streaming: "Supporting Redis state/caching reliability and Apache Kafka high-throughput pipelines for real-time capital markets data processing.",
    releases: "Coordinating production release cycles, Nginx traffic routing, and AWS operations alongside engineering and infrastructure teams.",
  };

  const focusChips = document.querySelectorAll(".focus-chip");
  const focusBlurb = document.getElementById("focusBlurb");

  focusChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const key = chip.getAttribute("data-focus");
      focusChips.forEach((c) => {
        c.classList.toggle("active", c === chip);
        c.setAttribute("aria-pressed", c === chip ? "true" : "false");
      });
      if (focusBlurb && key && focusData[key]) {
        focusBlurb.textContent = focusData[key];
      }
    });
  });

  /* ----------------------------------------
   * 6. Interactive Production Ops Terminal
   * -------------------------------------- */
  const terminalBody = document.getElementById("terminalBody");
  const terminalInput = document.getElementById("terminalInput");
  const terminalRunBtn = document.getElementById("terminalRunBtn");
  const cmdHistory = [];
  let historyIdx = -1;
  let diagTimers = [];

  function appendTermLine(html, cls = "") {
    if (!terminalBody) return;
    const div = document.createElement("div");
    div.className = `term-line ${cls}`.trim();
    div.innerHTML = html;
    terminalBody.appendChild(div);
    terminalBody.scrollTop = terminalBody.scrollHeight;
  }

  function clearDiagTimers() {
    diagTimers.forEach((t) => clearTimeout(t));
    diagTimers = [];
  }

  function runTerminalCommand(rawCmd) {
    const cmd = rawCmd.trim();
    if (!cmd) return;
    const lower = cmd.toLowerCase();

    cmdHistory.unshift(cmd);
    historyIdx = -1;

    appendTermLine(`<span class="term-prompt">rohit@prod-ops:~$</span> <span class="term-cmd">${escapeHtml(cmd)}</span>`);

    if (lower === "clear") {
      clearDiagTimers();
      if (terminalBody) terminalBody.innerHTML = "";
      appendTermLine('<span class="term-muted">Console cleared. Type "help" or tap a preset above.</span>');
      return;
    }

    if (lower === "help") {
      appendTermLine('<span class="term-info">Available commands:</span>');
      appendTermLine('  whoami       - Role, location, and operational focus');
      appendTermLine('  stack        - Core technical stack & focus areas');
      appendTermLine('  diagnose     - Run simulated prod health check demo');
      appendTermLine('  experience   - Career timeline');
      appendTermLine('  cert         - Certifications & education summary');
      appendTermLine('  contact      - Email, phone, LinkedIn, and address');
      appendTermLine('  theme light  - Switch UI to light mode (or "theme dark")');
      appendTermLine('  clear        - Clear terminal buffer');
      return;
    }

    if (lower === "whoami") {
      appendTermLine('<span class="term-ok">Rohit Wadgaonkar</span> — Team Lead, Technical Operations | Capital Markets');
      appendTermLine('Base: Thane / Nashik, Maharashtra, India');
      appendTermLine('Core:  <span class="term-ok">Linux Operations</span> | <span class="term-ok">Cloud Operations</span> | <span class="term-ok">Linux Networking</span>');
      appendTermLine('Focus: High-availability Linux production operations, trading stability, RCA &amp; release lifecycle.');
      return;
    }

    if (lower === "stack" || lower === "ls skills") {
      appendTermLine('<span class="term-info">Core Production Stack:</span>');
      appendTermLine('  [OS]        Linux Production Environments, System Diagnostics & Log Analysis');
      appendTermLine('  [Cache]     Redis (real-time state & caching reliability)');
      appendTermLine('  [Streaming] Apache Kafka (real-time financial data pipelines)');
      appendTermLine('  [Edge]      Nginx (reverse proxy & traffic routing)');
      appendTermLine('  [Cloud]     AWS Operations (EC2, VPC, Network Firewalls, CloudWatch)');
      return;
    }

    if (lower === "experience") {
      const roles = [
        { company: "Rupeeseed Technologies Ventures Pvt. Ltd.", title: "Team Lead, Technical Ops", meta: "(Sep 2022 – Present · Nashik)", note: "Production monitoring, Linux admin (LVM, patching), incident RCA, releases &amp; BOD/EOD ops for trading systems." },
        { company: "Armia Systems Pvt. Ltd.", title: "Senior System Engineer", note: "Server-side support via email &amp; remote, dedicated-server business clients, bug coordination with developers." },
        { company: "Quick Heal Technologies Ltd.", title: "Technical Support Engineer", note: "Voice, email, chat &amp; remote support; antivirus and malware-prevention guidance." },
        { company: "Sarps Technologies Pvt. Ltd.", title: "Technical Support Engineer – Linux", note: "Linux hosting support: Plesk, cPanel, WHM, website, email &amp; WordPress issues." },
        { company: "TechnoKraft Training &amp; Solutions Pvt. Ltd.", title: "Technical Support Engineer – Linux", note: "Shared-hosting &amp; VPS troubleshooting; calls, chat, email &amp; remote support." },
      ];
      appendTermLine('<span class="term-info">Career History:</span>');
      roles.forEach((r, i) => {
        appendTermLine(`  ${i + 1}. <span class="term-ok">${r.company}</span> · ${r.title}`);
        appendTermLine(`     ${r.meta ? r.meta + " " : ""}${r.note}`);
      });
      return;
    }

    if (lower === "cert") {
      appendTermLine('<span class="term-ok">[CERTIFIED]</span> cPanel Certified (CPP)');
      appendTermLine('<span class="term-info">[ACADEMIC]</span>  B.E., Electronics &amp; Telecommunication — University of Pune (2013 Batch)');
      return;
    }

    if (lower === "contact") {
      appendTermLine(`Email:    <span class="term-ok">${EMAIL}</span>`);
      appendTermLine('Phone:    <span class="term-ok">+91 9518937921 / +91 9763280991</span>');
      appendTermLine('LinkedIn: <span class="term-info">linkedin.com/in/rohit-wadgaonkar-b54517a9</span>');
      appendTermLine('Location: Indira Nagar, Nashik 422009, Maharashtra, India');
      return;
    }

    if (lower === "theme light" || lower === "theme dark") {
      const mode = lower.endsWith("light") ? "light" : "dark";
      applyTheme(mode);
      appendTermLine(`<span class="term-ok">Theme updated to ${mode} mode.</span>`);
      return;
    }

    if (lower === "diagnose" || lower === "incident-sim") {
      clearDiagTimers();
      appendTermLine('<span class="term-warn">[DEMO] Starting simulated capital-markets health check sequence...</span>');
      const steps = [
        { delay: 280, text: '[1/5] nginx -t && systemctl is-active nginx         -> <span class="term-ok">OK (reverse proxy healthy)</span>' },
        { delay: 620, text: '[2/5] redis-cli ping && info memory                 -> <span class="term-ok">PONG (cache hit ratio nominal)</span>' },
        { delay: 960, text: '[3/5] kafka-consumer-groups --describe --all-groups -> <span class="term-ok">LAG 0 (real-time streams synced)</span>' },
        { delay: 1300, text: '[4/5] uptime && journalctl -p err -n 5              -> <span class="term-ok">PASS (0 critical errors)</span>' },
        { delay: 1620, text: '[5/5] Summary: <span class="term-ok">All production pipelines verified · Ready for market flow.</span>' },
      ];
      steps.forEach((step) => {
        const timer = setTimeout(() => {
          appendTermLine(step.text);
        }, step.delay);
        diagTimers.push(timer);
      });
      return;
    }

    appendTermLine(`<span class="term-warn">Unknown command:</span> ${escapeHtml(cmd)}. Type <span class="term-info">help</span> to view available commands.`);
  }

  function escapeHtml(str) {
    return str
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  document.querySelectorAll(".cmd-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const cmd = chip.getAttribute("data-cmd");
      if (!cmd) return;
      // Start fresh so only this command's output is visible
      if (cmd !== "clear" && terminalBody) {
        clearDiagTimers();
        terminalBody.innerHTML = "";
      }
      runTerminalCommand(cmd);
    });
  });

  if (terminalRunBtn && terminalInput) {
    terminalRunBtn.addEventListener("click", () => {
      runTerminalCommand(terminalInput.value);
      terminalInput.value = "";
    });

    terminalInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        runTerminalCommand(terminalInput.value);
        terminalInput.value = "";
      } else if (e.key === "ArrowUp") {
        if (cmdHistory.length > 0 && historyIdx < cmdHistory.length - 1) {
          historyIdx += 1;
          terminalInput.value = cmdHistory[historyIdx];
        }
      } else if (e.key === "ArrowDown") {
        if (historyIdx > 0) {
          historyIdx -= 1;
          terminalInput.value = cmdHistory[historyIdx];
        } else {
          historyIdx = -1;
          terminalInput.value = "";
        }
      }
    });
  }

  /* ----------------------------------------
   * 7. Interactive Architecture Inspector
   * -------------------------------------- */
  const archNodesData = {
    nginx: {
      title: "Nginx — Edge Routing & Reverse Proxy",
      layer: "LAYER 01 // INGRESS",
      desc: "Manages inbound trading and financial application traffic with clean reverse proxying, upstream health checks, TLS termination, and graceful config reloads.",
      points: [
        "Traffic routing and upstream failover verification during market hours",
        "Access/error log correlation for 5xx/4xx latency spikes",
        "Zero-downtime configuration validation before production reloads",
      ],
      cmd: "nginx -t\nsystemctl status nginx\ntail -n 50 /var/log/nginx/error.log",
    },
    linux: {
      title: "Linux Core — Production Host & Diagnostics",
      layer: "LAYER 02 // COMPUTE",
      desc: "Hands-on production operations across Linux application servers—owning lifecycle management, resource diagnostics, log inspection, and release stability.",
      points: [
        "Rapid CPU, memory, disk I/O, and socket diagnostics during incidents",
        "Application lifecycle control, systemd service health, and log parsing",
        "Coordinating deployment windows and post-release verification checks",
      ],
      cmd: "systemctl status app-core\nss -tulnp | grep -E '80|443|6379|9092'\njournalctl -u app-core --since '15 min ago'",
    },
    redis: {
      title: "Redis — Real-Time State & Caching",
      layer: "LAYER 03 // IN-MEMORY DATA",
      desc: "Supports ultra-fast session, market state, and caching layers where low-latency response and memory predictability are critical.",
      points: [
        "Monitoring memory usage, eviction behavior, and keyspace hit ratios",
        "Validating latency spikes via slowlog and client connection metrics",
        "Supporting failover readiness and state consistency in production",
      ],
      cmd: "redis-cli ping\nredis-cli info memory | grep used_memory_human\nredis-cli slowlog get 5",
    },
    kafka: {
      title: "Apache Kafka — High-Throughput Event Streams",
      layer: "LAYER 04 // STREAMING",
      desc: "Maintains real-time data processing pipelines connecting financial services, ensuring consumer lag stays bounded and broker partitions remain healthy.",
      points: [
        "Tracking consumer group lag and partition offset progression",
        "Identifying stalled consumers or throughput bottlenecks early",
        "Partnering with engineering teams on event replay and recovery flows",
      ],
      cmd: "kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --all-groups\nkafka-topics.sh --bootstrap-server localhost:9092 --list",
    },
    aws: {
      title: "AWS Operations — Cloud Infrastructure Support",
      layer: "LAYER 05 // CLOUD PLATFORM",
      desc: "Day-to-day AWS operations covering EC2 compute, VPC networking, network firewalls, and CloudWatch monitoring to keep cloud-hosted Linux workloads healthy and secure.",
      points: [
        "Managing EC2 instances, security groups, and AWS network firewall rules",
        "Monitoring health and performance with CloudWatch metrics, logs, and alarms",
        "Supporting IAM access, VPC connectivity, and cloud-backed production workloads",
      ],
      cmd: "aws ec2 describe-instances --query 'Reservations[].Instances[].[InstanceId,State.Name]' --output table\naws cloudwatch describe-alarms --state-value ALARM",
    },
  };

  const archNodeBtns = document.querySelectorAll(".arch-node");
  const inspTitle = document.getElementById("inspectorTitle");
  const inspLayer = document.getElementById("inspectorLayer");
  const inspDesc = document.getElementById("inspectorDesc");
  const inspList = document.getElementById("inspectorList");
  const inspCmd = document.getElementById("inspectorCmd");
  const copyCmdBtn = document.getElementById("copyInspectorCmd");

  function selectArchNode(key) {
    const data = archNodesData[key];
    if (!data) return;

    archNodeBtns.forEach((btn) => {
      const isSelected = btn.getAttribute("data-node") === key;
      btn.classList.toggle("active", isSelected);
      btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
    });

    if (inspTitle) inspTitle.textContent = data.title;
    if (inspLayer) inspLayer.textContent = data.layer;
    if (inspDesc) inspDesc.textContent = data.desc;
    if (inspList) {
      inspList.innerHTML = data.points.map((p) => `<li>${escapeHtml(p)}</li>`).join("");
    }
    if (inspCmd) inspCmd.textContent = data.cmd;
  }

  archNodeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-node");
      if (key) selectArchNode(key);
    });
  });

  if (copyCmdBtn && inspCmd) {
    copyCmdBtn.addEventListener("click", () => {
      copyText(inspCmd.textContent || "", "Diagnostic commands copied");
    });
  }

  /* ----------------------------------------
   * 8. Career Role Filter & Expandable Details
   * -------------------------------------- */
  const roleItems = document.querySelectorAll(".role-item");
  const expFilterBtns = document.querySelectorAll("[data-exp-filter]");
  expFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-exp-filter");
      expFilterBtns.forEach((b) => b.classList.toggle("active", b === btn));

      roleItems.forEach((item) => {
        const kind = item.getAttribute("data-role-type");
        if (filter === "all" || kind === filter) {
          item.style.display = "";
        } else {
          item.style.display = "none";
        }
      });
    });
  });

  document.querySelectorAll(".role-expand-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-target");
      const panel = targetId ? document.getElementById(targetId) : null;
      if (!panel) return;
      const isOpen = panel.classList.toggle("open");
      btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      btn.textContent = isOpen ? "Hide Operational Focus ↑" : "View Operational Focus ↓";
    });
  });

  /* ----------------------------------------
   * 10. Interactive Reliability Playbook
   * -------------------------------------- */
  const playbookData = {
    incident: {
      phases: [
        {
          num: "01 // DETECT",
          label: "Alert & Scope",
          title: "Immediate Triage & Blast-Radius Assessment",
          body: "Confirm monitoring signals, identify impacted financial workflows or trading endpoints, and establish whether the issue is edge, compute, cache, or stream-bound.",
          tools: ["System Monitoring", "Nginx Access Logs", "Alert Triage"],
        },
        {
          num: "02 // DIAGNOSE",
          label: "Logs & Metrics",
          title: "Rapid Root Cause Isolation on Linux",
          body: "Correlate application logs, systemd unit states, socket connections, CPU/memory pressure, and Redis/Kafka telemetry to pinpoint the exact failure vector.",
          tools: ["Linux Diagnostics", "journalctl", "Log Analysis", "ss / top"],
        },
        {
          num: "03 // MITIGATE",
          label: "Restore Service",
          title: "Controlled Recovery & Stakeholder Sync",
          body: "Execute safe service recovery, route around degraded upstreams, or coordinate with engineering/infrastructure teams to restore SLA stability quickly.",
          tools: ["Incident Coordination", "High Availability", "Runbooks"],
        },
        {
          num: "04 // PREVENT",
          label: "RCA & Harden",
          title: "Post-Incident Root Cause & Automation",
          body: "Document timeline and root cause findings, refine alert thresholds, and partner with dev teams to prevent repeat production disruptions.",
          tools: ["Incident RCA", "Continuous Improvement", "Monitoring Tuning"],
        },
      ],
    },
    streaming: {
      phases: [
        {
          num: "01 // DETECT",
          label: "Lag & Latency",
          title: "Real-Time Pipeline Health Verification",
          body: "Watch consumer group lag, Redis response latency, and memory headroom across high-throughput financial message flows.",
          tools: ["Apache Kafka", "Redis", "Latency Metrics"],
        },
        {
          num: "02 // DIAGNOSE",
          label: "Stream Inspect",
          title: "Partition & Cache Bottleneck Analysis",
          body: "Inspect Kafka consumer offsets, broker health, and Redis slowlogs/evictions to isolate serialization stalls or hot-key contention.",
          tools: ["kafka-consumer-groups", "redis-cli slowlog", "Log Correlation"],
        },
        {
          num: "03 // MITIGATE",
          label: "Rebalance",
          title: "Stabilizing Throughput & State",
          body: "Coordinate consumer restarts, clear stalled locks carefully, and verify real-time market data catches up without dropping critical events.",
          tools: ["State Reliability", "Throughput Recovery", "Cross-Team Ops"],
        },
        {
          num: "04 // PREVENT",
          label: "Capacity Plan",
          title: "Sustaining Low-Latency Resilience",
          body: "Tune retention/memory thresholds and proactive lag alerts ahead of peak market-open and settlement windows.",
          tools: ["Capacity Health", "Proactive Alerting", "Automation"],
        },
      ],
    },
    release: {
      phases: [
        {
          num: "01 // DETECT",
          label: "Pre-Flight",
          title: "Release Readiness & Environment Checks",
          body: "Validate Linux host capacity, Nginx routing configs, dependency readiness, and rollback checkpoints prior to production deployment.",
          tools: ["Release Management", "nginx -t", "Checklist Verification"],
        },
        {
          num: "02 // DIAGNOSE",
          label: "Canary Watch",
          title: "Live Deployment & Log Verification",
          body: "Monitor service startup logs, error rates, and Redis/Kafka connectivity immediately as updated financial components come online.",
          tools: ["Lifecycle Management", "Real-Time Logs", "Health Probes"],
        },
        {
          num: "03 // MITIGATE",
          label: "Fast Rollback",
          title: "Zero-Surprise Production Guardrails",
          body: "Keep deterministic rollback paths ready with engineering teams so any anomaly is neutralized before impacting trading operations.",
          tools: ["Release Coordination", "Rollback Readiness", "Uptime Protection"],
        },
        {
          num: "04 // PREVENT",
          label: "Handover",
          title: "Post-Release Baseline & Documentation",
          body: "Confirm steady-state metrics post-release and update operational runbooks for seamless 24x7 support continuity.",
          tools: ["Runbook Updates", "AWS Operations", "Ops Stability"],
        },
      ],
    },
  };

  let activePlaybook = "incident";
  let activePhaseIdx = 0;

  const playbookTabs = document.querySelectorAll(".playbook-tab");
  const phaseStepper = document.getElementById("phaseStepper");
  const phaseDetail = document.getElementById("phaseDetail");

  function renderPlaybook() {
    const scenario = playbookData[activePlaybook];
    if (!scenario || !phaseStepper || !phaseDetail) return;

    phaseStepper.innerHTML = scenario.phases
      .map(
        (ph, idx) => `
        <button type="button" class="phase-btn ${idx === activePhaseIdx ? "active" : ""}" data-phase-idx="${idx}">
          <span class="phase-num">${escapeHtml(ph.num)}</span>
          <span class="phase-label">${escapeHtml(ph.label)}</span>
        </button>`
      )
      .join("");

    const current = scenario.phases[activePhaseIdx] || scenario.phases[0];
    phaseDetail.innerHTML = `
      <h4>${escapeHtml(current.title)}</h4>
      <p>${escapeHtml(current.body)}</p>
      <div class="phase-tools">
        ${current.tools.map((t) => `<span class="mini-tag">${escapeHtml(t)}</span>`).join("")}
      </div>
    `;

    phaseStepper.querySelectorAll(".phase-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activePhaseIdx = Number(btn.getAttribute("data-phase-idx")) || 0;
        renderPlaybook();
      });
    });
  }

  playbookTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.getAttribute("data-playbook");
      if (!key || !playbookData[key]) return;
      activePlaybook = key;
      activePhaseIdx = 0;
      playbookTabs.forEach((t) => {
        t.classList.toggle("active", t === tab);
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      renderPlaybook();
    });
  });

  renderPlaybook();

  /* ----------------------------------------
   * 11. Command Palette (Ctrl+K / Cmd+K)
   * -------------------------------------- */
  const cmdOverlay = document.getElementById("cmdOverlay");
  const cmdOpenBtn = document.getElementById("cmdOpenBtn");
  const cmdSearchInput = document.getElementById("cmdSearchInput");
  const cmdList = document.getElementById("cmdList");

  const paletteActions = [
    { label: "Jump to Summary", hint: "#summary", run: () => jumpTo("#summary") },
    { label: "Jump to Architecture Stack", hint: "#architecture", run: () => jumpTo("#architecture") },
    { label: "Jump to Career Experience", hint: "#experience", run: () => jumpTo("#experience") },
    { label: "Jump to Reliability Playbook", hint: "#playbook", run: () => jumpTo("#playbook") },
    { label: "Jump to Credentials & Education", hint: "#credentials", run: () => jumpTo("#credentials") },
    { label: "Jump to Contact & Composer", hint: "#contact", run: () => jumpTo("#contact") },
    { label: "Run Ops Diagnostic Demo in Terminal", hint: "diagnose", run: () => { jumpTo("#top"); runTerminalCommand("diagnose"); } },
    { label: `Copy Email (${EMAIL})`, hint: "Clipboard", run: () => copyText(EMAIL, "Email copied to clipboard") },
    { label: "Copy Phone (+91 9518937921)", hint: "Clipboard", run: () => copyText("+91 9518937921 / +91 9763280991", "Phone numbers copied") },
    { label: "Toggle Light / Dark Theme", hint: "Theme", run: () => { const next = root.classList.contains("dark") ? "light" : "dark"; applyTheme(next); showToast(`Switched to ${next} theme`); } },
    { label: "Print / Save Resume PDF", hint: "Print", run: () => printResume() },
    { label: "Open LinkedIn Profile", hint: "External", run: () => window.open("https://www.linkedin.com/in/rohit-wadgaonkar-b54517a9", "_blank", "noopener,noreferrer") },
  ];

  let selectedCmdIdx = 0;
  let filteredActions = [...paletteActions];

  function jumpTo(hash) {
    const el = document.querySelector(hash);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }

  function renderPalette() {
    if (!cmdList) return;
    if (filteredActions.length === 0) {
      cmdList.innerHTML = '<div style="padding:1rem;text-align:center;color:var(--text-muted);font-size:0.86rem;">No matching actions</div>';
      return;
    }

    cmdList.innerHTML = filteredActions
      .map(
        (act, idx) => `
        <button type="button" class="cmd-item ${idx === selectedCmdIdx ? "selected" : ""}" data-cmd-idx="${idx}">
          <span>${escapeHtml(act.label)}</span>
          <span class="cmd-item-hint">${escapeHtml(act.hint)}</span>
        </button>`
      )
      .join("");

    cmdList.querySelectorAll(".cmd-item").forEach((item) => {
      item.addEventListener("click", () => {
        const idx = Number(item.getAttribute("data-cmd-idx"));
        executePaletteIdx(idx);
      });
    });
  }

  function executePaletteIdx(idx) {
    const action = filteredActions[idx];
    if (!action) return;
    closePalette();
    action.run();
  }

  function openPalette() {
    if (!cmdOverlay) return;
    cmdOverlay.classList.add("open");
    if (cmdSearchInput) {
      cmdSearchInput.value = "";
      filteredActions = [...paletteActions];
      selectedCmdIdx = 0;
      renderPalette();
      setTimeout(() => cmdSearchInput.focus(), 20);
    }
  }

  function closePalette() {
    if (!cmdOverlay) return;
    cmdOverlay.classList.remove("open");
  }

  if (cmdOpenBtn) {
    cmdOpenBtn.addEventListener("click", openPalette);
  }

  if (cmdOverlay) {
    cmdOverlay.addEventListener("click", (e) => {
      if (e.target === cmdOverlay) closePalette();
    });
  }

  if (cmdSearchInput) {
    cmdSearchInput.addEventListener("input", () => {
      const q = cmdSearchInput.value.trim().toLowerCase();
      filteredActions = paletteActions.filter(
        (a) => a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q)
      );
      selectedCmdIdx = 0;
      renderPalette();
    });

    cmdSearchInput.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (filteredActions.length > 0) {
          selectedCmdIdx = (selectedCmdIdx + 1) % filteredActions.length;
          renderPalette();
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (filteredActions.length > 0) {
          selectedCmdIdx = (selectedCmdIdx - 1 + filteredActions.length) % filteredActions.length;
          renderPalette();
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        executePaletteIdx(selectedCmdIdx);
      }
    });
  }

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdOverlay && cmdOverlay.classList.contains("open")) {
        closePalette();
      } else {
        openPalette();
      }
    } else if (e.key === "Escape") {
      closePalette();
      setDrawerOpen(false);
    }
  });

  /* ----------------------------------------
   * 12. Print, Copy Buttons & Inquiry Composer
   * -------------------------------------- */
  // Make every section visible before printing, so the PDF is never blank
  // (sections only fade in once scrolled into view).
  function preparePrint() {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
  }
  window.addEventListener("beforeprint", preparePrint);

  function printResume() {
    preparePrint();
    // short delay so the layout settles (important on mobile browsers)
    setTimeout(() => window.print(), 150);
  }

  const printBtn = document.getElementById("printBtn");
  if (printBtn) {
    printBtn.addEventListener("click", printResume);
  }

  const drawerPrintBtn = document.getElementById("drawerPrintBtn");
  if (drawerPrintBtn) {
    drawerPrintBtn.addEventListener("click", () => {
      setDrawerOpen(false);
      printResume();
    });
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.getAttribute("data-copy");
      const msg = btn.getAttribute("data-copy-msg") || "Copied to clipboard";
      if (val) copyText(val, msg);
    });
  });

  const inquiryForm = document.getElementById("inquiryForm");
  const copyInquiryBtn = document.getElementById("copyInquiryBtn");

  function buildInquiryPayload() {
    const name = (document.getElementById("inqName")?.value || "").trim() || "Visitor";
    const topic = (document.getElementById("inqTopic")?.value || "").trim() || "Opportunity / Inquiry";
    const message = (document.getElementById("inqMessage")?.value || "").trim();
    const subject = `[rohitw.publicvm.com] ${topic} — from ${name}`;
    const body = `Hi Rohit,\n\n${message || "I would like to connect regarding your Capital Markets Production Engineering experience."}\n\nBest regards,\n${name}`;
    return { subject, body, message };
  }

  if (inquiryForm) {
    inquiryForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const { subject, body, message } = buildInquiryPayload();
      if (!message) {
        showToast("Please enter a short message first");
        document.getElementById("inqMessage")?.focus();
        return;
      }
      const mailtoUrl = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailtoUrl;
      showToast("Opening email client...");
    });
  }

  if (copyInquiryBtn) {
    copyInquiryBtn.addEventListener("click", () => {
      const { subject, body } = buildInquiryPayload();
      copyText(`To: ${EMAIL}\nSubject: ${subject}\n\n${body}`, "Formatted message copied");
    });
  }

  /* ----------------------------------------
   * 13. Scroll Reveal Observer
   * -------------------------------------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }
})();
