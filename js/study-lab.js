/**
 * Interactive Study Lab:
 * 1. CompTIA A+ Drill (12 questions)
 * 2. Network+ Port Flashcards (14) + Quiz (8 questions)
 * 3. Help Desk Mock Interview Trainer (8 questions, localStorage ratings)
 * 4. GED Prep Studio (16 questions across Math, RLA, Science, Social Studies)
 * 5. Readiness Checklist (localStorage progress)
 */
(function () {
  "use strict";

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* --------------------------------------------------------------------------
     Top-Level Study Lab Tabs
     -------------------------------------------------------------------------- */
  function initStudyTabs() {
    var tabBtns = document.querySelectorAll("[data-study-tab]");
    var panels = document.querySelectorAll("[data-study-panel]");
    if (!tabBtns.length) return;

    tabBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.getAttribute("data-study-tab");
        tabBtns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", active ? "true" : "false");
        });
        panels.forEach(function (p) {
          p.classList.toggle("is-active", p.getAttribute("data-study-panel") === target);
        });
      });
    });
  }

  /* --------------------------------------------------------------------------
     Reusable Multiple-Choice Quiz Renderer
     -------------------------------------------------------------------------- */
  function createQuizController(opts) {
    var container = document.getElementById(opts.containerId);
    var scoreEl = document.getElementById(opts.scoreId);
    if (!container || !scoreEl) return null;

    var state = {}; // idx -> selectedChoiceIdx
    var activeFilter = "all";
    var showOnlyMissed = false;

    function updateScore() {
      var correct = 0;
      opts.questions.forEach(function (q, idx) {
        if (state[idx] === q.answer) correct++;
      });
      scoreEl.textContent = "Score: " + correct + " / " + opts.questions.length;
    }

    function render() {
      container.innerHTML = "";
      var visibleCount = 0;

      opts.questions.forEach(function (q, idx) {
        if (activeFilter !== "all" && q.category !== activeFilter) return;
        if (showOnlyMissed && (state[idx] === undefined || state[idx] === q.answer)) return;
        visibleCount++;

        var card = document.createElement("article");
        card.className = "quiz-card";

        var answered = state[idx] !== undefined;
        var chosen = state[idx];

        var optionsHtml = q.options
          .map(function (optText, optIdx) {
            var cls = "quiz-option";
            if (answered) {
              if (optIdx === q.answer) cls += " is-correct";
              else if (optIdx === chosen) cls += " is-wrong";
            }
            return (
              "<button type=\"button\" class=\"" + cls + "\" data-q=\"" + idx + "\" data-opt=\"" + optIdx + "\"" +
              (answered ? " disabled" : "") + ">" +
              escapeHtml(String.fromCharCode(65 + optIdx) + ". " + optText) +
              "</button>"
            );
          })
          .join("");

        var isRight = answered && chosen === q.answer;
        var statusPrefix = isRight ? "✓ Correct: " : "✗ Review: ";

        card.innerHTML =
          "<div class=\"card-kicker\">" + escapeHtml(q.category) + " · Question " + (idx + 1) + "</div>" +
          "<div class=\"quiz-question\">" + escapeHtml(q.prompt) + "</div>" +
          "<div class=\"quiz-options\">" + optionsHtml + "</div>" +
          "<div class=\"quiz-explain\"" + (answered ? "" : " hidden") + ">" +
            "<strong>" + statusPrefix + "</strong>" + escapeHtml(q.explain) +
          "</div>";

        container.appendChild(card);
      });

      if (visibleCount === 0) {
        var empty = document.createElement("div");
        empty.className = "card";
        empty.innerHTML = "<p style=\"margin:0;\">No missed questions to retry right now! Click <strong>Reset Drill</strong> to practice all questions again.</p>";
        container.appendChild(empty);
      }

      container.querySelectorAll("[data-q]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var qIdx = Number(btn.getAttribute("data-q"));
          var optIdx = Number(btn.getAttribute("data-opt"));
          state[qIdx] = optIdx;
          updateScore();
          render();
        });
      });

      updateScore();
    }

    render();

    return {
      reset: function () {
        state = {};
        showOnlyMissed = false;
        render();
      },
      retryMissed: function () {
        showOnlyMissed = true;
        opts.questions.forEach(function (q, idx) {
          if (state[idx] !== undefined && state[idx] !== q.answer) {
            delete state[idx];
          }
        });
        showOnlyMissed = false;
        // Clear wrong answers so user can re-attempt while keeping correct ones
        render();
      },
      setFilter: function (cat) {
        activeFilter = cat;
        render();
      }
    };
  }

  /* --------------------------------------------------------------------------
     1. CompTIA A+ Questions (12)
     -------------------------------------------------------------------------- */
  var APLUS_QUESTIONS = [
    {
      category: "A+ Core 1 · Hardware",
      prompt: "After installing a new memory stick, a desktop powers on with fans spinning, gives 3 short beep codes, and shows no display. What should you check FIRST?",
      options: [
        "Reinstall Windows from a USB recovery drive",
        "Power off, ground yourself (ESD), and reseat the RAM modules firmly until latches click",
        "Replace the power supply unit immediately",
        "Update the monitor's HDMI driver"
      ],
      answer: 1,
      explain: "Beep codes with no video right after a hardware install indicate a POST failure—most commonly unseated or incompatible RAM."
    },
    {
      category: "A+ Core 1 · Printers",
      prompt: "Users report that printed pages from a laser printer have toner that easily smears off when touched. Which component is MOST likely failing?",
      options: [
        "Pickup roller",
        "Fuser assembly",
        "Duplexer",
        "Paper separation pad"
      ],
      answer: 1,
      explain: "The fuser assembly uses heat and pressure to melt toner onto the paper; if it fails to reach temperature, toner smudges."
    },
    {
      category: "A+ Core 1 · Storage & RAID",
      prompt: "A small office workstation needs fault tolerance so it keeps running if one drive fails, using two identical 2 TB SSDs. Which RAID level fits BEST?",
      options: [
        "RAID 0 (Striping)",
        "RAID 1 (Mirroring)",
        "RAID 5 (Single Parity)",
        "JBOD"
      ],
      answer: 1,
      explain: "RAID 1 mirrors data across 2 drives so 1 drive can fail with zero data loss. RAID 0 has zero redundancy, and RAID 5 requires at least 3 drives."
    },
    {
      category: "A+ Core 1 · Cloud & Virtualization",
      prompt: "In a VMware home lab, you want to test a risky Windows registry change and revert cleanly in 30 seconds if something breaks. What feature should you take beforehand?",
      options: [
        "Disk Defragmenter",
        "VM Snapshot",
        "NIC Teaming",
        "PXE Boot"
      ],
      answer: 1,
      explain: "A VM snapshot captures the disk and state at a point in time so you can roll back immediately after testing."
    },
    {
      category: "A+ Core 1 · Networking Hardware",
      prompt: "Which tool verifies whether all 8 wires in a newly crimped Cat6 TIA/EIA-568B patch cable are terminated in the correct pin order without shorts?",
      options: [
        "Multimeter only",
        "Loopback plug",
        "Cable tester",
        "Punch-down tool"
      ],
      answer: 2,
      explain: "A network cable tester checks continuity, wire map (pin-to-pin order), opens, and shorts across all 8 conductors."
    },
    {
      category: "A+ Core 1 · Power",
      prompt: "A desktop shuts down randomly under heavy load and feels abnormally hot inside. Which first check is BEST?",
      options: [
        "Verify CPU cooler fan operation, airflow, and dust buildup",
        "Change the DHCP lease time",
        "Disable Windows Defender",
        "Convert MBR to GPT"
      ],
      answer: 0,
      explain: "Thermal shutdowns happen when CPU/GPU temperatures exceed safe limits due to dust-clogged vents, dead fans, or dried thermal paste."
    },
    {
      category: "A+ Core 2 · Troubleshooting",
      prompt: "According to the CompTIA 6-step troubleshooting methodology, what should you do IMMEDIATELY after establishing a theory of probable cause?",
      options: [
        "Document findings and close the ticket",
        "Test the theory to determine the cause",
        "Replace the motherboard",
        "Establish a plan of action"
      ],
      answer: 1,
      explain: "The 6 steps are: 1) Identify problem, 2) Establish theory, 3) Test theory, 4) Plan of action & implement, 5) Verify full system functionality, 6) Document."
    },
    {
      category: "A+ Core 2 · Security",
      prompt: "A user's laptop has confirmed malware. After identifying the symptoms and quarantining the infected system (disconnecting it from Wi-Fi/LAN), what is the NEXT step in the 7-step malware removal process?",
      options: [
        "Educate the end user immediately and reconnect to the domain",
        "Disable System Restore and remediate infected systems (scan/remove)",
        "Re-enable System Restore",
        "Clear browser history only"
      ],
      answer: 1,
      explain: "CompTIA malware removal steps: 1) Investigate/verify, 2) Quarantine, 3) Disable System Restore (so malware isn't restored), 4) Remediate, 5) Schedule scans/updates, 6) Enable System Restore, 7) Educate user."
    },
    {
      category: "A+ Core 2 · Windows & AD",
      prompt: "A domain-joined Windows user changed their password, and now their AD account locks out every 15 minutes. Which Windows Event Viewer Security ID helps identify the workstation causing the bad password attempts?",
      options: [
        "Event ID 4740",
        "Event ID 1001",
        "Event ID 8000",
        "Event ID 21"
      ],
      answer: 0,
      explain: "Security Event ID 4740 ('A user account was locked out') logs the Caller Computer Name—commonly caused by stale credentials in Credential Manager, mapped drives, or mobile email."
    },
    {
      category: "A+ Core 2 · Windows CLI",
      prompt: "You updated a Group Policy Object (GPO) on the Domain Controller and want a client PC to pull the changes immediately and display applied policies. Which commands should you run?",
      options: [
        "ipconfig /release && ipconfig /renew",
        "gpupdate /force && gpresult /r",
        "sfc /scannow && chkdsk",
        "netstat -ano && arp -a"
      ],
      answer: 1,
      explain: "gpupdate /force refreshes Computer and User GPOs immediately, and gpresult /r summarizes which GPOs applied to the user and machine."
    },
    {
      category: "A+ Core 2 · Linux CLI",
      prompt: "A Linux backup script fails with 'Permission denied' when executed. Which command safely grants read/write/execute to the owner and read/execute to the group, without granting permissions to others?",
      options: [
        "chmod 777 backup.sh",
        "chmod 750 backup.sh",
        "chmod 444 backup.sh",
        "journalctl -xe"
      ],
      answer: 1,
      explain: "750 gives rwx (7) to owner, r-x (5) to group, and --- (0) to everyone else—following least privilege instead of risky 777."
    },
    {
      category: "A+ Core 2 · Operational Procedures",
      prompt: "Before wiping and reimaging a user's failing workstation, what must a Help Desk technician ALWAYS verify first?",
      options: [
        "Whether the user's critical local files/profiles are backed up and confirmed",
        "The MAC address of the office printer",
        "That Telnet is enabled on the switch",
        "The BIOS date is set to UTC"
      ],
      answer: 0,
      explain: "Always confirm user data backup (OneDrive, network share, or external backup) before destructive recovery actions like OS reimaging."
    }
  ];

  /* --------------------------------------------------------------------------
     2. Network+ Port Flashcards (14) & Quiz (8)
     -------------------------------------------------------------------------- */
  var PORT_CARDS = [
    { port: "20 / 21", proto: "FTP (TCP)", desc: "File Transfer Protocol — unencrypted file transfer (21 control, 20 data)." },
    { port: "22", proto: "SSH / SFTP (TCP)", desc: "Encrypted remote terminal login & secure file transfer." },
    { port: "23", proto: "Telnet (TCP)", desc: "Unencrypted remote CLI — insecure legacy protocol replaced by SSH." },
    { port: "25", proto: "SMTP (TCP)", desc: "Simple Mail Transfer Protocol — sends/relays outgoing email between servers." },
    { port: "53", proto: "DNS (TCP/UDP)", desc: "Domain Name System — translates hostnames to IPs (UDP queries, TCP zone transfers)." },
    { port: "67 / 68", proto: "DHCP (UDP)", desc: "Dynamic Host Configuration Protocol — automatically assigns IPs, masks, gateways, DNS." },
    { port: "80", proto: "HTTP (TCP)", desc: "Unencrypted web traffic." },
    { port: "110", proto: "POP3 (TCP)", desc: "Post Office Protocol v3 — downloads email to client." },
    { port: "123", proto: "NTP (UDP)", desc: "Network Time Protocol — critical for Kerberos/AD authentication & log sync." },
    { port: "143", proto: "IMAP (TCP)", desc: "Internet Message Access Protocol — syncs email across multiple devices." },
    { port: "161 / 162", proto: "SNMP (UDP)", desc: "Simple Network Management Protocol — 161 polling, 162 alerts/traps." },
    { port: "443", proto: "HTTPS (TCP)", desc: "Encrypted web traffic over TLS." },
    { port: "445", proto: "SMB (TCP)", desc: "Server Message Block — Windows file/printer sharing & AD SYSVOL access." },
    { port: "3389", proto: "RDP (TCP/UDP)", desc: "Remote Desktop Protocol — graphical Windows remote support." }
  ];

  var NETPLUS_QUESTIONS = [
    {
      category: "Network+ · IP Addressing",
      prompt: "A Windows workstation shows IP 169.254.44.19 and cannot reach the gateway or file server. What does this indicate?",
      options: [
        "It successfully received a public IP from the ISP",
        "It failed to reach a DHCP server and self-assigned an APIPA address",
        "DNS is blocking port 443",
        "The workstation is using IPv6 SLAAC"
      ],
      answer: 1,
      explain: "169.254.0.0/16 is APIPA (Automatic Private IP Addressing), used when a DHCP client receives no DHCP Offer."
    },
    {
      category: "Network+ · Subnetting",
      prompt: "How many usable host IP addresses are available in a /26 IPv4 subnet (255.255.255.192)?",
      options: [
        "30",
        "62",
        "64",
        "126"
      ],
      answer: 1,
      explain: "A /26 leaves 6 host bits (32 - 26 = 6). 2^6 - 2 = 64 - 2 = 62 usable host addresses (subtracting network and broadcast)."
    },
    {
      category: "Network+ · OSI Model",
      prompt: "At which OSI layer do switches forward frames using MAC addresses, and ARP resolve IPv4 addresses to MACs?",
      options: [
        "Layer 1 (Physical)",
        "Layer 2 (Data Link)",
        "Layer 3 (Network)",
        "Layer 4 (Transport)"
      ],
      answer: 1,
      explain: "Layer 2 (Data Link) handles MAC addressing, Ethernet frames, switch forwarding tables, VLAN tagging, and ARP."
    },
    {
      category: "Network+ · DNS vs Connectivity",
      prompt: "You can ping 192.168.10.20 and 8.8.8.8 cleanly, but browsing http://intranet.lab.local fails with 'ERR_NAME_NOT_RESOLVED'. Which layer and service is failing?",
      options: [
        "Layer 1 cabling",
        "Layer 3 default gateway",
        "Layer 7 DNS resolution",
        "Layer 2 spanning tree"
      ],
      answer: 2,
      explain: "Because direct IP ping succeeds, Layers 1–3 are working. Hostname lookup failure points directly to Layer 7 DNS configuration or server reachability."
    },
    {
      category: "Network+ · Wireshark",
      prompt: "In Wireshark, you want to see only failed or initiated TCP connections (SYN and RST packets). Which display filter works?",
      options: [
        "tcp.flags.syn == 1 || tcp.flags.reset == 1",
        "icmp.type == 8",
        "eth.dst == ff:ff:ff:ff:ff:ff",
        "udp.port == 53"
      ],
      answer: 0,
      explain: "tcp.flags.syn == 1 || tcp.flags.reset == 1 isolates TCP handshake initiations and resets/refusals."
    },
    {
      category: "Network+ · Wi-Fi",
      prompt: "When deploying three overlapping 2.4 GHz access points in an office, which channels should you assign to avoid adjacent-channel interference?",
      options: [
        "1, 2, 3",
        "1, 6, 11",
        "3, 7, 10",
        "36, 40, 44"
      ],
      answer: 1,
      explain: "Channels 1, 6, and 11 are the three non-overlapping 2.4 GHz Wi-Fi channels in North America (36, 40, 44 are 5 GHz)."
    },
    {
      category: "Network+ · Time Sync",
      prompt: "Users on a newly restored VM cannot log into Active Directory via Kerberos because its system clock drifted by 25 minutes. Which UDP port/protocol keeps clocks synchronized?",
      options: [
        "UDP 123 (NTP)",
        "TCP 25 (SMTP)",
        "TCP 445 (SMB)",
        "UDP 161 (SNMP)"
      ],
      answer: 0,
      explain: "Kerberos fails when clock skew exceeds 5 minutes; NTP (UDP 123) synchronizes domain workstations with the Domain Controller."
    },
    {
      category: "Network+ · Routing & VLANs",
      prompt: "Devices on VLAN 10 and VLAN 20 on the same Layer 2 switch cannot communicate with each other. What is required?",
      options: [
        "A Layer 3 router or Layer 3 switch with inter-VLAN routing (router-on-a-stick / SVI)",
        "Cross-over cables between user PCs",
        "Changing every PC to APIPA",
        "Disabling ARP"
      ],
      answer: 0,
      explain: "VLANs separate broadcast domains at Layer 2; traffic between different VLANs/subnets must pass through a Layer 3 device."
    }
  ];

  /* --------------------------------------------------------------------------
     3. Mock Interview Questions (8)
     -------------------------------------------------------------------------- */
  var INTERVIEW_QUESTIONS = [
    {
      id: "int-1",
      tag: "Career Transition Story",
      question: "Tell me about yourself and why you're transitioning from manufacturing into IT Help Desk.",
      keyPoints: [
        "Lead with 29+ years of dependability, showing up reliably, and staying calm under pressure at Wayne Dalton Corp.",
        "Highlight transferable skills: root-cause troubleshooting, helping/training teammates, Windows/Excel/Access usage, and building workplacespringapp.",
        "Connect directly to your deliberate IT preparation: VMware/Active Directory home labs, Wireshark, Linux CLI, CompTIA study track, and TechLife simulator."
      ],
      sample: "\"For over 29 years at Wayne Dalton Corp., I've been the person teammates count on to keep operations running, troubleshoot equipment bottlenecks calmly, and use Windows and Office tools accurately—including building a custom HTML tool to speed up floor calculations. Outside of work, I've turned my passion for tech into hands-on VMware, Active Directory, Wireshark, and Linux CLI labs, and I'm now ready to bring that reliability and problem-solving mindset to a Tier 1 IT Help Desk team.\""
    },
    {
      id: "int-2",
      tag: "Networking Triage",
      question: "A user calls saying 'My internet is down and I can't open the company intranet.' Walk me through your troubleshooting steps.",
      keyPoints: [
        "Empathy & Scope: Stay calm, ask if others nearby are affected (1 user vs whole floor).",
        "Layer 1–2: Verify Ethernet cable/Wi-Fi connection and link status.",
        "Layer 3: Run ipconfig /all — check for APIPA (169.254.x.x), valid subnet mask, and ping default gateway.",
        "Layer 7 DNS: Ping server IP vs nslookup intranet hostname to separate routing from DNS, then verify browser works and document in ticket."
      ],
      sample: "\"First I'd reassure the user and ask whether coworkers nearby are affected to scope the issue. Then I'd work bottom-up: check physical/Wi-Fi link status, run ipconfig /all to verify they have a valid DHCP lease instead of 169.254.x.x, ping the gateway, and compare pinging an IP vs running nslookup on the intranet name to catch DNS issues—then confirm access with the user and log the fix.\""
    },
    {
      id: "int-3",
      tag: "Active Directory",
      question: "A user says their Active Directory account keeps locking out every 15 minutes right after you unlock it. How do you fix it for good?",
      keyPoints: [
        "Check account status with net user <username> /domain and unlock it.",
        "Inspect Domain Controller Security Event ID 4740 to find the Caller Computer Name.",
        "Check that device for stale cached credentials (Windows Credential Manager, mapped network drives, background services, or old mobile Wi-Fi/email password)."
      ],
      sample: "\"Unlocking alone won't stop a lockout loop. I'd check Security Event ID 4740 on the Domain Controller to identify which workstation or device is triggering the failed logons, clear stale passwords from Windows Credential Manager or mapped drives on that machine, reconnect them with the new password, and monitor to confirm zero repeat lockouts.\""
    },
    {
      id: "int-4",
      tag: "Customer Service",
      question: "How do you handle a frustrated, non-technical caller who needs their issue fixed right away before a deadline?",
      keyPoints: [
        "Listen actively without interrupting and acknowledge the urgency calmly.",
        "Avoid heavy technical jargon; explain what you're checking in plain language.",
        "Set clear expectations (if it takes 10 minutes or needs escalation, communicate timeframes) and follow up to confirm resolution."
      ],
      sample: "\"I stay calm, let them finish explaining without cutting them off, and acknowledge their deadline so they feel heard. I translate technical checks into plain steps, focus on getting them working quickly—or providing a temporary workaround if possible—and never close the ticket until they confirm it's solved.\""
    },
    {
      id: "int-5",
      tag: "Escalation Judgment",
      question: "What do you do when you encounter a technical issue you've never seen before and can't solve quickly?",
      keyPoints: [
        "Never guess destructively or leave the user waiting silently.",
        "Check internal Knowledge Base / past resolved tickets and isolate everything you already ruled out (IP, DNS, account status, logs).",
        "Escalate cleanly to Tier 2 with full context: user info, device hostname/IP, exact error text/screenshots, and tests already run."
      ],
      sample: "\"I check our internal Knowledge Base first and run structured isolation checks so I don't guess blindly. If it still requires Tier 2 access or deeper investigation, I escalate with a clean summary—exact error message, hostname/IP, affected scope, and every test I already verified—so Tier 2 never has to start from scratch.\""
    },
    {
      id: "int-6",
      tag: "OS & Hardware",
      question: "A user's computer is running extremely slowly. What are your first checks on Windows?",
      keyPoints: [
        "Ask when it started (after an update, new install, or only in one app?).",
        "Open Task Manager (Ctrl+Shift+Esc) to check CPU, RAM, Disk 100% spikes, and startup apps.",
        "Check free disk space, pending Windows Updates/reboots, uptime, and run a malware scan or Event Viewer check if needed."
      ],
      sample: "\"I'd ask what changed recently and check Task Manager for CPU, memory, or 100% disk bottlenecks, plus system uptime to see if a pending reboot/update is stuck. From there I'd verify free drive space, trim heavy startup apps, and review Event Viewer or run a security scan.\""
    },
    {
      id: "int-7",
      tag: "Linux & Ports",
      question: "An internal web tool on a Linux server works locally via localhost, but workstations on the LAN time out. How do you check why?",
      keyPoints: [
        "Verify L3 reachability from workstation with ping.",
        "Check listening sockets with ss -tulnp or netstat -tulnp — confirm it's bound to 0.0.0.0 rather than 127.0.0.1.",
        "Check host firewall (ufw status / firewalld) and service logs via journalctl."
      ],
      sample: "\"Since it works locally, the app itself is running. I'd ping the server to confirm L3 reachability, run ss -tulnp to verify the daemon isn't bound only to 127.0.0.1, and check UFW/firewall rules plus journalctl logs to restore LAN access.\""
    },
    {
      id: "int-8",
      tag: "Closing Question",
      question: "Do you have any questions for us at the end of the interview?",
      keyPoints: [
        "Ask about ticketing tools & onboarding ('What ticketing system and Knowledge Base tools does the team rely on daily?').",
        "Ask about common Tier-1 wins ('What are the top 3 recurring tickets a successful tech masters in the first 60 days?').",
        "Show long-term commitment ('Which certifications or internal skills do you value most as a technician grows here?')."
      ],
      sample: "\"Yes—what are the top two or three recurring tickets someone in this role handles in their first 60 days, and what ticketing/KB habits make a new technician stand out to the team?\""
    }
  ];

  function initInterviewTrainer() {
    var container = document.getElementById("interview-container");
    var countEl = document.getElementById("interview-ready-count");
    if (!container || !countEl) return;

    var STORAGE_KEY = "it_portfolio_interview_ready_v1";
    var readyMap = {};
    try {
      readyMap = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch (e) {
      readyMap = {};
    }

    function save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(readyMap));
      } catch (e) {
        /* ignore */
      }
    }

    function updateCount() {
      var readyCount = INTERVIEW_QUESTIONS.filter(function (q) {
        return !!readyMap[q.id];
      }).length;
      countEl.textContent = "Ready: " + readyCount + " / " + INTERVIEW_QUESTIONS.length;
    }

    INTERVIEW_QUESTIONS.forEach(function (item, idx) {
      var card = document.createElement("article");
      card.className = "quiz-card";

      var isReady = !!readyMap[item.id];
      var pointsHtml = item.keyPoints.map(function (pt) {
        return "<li>" + escapeHtml(pt) + "</li>";
      }).join("");

      card.innerHTML =
        "<div class=\"card-head\">" +
          "<div>" +
            "<div class=\"card-kicker\">Interview Question " + (idx + 1) + " · " + escapeHtml(item.tag) + "</div>" +
            "<div class=\"quiz-question\" style=\"margin-bottom:0;\">" + escapeHtml(item.question) + "</div>" +
          "</div>" +
          "<button type=\"button\" class=\"btn btn-sm " + (isReady ? "btn-primary" : "btn-ghost") + "\" data-ready-toggle=\"" + item.id + "\">" +
            (isReady ? "Ready ✓" : "Mark Ready") +
          "</button>" +
        "</div>" +
        "<textarea class=\"scratchpad\" placeholder=\"Jot down your bullet points or practice speaking your answer aloud...\"></textarea>" +
        "<div class=\"btn-row\">" +
          "<button type=\"button\" class=\"btn btn-secondary btn-sm\" data-reveal-answer>Reveal Model Answer &amp; Key Points</button>" +
        "</div>" +
        "<div class=\"quiz-explain\" hidden>" +
          "<strong>Key Points Recruiters Listen For:</strong>" +
          "<ul style=\"margin:0.45rem 0 0.75rem;padding-left:1.2rem;\">" + pointsHtml + "</ul>" +
          "<strong>Sample Strong Answer:</strong><br>" + escapeHtml(item.sample) +
        "</div>";

      var revealBtn = card.querySelector("[data-reveal-answer]");
      var answerBox = card.querySelector(".quiz-explain");
      revealBtn.addEventListener("click", function () {
        var hidden = answerBox.hasAttribute("hidden");
        if (hidden) {
          answerBox.removeAttribute("hidden");
          revealBtn.textContent = "Hide Model Answer";
        } else {
          answerBox.setAttribute("hidden", "");
          revealBtn.textContent = "Reveal Model Answer & Key Points";
        }
      });

      var readyBtn = card.querySelector("[data-ready-toggle]");
      readyBtn.addEventListener("click", function () {
        readyMap[item.id] = !readyMap[item.id];
        var nowReady = !!readyMap[item.id];
        readyBtn.textContent = nowReady ? "Ready ✓" : "Mark Ready";
        readyBtn.className = "btn btn-sm " + (nowReady ? "btn-primary" : "btn-ghost");
        save();
        updateCount();
      });

      container.appendChild(card);
    });

    updateCount();
  }

  /* --------------------------------------------------------------------------
     4. GED Prep Questions (16 across Math, RLA, Science, Social Studies)
     -------------------------------------------------------------------------- */
  var GED_QUESTIONS = [
    {
      category: "Math",
      prompt: "Solve for x:  3x - 7 = 14",
      options: ["x = 5", "x = 7", "x = 9", "x = 21"],
      answer: 1,
      explain: "Add 7 to both sides: 3x = 21. Then divide by 3: x = 7."
    },
    {
      category: "Math",
      prompt: "An IT ticket queue dropped from 80 open tickets on Monday to 60 on Tuesday. What is the percent decrease?",
      options: ["20%", "25%", "33%", "75%"],
      answer: 1,
      explain: "Percent decrease = (80 - 60) / 80 × 100 = 20 / 80 × 100 = 25%."
    },
    {
      category: "Math",
      prompt: "What is the slope of a line passing through the points (2, 5) and (6, 17)?",
      options: ["2", "3", "4", "12"],
      answer: 1,
      explain: "Slope m = (y2 - y1) / (x2 - x1) = (17 - 5) / (6 - 2) = 12 / 4 = 3."
    },
    {
      category: "Math",
      prompt: "A rectangular server room measures 12 feet by 15 feet. What is its perimeter and area?",
      options: [
        "Perimeter: 27 ft, Area: 180 sq ft",
        "Perimeter: 54 ft, Area: 180 sq ft",
        "Perimeter: 54 ft, Area: 90 sq ft",
        "Perimeter: 180 ft, Area: 54 sq ft"
      ],
      answer: 1,
      explain: "Perimeter = 2(12) + 2(15) = 24 + 30 = 54 ft. Area = 12 × 15 = 180 sq ft."
    },
    {
      category: "RLA",
      prompt: "Choose the sentence that uses correct subject-verb agreement and punctuation:",
      options: [
        "Neither the router nor the switches is working properly.",
        "The team of technicians are arriving at eight o'clock.",
        "Each of the laptops in the lab requires a BIOS update.",
        "Their going to reset the password, however the server is offline."
      ],
      answer: 2,
      explain: "'Each' is a singular indefinite pronoun, so it correctly takes the singular verb 'requires'."
    },
    {
      category: "RLA",
      prompt: "In a passage comparing two workplace training plans, Plan A cites 3 years of injury-reduction metrics from 400 employees, while Plan B relies only on one manager's opinion. Which argument is stronger on the GED RLA test?",
      options: [
        "Plan B, because opinions show personal passion",
        "Plan A, because it supports its claim with specific, measurable evidence",
        "Both are equally strong",
        "Neither, because metrics are never allowed in essays"
      ],
      answer: 1,
      explain: "On GED RLA, the stronger argument is always the one backed by verifiable facts, data, and logical reasoning rather than unsupported opinion."
    },
    {
      category: "RLA",
      prompt: "Which transition word BEST connects a cause to its effect? 'The patch cable was frayed inside the jacket; _____, the workstation dropped packets intermittently.'",
      options: ["however", "consequently", "meanwhile", "similarly"],
      answer: 1,
      explain: "'Consequently' (or 'therefore') signals a direct result/effect of the cause described in the first clause."
    },
    {
      category: "RLA",
      prompt: "In a workplace memo, what is the primary purpose of placing a bulleted action list right after a brief problem summary?",
      options: [
        "To make the memo longer",
        "To help busy readers locate required steps quickly and accurately",
        "To replace proper grammar",
        "To hide key deadlines"
      ],
      answer: 1,
      explain: "Clear formatting and bullets improve readability so readers can immediately act on instructions."
    },
    {
      category: "Science",
      prompt: "A technician tests two brands of thermal paste on identical CPUs under the exact same workload and room temperature, then records peak temperatures. What is the INDEPENDENT variable?",
      options: [
        "The room temperature",
        "The brand of thermal paste tested",
        "The recorded peak CPU temperature",
        "The CPU model"
      ],
      answer: 1,
      explain: "The independent variable is the factor intentionally changed by the experimenter (thermal paste brand); peak CPU temperature is the dependent variable measured."
    },
    {
      category: "Science",
      prompt: "According to the data table, as air velocity across a heatsink doubles, CPU temperature drops from 82°C to 61°C. Which conclusion is supported?",
      options: [
        "Higher airflow is correlated with lower CPU operating temperatures",
        "Thermal paste is unnecessary",
        "CPU speed doubled",
        "Air velocity has no effect on heat transfer"
      ],
      answer: 0,
      explain: "The experiment directly shows increased airflow reduces CPU temperature via faster convective heat transfer."
    },
    {
      category: "Science",
      prompt: "During photosynthesis, plants convert light energy, water, and carbon dioxide into glucose and which gas released into the atmosphere?",
      options: ["Nitrogen", "Oxygen", "Methane", "Argon"],
      answer: 1,
      explain: "Photosynthesis uses 6CO2 + 6H2O + light → C6H12O6 (glucose) + 6O2 (oxygen)."
    },
    {
      category: "Science",
      prompt: "In a series electrical circuit with two light bulbs, if the first bulb burns out and breaks the conductive path, what happens to the second bulb?",
      options: [
        "It glows twice as bright",
        "It goes out because current only has one path in a series circuit",
        "It stays lit via parallel voltage",
        "Resistance drops to zero"
      ],
      answer: 1,
      explain: "In a series circuit, current follows a single path; any break opens the entire circuit."
    },
    {
      category: "Social Studies",
      prompt: "Which principle of the U.S. Constitution divides power between the federal government and individual state governments?",
      options: [
        "Federalism",
        "Mercantilism",
        "Direct democracy",
        "Judicial review"
      ],
      answer: 0,
      explain: "Federalism shares governing authority between the national government and the states."
    },
    {
      category: "Social Studies",
      prompt: "In economics, if demand for entry-level cybersecurity analysts rises sharply while the supply of certified candidates stays low, what usually happens to wages for those roles?",
      options: [
        "Wages tend to fall",
        "Wages tend to rise",
        "Wages remain permanently fixed",
        "Supply automatically drops to zero"
      ],
      answer: 1,
      explain: "When demand exceeds supply in a labor market, employers typically offer higher wages to attract qualified candidates."
    },
    {
      category: "Social Studies",
      prompt: "Which example is a PRIMARY source for studying a 1940s factory town?",
      options: [
        "A 2022 history textbook chapter summarizing the era",
        "A diary written by a factory worker in 1944",
        "An encyclopedia article written 50 years later",
        "A modern documentary review"
      ],
      answer: 1,
      explain: "Primary sources are firsthand accounts or artifacts created during the time period being studied."
    },
    {
      category: "Social Studies",
      prompt: "Under the U.S. system of checks and balances, which branch has the power to veto bills passed by Congress?",
      options: [
        "The Judicial Branch",
        "The Executive Branch (President)",
        "The State Legislatures",
        "The Federal Reserve"
      ],
      answer: 1,
      explain: "The President (Executive Branch) can veto legislation passed by Congress (Legislative Branch), though Congress can override a veto with a two-thirds vote."
    }
  ];

  /* --------------------------------------------------------------------------
     5. Readiness Checklist (20 milestones across 5 tracks)
     -------------------------------------------------------------------------- */
  var CHECKLIST_GROUPS = [
    {
      title: "GED Prep Milestones",
      items: [
        { id: "ged-1", label: "Take an official GED Ready practice test (Math & RLA) to spot weak areas" },
        { id: "ged-2", label: "Master core GED Math (fractions/percents, equations, slope, geometry)" },
        { id: "ged-3", label: "Practice 2 timed GED RLA extended-response essays" },
        { id: "ged-4", label: "Pass all 4 GED subject tests and add GED credential to LinkedIn Education" }
      ]
    },
    {
      title: "CompTIA A+ Track",
      items: [
        { id: "aplus-1", label: "Watch Professor Messer Core 1 & Core 2 series (30–45 min/day)" },
        { id: "aplus-2", label: "Score 85%+ consistently on Core 1 & Core 2 practice exams" },
        { id: "aplus-3", label: "Pass CompTIA A+ Core 1 (220-1101) & Core 2 (220-1102)" },
        { id: "aplus-4", label: "Add earned CompTIA A+ badge under LinkedIn Licenses & Certifications" }
      ]
    },
    {
      title: "CompTIA Network+ & Home Labs",
      items: [
        { id: "net-1", label: "Memorize all 14 core ports & practice /24–/30 CIDR subnetting" },
        { id: "net-2", label: "Run osTicket or Spiceworks locally with your VMware AD lab" },
        { id: "net-3", label: "Capture & document 3 real Wireshark traces (DNS, DHCP, TCP handshake)" },
        { id: "net-4", label: "Pass CompTIA Network+ (N10-009) and update LinkedIn & Resume" }
      ]
    },
    {
      title: "LinkedIn & Job Search Pipeline",
      items: [
        { id: "job-1", label: "Push shortened LinkedIn URL (ernest-sheldon) to GitHub Pages portfolio" },
        { id: "job-2", label: "Complete LinkedIn ID verification ('Verify in 2 minutes') & export PDF Resume" },
        { id: "job-3", label: "Connect with 50+ Ohio IT pros / MSPs & 10+ Ohio IT staffing recruiters" },
        { id: "job-4", label: "Publish all 3 LinkedIn proof-of-work posts & request 2 coworker recommendations" }
      ]
    },
    {
      title: "Applications & Interview Readiness",
      items: [
        { id: "app-1", label: "Check internal IT openings / introduce yourself at Wayne Dalton Corp." },
        { id: "app-2", label: "Send 10–15 targeted 'Apply + Direct Message' applications per week" },
        { id: "app-3", label: "Mark all 8 Mock Interview questions 'Ready ✓' after practicing aloud" },
        { id: "app-4", label: "Practice a 60-second screen-share tour of your live IT portfolio for video interviews" }
      ]
    }
  ];

  function initChecklist() {
    var container = document.getElementById("checklist-container");
    var totalEl = document.getElementById("checklist-total");
    var resetBtn = document.getElementById("checklist-reset");
    if (!container || !totalEl) return;

    var STORAGE_KEY = "it_portfolio_readiness_v1";
    var checked = {};
    try {
      checked = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch (e) {
      checked = {};
    }

    function save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(checked));
      } catch (e) {
        /* ignore */
      }
    }

    function render() {
      container.innerHTML = "";
      var totalItems = 0;
      var totalDone = 0;

      CHECKLIST_GROUPS.forEach(function (group) {
        var card = document.createElement("article");
        card.className = "card";
        var doneInGroup = group.items.filter(function (it) {
          return !!checked[it.id];
        }).length;
        totalItems += group.items.length;
        totalDone += doneInGroup;

        var pct = Math.round((doneInGroup / group.items.length) * 100);

        var rowsHtml = group.items
          .map(function (it) {
            var isOn = !!checked[it.id];
            return (
              "<label class=\"check-row" + (isOn ? " is-checked" : "") + "\">" +
                "<input type=\"checkbox\" data-check-id=\"" + it.id + "\"" + (isOn ? " checked" : "") + ">" +
                "<span>" + escapeHtml(it.label) + "</span>" +
              "</label>"
            );
          })
          .join("");

        card.innerHTML =
          "<div class=\"card-head\">" +
            "<h3 style=\"margin:0;\">" + escapeHtml(group.title) + "</h3>" +
            "<span class=\"tag tag-emerald\">" + doneInGroup + " / " + group.items.length + "</span>" +
          "</div>" +
          "<div class=\"progress-track\"><div class=\"progress-fill\" style=\"width:" + pct + "%;\"></div></div>" +
          "<div class=\"check-list\">" + rowsHtml + "</div>";

        container.appendChild(card);
      });

      totalEl.textContent = "Completed: " + totalDone + " / " + totalItems;

      container.querySelectorAll("[data-check-id]").forEach(function (cb) {
        cb.addEventListener("change", function () {
          checked[cb.getAttribute("data-check-id")] = cb.checked;
          save();
          render();
        });
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        checked = {};
        save();
        render();
      });
    }

    render();
  }

  /* --------------------------------------------------------------------------
     Initialize Study Lab Modules
     -------------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    initStudyTabs();

    // Tab 1: CompTIA A+
    var aplusQuiz = createQuizController({
      containerId: "aplus-quiz-container",
      scoreId: "aplus-score",
      questions: APLUS_QUESTIONS
    });
    var aplusReset = document.getElementById("aplus-reset");
    var aplusRetry = document.getElementById("aplus-retry-missed");
    if (aplusReset && aplusQuiz) aplusReset.addEventListener("click", aplusQuiz.reset);
    if (aplusRetry && aplusQuiz) aplusRetry.addEventListener("click", aplusQuiz.retryMissed);

    // Tab 2: Port Flashcards & Network+ Quiz
    var portGrid = document.getElementById("ports-flashcards");
    var revealAllBtn = document.getElementById("ports-reveal-all");
    var allFlipped = false;
    if (portGrid) {
      PORT_CARDS.forEach(function (cardData) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "flashcard-btn";
        btn.setAttribute("aria-pressed", "false");
        btn.innerHTML =
          "<div class=\"flashcard-port\">Port " + escapeHtml(cardData.port) + "</div>" +
          "<div class=\"flashcard-sub\">Click to reveal protocol</div>" +
          "<div class=\"flashcard-answer\" hidden><strong>" + escapeHtml(cardData.proto) + "</strong><br>" + escapeHtml(cardData.desc) + "</div>";
        btn.addEventListener("click", function () {
          var ans = btn.querySelector(".flashcard-answer");
          var isHidden = ans.hasAttribute("hidden");
          if (isHidden) {
            ans.removeAttribute("hidden");
            btn.classList.add("is-flipped");
            btn.setAttribute("aria-pressed", "true");
          } else {
            ans.setAttribute("hidden", "");
            btn.classList.remove("is-flipped");
            btn.setAttribute("aria-pressed", "false");
          }
        });
        portGrid.appendChild(btn);
      });

      if (revealAllBtn) {
        revealAllBtn.addEventListener("click", function () {
          allFlipped = !allFlipped;
          portGrid.querySelectorAll(".flashcard-btn").forEach(function (btn) {
            var ans = btn.querySelector(".flashcard-answer");
            if (allFlipped) {
              ans.removeAttribute("hidden");
              btn.classList.add("is-flipped");
              btn.setAttribute("aria-pressed", "true");
            } else {
              ans.setAttribute("hidden", "");
              btn.classList.remove("is-flipped");
              btn.setAttribute("aria-pressed", "false");
            }
          });
        });
      }
    }

    var netplusQuiz = createQuizController({
      containerId: "netplus-quiz-container",
      scoreId: "netplus-score",
      questions: NETPLUS_QUESTIONS
    });
    var netplusReset = document.getElementById("netplus-reset");
    if (netplusReset && netplusQuiz) netplusReset.addEventListener("click", netplusQuiz.reset);

    // Tab 3: Mock Interviews
    initInterviewTrainer();

    // Tab 4: GED Prep
    var gedQuiz = createQuizController({
      containerId: "ged-quiz-container",
      scoreId: "ged-score",
      questions: GED_QUESTIONS
    });
    var gedReset = document.getElementById("ged-reset");
    if (gedReset && gedQuiz) gedReset.addEventListener("click", gedQuiz.reset);
    document.querySelectorAll("[data-ged-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll("[data-ged-filter]").forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });
        if (gedQuiz) gedQuiz.setFilter(btn.getAttribute("data-ged-filter"));
      });
    });

    // Tab 5: Readiness Checklist
    initChecklist();
  });
})();
