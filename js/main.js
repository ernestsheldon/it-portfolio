/**
 * Shared client-side behavior across all portfolio pages:
 * - Dark/Light theme persistence
 * - Mobile nav drawer
 * - Config hydration from window.SITE_CONFIG
 * - Copy-to-clipboard buttons
 * - Scroll reveal
 * - Interactive Hero Terminal (index.html)
 * - Interactive OSI 7-Layer Explorer (index.html & runbooks.html)
 * - Lab Category Filters & Case Study Tabs (labs.html)
 * - Tier-1 Help Desk Ticket Simulator (runbooks.html)
 */
(function () {
  "use strict";

  document.documentElement.classList.add("js-ready");

  var cfg = window.SITE_CONFIG || {};

  /* --------------------------------------------------------------------------
     1. Theme Toggle (Default: dark)
     -------------------------------------------------------------------------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("theme", theme);
    } catch (e) {
      /* ignore storage errors */
    }
    var btns = document.querySelectorAll("[data-theme-toggle]");
    btns.forEach(function (btn) {
      var next = theme === "dark" ? "Light" : "Dark";
      btn.textContent = theme === "dark" ? "☀ Light" : "☾ Dark";
      btn.setAttribute("aria-label", "Switch to " + next + " theme");
      btn.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
    });
  }

  function initTheme() {
    var saved = "dark";
    try {
      saved = localStorage.getItem("theme") || "dark";
    } catch (e) {
      saved = "dark";
    }
    applyTheme(saved === "light" ? "light" : "dark");

    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var current = document.documentElement.getAttribute("data-theme") || "dark";
        applyTheme(current === "dark" ? "light" : "dark");
      });
    });
  }

  /* --------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     -------------------------------------------------------------------------- */
  function initMobileNav() {
    var toggle = document.querySelector("[data-menu-toggle]");
    var navWrap = document.querySelector("[data-nav-wrap]");
    if (!toggle || !navWrap) return;

    function setOpen(open) {
      navWrap.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "✕ Close" : "☰ Menu";
    }

    toggle.addEventListener("click", function () {
      var isOpen = navWrap.classList.contains("is-open");
      setOpen(!isOpen);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navWrap.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });

    navWrap.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.innerWidth <= 760) setOpen(false);
      });
    });
  }

  /* --------------------------------------------------------------------------
     3. Hydrate Site Config (No placeholder mailto rendered unless configured)
     -------------------------------------------------------------------------- */
  function hydrateConfig() {
    document.querySelectorAll("[data-cfg-text]").forEach(function (el) {
      var key = el.getAttribute("data-cfg-text");
      if (cfg[key]) el.textContent = cfg[key];
    });

    document.querySelectorAll("[data-cfg-github]").forEach(function (el) {
      if (cfg.githubUrl) el.setAttribute("href", cfg.githubUrl);
    });

    document.querySelectorAll("[data-cfg-repo]").forEach(function (el) {
      if (cfg.repoUrl) el.setAttribute("href", cfg.repoUrl);
    });

    document.querySelectorAll("[data-cfg-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });

    // Inject optional Email / LinkedIn links only when populated in js/config.js
    document.querySelectorAll("[data-dynamic-contact]").forEach(function (slot) {
      var mode = slot.getAttribute("data-dynamic-contact");
      var added = 0;

      if (mode === "text") {
        if (cfg.email && cfg.email.trim()) {
          var emailRow = document.createElement("div");
          emailRow.innerHTML =
            "<strong>Email:</strong> <a href=\"mailto:" +
            escapeHtml(cfg.email.trim()) +
            "\">" +
            escapeHtml(cfg.email.trim()) +
            "</a>";
          slot.appendChild(emailRow);
          added++;
        }
        if (cfg.linkedinUrl && cfg.linkedinUrl.trim()) {
          var cleanLinkedIn = cfg.linkedinUrl.trim().replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "");
          var liRow = document.createElement("div");
          liRow.innerHTML =
            "<strong>LinkedIn:</strong> <a href=\"" +
            escapeHtml(cfg.linkedinUrl.trim()) +
            "\" target=\"_blank\" rel=\"noopener noreferrer\">" +
            escapeHtml(cleanLinkedIn) +
            "</a>";
          slot.appendChild(liRow);
          added++;
        }
        return;
      }

      if (cfg.email && cfg.email.trim()) {
        var emailLink = document.createElement("a");
        emailLink.href = "mailto:" + cfg.email.trim();
        emailLink.className = "btn btn-primary";
        emailLink.textContent = "Email " + (cfg.name ? cfg.name.split(" ")[0] : "Me");
        slot.appendChild(emailLink);
        added++;
      }
      if (cfg.linkedinUrl && cfg.linkedinUrl.trim()) {
        var liLink = document.createElement("a");
        liLink.href = cfg.linkedinUrl.trim();
        liLink.target = "_blank";
        liLink.rel = "noopener noreferrer";
        liLink.className = "btn btn-secondary";
        liLink.textContent = "LinkedIn Profile";
        slot.appendChild(liLink);
        added++;
      }
      if (added === 0 && slot.getAttribute("data-show-note-when-empty") === "true") {
        var note = document.createElement("span");
        note.className = "mono";
        note.style.fontSize = "0.8rem";
        note.style.color = "var(--text-muted)";
        note.textContent = "Tip: add email & LinkedIn in js/config.js anytime.";
        slot.appendChild(note);
      }
    });

    // Populate certifications from config on resume or home if container exists
    document.querySelectorAll("[data-cfg-certs]").forEach(function (list) {
      if (!Array.isArray(cfg.certifications)) return;
      list.innerHTML = "";
      cfg.certifications.forEach(function (cert) {
        var li = document.createElement("li");
        li.innerHTML =
          "<strong>" +
          escapeHtml(cert.name) +
          "</strong> — <span class=\"mono\" style=\"font-size:0.84em;color:var(--accent);\">" +
          escapeHtml(cert.status) +
          "</span><br><span style=\"color:var(--text-muted);font-size:0.92em;\">" +
          escapeHtml(cert.focus) +
          "</span>";
        list.appendChild(li);
      });
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* --------------------------------------------------------------------------
     4. Copy-to-Clipboard Handlers
     -------------------------------------------------------------------------- */
  function copyText(text, btn) {
    if (!text) return;
    function markCopied() {
      if (!btn) return;
      var orig = btn.getAttribute("data-orig-label") || btn.textContent;
      btn.setAttribute("data-orig-label", orig);
      btn.textContent = "Copied ✓";
      btn.classList.add("is-copied");
      setTimeout(function () {
        btn.textContent = orig;
        btn.classList.remove("is-copied");
      }, 1500);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(markCopied).catch(function () {
        fallbackCopy(text);
        markCopied();
      });
    } else {
      fallbackCopy(text);
      markCopied();
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch (e) {
      /* ignore */
    }
    document.body.removeChild(ta);
  }

  function initCopyButtons() {
    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-copy]");
      if (!btn) return;
      var text = btn.getAttribute("data-copy");
      copyText(text, btn);
    });

    var copySummaryBtn = document.querySelector("[data-copy-summary]");
    if (copySummaryBtn) {
      copySummaryBtn.addEventListener("click", function () {
        var parts = [
          cfg.name || "Ernest Sheldon",
          cfg.headline || "IT Help Desk & Network Support Specialist"
        ];
        if (cfg.email && cfg.email.trim()) parts.push("Email: " + cfg.email.trim());
        if (cfg.linkedinUrl && cfg.linkedinUrl.trim()) parts.push("LinkedIn: " + cfg.linkedinUrl.trim());
        parts.push("GitHub: " + (cfg.githubUrl || "https://github.com/ernestsheldon"));
        parts.push("Portfolio: https://ernestsheldon.github.io/it-portfolio/");
        copyText(parts.join(" | "), copySummaryBtn);
      });
    }
  }

  /* --------------------------------------------------------------------------
     5. Scroll Reveal
     -------------------------------------------------------------------------- */
  function initReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "120px 0px" }
    );
    items.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 120) {
        el.classList.add("is-visible");
      } else {
        io.observe(el);
      }
    });
  }

  /* --------------------------------------------------------------------------
     6. Interactive Hero Terminal (index.html)
     -------------------------------------------------------------------------- */
  function initHeroTerminal() {
    var output = document.getElementById("terminal-output");
    var form = document.getElementById("terminal-form");
    var input = document.getElementById("terminal-input");
    if (!output || !form || !input) return;

    var commands = {
      help: function () {
        return [
          "<span class=\"term-ok\">Available commands:</span>",
          "  <span class=\"term-cmd\">whoami</span>  — Candidate profile & support focus",
          "  <span class=\"term-cmd\">skills</span>  — Core IT Help Desk & networking stack",
          "  <span class=\"term-cmd\">labs</span>    — Hands-on VMware, AD, Wireshark & Linux labs",
          "  <span class=\"term-cmd\">osi</span>     — Bottom-up OSI troubleshooting workflow",
          "  <span class=\"term-cmd\">ping</span>    — Simulated gateway & DNS check",
          "  <span class=\"term-cmd\">github</span>  — Open GitHub profile & app repositories",
          "  <span class=\"term-cmd\">clear</span>   — Clear terminal output"
        ];
      },
      whoami: function () {
        return [
          "<span class=\"term-ok\">" + escapeHtml(cfg.name || "Ernest Sheldon") + "</span> · " + escapeHtml(cfg.headline || "IT Help Desk & Network Support Specialist"),
          "Focus: Tier 1/2 Support, Active Directory, VMware Labs, Wireshark & Linux CLI",
          "Status: <span class=\"term-ok\">" + escapeHtml(cfg.availability || "IT Home Lab & Continuous Learning") + "</span>"
        ];
      },
      skills: function () {
        return [
          "<span class=\"term-ok\">[IAM]</span>       Active Directory · OUs · Security Groups · Password Resets · Basic GPOs",
          "<span class=\"term-ok\">[Network]</span>   Wireshark · Cisco Packet Tracer · OSI Model · TCP/IP · DNS/DHCP · Subnetting",
          "<span class=\"term-ok\">[Systems]</span>   VMware · Windows OS · Linux Bash (netstat, ping, traceroute, journalctl, chmod)",
          "<span class=\"term-ok\">[Support]</span>   Ticket triage · Root-cause isolation · Clear user updates · KB docs"
        ];
      },
      labs: function () {
        return [
          "<span class=\"term-ok\">Lab 01:</span> Active Directory Enterprise Setup (VMware Domain Controller, OUs, GPOs)",
          "<span class=\"term-ok\">Lab 02:</span> Packet Analysis & Topology Lab (Cisco Packet Tracer + Wireshark captures)",
          "<span class=\"term-ok\">Lab 03:</span> Linux CLI Diagnostics (netstat, journalctl, chmod, connectivity checks)",
          "<span class=\"term-ok\">Lab 04:</span> TechLife 3D CompTIA A+ & Network+ Simulator (Godot 4 & Blender 5)",
          "<span class=\"term-muted\">Tip: Visit ./labs.html for diagrams & ./study-lab.html for Cert, Interview & GED prep.</span>"
        ];
      },
      osi: function () {
        return [
          "<span class=\"term-ok\">Bottom-Up OSI Method:</span>",
          "  L1-L2 Physical/Link  → Cable/NIC link, VLAN/switch port, ARP table",
          "  L3    Network        → IP/Subnet mask, default gateway, ping & traceroute",
          "  L4    Transport      → TCP/UDP ports, firewall rules, netstat/ss listeners",
          "  L5-L7 App & Identity → DNS resolution, AD account status, logs & user comms"
        ];
      },
      ping: function () {
        return [
          "PING gateway.lab.local (192.168.10.1): 56 data bytes",
          "64 bytes from 192.168.10.1: icmp_seq=0 ttl=64 time=0.41 ms",
          "64 bytes from 192.168.10.1: icmp_seq=1 ttl=64 time=0.38 ms",
          "<span class=\"term-ok\">--- 2 packets transmitted, 2 received, 0% packet loss ---</span>",
          "DNS lookup dc01.lab.local → <span class=\"term-ok\">192.168.10.10 (OK)</span>"
        ];
      },
      github: function () {
        return [
          "Profile: <a href=\"" + escapeHtml(cfg.githubUrl || "https://github.com/ernestsheldon") + "\" target=\"_blank\" rel=\"noopener noreferrer\">https://github.com/ernestsheldon</a>",
          "Highlights: workplace web utilities (workplacespringapp) + Flutter/Dart apps + IT portfolio"
        ];
      }
    };

    function appendLines(lines) {
      lines.forEach(function (html) {
        var div = document.createElement("div");
        div.className = "term-line";
        div.innerHTML = html;
        output.appendChild(div);
      });
      output.scrollTop = output.scrollHeight;
    }

    function runCommand(raw) {
      var cmd = raw.trim().toLowerCase();
      if (!cmd) return;
      if (cmd === "clear") {
        output.innerHTML = "";
        appendLines(["<span class=\"term-muted\">Terminal cleared. Type 'help' or click a chip below.</span>"]);
        return;
      }
      appendLines([
        "<span class=\"term-prompt\">ernest@noc-lab:~$</span> <span class=\"term-cmd\">" + escapeHtml(cmd) + "</span>"
      ]);
      if (commands[cmd]) {
        appendLines(commands[cmd]());
      } else {
        appendLines([
          "<span class=\"term-warn\">Command not found:</span> " + escapeHtml(cmd) + " — try <span class=\"term-cmd\">help</span>, <span class=\"term-cmd\">skills</span>, <span class=\"term-cmd\">labs</span>, or <span class=\"term-cmd\">osi</span>."
        ]);
      }
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      runCommand(input.value);
      input.value = "";
    });

    document.querySelectorAll("[data-term-cmd]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        runCommand(chip.getAttribute("data-term-cmd"));
      });
    });
  }

  /* --------------------------------------------------------------------------
     7. Interactive OSI 7-Layer Explorer (index.html & runbooks.html)
     -------------------------------------------------------------------------- */
  var OSI_LAYERS = [
    {
      layer: 1,
      name: "Physical",
      proto: "Cables · NIC · Link",
      summary: "Verify physical media, link lights, NIC status, power, and transceiver/Wi-Fi radio state before touching OS settings.",
      symptoms: "No link LED, 'Network cable unplugged', intermittent drops when cable moves, disabled Wi-Fi adapter.",
      winCmd: "netsh interface show interface",
      linuxCmd: "ip link show && ethtool eth0",
      wireshark: "N/A (capture requires active L1 link / NIC promiscuous mode)",
      verify: "Confirm NIC reports 'Up' / 'Connected', check patch cable or switch port LED, test known-good port."
    },
    {
      layer: 2,
      name: "Data Link",
      proto: "MAC · ARP · VLAN",
      summary: "Check local LAN switching, MAC address learning, ARP resolution, and VLAN assignment.",
      symptoms: "Link light is on but cannot reach default gateway; duplicate IP warnings; wrong VLAN subnet.",
      winCmd: "arp -a & getmac /v",
      linuxCmd: "ip neigh show && ip -br link",
      wireshark: "arp || eth.addr == aa:bb:cc:dd:ee:ff",
      verify: "Verify gateway MAC resolves in ARP cache and switch access port matches expected VLAN."
    },
    {
      layer: 3,
      name: "Network",
      proto: "IP · ICMP · Routing",
      summary: "Confirm valid DHCP/static IP, subnet mask, default gateway reachability, and hop-by-hop routing.",
      symptoms: "APIPA address (169.254.x.x), 'Destination host unreachable', traffic fails past local router.",
      winCmd: "ipconfig /all && ping 192.168.10.1 && tracert 8.8.8.8",
      linuxCmd: "ip addr show && ip route && ping -c 4 192.168.10.1 && traceroute 8.8.8.8",
      wireshark: "icmp || ip.addr == 192.168.10.1",
      verify: "Confirm non-APIPA IP, subnet mask alignment, <1ms LAN gateway ping, and clean traceroute."
    },
    {
      layer: 4,
      name: "Transport",
      proto: "TCP · UDP · Ports",
      summary: "Verify listening service ports, TCP 3-way handshake completion, and host/network firewall rules.",
      symptoms: "Ping works, but RDP (3389), SSH (22), SMB (445), or HTTPS (443) times out or resets.",
      winCmd: "netstat -ano | findstr :443 & Test-NetConnection dc01 -Port 445",
      linuxCmd: "ss -tulnp || netstat -tulnp",
      wireshark: "tcp.flags.syn == 1 || tcp.flags.reset == 1",
      verify: "Look for SYN → SYN/ACK → ACK in Wireshark and confirm target daemon is LISTENING."
    },
    {
      layer: 5,
      name: "Session",
      proto: "Auth · RPC · Tokens",
      summary: "Inspect persistent sessions, SMB/Kerberos session state, and VPN tunnel stability.",
      symptoms: "Drive mappings drop after idle, Kerberos/session expired errors, RDP disconnects mid-session.",
      winCmd: "net session & klist",
      linuxCmd: "who -a && journalctl -u ssh --since '30 min ago'",
      wireshark: "smb2 || kerberos",
      verify: "Confirm active Kerberos tickets / valid session token and check domain controller time sync."
    },
    {
      layer: 6,
      name: "Presentation",
      proto: "TLS · Encoding · Certs",
      summary: "Validate TLS certificates, cipher negotiation, file permissions, and data formatting.",
      symptoms: "HTTPS certificate trust/expiration warnings, TLS handshake failures, unreadable config encoding.",
      winCmd: "certutil -verify -urlfetch cert.cer",
      linuxCmd: "openssl s_client -connect host:443 -servername host",
      wireshark: "tls.handshake || tls.alert_message",
      verify: "Confirm valid certificate chain, hostname SAN match, and unexpired validity dates."
    },
    {
      layer: 7,
      name: "Application",
      proto: "DNS · HTTP · AD/GPO",
      summary: "Verify DNS name resolution, AD account status/GPOs, application logs, and clear end-user guidance.",
      symptoms: "Sites fail by name but work by IP; user locked out; GPO not applying; app permission denied.",
      winCmd: "nslookup dc01.lab.local && gpresult /r && net user jdoe /domain",
      linuxCmd: "dig dc01.lab.local && journalctl -xe --no-pager -n 40",
      wireshark: "dns || http || ldap",
      verify: "Confirm DNS returns expected A/AAAA record, test app login with user, and log resolution in KB."
    }
  ];

  function initOsiExplorer() {
    var root = document.querySelector("[data-osi-explorer]");
    if (!root) return;

    var stackEl = root.querySelector("[data-osi-stack]");
    var detailEl = root.querySelector("[data-osi-detail]");
    var activeLayer = 3; // Default to Layer 3 Network
    var activeOs = "linux";

    function render() {
      stackEl.innerHTML = "";
      // Display L7 at top down to L1 at bottom (standard NOC stack view)
      OSI_LAYERS.slice().reverse().forEach(function (item) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "osi-layer-btn" + (item.layer === activeLayer ? " is-active" : "");
        btn.setAttribute("aria-pressed", item.layer === activeLayer ? "true" : "false");
        btn.innerHTML =
          "<span class=\"osi-num\">L" + item.layer + "</span>" +
          "<span class=\"osi-name\">" + escapeHtml(item.name) + "</span>" +
          "<span class=\"osi-proto\">" + escapeHtml(item.proto) + "</span>";
        btn.addEventListener("click", function () {
          activeLayer = item.layer;
          render();
        });
        stackEl.appendChild(btn);
      });

      var current = OSI_LAYERS.find(function (l) {
        return l.layer === activeLayer;
      }) || OSI_LAYERS[0];

      var cmd = activeOs === "windows" ? current.winCmd : current.linuxCmd;

      detailEl.innerHTML =
        "<div class=\"osi-panel-top\">" +
          "<div>" +
            "<div class=\"card-kicker\">OSI Layer " + current.layer + " · " + escapeHtml(current.proto) + "</div>" +
            "<h3 style=\"margin:0;\">" + escapeHtml(current.name) + " Layer Diagnostics</h3>" +
          "</div>" +
          "<div class=\"os-toggle\" role=\"group\" aria-label=\"Operating system command view\">" +
            "<button type=\"button\" data-os=\"linux\" class=\"" + (activeOs === "linux" ? "is-active" : "") + "\">Linux CLI</button>" +
            "<button type=\"button\" data-os=\"windows\" class=\"" + (activeOs === "windows" ? "is-active" : "") + "\">Windows CLI</button>" +
          "</div>" +
        "</div>" +
        "<p>" + escapeHtml(current.summary) + "</p>" +
        "<p><strong>Common Symptoms:</strong> " + escapeHtml(current.symptoms) + "</p>" +
        "<div class=\"card-kicker\" style=\"margin-top:0.9rem;\">" + (activeOs === "windows" ? "Windows Diagnostic Command" : "Linux Diagnostic Command") + "</div>" +
        "<div class=\"cmd-box\"><code>" + escapeHtml(cmd) + "</code><button type=\"button\" class=\"copy-btn\" data-copy=\"" + escapeHtml(cmd) + "\">Copy</button></div>" +
        "<div class=\"card-kicker\" style=\"margin-top:0.85rem;\">Wireshark Display Filter</div>" +
        "<div class=\"cmd-box\"><code>" + escapeHtml(current.wireshark) + "</code><button type=\"button\" class=\"copy-btn\" data-copy=\"" + escapeHtml(current.wireshark) + "\">Copy</button></div>" +
        "<p style=\"margin-top:0.85rem;margin-bottom:0;\"><strong>Verification Step:</strong> " + escapeHtml(current.verify) + "</p>";

      detailEl.querySelectorAll("[data-os]").forEach(function (osBtn) {
        osBtn.addEventListener("click", function () {
          activeOs = osBtn.getAttribute("data-os");
          render();
        });
      });
    }

    render();
  }

  /* --------------------------------------------------------------------------
     8. Lab Filters & Per-Lab Tabs (labs.html)
     -------------------------------------------------------------------------- */
  function initLabsPage() {
    var filterBtns = document.querySelectorAll("[data-lab-filter]");
    var labCards = document.querySelectorAll("[data-lab-category]");
    if (filterBtns.length && labCards.length) {
      filterBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var target = btn.getAttribute("data-lab-filter");
          filterBtns.forEach(function (b) {
            var active = b === btn;
            b.classList.toggle("is-active", active);
            b.setAttribute("aria-pressed", active ? "true" : "false");
          });
          labCards.forEach(function (card) {
            var cat = card.getAttribute("data-lab-category");
            card.hidden = !(target === "all" || cat === target);
          });
        });
      });
    }

    document.querySelectorAll("[data-tab-group]").forEach(function (group) {
      var btns = group.querySelectorAll("[data-tab-target]");
      var panels = group.querySelectorAll("[data-tab-panel]");
      btns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var target = btn.getAttribute("data-tab-target");
          btns.forEach(function (b) {
            var active = b === btn;
            b.classList.toggle("is-active", active);
            b.setAttribute("aria-selected", active ? "true" : "false");
          });
          panels.forEach(function (panel) {
            panel.classList.toggle("is-active", panel.getAttribute("data-tab-panel") === target);
          });
        });
      });
    });
  }

  /* --------------------------------------------------------------------------
     9. Interactive Tier-1 Help Desk Ticket Simulator (runbooks.html)
     -------------------------------------------------------------------------- */
  var TICKETS = [
    {
      id: "INC-1042",
      title: "Workstation Cannot Load Internal Web App (DNS Failure)",
      priority: "P2 · Network / Name Resolution",
      steps: [
        {
          label: "1. Symptom",
          heading: "User Report & Initial Triage",
          body: "User reports browser shows 'ERR_NAME_NOT_RESOLVED' when opening https://intranet.lab.local, though another coworker on the same floor can connect.",
          cli: "User PC: Windows 11 Pro (192.168.10.44)\nReported impact: Single endpoint\nInitial check: Confirm link status and test IP vs hostname reachability."
        },
        {
          label: "2. Isolate (OSI)",
          heading: "Bottom-Up OSI Check (L3 vs L7)",
          body: "Ping to default gateway (192.168.10.1) and server IP (192.168.10.20) succeed, confirming L1–L3 are healthy. Problem isolated to L7 DNS resolution.",
          cli: "$ ipconfig /all\nDNS Servers . . . : 8.8.8.8 (External public DNS!)\n$ nslookup intranet.lab.local\n*** UnKnown can't find intranet.lab.local: Non-existent domain"
        },
        {
          label: "3. Root Cause",
          heading: "Root Cause Identified",
          body: "Workstation NIC had a static external DNS server (8.8.8.8) overriding DHCP, so internal AD/DNS zone 'lab.local' records could not resolve.",
          cli: "Expected DNS: 192.168.10.10 (dc01.lab.local)\nActual DNS:   8.8.8.8 (manually set during previous test)"
        },
        {
          label: "4. Resolve & Document",
          heading: "Resolution & Knowledge Base Summary",
          body: "Set IPv4 DNS back to DHCP automatic (192.168.10.10), flushed local DNS cache, verified intranet loads, and informed user.",
          cli: "netsh interface ip set dns \"Ethernet0\" dhcp\nipconfig /flushdns\nnslookup intranet.lab.local  --> 192.168.10.20 (OK)\n\nUser Update: \"Restored internal DNS settings and confirmed intranet access. Please refresh your browser.\""
        }
      ]
    },
    {
      id: "INC-1089",
      title: "Repeated Active Directory Account Lockout After Password Change",
      priority: "P2 · Identity & Access Management",
      steps: [
        {
          label: "1. Symptom",
          heading: "User Report & Initial Triage",
          body: "User changed domain password yesterday and now gets locked out every 15 minutes right after unlocking.",
          cli: "Account: jdoe@lab.local\nSymptom: Account unlocks cleanly, then relocks within minutes."
        },
        {
          label: "2. Isolate (AD)",
          heading: "Verify Lockout Status & Event Logs",
          body: "Checked account attributes on Domain Controller and inspected Security Event ID 4740 (account locked out) to locate the caller workstation.",
          cli: "net user jdoe /domain\nAccount active: Yes | Password last set: Yesterday 16:40\nEvent 4740 Caller Computer Name: WS-FINANCE-04"
        },
        {
          label: "3. Root Cause",
          heading: "Root Cause Identified",
          body: "Windows Credential Manager and a mapped network drive on WS-FINANCE-04 were still caching the user's old password and retrying authentication.",
          cli: "cmdkey /list\nTarget: Domain:target=fileserver.lab.local (stale credential)\nBad Password Count incremented on every background SMB retry."
        },
        {
          label: "4. Resolve & Document",
          heading: "Resolution & Knowledge Base Summary",
          body: "Cleared cached domain credentials, unlocked AD account, re-authenticated mapped drive with new password, and monitored 30 minutes with zero lockouts.",
          cli: "cmdkey /delete:Domain:target=fileserver.lab.local\nnet user jdoe /domain /active:yes\n\nUser Update: \"Cleared cached old credentials on your PC and unlocked your account. Mapped drives are reconnected.\""
        }
      ]
    },
    {
      id: "INC-1115",
      title: "Linux Service Running Locally, Unreachable Over LAN",
      priority: "P2 · Linux & Firewall / L4",
      steps: [
        {
          label: "1. Symptom",
          heading: "User Report & Initial Triage",
          body: "Internal monitoring web dashboard on Ubuntu VM (192.168.10.50:8080) loads locally on the server, but team workstations get 'Connection timed out'.",
          cli: "curl http://192.168.10.50:8080 (from workstation) --> Connection timed out\nping 192.168.10.50 --> 0% packet loss (L3 healthy)"
        },
        {
          label: "2. Isolate (CLI)",
          heading: "Inspect Socket Listeners & Service Logs",
          body: "Used ss/netstat and journalctl on the Ubuntu host to verify whether the app bound to localhost (127.0.0.1) or all interfaces (0.0.0.0) and check UFW rules.",
          cli: "$ ss -tulnp | grep 8080\ntcp LISTEN 0 128 127.0.0.1:8080 0.0.0.0:* users:((\"node\",pid=1420))\n$ sudo ufw status\nStatus: active (8080/tcp not listed)"
        },
        {
          label: "3. Root Cause",
          heading: "Root Cause Identified",
          body: "Two L4 issues: service bound only to loopback 127.0.0.1, and UFW host firewall blocked inbound TCP/8080 from the LAN subnet.",
          cli: "1) Binding address: 127.0.0.1:8080 (local-only)\n2) Firewall: TCP 8080 dropped silently -> client SYN timeout"
        },
        {
          label: "4. Resolve & Document",
          heading: "Resolution & Knowledge Base Summary",
          body: "Updated service bind host to 0.0.0.0, restarted daemon via systemctl, allowed TCP/8080 from LAN subnet in UFW, and confirmed Wireshark TCP handshake completes.",
          cli: "sudo systemctl restart dashboard.service\nsudo ufw allow from 192.168.10.0/24 to any port 8080 proto tcp\nss -tulnp | grep 8080  --> 0.0.0.0:8080 (OK)\n\nKB Note: Always verify both socket bind IP and host firewall when LAN clients time out."
        }
      ]
    },
    {
      id: "INC-1140",
      title: "Workstation Assigned 169.254.x.x APIPA Address",
      priority: "P1 · DHCP / Layer 2–3",
      steps: [
        {
          label: "1. Symptom",
          heading: "User Report & Initial Triage",
          body: "Newly moved desktop shows 'No Internet' and cannot reach file shares or printers.",
          cli: "ipconfig\nIPv4 Address . . . : 169.254.118.92 (Autoconfiguration)\nDefault Gateway . . : (blank)"
        },
        {
          label: "2. Isolate (Wireshark)",
          heading: "Inspect DHCP Discover / Offer Exchange",
          body: "Captured traffic with Wireshark filter 'dhcp' during ipconfig /renew. Client sends DHCP Discover broadcasts, but zero DHCP Offer packets return.",
          cli: "Wireshark Filter: dhcp\nClient -> 255.255.255.255 : DHCP Discover (xid 0x4b12)\nNo DHCP Offer received within timeout."
        },
        {
          label: "3. Root Cause",
          heading: "Root Cause Identified",
          body: "Wall jack was patched to an unused switch port still assigned to an isolated Guest VLAN without a DHCP relay (ip helper-address).",
          cli: "Switch Port Gi0/14 VLAN: 99 (Unrouted/No DHCP)\nExpected Workstation VLAN: 10 (Corporate LAN)"
        },
        {
          label: "4. Resolve & Document",
          heading: "Resolution & Knowledge Base Summary",
          body: "Moved switch port Gi0/14 to VLAN 10, ran ipconfig /release & /renew, confirmed lease from DHCP server 192.168.10.10, and labeled the wall jack.",
          cli: "ipconfig /release && ipconfig /renew\nIPv4 Address . . . : 192.168.10.67\nDefault Gateway . . : 192.168.10.1\n\nUser Update: \"Reassigned wall port to the corporate network VLAN and verified full network & printer access.\""
        }
      ]
    }
  ];

  function initTicketSimulator() {
    var listEl = document.querySelector("[data-ticket-list]");
    var stageEl = document.querySelector("[data-ticket-stage]");
    if (!listEl || !stageEl) return;

    var activeTicketIdx = 0;
    var activeStepIdx = 0;

    function render() {
      listEl.innerHTML = "";
      TICKETS.forEach(function (t, idx) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ticket-btn" + (idx === activeTicketIdx ? " is-active" : "");
        btn.innerHTML =
          "<span class=\"ticket-id\">" + escapeHtml(t.id) + " · " + escapeHtml(t.priority) + "</span>" +
          "<span class=\"ticket-title\">" + escapeHtml(t.title) + "</span>";
        btn.addEventListener("click", function () {
          activeTicketIdx = idx;
          activeStepIdx = 0;
          render();
        });
        listEl.appendChild(btn);
      });

      var ticket = TICKETS[activeTicketIdx];
      var step = ticket.steps[activeStepIdx];

      var stepperHtml = ticket.steps
        .map(function (s, idx) {
          return (
            "<button type=\"button\" data-sim-step=\"" + idx + "\" class=\"step-pill" +
            (idx === activeStepIdx ? " is-active" : "") + "\">" + escapeHtml(s.label) + "</button>"
          );
        })
        .join("");

      var nextDisabled = activeStepIdx >= ticket.steps.length - 1;
      var prevDisabled = activeStepIdx <= 0;

      stageEl.innerHTML =
        "<div class=\"card-head\">" +
          "<div>" +
            "<div class=\"card-kicker\">" + escapeHtml(ticket.id) + " · " + escapeHtml(ticket.priority) + "</div>" +
            "<h3 style=\"margin:0;\">" + escapeHtml(ticket.title) + "</h3>" +
          "</div>" +
        "</div>" +
        "<div class=\"sim-stepper\">" + stepperHtml + "</div>" +
        "<h4 style=\"margin-bottom:0.45rem;color:var(--accent);\">" + escapeHtml(step.heading) + "</h4>" +
        "<p style=\"color:var(--text-secondary);\">" + escapeHtml(step.body) + "</p>" +
        "<pre class=\"sim-output\">" + escapeHtml(step.cli) + "</pre>" +
        "<div class=\"btn-row\" style=\"justify-content:space-between;margin-top:1rem;\">" +
          "<button type=\"button\" class=\"btn btn-ghost btn-sm\" data-sim-prev " + (prevDisabled ? "disabled" : "") + ">← Previous Step</button>" +
          "<button type=\"button\" class=\"btn btn-primary btn-sm\" data-sim-next " + (nextDisabled ? "disabled" : "") + ">Next Step →</button>" +
        "</div>";

      stageEl.querySelectorAll("[data-sim-step]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          activeStepIdx = Number(btn.getAttribute("data-sim-step"));
          render();
        });
      });

      var prevBtn = stageEl.querySelector("[data-sim-prev]");
      var nextBtn = stageEl.querySelector("[data-sim-next]");
      if (prevBtn) {
        prevBtn.addEventListener("click", function () {
          if (activeStepIdx > 0) {
            activeStepIdx--;
            render();
          }
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", function () {
          if (activeStepIdx < ticket.steps.length - 1) {
            activeStepIdx++;
            render();
          }
        });
      }
    }

    render();
  }

  /* --------------------------------------------------------------------------
     Initialize Everything
     -------------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    initMobileNav();
    hydrateConfig();
    initCopyButtons();
    initReveal();
    initHeroTerminal();
    initOsiExplorer();
    initLabsPage();
    initTicketSimulator();
  });
})();
