function formatToday() {
      return new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
    }

    function computeDaysSince(dateStr) {
      if (!dateStr) return 0;
      const d = new Date(dateStr + 'T00:00:00');
      if (isNaN(d.getTime())) return 0;
      return Math.max(0, Math.floor((new Date() - d) / 86400000));
    }

    function formatDateReadable(dateStr) {
      if (!dateStr) return 'the submission date';
      const d = new Date(dateStr + 'T00:00:00');
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
    }

    function parseNumericAmount(str) {
      const cleaned = String(str || '').replace(/[^\d.]/g, '');
      const val = parseFloat(cleaned);
      return isNaN(val) ? 0 : val;
    }

    const CONCERN_MAP = {
      'rti-passport': {
        label: 'Passport delay / Police verification stuck',
        jurisdiction: 'Central Government',
        authority: 'CPIO, Regional Passport Office (Ministry of External Affairs)',
        portalName: 'RTI Online (rtionline.gov.in)',
        portalUrl: 'https://rtionline.gov.in/',
        ministryPath: 'Ministry of External Affairs → CPV Division / Regional Passport Office',
        ipoPayableTo: 'Accounts Officer, Regional Passport Office'
      },
      'rti-municipal': {
        label: 'Municipal / Property mutation / Road & water work',
        jurisdiction: 'State / Local Body',
        authority: 'Public Information Officer (PIO), Municipal Corporation / Development Authority',
        portalName: 'Offline Speed Post + ₹10 IPO',
        portalUrl: 'https://rtionline.gov.in/',
        ministryPath: null,
        ipoPayableTo: 'Accounts Officer, Municipal Corporation'
      },
      'rti-railways': {
        label: 'Railway ticket refund / TDR / Parcel claim',
        jurisdiction: 'Central Government',
        authority: 'CPIO, Ministry of Railways (Concerned Zonal Railway)',
        portalName: 'RTI Online (rtionline.gov.in)',
        portalUrl: 'https://rtionline.gov.in/',
        ministryPath: 'Ministry of Railways → Concerned Zonal Railway / IRCTC',
        ipoPayableTo: 'FA & CAO, Concerned Zonal Railway'
      },
      'rti-incometax': {
        label: 'Income Tax refund / PAN / TDS discrepancy',
        jurisdiction: 'Central Government',
        authority: 'CPIO, Central Board of Direct Taxes (Income Tax Dept.)',
        portalName: 'RTI Online (rtionline.gov.in)',
        portalUrl: 'https://rtionline.gov.in/',
        ministryPath: 'Department of Revenue → Central Board of Direct Taxes (CBDT)',
        ipoPayableTo: 'Zonal Accounts Officer, CBDT'
      },
      'rti-welfare': {
        label: 'Ration card / Pension / State welfare scheme',
        jurisdiction: 'State Government',
        authority: 'PIO, District Supply Officer / Social Welfare Office',
        portalName: 'Speed Post + ₹10 IPO',
        portalUrl: 'https://rtionline.gov.in/',
        ministryPath: null,
        ipoPayableTo: 'District Supply / Social Welfare Officer'
      },
      'rti-police': {
        label: 'Police FIR / Complaint action-taken status',
        jurisdiction: 'State Government',
        authority: 'PIO, Office of the Superintendent of Police (District Police)',
        portalName: 'Speed Post + ₹10 IPO',
        portalUrl: 'https://rtionline.gov.in/',
        ministryPath: null,
        ipoPayableTo: 'Superintendent of Police'
      }
    };

    function buildCustomRTISteps(a, route) {
      const isBPL = a.bpl && a.bpl.startsWith('Yes');
      const isCentral = route.jurisdiction === 'Central Government';
      const days = computeDaysSince(a.appliedDate);
      const refNote = a.refNo ? `Reference ${a.refNo} (pending ${days} days since ${formatDateReadable(a.appliedDate)})` : 'your reference';
      const ticketNote = a.altRef ? ` Also attach/mention your earlier grievance #${a.altRef}.` : '';

      if (isCentral) {
        return [
          `Your concern ("${route.label}") falls under a Central Government authority (${route.authority}).`,
          `Open rtionline.gov.in → Click "Submit Request" → Select ${route.ministryPath}.`,
          `Paste the generated draft for ${refNote}.${ticketNote}`,
          isBPL
            ? `Because you selected BPL Category, your ₹10 fee is WAIVED u/s 7(5) — upload your BPL card scan in the portal instead of paying.`
            : `Pay the ₹10 RTI fee via UPI/NetBanking (or if sending offline via Speed Post from ${a.address || 'your address'}, attach a ₹10 IPO payable to "${route.ipoPayableTo}").`,
          `Save your RTI Registration No. in the Follow-Up Tracker; if no reply arrives in 30 days, file a First Appeal.`
        ];
      }
      return [
        `Your concern ("${route.label}") is a ${route.jurisdiction} office — Central rtionline.gov.in does NOT accept this filing.`,
        `Print the generated PDF referencing ${refNote} and sign above "${a.name}".${ticketNote}`,
        isBPL
          ? `Because you selected BPL Category, ₹10 fee is WAIVED u/s 7(5) — attach a self-attested photocopy of your BPL card instead of an IPO.`
          : `Buy a ₹10 Indian Postal Order (IPO) at your nearest Post Office and write "${route.ipoPayableTo}" in the "Pay to" field.`,
        `Send the signed packet via Speed Post AD from ${a.address || 'your Post Office'} to ${route.authority} and save the 13-digit tracking number.`
      ];
    }

    const SITUATIONS = [
      {
        id: 'rti-smart',
        category: 'RTI',
        title: 'RTI Application — Auto-Routed by Concern',
        summary: 'Pick your concern; we identify the exact Central/State PIO, filing mode, and draft legal RTI queries.',
        authority: 'Auto-mapped from your concern',
        portalName: 'Central Online / State Speed Post',
        portalUrl: 'https://rtionline.gov.in/',
        fee: '₹10 (₹0 for BPL u/s 7(5))',
        deadline: '30 days for PIO reply (48 hrs if life/liberty)',
        triggerDays: 30,
        escalationRule: 'No reply in 30 days → File First Appeal u/s 19(1) within next 30 days (late information is FREE u/s 7(6)).',
        hasConcernMapper: true,
        concernOptions: Object.entries(CONCERN_MAP).map(([id, c]) => ({ id, label: c.label, jurisdiction: c.jurisdiction })),
        clausesLabel: 'Select what information NyayaDesk should legally demand',
        clauses: [
          { id: 'progress', label: 'Certified daily file movement & action-taken log', checked: true, legalText: 'Provide the certified daily progress report and file movement register indicating each date, desk, and action taken on the referenced matter from submission till the date of reply.' },
          { id: 'officer', label: 'Name & designation of officer holding the file', checked: true, legalText: 'State the name, designation, and official section of the public servant(s) with whom the referenced file is currently pending.' },
          { id: 'reason', label: 'Recorded reasons for delay (Section 4(1)(d))', checked: true, legalText: 'Supply the recorded administrative reasons for non-disposal beyond the prescribed Citizen Charter timeline, in terms of Section 4(1)(d) of the RTI Act, 2005.' },
          { id: 'copies', label: 'Certified copies of file notings & inspection reports', checked: false, legalText: 'Furnish certified copies of all file notings, verification reports, and internal correspondence generated in this matter under Section 2(j)(ii) of the Act.' }
        ],
        questions: [
          { key: 'name', label: 'Your Full Name (Indian Citizen)', type: 'text', required: true },
          { key: 'address', label: 'Postal Address & Phone/Email', type: 'text', required: true },
          { key: 'refNo', label: 'Application / File / Receipt Number', type: 'text', required: true },
          { key: 'appliedDate', label: 'Date You Originally Applied', type: 'date', required: true },
          { key: 'currentStatus', label: 'Current Status Shown', type: 'select', options: ['Pending / No update received', 'Stuck in verification / inspection', 'Marked completed but document/refund not received', 'Application returned without written reason'], required: true },
          { key: 'bpl', label: 'BPL Category? (Fee Exemption u/s 7(5))', type: 'select', options: ['No — Paying ₹10 RTI Fee', 'Yes — BPL Cardholder (Fee Exempt)'], required: true },
          { key: 'altRef', label: 'Prior Grievance / Helpline Ticket No.', type: 'text', required: false }
        ],
        demo: {
          concernId: 'rti-municipal',
          name: 'Rohan Mehta',
          address: 'Sector F, Jankipuram, Lucknow 226021 | +91-9876543210',
          refNo: 'LMC-2026-8841',
          appliedDate: '2026-10-25',
          currentStatus: 'Stuck in verification / inspection',
          bpl: 'No — Paying ₹10 RTI Fee',
          altRef: 'PG-44210'
        },
        resolveRouting: (ans) => {
          const base = CONCERN_MAP[ans.concernId] || CONCERN_MAP['rti-passport'];
          const isBPL = ans.bpl && ans.bpl.startsWith('Yes');
          return {
            ...base,
            fee: isBPL ? '₹0 (Exempt u/s 7(5) — BPL)' : '₹10 (Online / IPO)',
            steps: buildCustomRTISteps(ans, base)
          };
        },
        buildDraft: (a, sit, route) => {
          const today = formatToday();
          const days = computeDaysSince(a.appliedDate);
          const appliedReadable = formatDateReadable(a.appliedDate);
          const selectedClauses = (a.clauses && a.clauses.length) ? a.clauses : sit.clauses.filter((c) => c.checked).map((c) => c.id);
          const numberedQueries = sit.clauses
            .filter((c) => selectedClauses.includes(c.id))
            .map((c, idx) => `${idx + 1}. ${c.legalText}`)
            .join('\n');
          const feeLine = a.bpl && a.bpl.startsWith('Yes')
            ? 'Application Fee: Exempted under Section 7(5) of the RTI Act, 2005 (BPL proof enclosed).'
            : `Application Fee: ${route.fee} (enclosed/paid as prescribed).`;
          const altLine = a.altRef ? ` (prior grievance ref: ${a.altRef})` : '';
          return `APPLICATION FOR INFORMATION UNDER SECTION 6(1) OF THE RIGHT TO INFORMATION ACT, 2005\nDate: ${today}\n\nTo,\nThe Public Information Officer (PIO),\n${route.authority}\n\nApplicant Details:\nName: ${a.name}\nAddress: ${a.address}\n\nSubject: Statutory Information Request regarding Reference No. ${a.refNo} (${route.label})\n\nSir/Madam,\n\nI, ${a.name}, being a citizen of India, submit that Reference No. ${a.refNo}${altLine} was submitted on ${appliedReadable}. Despite a lapse of ${days} days, the matter currently stands at "${a.currentStatus}" without formal disposal.\n\nUnder Section 6(1) of the Right to Information Act, 2005, kindly furnish the following point-wise information:\n\n${numberedQueries}\n\nShould any part of this request pertain to another public authority, kindly transfer the same within 5 days under Section 6(3) of the Act under intimation to me.\n\n${feeLine}\n\nKindly supply the information within the mandatory 30-day period stipulated under Section 7(1) of the RTI Act, 2005.\n\nYours faithfully,\n\n${a.name}\n${a.address}`;
        }
      },
      {
        id: 'rti-first-appeal',
        category: 'RTI',
        title: 'RTI First Appeal (No Reply in 30 Days)',
        summary: 'PIO ignored your RTI for 30+ days or gave an incomplete reply. Escalate under Section 19(1).',
        authority: 'First Appellate Authority (FAA)',
        portalName: 'rtionline.gov.in (Central) / FAA Speed Post (State)',
        portalUrl: 'https://rtionline.gov.in/appeal/firstAppeal.php',
        fee: '₹0 (No fee for Central First Appeal)',
        deadline: 'File within 30 days after PIO 30-day window expires',
        triggerDays: 30,
        escalationRule: 'No order from FAA in 30–45 days → File Second Appeal with Information Commission u/s 19(3).',
        hasConcernMapper: true,
        concernOptions: Object.entries(CONCERN_MAP).map(([id, c]) => ({ id, label: c.label, jurisdiction: c.jurisdiction })),
        timingGate: {
          question: 'Have 30 days passed since you filed the original RTI (or received an unsatisfactory reply)?',
          yesLabel: 'Yes — 30+ days passed / unsatisfactory reply received',
          noLabel: 'No — Filed less than 30 days ago',
          blockWarning: 'Do NOT file a First Appeal yet! Under Section 7(1) of the RTI Act, the PIO has 30 full days to respond. Filing before Day 30 will be rejected as premature.',
          altActionLabel: 'Track 30-day countdown in Tracker',
          altActionTarget: 'tracker-view'
        },
        clausesLabel: 'Statutory Reliefs to Demand',
        clauses: [
          { id: 'sec76', label: 'Supply information FREE OF COST u/s 7(6) due to delay', checked: true, legalText: 'Direct the PIO to furnish complete point-wise information free of all copying charges in accordance with Section 7(6) of the RTI Act, 2005.' },
          { id: 'sec72', label: 'Record deemed refusal u/s 7(2) & order compliance in 7 days', checked: true, legalText: 'Take formal cognizance of the deemed refusal under Section 7(2) and direct compliance within 7 days.' },
          { id: 'hearing', label: 'Request personal / video hearing before disposal', checked: false, legalText: 'Grant an opportunity of hearing prior to passing a reasoned appellate order.' }
        ],
        questions: [
          { key: 'name', label: 'Appellant Full Name', type: 'text', required: true },
          { key: 'address', label: 'Postal Address & Phone/Email', type: 'text', required: true },
          { key: 'rtiRef', label: 'Original RTI Registration / Speed Post No.', type: 'text', required: true },
          { key: 'appliedDate', label: 'Original RTI Filing Date', type: 'date', required: true },
          { key: 'ground', label: 'Ground of Appeal', type: 'select', options: ['No response received within statutory 30 days', 'Incomplete / misleading information supplied', 'Information wrongly denied without valid exemption'], required: true }
        ],
        demo: {
          concernId: 'rti-passport',
          name: 'Rohan Mehta',
          address: 'Sector F, Jankipuram, Lucknow 226021 | +91-9876543210',
          rtiRef: 'MEAPD/R/E/26/01944',
          appliedDate: '2026-11-05',
          ground: 'No response received within statutory 30 days'
        },
        resolveRouting: (ans) => {
          const base = CONCERN_MAP[ans.concernId] || CONCERN_MAP['rti-passport'];
          const isCentral = base.jurisdiction === 'Central Government';
          const days = computeDaysSince(ans.appliedDate);
          const faaName = `First Appellate Authority (FAA) — ${base.authority.replace(/^C?PIO,\s*/, '')}`;
          return {
            ...base,
            authority: faaName,
            fee: isCentral ? '₹0 (No fee for Central First Appeal)' : '₹0 (or State appeal rule)',
            portalUrl: isCentral ? 'https://rtionline.gov.in/appeal/firstAppeal.php' : base.portalUrl,
            steps: isCentral
              ? [
                  `${days} days have elapsed since RTI ${ans.rtiRef || ''} (${formatDateReadable(ans.appliedDate)}) — you are eligible for First Appeal.`,
                  `Open rtionline.gov.in/appeal/firstAppeal.php and enter Registration No. "${ans.rtiRef || 'your RTI No.'}".`,
                  `Select Ground: "${ans.ground}" and paste the generated appeal text (₹0 fee applies).`,
                  `The FAA (${faaName}) must pass a reasoned order within 30 days.`
                ]
              : [
                  `${days} days have elapsed since your State RTI (${ans.rtiRef || ''}) — print this First Appeal addressed to ${faaName}.`,
                  `Attach photocopies of your original RTI application and Speed Post receipt dated ${formatDateReadable(ans.appliedDate)}.`,
                  `Send via Speed Post AD from ${ans.address || 'your Post Office'} and track the 30-day disposal window.`
                ]
          };
        },
        buildDraft: (a, sit, route) => {
          const today = formatToday();
          const days = computeDaysSince(a.appliedDate);
          const selected = (a.clauses && a.clauses.length) ? a.clauses : sit.clauses.filter((c) => c.checked).map((c) => c.id);
          const prayers = sit.clauses.filter((c) => selected.includes(c.id)).map((c, i) => `${i + 1}. ${c.legalText}`).join('\n');
          return `FIRST APPEAL UNDER SECTION 19(1) OF THE RIGHT TO INFORMATION ACT, 2005\nDate: ${today}\n\nTo,\nThe ${route.authority}\n\nAppellant:\n${a.name}\n${a.address}\n\nSubject: First Appeal against RTI ${a.rtiRef} (${route.label})\n\nSir/Madam,\n\nI hereby prefer this First Appeal under Section 19(1) of the RTI Act, 2005.\n\n1. Original RTI Reference: ${a.rtiRef} (filed on ${formatDateReadable(a.appliedDate)}; ${days} days elapsed).\n2. Statutory Ground: ${a.ground}.\n\nPrayer:\n${prayers}\n\nA copy of the original RTI application is enclosed/referenced.\n\nYours faithfully,\n\n${a.name}\n${a.address}`;
        }
      },
      {
        id: 'consumer-refund',
        category: 'Consumer',
        title: 'Stage 1: Company Grievance Notice (15-Day Demand)',
        summary: 'Start here first: send a formal 15-day notice to the seller’s Grievance Officer before approaching NCH or Consumer Court.',
        authority: 'Seller / Platform Grievance Officer',
        portalName: 'Email / Speed Post to Grievance Officer',
        portalUrl: 'https://consumerhelpline.gov.in/',
        fee: '₹0 (Direct notice)',
        deadline: 'Give seller 15 days to resolve before escalating',
        triggerDays: 15,
        escalationRule: 'No refund after 15 days → Escalate to Stage 2 (NCH 1915 Mediation) or Stage 3 (e-Jagriti Consumer Commission).',
        clausesLabel: 'Select what went wrong (we add matching Consumer Protection Act 2019 grounds)',
        clauses: [
          { id: 'undelivered', label: 'Order never delivered / unilaterally cancelled', checked: true, legalText: 'Failure to deliver paid goods within the promised timeline constitutes "deficiency in service" under Section 2(11) of the Consumer Protection Act, 2019.' },
          { id: 'norefund', label: 'Refund due / promised but withheld', checked: true, legalText: 'Withholding a legitimate customer refund amounts to an "unfair trade practice" under Section 2(47) of the Consumer Protection Act, 2019.' },
          { id: 'interest', label: 'Demand 12% interest & compensation if unpaid in 15 days', checked: true, legalText: 'Failure to refund within 15 days will constrain me to seek principal refund with 12% p.a. interest and litigation compensation.' }
        ],
        questions: [
          { key: 'name', label: 'Your Full Name & City', type: 'text', required: true },
          { key: 'address', label: 'Address & Phone/Email', type: 'text', required: true },
          { key: 'company', label: 'Seller / Platform Name', type: 'text', required: true },
          { key: 'orderRef', label: 'Order / Invoice Number', type: 'text', required: true },
          { key: 'appliedDate', label: 'Order / Cancellation Date', type: 'date', required: true },
          { key: 'amount', label: 'Amount Paid (₹)', type: 'text', required: true },
          { key: 'ticketNo', label: 'Support Ticket / Email Ref', type: 'text', required: false }
        ],
        demo: {
          name: 'Rohan Mehta, Lucknow',
          address: 'Sector F, Jankipuram, Lucknow 226021 | +91-9876543210',
          company: 'QuickKart Marketplace Pvt. Ltd.',
          orderRef: 'ORD-883412',
          appliedDate: '2026-11-25',
          amount: '₹6,299',
          ticketNo: 'TK-4410'
        },
        resolveRouting: (ans) => ({
          authority: `${ans.company || 'Seller'} — Grievance Officer`,
          portalName: 'Email / Speed Post to Grievance Officer',
          portalUrl: 'https://consumerhelpline.gov.in/',
          fee: '₹0 (Direct written notice)',
          jurisdiction: 'Pre-Litigation Notice',
          steps: [
            `Find the official Grievance Officer email on ${ans.company || 'the seller'}’s "Contact / Grievance Redressal" page (mandatory under E-Commerce Rules, 2020).`,
            `Send this notice demanding ${ans.amount || 'your refund'} for Order ${ans.orderRef || ''}${ans.ticketNo ? ` (citing Ticket #${ans.ticketNo})` : ''}.`,
            `Save the sent-email PDF and wait 15 days from today (${formatToday()}).`,
            `If ${ans.company || 'the seller'} does not credit ${ans.amount || 'the refund'} within 15 days, move to Stage 2 (NCH 1915) or Stage 3 (e-Jagriti).`
          ]
        }),
        buildDraft: (a, sit) => {
          const today = formatToday();
          const days = computeDaysSince(a.appliedDate);
          const selected = (a.clauses && a.clauses.length) ? a.clauses : sit.clauses.filter((c) => c.checked).map((c) => c.id);
          const grounds = sit.clauses.filter((c) => selected.includes(c.id)).map((c, i) => `${i + 1}. ${c.legalText}`).join('\n');
          const ticketNote = a.ticketNo ? ` (Support Ticket: ${a.ticketNo})` : '';
          return `STATUTORY CONSUMER NOTICE (15-DAY PRE-LITIGATION DEMAND)\nDate: ${today}\n\nTo,\nThe Grievance Officer,\n${a.company}\n\nFrom:\n${a.name}\n${a.address}\n\nSubject: Statutory Demand for Refund of ${a.amount} — Order ${a.orderRef}\n\nSir/Madam,\n\nI placed Order ${a.orderRef} on ${formatDateReadable(a.appliedDate)} and paid ${a.amount} in full${ticketNote}. Despite ${days} days having elapsed, the matter remains unresolved.\n\nLegal Grounds under the Consumer Protection Act, 2019:\n${grounds}\n\nDemand:\nKindly credit the full refund of ${a.amount} to my original payment method within 15 (fifteen) days of this notice, failing which I shall escalate this dispute to the National Consumer Helpline (1915) and institute a formal complaint before the District Consumer Disputes Redressal Commission via e-Jagriti (e-jagriti.gov.in).\n\nSincerely,\n\n${a.name}\n${a.address}`;
        }
      },
      {
        id: 'consumer-nch',
        category: 'Consumer',
        title: 'Stage 2: National Consumer Helpline (1915 Mediation)',
        summary: 'Non-litigation mediation portal (NOT a court case). Use after company support/notice fails.',
        authority: 'National Consumer Helpline (Dept. of Consumer Affairs)',
        portalName: 'NCH (consumerhelpline.gov.in / 1915)',
        portalUrl: 'https://consumerhelpline.gov.in/',
        fee: '₹0 (Free Govt Mediation)',
        deadline: 'Companies typically respond within 15–30 days via NCH',
        triggerDays: 21,
        escalationRule: 'NCH is mediation only (non-binding). If company still refuses after 21 days → Move to Stage 3: file formal case on e-Jagriti.',
        timingGate: {
          question: 'Have you already contacted the company’s support or Grievance Officer first?',
          yesLabel: 'Yes — Already raised ticket / sent notice to company',
          noLabel: 'No — Haven’t written to the company yet',
          blockWarning: 'Send the Stage 1 Written Notice to the Company Grievance Officer first so you have a ticket/notice proof to upload on NCH.',
          altActionLabel: 'Switch to Stage 1 Company Notice',
          altActionTarget: 'consumer-refund'
        },
        clausesLabel: 'Select Dispute Category for NCH Filing',
        clauses: [
          { id: 'ecom', label: 'E-Commerce non-delivery / refund delay', checked: true, legalText: 'Complaint pertains to deficiency in e-commerce service and violation of Consumer Protection (E-Commerce) Rules, 2020.' },
          { id: 'warranty', label: 'Defective product / warranty repair denied', checked: false, legalText: 'Complaint pertains to defective goods and refusal to honour valid manufacturer warranty.' }
        ],
        questions: [
          { key: 'name', label: 'Complainant Full Name', type: 'text', required: true },
          { key: 'address', label: 'City, State & Mobile', type: 'text', required: true },
          { key: 'company', label: 'Company / Brand Name', type: 'text', required: true },
          { key: 'orderRef', label: 'Order / Ticket Reference', type: 'text', required: true },
          { key: 'appliedDate', label: 'Date of Purchase / Incident', type: 'date', required: true },
          { key: 'amount', label: 'Disputed Amount (₹)', type: 'text', required: true }
        ],
        demo: {
          name: 'Rohan Mehta',
          address: 'Lucknow, Uttar Pradesh | +91-9876543210',
          company: 'QuickKart Marketplace Pvt. Ltd.',
          orderRef: 'ORD-883412 / TK-4410',
          appliedDate: '2026-11-15',
          amount: '₹6,299'
        },
        resolveRouting: (ans) => ({
          authority: 'National Consumer Helpline (NCH 1915)',
          portalName: 'consumerhelpline.gov.in',
          portalUrl: 'https://consumerhelpline.gov.in/',
          fee: '₹0 (Free Mediation)',
          jurisdiction: 'Pre-Litigation Mediation',
          steps: [
            `Note: NCH (1915) is a FREE mediation desk, NOT a Consumer Court.`,
            `Call 1915 or log in at consumerhelpline.gov.in → Register Grievance against "${ans.company || 'Company'}".`,
            `Enter disputed value "${ans.amount || ''}", reference "${ans.orderRef || ''}", and paste the generated summary.`,
            `Upload your invoice and prior notice/ticket proof; if unresolved in 21 days, escalate to Stage 3 (e-Jagriti).`
          ]
        }),
        buildDraft: (a, sit) => {
          const days = computeDaysSince(a.appliedDate);
          const selected = (a.clauses && a.clauses.length) ? a.clauses : sit.clauses.filter((c) => c.checked).map((c) => c.id);
          const nature = sit.clauses.filter((c) => selected.includes(c.id)).map((c) => c.legalText).join(' ');
          return `NCH GRIEVANCE SUMMARY (FOR consumerhelpline.gov.in / 1915)\n\nComplainant: ${a.name} (${a.address})\nOpposite Company: ${a.company}\nReference / Ticket: ${a.orderRef}\nIncident Date: ${formatDateReadable(a.appliedDate)} (${days} days ago)\nDisputed Value: ${a.amount}\n\nSummary for NCH Portal:\n${nature} Despite prior follow-up (${a.orderRef}), ${a.company} has failed to resolve the grievance or credit ${a.amount}. Seeking NCH mediation for immediate refund/resolution prior to formal District Commission filing.`;
        }
      },
      {
        id: 'consumer-ejagriti',
        category: 'Consumer',
        title: 'Stage 3: District Consumer Commission (e-Jagriti)',
        summary: 'Formal Consumer Court case filing (binding order + compensation). Only use AFTER 15-day notice / NCH fails.',
        authority: 'District Consumer Disputes Redressal Commission (e-Jagriti)',
        portalName: 'e-Jagriti (e-jagriti.gov.in)',
        portalUrl: 'https://e-jagriti.gov.in/',
        fee: '₹0 (Nil) for claims up to ₹5 lakh',
        deadline: 'Within 2 years from cause of action (Sec 69, CPA 2019)',
        triggerDays: 21,
        escalationRule: 'District Commission orders are legally binding; appealable within 30 days to State Commission.',
        timingGate: {
          question: 'Have you already sent a 15-day written notice (or tried NCH 1915) and received no resolution?',
          yesLabel: 'Yes — 15+ days passed after notice / NCH failed',
          noLabel: 'No — I haven’t sent a notice or waited 15 days yet',
          blockWarning: 'Do NOT file on e-Jagriti yet! e-Jagriti is a formal Consumer Court filing. First send a 15-day written notice to the company (or try NCH 1915) — otherwise your complaint lacks prior demand proof.',
          altActionLabel: 'Go to Stage 1 Written Notice',
          altActionTarget: 'consumer-refund'
        },
        clausesLabel: 'Prayers / Compensation to Claim Before Commission',
        clauses: [
          { id: 'principal', label: 'Full refund / replacement of disputed amount', checked: true, legalText: 'Direct the Opposite Party to refund the full paid consideration with 12% p.a. interest from the date of payment.' },
          { id: 'agony', label: 'Compensation for mental agony & harassment', checked: true, legalText: 'Award ₹10,000/- as compensation for mental agony, harassment, and financial inconvenience caused to the Complainant.' },
          { id: 'costs', label: 'Litigation & documentation costs', checked: true, legalText: 'Award ₹5,000/- towards litigation and documentation expenses.' }
        ],
        questions: [
          { key: 'name', label: 'Complainant Full Name & City', type: 'text', required: true },
          { key: 'address', label: 'Address & Phone/Email', type: 'text', required: true },
          { key: 'oppositeParty', label: 'Opposite Party (Company Name)', type: 'text', required: true },
          { key: 'invoice', label: 'Invoice / Order No.', type: 'text', required: true },
          { key: 'appliedDate', label: 'Date of Purchase / Cause of Action', type: 'date', required: true },
          { key: 'amount', label: 'Principal Claim Amount (₹)', type: 'text', required: true }
        ],
        demo: {
          name: 'Priya Verma, Lucknow',
          address: '14 Gomti Nagar, Lucknow 226010 | +91-9811223344',
          oppositeParty: 'VoltEdge Appliances India Pvt. Ltd.',
          invoice: 'Inv #VE-9041',
          appliedDate: '2026-10-15',
          amount: '₹36,900'
        },
        resolveRouting: (ans) => {
          const numAmt = parseNumericAmount(ans.amount);
          const feeMsg = numAmt > 500000
            ? `Your claim (${ans.amount}) exceeds ₹5 lakh — standard Consumer Commission slab fee applies on e-Jagriti.`
            : `For your claim of ${ans.amount || 'under ₹5 lakh'}, the e-Jagriti filing fee is ₹0 (Nil).`;
          return {
            authority: 'District Consumer Disputes Redressal Commission',
            portalName: 'e-Jagriti (e-jagriti.gov.in)',
            portalUrl: 'https://e-jagriti.gov.in/',
            fee: numAmt > 500000 ? 'Slab fee (> ₹5L claim)' : '₹0 (Nil) up to ₹5 lakh',
            jurisdiction: 'Formal Consumer Court',
            steps: [
              `Log in at e-jagriti.gov.in (replaced e-Daakhil) using your Aadhaar-linked mobile.`,
              `Select your District Commission based on "${ans.address || 'your residence'}" (u/s 34(2)(d) CPA 2019) and add "${ans.oppositeParty || 'Opposite Party'}".`,
              `Upload this Complaint PDF, ${ans.invoice || 'Invoice'}, Payment Proof, and your 15-day Notice as Exhibits.`,
              feeMsg
            ]
          };
        },
        buildDraft: (a, sit) => {
          const today = formatToday();
          const days = computeDaysSince(a.appliedDate);
          const selected = (a.clauses && a.clauses.length) ? a.clauses : sit.clauses.filter((c) => c.checked).map((c) => c.id);
          const prayers = sit.clauses.filter((c) => selected.includes(c.id)).map((c, i) => `(${String.fromCharCode(97 + i)}) ${c.legalText}`).join('\n');
          return `BEFORE THE DISTRICT CONSUMER DISPUTES REDRESSAL COMMISSION\n(Filed via e-Jagriti Portal — Section 35, Consumer Protection Act, 2019)\nDate: ${today}\n\nComplainant:\n${a.name}\n${a.address}\n\nVERSUS\n\nOpposite Party:\n${a.oppositeParty}\n\nCOMPLAINT UNDER SECTION 35 OF THE CONSUMER PROTECTION ACT, 2019\n\n1. Cause of Action: The Complainant paid ${a.amount} against ${a.invoice} dated ${formatDateReadable(a.appliedDate)}. Despite ${days} days and prior written demand, the Opposite Party failed to redress the grievance.\n2. Territorial Jurisdiction: This Hon'ble Commission has jurisdiction under Section 34(2)(d) as the Complainant resides/works within its territorial limits.\n3. Statutory Violation: The Opposite Party's conduct constitutes "deficiency in service" (Section 2(11)) and "unfair trade practice" (Section 2(47)).\n4. Limitation: Filed well within the 2-year limitation period under Section 69.\n\nPrayer:\nIt is respectfully prayed that this Hon'ble Commission direct the Opposite Party to:\n${prayers}\n\nComplainant\n${a.name}`;
        }
      },
      {
        id: 'govt-passport',
        category: 'Govt Services',
        title: 'Passport Delayed — CPGRAMS Grievance',
        summary: 'File an official Ministry of External Affairs grievance on CPGRAMS when your passport is stuck beyond normal timeline.',
        authority: 'Ministry of External Affairs (CPV Division) via CPGRAMS',
        portalName: 'CPGRAMS (pgportal.gov.in)',
        portalUrl: 'https://pgportal.gov.in/',
        fee: '₹0 (Free)',
        deadline: '21-day resolution target on CPGRAMS',
        triggerDays: 21,
        escalationRule: 'No resolution in 21 days on CPGRAMS → File Appeal to Nodal Appellate Authority within 30 days of closure.',
        clausesLabel: 'Select exact stage where your passport is stuck',
        clauses: [
          { id: 'pv_done', label: 'Police verification completed, stuck at RPO review', checked: true, legalText: 'Police verification has already been completed, yet the file remains pending under RPO review without any adverse communication.' },
          { id: 'pv_pending', label: 'Police verification pending > 21 days', checked: false, legalText: 'Police verification has remained pending beyond 21 days without scheduled visit or status update.' },
          { id: 'urgent', label: 'Urgent employment / travel timeline', checked: true, legalText: 'Applicant has an imminent travel/employment commitment and requests priority clearance and dispatch.' }
        ],
        questions: [
          { key: 'name', label: 'Applicant Full Name', type: 'text', required: true },
          { key: 'address', label: 'Address & Phone/Email', type: 'text', required: true },
          { key: 'fileNo', label: 'Passport File Number', type: 'text', required: true },
          { key: 'appliedDate', label: 'Application Date at PSK', type: 'date', required: true },
          { key: 'rpoCity', label: 'PSK / RPO City', type: 'text', required: true }
        ],
        demo: {
          name: 'Rohan Kulkarni',
          address: 'Aliganj, Lucknow 226024 | +91-9839012345',
          fileNo: 'LK1068845129026',
          appliedDate: '2026-11-02',
          rpoCity: 'PSK Lucknow (RPO Lucknow)'
        },
        resolveRouting: (ans) => ({
          authority: 'Ministry of External Affairs (CPV Division)',
          portalName: 'CPGRAMS (pgportal.gov.in)',
          portalUrl: 'https://pgportal.gov.in/',
          fee: '₹0 (Free)',
          jurisdiction: 'Central Govt Grievance',
          steps: [
            `Open pgportal.gov.in and sign in with your mobile/email.`,
            `Select Ministry: "External Affairs" → Category: "Passport Related" → Office: "${ans.rpoCity || 'Your RPO'}".`,
            `Enter Passport File No. "${ans.fileNo || ''}" (pending ${computeDaysSince(ans.appliedDate)} days) and paste the generated grievance.`,
            `Upload your PSK acknowledgement PDF and save the CPGRAMS Registration No. (21-day target).`
          ]
        }),
        buildDraft: (a, sit) => {
          const today = formatToday();
          const days = computeDaysSince(a.appliedDate);
          const selected = (a.clauses && a.clauses.length) ? a.clauses : sit.clauses.filter((c) => c.checked).map((c) => c.id);
          const points = sit.clauses.filter((c) => selected.includes(c.id)).map((c, i) => `${i + 1}. ${c.legalText}`).join('\n');
          return `CPGRAMS PUBLIC GRIEVANCE — MINISTRY OF EXTERNAL AFFAIRS\nDate: ${today}\n\nTo,\nThe Regional Passport Officer / Public Grievance Officer,\nMinistry of External Affairs (CPV Division)\n\nApplicant:\n${a.name}\n${a.address}\n\nSubject: Expedited Clearance of Delayed Passport File No. ${a.fileNo}\n\nSir/Madam,\n\nI applied for my passport on ${formatDateReadable(a.appliedDate)} at ${a.rpoCity} (File No. ${a.fileNo}). ${days} days have elapsed since submission.\n\nStatus & Grounds:\n${points}\n\nKindly review the file on priority, notify me immediately if any clarification is required, and expedite passport printing and dispatch.\n\nSincerely,\n\n${a.name}\n${a.address}`;
        }
      },
      {
        id: 'bank-ombudsman',
        category: 'Banking/UPI',
        title: 'Failed UPI / ATM Dispute — RBI Ombudsman',
        summary: 'Escalate free to the RBI Integrated Ombudsman (only AFTER 30 days of complaining to your bank).',
        authority: 'RBI Integrated Ombudsman (RB-IOS 2026)',
        portalName: 'RBI CMS Portal (cms.rbi.org.in)',
        portalUrl: 'https://cms.rbi.org.in/',
        fee: '₹0 (Free)',
        deadline: 'File within 90 days after bank’s 30-day reply window',
        triggerDays: 30,
        escalationRule: 'RBI Ombudsman award is appealable within 30 days; failed ATM/UPI TAT compensation is ₹100/day.',
        timingGate: {
          question: 'Have you already filed a written complaint with your bank and waited 30 days?',
          yesLabel: 'Yes — Bank complaint is 30+ days old (or rejected)',
          noLabel: 'No — Haven’t waited 30 days after bank complaint yet',
          blockWarning: 'Do NOT file on RBI CMS yet! Under the RBI Integrated Ombudsman Scheme, you MUST first complain to your bank and wait 30 days. Filing early will be auto-closed.',
          altActionLabel: 'Check Official Portals Guide',
          altActionTarget: 'portals-view'
        },
        clausesLabel: 'Select transaction failure type (auto-adds RBI TAT rule)',
        clauses: [
          { id: 'upi_p2p', label: 'Failed UPI / IMPS transfer (T+1 auto-reversal rule)', checked: false, legalText: 'Under RBI Harmonisation of TAT Directions, failed UPI/IMPS P2P transactions must be auto-reversed by T+1 day, failing which ₹100/day compensation applies.' },
          { id: 'atm_card', label: 'Failed ATM / Merchant UPI / Card debit (T+5 rule)', checked: true, legalText: 'Under RBI Harmonisation of TAT Directions, failed ATM/card/merchant debits must be auto-reversed within T+5 days, failing which ₹100/day delay compensation is payable.' },
          { id: 'unauth', label: 'Unauthorised debit / Zero-liability claim', checked: false, legalText: 'Claim zero/limited customer liability under RBI Circular DBR.No.Leg.BC.78/09.07.005/2017-18 for prompt reporting.' }
        ],
        questions: [
          { key: 'name', label: 'Account Holder Name', type: 'text', required: true },
          { key: 'address', label: 'Address & Registered Mobile/Email', type: 'text', required: true },
          { key: 'bank', label: 'Bank / Payment App Name', type: 'text', required: true },
          { key: 'utr', label: 'UTR / Transaction ID', type: 'text', required: true },
          { key: 'appliedDate', label: 'Bank Complaint Date (30+ days ago)', type: 'date', required: true },
          { key: 'amount', label: 'Disputed Amount (₹)', type: 'text', required: true },
          { key: 'ticketNo', label: 'Bank Complaint Ticket No.', type: 'text', required: false }
        ],
        demo: {
          name: 'Vikram Joshi',
          address: '45 Vijay Nagar, Indore 452010 | +91-9893011223',
          bank: 'ABC National Bank',
          utr: 'UTR 631209441822',
          appliedDate: '2026-11-02',
          amount: '₹15,000',
          ticketNo: 'BNK-55410'
        },
        resolveRouting: (ans) => ({
          authority: 'RBI Integrated Ombudsman (RB-IOS 2026)',
          portalName: 'RBI CMS (cms.rbi.org.in)',
          portalUrl: 'https://cms.rbi.org.in/',
          fee: '₹0 (Free)',
          jurisdiction: 'Banking Ombudsman',
          steps: [
            `Your complaint to ${ans.bank || 'your bank'} is ${computeDaysSince(ans.appliedDate)} days old — eligible for RBI Ombudsman.`,
            `Open cms.rbi.org.in → Click "File a Complaint" → Select Regulated Entity: "${ans.bank || 'Your Bank'}".`,
            `Enter UTR "${ans.utr || ''}", disputed amount ${ans.amount || ''}${ans.ticketNo ? `, and Bank Ticket #${ans.ticketNo}` : ''}, then paste the generated statement.`,
            `Attach your bank statement & complaint screenshot; RBI helpline 14448 is available if needed.`
          ]
        }),
        buildDraft: (a, sit) => {
          const today = formatToday();
          const days = computeDaysSince(a.appliedDate);
          const selected = (a.clauses && a.clauses.length) ? a.clauses : sit.clauses.filter((c) => c.checked).map((c) => c.id);
          const rules = sit.clauses.filter((c) => selected.includes(c.id)).map((c, i) => `${i + 1}. ${c.legalText}`).join('\n');
          const ticketNote = a.ticketNo ? ` (Bank Ticket: ${a.ticketNo})` : '';
          return `COMPLAINT TO THE RESERVE BANK INTEGRATED OMBUDSMAN (cms.rbi.org.in)\nDate: ${today}\n\nAgainst: ${a.bank}\nComplainant: ${a.name}, ${a.address}\n\nSubject: Non-Reversal of ${a.amount} (Ref: ${a.utr}) & Claim for RBI Delay Compensation\n\nSir/Madam,\n\n1. Prior Bank Complaint: I lodged a written complaint with ${a.bank}${ticketNote} on ${formatDateReadable(a.appliedDate)} regarding transaction ${a.utr} (${a.amount}). ${days} days have elapsed without resolution.\n2. Applicable RBI Mandate:\n${rules}\n\nPrayer:\nKindly direct ${a.bank} to immediately credit ${a.amount} along with statutory ₹100/day delay compensation from expiry of the prescribed TAT till actual credit.\n\nComplainant\n${a.name}`;
        }
      }
    ];

    const PORTALS = [
      { name: 'RTI Online (Central Govt Only)', url: 'https://rtionline.gov.in/', desc: 'Use ONLY for Central Ministries (Passport, Railways, Income Tax). Fee: ₹10 (First Appeal ₹0). Does NOT cover municipal/state offices.' },
      { name: 'National Consumer Helpline (1915 Mediation)', url: 'https://consumerhelpline.gov.in/', desc: 'Free non-litigation mediation desk. Use AFTER company support fails, BEFORE going to Consumer Court.' },
      { name: 'e-Jagriti (Consumer Commissions — Formal Case)', url: 'https://e-jagriti.gov.in/', desc: 'Formal court filing before District/State Consumer Commission (replaced e-Daakhil). Fee: ₹0 up to ₹5 lakh. Use AFTER 15-day notice.' },
      { name: 'CPGRAMS (Central Public Grievances)', url: 'https://pgportal.gov.in/', desc: 'Escalate delayed passports, railways, and central govt services (21-day DARPG resolution target).' },
      { name: 'RBI Complaint Management System (CMS)', url: 'https://cms.rbi.org.in/', desc: 'Escalate unresolved bank, UPI, or ATM disputes ONLY after waiting 30 days from your bank complaint (₹0 fee).' }
    ];
