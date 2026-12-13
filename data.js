// NyayaDesk — Situations, Official Portals, Fees, Deadlines & Draft Templates

function formatToday() {
  return new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
}

const SITUATIONS = [
  {
    id: 'consumer-refund',
    category: 'Consumer',
    title: 'Online order never delivered / refund refused',
    summary: 'E-commerce seller or platform failed to deliver or refused a valid refund.',
    icon: 'shopping-bag',
    authority: 'National Consumer Helpline (1915) & e-Jagriti',
    portalName: 'e-Jagriti / NCH Portal',
    portalUrl: 'https://e-jagriti.gov.in/',
    secondaryPortalUrl: 'https://consumerhelpline.gov.in/',
    fee: '₹0 (Nil) up to ₹5 lakh claim',
    deadline: '2 years from issue (Sec 69, Consumer Protection Act 2019)',
    triggerDays: 15,
    escalationRule: 'No reply in 15 days to written notice → Call National Consumer Helpline (1915) or file formal complaint on e-Jagriti (₹0 fee up to ₹5 lakh).',
    steps: [
      'Send this formal written notice to the seller/platform grievance email and keep a screenshot/postal receipt.',
      'Wait 15 days for refund or resolution.',
      'If unresolved, register free on National Consumer Helpline (1915 or consumerhelpline.gov.in).',
      'For formal compensation orders, file online at e-jagriti.gov.in (no lawyer required; ₹0 fee up to ₹5 lakh).'
    ],
    questions: [
      { key: 'name', label: 'Your Full Name & City', type: 'text', placeholder: 'e.g. Aarav Sharma, Lucknow', required: true },
      { key: 'address', label: 'Your Postal Address & Email/Phone', type: 'text', placeholder: 'e.g. 14 Gomti Nagar, Lucknow | aarav@example.com', required: true },
      { key: 'company', label: 'Seller / Platform Name', type: 'text', placeholder: 'e.g. QuickKart Retail Pvt. Ltd.', required: true },
      { key: 'orderRef', label: 'Order ID & Order Date', type: 'text', placeholder: 'e.g. ORD-992814 dated 12 Oct 2026', required: true },
      { key: 'amount', label: 'Amount Paid (₹)', type: 'text', placeholder: 'e.g. ₹4,499', required: true },
      { key: 'relief', label: 'Issue & Relief Sought', type: 'textarea', placeholder: 'e.g. Order cancelled by seller on 18 Oct 2026 but refund not credited. Seeking full refund of ₹4,499 with interest.', required: true }
    ],
    demo: {
      name: 'Aarav Sharma, Lucknow',
      address: 'B-42 Gomti Nagar, Lucknow 226010 | +91-9876543210',
      company: 'QuickKart Marketplace Pvt. Ltd. (Grievance Officer)',
      orderRef: 'ORD-883412 dated 28 October 2026',
      amount: '₹6,299',
      relief: 'Order was marked "Undelivered" and auto-cancelled on 03 Nov 2026, yet the refund of ₹6,299 has not been credited despite 3 support tickets (#TK-4410, #TK-4892). Seeking immediate full refund of ₹6,299.'
    },
    buildDraft: (a) => {
      const today = formatToday();
      return `NOTICE OF CONSUMER GRIEVANCE (PRE-FILING DEMAND)\nDate: ${today}\n\nTo,\nThe Grievance Officer,\n${a.company}\n\nFrom:\n${a.name}\n${a.address}\n\nSubject: Non-delivery / Refusal of Refund for Order ${a.orderRef} (Amount: ${a.amount})\n\nSir/Madam,\n\nI am writing to place on formal record a deficiency in service and unfair trade practice under the Consumer Protection Act, 2019 regarding my order referenced above.\n\n1. Transaction Details: I placed Order ${a.orderRef} with ${a.company} and paid ${a.amount} in full.\n2. Grievance: ${a.relief}\n3. Relief Demanded: Kindly process and credit the complete due amount / relief within 15 (fifteen) days from the receipt of this notice.\n\nPlease note that if this grievance is not resolved within 15 days, I shall be constrained to escalate the matter to the National Consumer Helpline (1915 / consumerhelpline.gov.in) and file a formal consumer complaint before the District Consumer Disputes Redressal Commission via the e-Jagriti portal (e-jagriti.gov.in), seeking refund, interest, and compensation for mental agony and costs.\n\nAll invoices, payment proofs, and prior communication records are preserved.\n\nSincerely,\n\n${a.name}\n${a.address}`;
    }
  },
  {
    id: 'consumer-defect',
    category: 'Consumer',
    title: 'Defective product or warranty denied',
    summary: 'Faulty appliance/gadget or service center refusing valid warranty repair or replacement.',
    icon: 'wrench',
    authority: 'Brand Grievance Officer → NCH (1915) / e-Jagriti',
    portalName: 'e-Jagriti Portal',
    portalUrl: 'https://e-jagriti.gov.in/',
    fee: '₹0 (Nil) up to ₹5 lakh claim',
    deadline: '2 years from defect/refusal (Sec 69, CPA 2019)',
    triggerDays: 15,
    escalationRule: 'No reply in 15 days → File on National Consumer Helpline (1915) or District Commission via e-Jagriti.',
    steps: [
      'Send this written notice to the manufacturer/dealer Grievance Officer with invoice & job-sheet copies.',
      'Allow 15 days for repair, replacement, or refund.',
      'If refused or ignored, lodge a complaint on consumerhelpline.gov.in (1915).',
      'File formally on e-jagriti.gov.in within 2 years of defect.'
    ],
    questions: [
      { key: 'name', label: 'Your Full Name & City', type: 'text', placeholder: 'e.g. Priya Verma, Kanpur', required: true },
      { key: 'address', label: 'Address & Contact', type: 'text', placeholder: 'e.g. 22 Civil Lines, Kanpur | priya@example.com', required: true },
      { key: 'brand', label: 'Brand / Authorized Seller', type: 'text', placeholder: 'e.g. VoltEdge Appliances India Ltd.', required: true },
      { key: 'invoice', label: 'Product, Invoice No. & Purchase Date', type: 'text', placeholder: 'e.g. Split AC 1.5T, Inv #VE-2026-119 dated 10 May 2026', required: true },
      { key: 'amount', label: 'Invoice Value (₹)', type: 'text', placeholder: 'e.g. ₹34,500', required: true },
      { key: 'defect', label: 'Defect & Warranty Refusal Details', type: 'textarea', placeholder: 'e.g. Compressor failed within 4 months of purchase; service center refused warranty citing vague physical wear.', required: true }
    ],
    demo: {
      name: 'Priya Verma, Kanpur',
      address: '22 Civil Lines, Kanpur 208001 | +91-9811223344',
      brand: 'VoltEdge Appliances India Pvt. Ltd.',
      invoice: 'VoltEdge 1.5T Inverter AC | Invoice #VE-9041 dated 15 May 2026',
      amount: '₹36,900',
      defect: 'The unit stopped cooling within 5 months (under 1-year comprehensive warranty). Authorized service ticket #SR-7712 was closed without repair, and replacement was denied.'
    },
    buildDraft: (a) => {
      const today = formatToday();
      return `WRITTEN NOTICE FOR DEFECTIVE GOODS & WARRANTY SERVICE\nDate: ${today}\n\nTo,\nThe Grievance Officer / Customer Relations Head,\n${a.brand}\n\nFrom:\n${a.name}\n${a.address}\n\nSubject: Formal Complaint Regarding Defective Product (${a.invoice}, Value: ${a.amount})\n\nSir/Madam,\n\nI purchased ${a.invoice} for ${a.amount}. The product is covered under valid warranty, yet suffers from a manufacturing/functional defect.\n\n1. Facts of Defect: ${a.defect}\n2. Legal Position: Supplying defective goods and failing to honour warranty obligations constitutes a "defect" and "deficiency in service" under the Consumer Protection Act, 2019.\n3. Action Required: Kindly arrange free-of-cost repair, replacement with a defect-free unit, or full refund of ${a.amount} within 15 days of this notice.\n\nFailing resolution within 15 days, I will lodge a formal complaint with the National Consumer Helpline (1915) and the District Consumer Disputes Redressal Commission via e-Jagriti (e-jagriti.gov.in).\n\nSincerely,\n\n${a.name}\n${a.address}`;
    }
  },
  {
    id: 'govt-passport',
    category: 'Govt Services',
    title: 'Passport application delayed / stuck',
    summary: 'Passport stuck in police verification or RPO processing beyond standard 30 days.',
    icon: 'passport',
    authority: 'Regional Passport Office (RPO) & CPGRAMS (MEA)',
    portalName: 'CPGRAMS (pgportal.gov.in)',
    portalUrl: 'https://pgportal.gov.in/',
    secondaryPortalUrl: 'https://www.passportindia.gov.in/psp/Grievance',
    fee: '₹0 (Free)',
    deadline: '21-day resolution target on CPGRAMS; 30-day appeal window',
    triggerDays: 21,
    escalationRule: 'No resolution in 21 days on CPGRAMS → File Appeal to Nodal Appellate Authority within 30 days of closure (or file an RTI for file movement).',
    steps: [
      'First log a grievance on Passport Seva (passportindia.gov.in) or call 1800-258-1800 to get a Service Request Number (SRN).',
      'If stuck beyond 30 days, lodge a formal grievance on CPGRAMS (pgportal.gov.in) under Ministry of External Affairs.',
      'Attach your File Number, acknowledgement receipt, and police verification date.',
      'Track via CPGRAMS Registration ID; target resolution is 21 days.'
    ],
    questions: [
      { key: 'name', label: 'Applicant Full Name', type: 'text', placeholder: 'e.g. Rohan Kulkarni', required: true },
      { key: 'address', label: 'Address & Phone/Email', type: 'text', placeholder: 'e.g. Pune 411004 | +91-9822001122', required: true },
      { key: 'fileNo', label: 'Passport File Number', type: 'text', placeholder: 'e.g. PN1079823411226', required: true },
      { key: 'rpo', label: 'Application Date & RPO / PSK', type: 'text', placeholder: 'e.g. Applied 02 Oct 2026 at PSK Lucknow', required: true },
      { key: 'status', label: 'Current Portal Status & Delay', type: 'text', placeholder: 'e.g. Police verification completed 35 days ago; still "Under Review at RPO"', required: true },
      { key: 'urgency', label: 'Urgency / Action Requested', type: 'textarea', placeholder: 'e.g. Need passport urgently for work travel. Request immediate clearance and dispatch.', required: true }
    ],
    demo: {
      name: 'Rohan Kulkarni',
      address: 'Flat 302, Aliganj, Lucknow 226024 | +91-9839012345',
      fileNo: 'LK1068845129026',
      rpo: 'Applied on 05 October 2026 at PSK Lucknow (RPO Lucknow)',
      status: 'Police verification completed on 14 October 2026; status stuck at "Under Review at Regional Passport Office" for 38 days.',
      urgency: 'Requesting immediate status update, clearance of any pending objection, and dispatch of passport as my overseas work joining is scheduled next month.'
    },
    buildDraft: (a) => {
      const today = formatToday();
      return `PUBLIC GRIEVANCE FOR DELAYED PASSPORT APPLICATION\nDate: ${today}\n\nTo,\nThe Regional Passport Officer / Public Grievance Cell,\nMinistry of External Affairs (via Passport Seva / CPGRAMS: pgportal.gov.in)\n\nApplicant:\n${a.name}\n${a.address}\n\nSubject: Expedited Processing Request for Delayed Passport File No. ${a.fileNo}\n\nSir/Madam,\n\nI respectfully submit this grievance regarding the undue delay in processing my passport application.\n\n1. File Number: ${a.fileNo}\n2. Submission Details: ${a.rpo}\n3. Current Status: ${a.status}\n4. Request: ${a.urgency}\n\nAs the application has exceeded the standard processing window without further communication, I request your kind intervention to review my file, inform me if any clarification is required, and expedite issuance/dispatch.\n\nThank you.\n\nSincerely,\n\n${a.name}\n${a.address}`;
    }
  },
  {
    id: 'rti-request',
    category: 'RTI',
    title: 'RTI Application — file status or delayed service',
    summary: 'Ask a government department for official records, action taken, or reasons for delay under RTI Act 2005.',
    icon: 'file-text',
    authority: 'Central/State Public Information Officer (CPIO / PIO)',
    portalName: 'RTI Online (rtionline.gov.in)',
    portalUrl: 'https://rtionline.gov.in/',
    fee: '₹10 (₹0 for BPL applicants with proof)',
    deadline: 'PIO must reply within 30 days (48 hrs for life/liberty)',
    triggerDays: 30,
    escalationRule: 'No reply in 30 days → File First Appeal under Section 19(1) within the next 30 days (₹0 fee for Central Govt; late info is free of copying charges under Sec 7(6)).',
    steps: [
      'For Central Govt ministries/departments, paste this text directly into rtionline.gov.in and pay ₹10 online.',
      'For State Govt/local bodies, print and send via Speed Post with a ₹10 Indian Postal Order (IPO) or state-prescribed mode.',
      'Note your RTI Registration Number and filing date in the Follow-Up Tracker.',
      'If no reply arrives in 30 days, file a First Appeal under Section 19(1).'
    ],
    questions: [
      { key: 'name', label: 'Applicant Full Name (Indian Citizen)', type: 'text', placeholder: 'e.g. Meera Nair', required: true },
      { key: 'address', label: 'Postal Address & Phone/Email', type: 'text', placeholder: 'e.g. 18 Indiranagar, Bengaluru 560038', required: true },
      { key: 'authority', label: 'Public Authority / Department Name', type: 'text', placeholder: 'e.g. Municipal Corporation / Ministry of Railways', required: true },
      { key: 'subject', label: 'Subject / Reference Number', type: 'text', placeholder: 'e.g. Status of Property Mutation Application #MUT-4412', required: true },
      { key: 'points', label: 'Specific Information Sought (Numbered Points)', type: 'textarea', placeholder: 'e.g. 1. Daily progress report on application #MUT-4412. 2. Name/designation of officer currently holding the file. 3. Prescribed time limit under Citizen Charter.', required: true },
      { key: 'bpl', label: 'BPL Category? (Fee Exemption u/s 7(5))', type: 'select', options: ['No — Paying ₹10 RTI Fee', 'Yes — BPL Cardholder (Fee Exempt)'], required: true }
    ],
    demo: {
      name: 'Meera Nair',
      address: '18 Indiranagar, Lucknow 226016 | meera.nair@example.com',
      authority: 'Lucknow Development Authority / Concerned Public Authority',
      subject: 'Action Taken on Building Plan / Grievance Reference #LDA-2026-881',
      points: '1. Provide the certified daily progress / movement log of Application #LDA-2026-881 from date of submission.\n2. State the name and designation of the official(s) responsible for processing this file.\n3. Provide a copy of the Citizen Charter / prescribed timeline for disposal of such applications.\n4. State the recorded reasons for delay beyond 30 days.',
      bpl: 'No — Paying ₹10 RTI Fee'
    },
    buildDraft: (a) => {
      const today = formatToday();
      const feeLine = a.bpl && a.bpl.startsWith('Yes')
        ? 'Application Fee: Exempted under Section 7(5) of the RTI Act, 2005 (BPL proof attached).'
        : 'Application Fee: ₹10/- (Paid via RTI Online / Indian Postal Order / Prescribed Mode).';
      return `APPLICATION FOR INFORMATION UNDER SECTION 6(1) OF THE RIGHT TO INFORMATION ACT, 2005\nDate: ${today}\n\nTo,\nThe Public Information Officer (PIO),\n${a.authority}\n\nApplicant Details:\nName: ${a.name}\nAddress: ${a.address}\n\nSubject: ${a.subject}\n\nSir/Madam,\n\nUnder the provisions of Section 6(1) of the Right to Information Act, 2005, I request you to kindly provide the following information:\n\n${a.points}\n\nI state that I am a citizen of India. If any part of this information pertains to another public authority, kindly transfer the application under Section 6(3) of the RTI Act within 5 days and intimate me.\n\n${feeLine}\n\nKindly supply the information within the statutory period of 30 days as mandated under Section 7(1) of the Act.\n\nYours faithfully,\n\n${a.name}\n${a.address}`;
    }
  },
  {
    id: 'rti-first-appeal',
    category: 'RTI',
    title: 'RTI First Appeal (no reply in 30 days)',
    summary: 'PIO ignored your RTI for 30 days or gave an incomplete/evasive reply. Escalate under Sec 19(1).',
    icon: 'gavel',
    authority: 'First Appellate Authority (FAA) of the Department',
    portalName: 'RTI First Appeal (rtionline.gov.in)',
    portalUrl: 'https://rtionline.gov.in/appeal/firstAppeal.php',
    fee: '₹0 (No fee for Central First Appeal)',
    deadline: 'File within 30 days after PIO 30-day window expires',
    triggerDays: 30,
    escalationRule: 'No decision from FAA in 30–45 days → File Second Appeal with Central/State Information Commission under Section 19(3).',
    steps: [
      'Verify that 30 days have passed since your original RTI filing date (or 30 days from receiving an unsatisfactory reply).',
      'For Central Govt, submit online at rtionline.gov.in/appeal/firstAppeal.php (₹0 fee).',
      'Attach a copy of your original RTI application and payment receipt.',
      'FAA must pass a reasoned order within 30 days (max 45 days).'
    ],
    questions: [
      { key: 'name', label: 'Appellant Full Name', type: 'text', placeholder: 'e.g. Meera Nair', required: true },
      { key: 'address', label: 'Postal Address & Contact', type: 'text', placeholder: 'e.g. 18 Indiranagar, Lucknow 226016', required: true },
      { key: 'authority', label: 'Public Authority & PIO Designation', type: 'text', placeholder: 'e.g. CPIO, Ministry of Housing & Urban Affairs', required: true },
      { key: 'rtiRef', label: 'Original RTI Registration No. & Date', type: 'text', placeholder: 'e.g. MOHUA/R/E/26/01422 dated 15 Oct 2026', required: true },
      { key: 'ground', label: 'Ground of Appeal', type: 'select', options: ['No response received within 30 days', 'Incomplete / misleading information supplied', 'Information wrongly denied'], required: true },
      { key: 'brief', label: 'Summary of Information & Relief Sought', type: 'textarea', placeholder: 'e.g. Direct the PIO to provide complete point-wise reply free of cost under Section 7(6).', required: true }
    ],
    demo: {
      name: 'Meera Nair',
      address: '18 Indiranagar, Lucknow 226016 | meera.nair@example.com',
      authority: 'The First Appellate Authority, c/o CPIO, Dept. of Posts',
      rtiRef: 'DPOST/R/E/26/00891 dated 14 October 2026',
      ground: 'No response received within 30 days',
      brief: 'More than 30 days have elapsed since filing the RTI seeking parcel inquiry and compensation status, with zero response from the PIO. Seeking direction to supply complete information free of cost under Section 7(6) of the RTI Act, 2005.'
    },
    buildDraft: (a) => {
      const today = formatToday();
      return `FIRST APPEAL UNDER SECTION 19(1) OF THE RIGHT TO INFORMATION ACT, 2005\nDate: ${today}\n\nTo,\nThe First Appellate Authority (FAA),\n${a.authority}\n\nAppellant Details:\nName: ${a.name}\nAddress: ${a.address}\n\nSubject: First Appeal against RTI Application ${a.rtiRef}\n\nSir/Madam,\n\nI hereby prefer this First Appeal under Section 19(1) of the RTI Act, 2005 against the action/inaction of the Public Information Officer (PIO).\n\n1. Original RTI Reference: ${a.rtiRef}\n2. Ground of Appeal: ${a.ground}\n3. Facts & Relief Sought: ${a.brief}\n\nPrayer:\nKindly direct the concerned PIO to furnish the complete, certified, point-wise information immediately and free of any further copying charges in terms of Section 7(6) of the RTI Act, 2005.\n\nCopy of original RTI application is enclosed/referenced.\n\nYours faithfully,\n\n${a.name}\n${a.address}`;
    }
  },
  {
    id: 'bank-ombudsman',
    category: 'Banking/UPI',
    title: 'Failed UPI / ATM or unauthorised bank debit',
    summary: 'Bank failed to reverse a failed transaction or ignored your dispute for 30 days.',
    icon: 'landmark',
    authority: 'Bank Grievance Cell → RBI Integrated Ombudsman (CMS)',
    portalName: 'RBI CMS Portal (cms.rbi.org.in)',
    portalUrl: 'https://cms.rbi.org.in/',
    fee: '₹0 (Free — no lawyer or agent needed)',
    deadline: 'Wait 30 days for bank reply; file with RBI within 90 days (RB-IOS 2026)',
    triggerDays: 30,
    escalationRule: 'No/unsatisfactory reply from bank in 30 days → File free at cms.rbi.org.in within 90 days (up to ₹30 lakh loss + ₹3 lakh harassment compensation).',
    steps: [
      'First lodge a written complaint with your bank/payment app and note the ticket number.',
      'For failed UPI/ATM transactions, RBI mandates auto-reversal in T+1 to T+5 days with ₹100/day delay compensation.',
      'If unresolved after 30 days (or unsatisfactory reply), file free at cms.rbi.org.in (or call 14448) within 90 days.',
      'Attach bank statement, UTR/transaction ID, and copy of your bank complaint.'
    ],
    questions: [
      { key: 'name', label: 'Account Holder Name', type: 'text', placeholder: 'e.g. Vikram Joshi', required: true },
      { key: 'address', label: 'Address & Registered Mobile/Email', type: 'text', placeholder: 'e.g. Indore 452001 | +91-9893011223', required: true },
      { key: 'bank', label: 'Bank / Payment App Name', type: 'text', placeholder: 'e.g. State Bank of India / PayApp', required: true },
      { key: 'utr', label: 'Transaction UTR / Ref No. & Date', type: 'text', placeholder: 'e.g. UTR 630119884210 dated 04 Nov 2026', required: true },
      { key: 'amount', label: 'Disputed Amount (₹)', type: 'text', placeholder: 'e.g. ₹12,500', required: true },
      { key: 'details', label: 'Dispute Details & Prior Ticket No.', type: 'textarea', placeholder: 'e.g. Amount debited during failed UPI merchant payment; not reversed in T+5 days. Bank ticket #BNK-9921 pending.', required: true }
    ],
    demo: {
      name: 'Vikram Joshi',
      address: '45 Vijay Nagar, Indore 452010 | +91-9893011223',
      bank: 'ABC National Bank (Principal Nodal Officer)',
      utr: 'UTR 631209441822 dated 01 November 2026',
      amount: '₹15,000',
      details: 'ATM cash withdrawal failed (cash not dispensed) yet ₹15,000 was debited. Auto-reversal did not happen within T+5 days. Complaint #BNK-55410 filed on 02 Nov 2026 remains unresolved.'
    },
    buildDraft: (a) => {
      const today = formatToday();
      return `FORMAL BANKING GRIEVANCE / RBI OMBUDSMAN ESCALATION\nDate: ${today}\n\nTo,\nThe Principal Nodal Officer,\n${a.bank}\n(For escalation to RBI Integrated Ombudsman at cms.rbi.org.in if unresolved in 30 days)\n\nComplainant:\n${a.name}\n${a.address}\n\nSubject: Non-Reversal / Deficiency in Service for Transaction ${a.utr} (Amount: ${a.amount})\n\nSir/Madam,\n\nI am writing to escalate a formal grievance regarding the disputed transaction ${a.utr} for ${a.amount}.\n\n1. Facts: ${a.details}\n2. Regulatory Mandate: As per RBI Turn Around Time (TAT) directions, failed ATM/card/merchant transactions must be auto-reversed within T+5 days (T+1 for UPI P2P/IMPS), failing which compensation of ₹100 per day of delay is payable to the customer.\n3. Relief Claimed: Immediate credit/reversal of ${a.amount} along with applicable RBI delay compensation.\n\nIf a satisfactory resolution is not received within 30 days from my initial complaint, I shall escalate this matter to the Reserve Bank Integrated Ombudsman Scheme via https://cms.rbi.org.in.\n\nSincerely,\n\n${a.name}\n${a.address}`;
    }
  }
];
