/* ═══════════════════════════════════════════════════════════════════════════
   PROJECTS SIMULATION DATA
   Authoritative Data Models, 3D Geometries, Distributed Workflows & RBAC
   for all production platforms authored by Ragini Sarkar
   ═══════════════════════════════════════════════════════════════════════════ */

window.PROJECTS_DATA = {
  novagts: {
    id: 'novagts',
    name: 'Nova Global Trade Solutions',
    shortName: 'Nova Global Trade',
    eyebrow: 'Interactive 3D Systems Simulation · B2B Trade & Sourcing',
    title: 'Nova Global Trade <em>Architecture</em>',
    summary: 'Real-time architectural simulation of the production B2B trade-sourcing platform: Mongoose catalog schemas, bidirectional Zoho Inventory sync, distributed MongoDB locks, and 4-tier RBAC access matrix.',
    chips: [
      { text: 'Zoho integration: Mongoose hooks & distributed locks', warn: true },
      { text: 'Simulated production data, no client records', sim: true }
    ],
    stack: ['React 18', 'Vite 6', 'Node.js', 'Express', 'MongoDB', 'Mongoose', 'Zoho Inventory API', 'Docker', 'Vercel'],

    // Chapter 1: Data Model
    ch1: {
      eyebrow: 'Topic · Data model',
      title: 'Seven collections, <em>one catalogue.</em>',
      lede: 'Products, the Zoho link, stock, alerts, the audit trail and the locks. Hover a box in the scene, or pick one here.',
      nodes: [
        { id: 'SupplierMaster', pos: [-3, 3, 0], ref: true, purpose: 'Referenced by products and by the vendor mapping.', fields: 'name · contact_email · zoho_vendor_id · status' },
        { id: 'ZohoVendorMapping', pos: [3.4, 3.9, -1.5], purpose: 'Sidecar that links a supplier to its Zoho vendor, keeping the supplier schema clean.', fields: 'supplier_id · zoho_vendor_id · sync_status' },
        { id: 'ProductMaster', pos: [-3, 0, 0.6], purpose: 'The authoritative catalogue. Also holds the Zoho link and sync state.', fields: 'product_code · supplier_id · integrations.zoho.sync_status · lock_owner' },
        { id: 'InventoryItem', pos: [3.4, -0.4, -0.5], purpose: 'Local copy of Zoho stock and rates, updated by the webhook.', fields: 'zoho_id · sku · available_stock · reorder_level' },
        { id: 'SyncLog', pos: [-5.4, -3.3, 1], purpose: 'Audit trail of every inbound and outbound Zoho call.', fields: 'module · action · status · request_data' },
        { id: 'ZohoAppLock', pos: [-0.6, -3.6, 0], ref: true, purpose: 'A lease lock so two servers never run the same bulk sync.', fields: '_id · lock_owner · lock_expires_at' },
        { id: 'InventoryAlert', pos: [5.8, -3.3, 0.6], purpose: 'Active and resolved low-stock alerts, deduplicated via partial unique index.', fields: 'inventory_item_id · status · stock_at_alert' }
      ],
      edges: [
        { a: 'ProductMaster', b: 'SupplierMaster', t: 'n–1 via supplier_id' },
        { a: 'ZohoVendorMapping', b: 'SupplierMaster', t: '1–1' },
        { a: 'ProductMaster', b: 'InventoryItem', t: '1–1 via Zoho id' },
        { a: 'InventoryAlert', b: 'InventoryItem', t: 'n–1' },
        { a: 'SyncLog', b: 'ProductMaster', t: 'n–1 via local_id' }
      ]
    },

    // Chapter 2: Workflows
    ch2: {
      eyebrow: 'Topic · Workflows & DB Sync',
      title: 'Push it. <em>Break it.</em>',
      lede: 'A product leaves Nova, passes a lock and reaches Zoho. Trigger a failure on purpose and watch what the sync does.',
      originName: 'Nova GTS',
      destName: 'Zoho Inventory',
      gateName: 'Lock per product',
      returnName: 'Webhook',
      guardName: 'Echo guard',
      logName: 'Sync log',
      skuLabel: 'DEMO-1001',
      states: [
        { id: 'not_synced', name: 'not synced' },
        { id: 'queued', name: 'queued' },
        { id: 'syncing', name: 'syncing' },
        { id: 'synced', name: 'synced' },
        { id: 'failed', name: 'failed' },
        { id: 'conflict', name: 'conflict' }
      ],
      actionGroups: [
        {
          title: 'Nova to Zoho',
          buttons: [
            { id: 'ok', label: 'Add to Zoho', cls: 'btn' },
            { id: 'err', label: 'Zoho error', cls: 'btn q' },
            { id: 'gone', label: 'Deleted in Zoho', cls: 'btn q' },
            { id: 'race', label: 'Two workers', cls: 'btn q' }
          ]
        },
        {
          title: 'Zoho to Nova',
          buttons: [
            { id: 'hook', label: 'Stock update', cls: 'btn q' },
            { id: 'echo', label: 'Echo of our change', cls: 'btn q' },
            { id: 'clash', label: 'SKU clash', cls: 'btn q' },
            { id: 'night', label: '02:00 reconcile', cls: 'btn q' }
          ]
        }
      ],
      initialPrompt: 'Ready. Press Add to Zoho. In the real app an admin does this per product, or runs Sync All.'
    },

    // Chapter 3: Roles
    ch3: {
      eyebrow: 'Topic · Roles and access',
      title: 'One API, <em>four products.</em>',
      lede: 'Pick a role, then try each door. Allowed requests go through. The rest get a 403.',
      coreName: 'Nova API',
      resources: [
        { id: 'admin', name: 'Admin screens' },
        { id: 'zoho', name: 'Zoho sync' },
        { id: 'users', name: 'Users and suppliers' },
        { id: 'catalog', name: 'Catalogue' },
        { id: 'rfq', name: 'RFQs and quotes' },
        { id: 'fda', name: 'FDA registrations' }
      ],
      assumed: { Admin: ['catalog', 'rfq'], Staff: ['admin'] },
      roles: [
        {
          k: 'Admin',
          m: { admin: 'Opens the /admin screens', zoho: 'Syncs products to Zoho, one or all', users: 'Manages users, suppliers and BOMs', catalog: 'Full access', rfq: 'Full access', fda: 'Approves or rejects supplier FDA registrations' }
        },
        {
          k: 'Staff',
          m: { admin: null, zoho: null, users: null, catalog: 'Manages and ingests product catalogues', rfq: 'Views and processes RFQs and quotes', fda: null },
          n: { admin: 'Admin screens are admin only', zoho: 'Staff cannot trigger the bulk Zoho sync', users: 'Staff cannot manage users', fda: 'Staff cannot reach the approval screens' }
        },
        {
          k: 'Supplier',
          m: { admin: null, zoho: null, users: null, catalog: 'Views and edits their own catalogue items', rfq: 'Responds to RFQs sent to them', fda: 'Uploads FDA registration documents' },
          n: { admin: 'Suppliers cannot open /admin or staff routes', zoho: 'Suppliers cannot trigger Zoho sync', users: 'Suppliers cannot manage users' }
        },
        {
          k: 'Buyer',
          m: { admin: null, zoho: null, users: null, catalog: 'Browses the verified catalogue', rfq: 'Submits RFQ and quotation requests', fda: null },
          n: { admin: 'Buyers cannot open /admin or staff routes', zoho: 'Buyers cannot trigger Zoho sync', users: 'Buyers cannot manage users', fda: 'Buyers cannot submit FDA documents' }
        }
      ]
    }
  },

  synkhealth: {
    id: 'synkhealth',
    name: 'Synk Health',
    shortName: 'Synk Health',
    eyebrow: 'Interactive 3D Systems Simulation · Healthcare & HIPAA Diagnostics',
    title: 'Synk Health <em>Architecture</em>',
    summary: 'HIPAA-compliant diagnostic pathology platform: automated LOINC specimen lifecycle, field-level AES-256-GCM encrypted medical records, multi-tenant lab partner portals, and real-time STAT panic alerts.',
    chips: [
      { text: 'Cryptographic isolation: AES-256-GCM patient vault', warn: true },
      { text: 'Live diagnostic pipeline: LOINC standardized results', sim: true }
    ],
    stack: ['React 19', 'Vite', 'Node.js', 'Express', 'MongoDB', 'Mongoose', 'AES-256-GCM', 'TanStack Query', 'Tailwind CSS'],

    ch1: {
      eyebrow: 'Topic · Data model',
      title: 'Six entities, <em>zero plaintext leaks.</em>',
      lede: 'Patient diagnostic bookings, barcoded specimen vials, lab locations, and AES-256 encrypted records.',
      nodes: [
        { id: 'Order', pos: [-3, 0, 0.6], purpose: 'Patient diagnostic bookings, assigned lab branch, priorities, and 6-stage lifecycle.', fields: 'orderNumber · userId · packageId · locationId · orderStatus · priority' },
        { id: 'MedicalRecord', pos: [3.4, 3.9, -1.5], purpose: 'Secure diagnostic lab reports with field-level AES-256-GCM encryption & LOINC standardization.', fields: 'orderId · patientId · labPartnerId · results · reportPdfUrl · verifiedAt' },
        { id: 'LabLocation', pos: [-3, 3, 0], ref: true, purpose: 'Partner laboratory physical branch, equipment certifications, and geocoding.', fields: 'name · licenseNumber · address · coordinates · status' },
        { id: 'PackageMaster', pos: [3.4, -0.4, -0.5], purpose: 'Diagnostic pathology packages, test panels, required sample vials, and pricing.', fields: 'packageName · loincPanels · sampleType · turnaroundHours · price' },
        { id: 'PhlebotomistDispatch', pos: [-5.4, -3.3, 1], purpose: 'Home specimen collection assignments, route tracking, and sample temperature logs.', fields: 'orderId · phlebotomistId · vialBarcode · tempCelsius · dispatchedAt' },
        { id: 'HipaaAuditLog', pos: [5.8, -3.3, 0.6], ref: true, purpose: 'Immutable HIPAA access audit logs tracking clinical decryption and sign-off events.', fields: 'actorId · role · patientId · recordId · action · ipAddress' }
      ],
      edges: [
        { a: 'Order', b: 'LabLocation', t: 'n–1 via locationId' },
        { a: 'MedicalRecord', b: 'Order', t: '1–1 via orderId' },
        { a: 'Order', b: 'PackageMaster', t: 'n–1 via packageId' },
        { a: 'PhlebotomistDispatch', b: 'Order', t: '1–1 via orderId' },
        { a: 'HipaaAuditLog', b: 'MedicalRecord', t: 'n–1 HIPAA audit log' }
      ]
    },

    ch2: {
      eyebrow: 'Topic · Specimen Pipeline & Security',
      title: 'Specimen lifecycle. <em>Zero-knowledge vault.</em>',
      lede: 'From home sample draw to lab ingestion, LOINC mapping, and AES-256 encryption. Test emergency STAT panic triggers and access quarantine.',
      originName: 'Patient App',
      destName: 'Diagnostic Lab',
      gateName: 'AES-256 Vault',
      returnName: 'S3 Presigned PDF',
      guardName: 'Tamper Checksum',
      logName: 'HIPAA Audit',
      skuLabel: 'ORD-9842',
      states: [
        { id: 'booked', name: 'booked' },
        { id: 'sample_collected', name: 'collected' },
        { id: 'processing', name: 'processing' },
        { id: 'completed', name: 'completed' },
        { id: 'stat_alert', name: 'stat alert' },
        { id: 'quarantined', name: 'quarantined' }
      ],
      actionGroups: [
        {
          title: 'Diagnostic Lifecycle',
          buttons: [
            { id: 'book', label: 'Book & Dispatch', cls: 'btn' },
            { id: 'collect', label: 'Barcoded Vial Intake', cls: 'btn q' },
            { id: 'encrypt', label: 'Encrypt & Sign LOINC', cls: 'btn q' },
            { id: 'pdf', label: 'Generate Tamper PDF', cls: 'btn q' }
          ]
        },
        {
          title: 'Clinical Security & Alerts',
          buttons: [
            { id: 'stat', label: 'Panic STAT Alert', cls: 'btn q' },
            { id: 'tamper', label: 'Vial Temp Spike', cls: 'btn q' },
            { id: 'quarantine', label: 'Quarantine Lab Partner', cls: 'btn q' },
            { id: 'rotate', label: 'Rotate AES Master Key', cls: 'btn q' }
          ]
        }
      ],
      initialPrompt: 'Ready. Press Book & Dispatch to simulate a home blood draw order and clinical ingestion.'
    },

    ch3: {
      eyebrow: 'Topic · Roles and access',
      title: 'Role-based <em>HIPAA enclave.</em>',
      lede: 'Patients, lab partners, pathologists, and administrators access strictly separated data partitions.',
      coreName: 'Synk Core API',
      resources: [
        { id: 'bookings', name: 'Patient bookings' },
        { id: 'specimens', name: 'Specimen intake' },
        { id: 'vault', name: 'AES-256 vault' },
        { id: 'clinical', name: 'Pathologist sign-off' },
        { id: 'panic', name: 'STAT panic alerts' },
        { id: 'audit', name: 'HIPAA audit trail' }
      ],
      assumed: { Admin: ['audit', 'bookings'], Pathologist: ['clinical'] },
      roles: [
        {
          k: 'Patient',
          m: { bookings: 'Books appointments and home draws', specimens: null, vault: 'Decrypts personal lab reports only', clinical: null, panic: 'Receives critical alert notification', audit: null },
          n: { specimens: 'Patients cannot access raw intake', clinical: 'Pathologist sign-off required', audit: 'Audit logs restricted to compliance' }
        },
        {
          k: 'Lab Partner',
          m: { bookings: 'Views assigned branch intake queue', specimens: 'Scans vial barcodes & inputs raw values', vault: 'Encrypts outbound LOINC results', clinical: null, panic: 'Dispatches emergency panic notice', audit: null },
          n: { clinical: 'Only board-certified pathologists can sign off', audit: 'Lab partners cannot alter audit trails' }
        },
        {
          k: 'Pathologist',
          m: { bookings: 'Reviews patient case history', specimens: 'Validates specimen purity', vault: 'Inspects unredacted clinical panels', clinical: 'Cryptographically signs official report', panic: 'Direct phone & SMS emergency trigger', audit: null },
          n: { audit: 'Audit records are compliance immutable' }
        },
        {
          k: 'Admin',
          m: { bookings: 'Full administrative access', specimens: 'Branch overview and equipment tracking', vault: 'Master key rotation and health monitor', clinical: null, panic: 'Supervises emergency communications', audit: 'HIPAA compliance export and forensics' },
          n: { clinical: 'Administrative staff cannot sign medical reports' }
        }
      ]
    }
  },

  asktrucker: {
    id: 'asktrucker',
    name: 'AskTrucker',
    shortName: 'AskTrucker',
    eyebrow: 'Interactive 3D Systems Simulation · Logistics & Freight Marketplace',
    title: 'AskTrucker <em>Architecture</em>',
    summary: 'Freight logistics platform connecting verified commercial motor carriers with qualified drivers across national freight corridors with real-time lane matching and FMCSA safety verification.',
    chips: [
      { text: 'Real-time FMCSA USDOT/MC registry authority gating', warn: true },
      { text: 'Geospatial 2dsphere freight lane routing & Stripe escrow', sim: true }
    ],
    stack: ['Next.js', 'React', 'Node.js', 'Express', 'MongoDB', 'Stripe API', 'Twilio SMS', 'Tailwind CSS'],

    ch1: {
      eyebrow: 'Topic · Data model',
      title: 'Corridor topology, <em>verified authority.</em>',
      lede: 'Freight loads with 2dsphere coordinates, motor carrier authority registries, driver qualifications, and Stripe escrow contracts.',
      nodes: [
        { id: 'Gig', pos: [-3, 0, 0.6], purpose: 'Freight load postings with origin/destination 2dsphere coords and tiered pricing.', fields: 'shipperId · origin.coords · destination.coords · equipmentType · rate · tier' },
        { id: 'User', pos: [-3, 3, 0], ref: true, purpose: 'Role-segregated accounts for shippers, motor carriers, drivers, and safety admins.', fields: 'email · role · companyName · fmcsaStatus · phone' },
        { id: 'VerificationRequest', pos: [3.4, 3.9, -1.5], purpose: 'Real-time FMCSA government registry validation for USDOT & MC operating authority.', fields: 'carrierId · dotNumber · mcNumber · safetyRating · authorityStatus' },
        { id: 'CarrierCompliance', pos: [3.4, -0.4, -0.5], purpose: 'Certificate of insurance (COI), active $1M liability policies, and cargo ratings.', fields: 'carrierId · insuranceCo · policyExpDate · coverageUSD · verified' },
        { id: 'BidRecord', pos: [-5.4, -3.3, 1], purpose: 'Carrier rate quotes, counter-offers, and dispatch acceptance locks.', fields: 'gigId · carrierId · bidAmount · proposedEquipment · status' },
        { id: 'StripeEscrow', pos: [5.8, -3.3, 0.6], ref: true, purpose: 'Secure freight payment holds released on confirmed proof-of-delivery (POD). fields', fields: 'gigId · chargeId · escrowAmount · holdStatus · releasedAt' }
      ],
      edges: [
        { a: 'Gig', b: 'User', t: 'n–1 via shipperId' },
        { a: 'VerificationRequest', b: 'User', t: '1–1 via carrierId' },
        { a: 'CarrierCompliance', b: 'VerificationRequest', t: '1–1 compliance binding' },
        { a: 'BidRecord', b: 'Gig', t: 'n–1 bids per load' },
        { a: 'StripeEscrow', b: 'Gig', t: '1–1 escrow hold' }
      ]
    },

    ch2: {
      eyebrow: 'Topic · Freight Dispatch & Escrow',
      title: 'Authority gating. <em>Guaranteed escrow.</em>',
      lede: 'A freight load is bid on by a carrier. Watch the FMCSA authority gate validate DOT licenses and lock Stripe escrow funds before GPS transit.',
      originName: 'Shipper Portal',
      destName: 'Carrier Dispatch',
      gateName: 'FMCSA Safety Gate',
      returnName: 'GPS Geofence',
      guardName: 'Proof of Delivery',
      logName: 'Escrow Ledger',
      skuLabel: 'LANE-IL-TX',
      states: [
        { id: 'posted', name: 'posted' },
        { id: 'bidded', name: 'bidded' },
        { id: 'fmcsa_checking', name: 'fmcsa check' },
        { id: 'escrow_locked', name: 'escrow funded' },
        { id: 'in_transit', name: 'in transit' },
        { id: 'delivered', name: 'delivered' }
      ],
      actionGroups: [
        {
          title: 'Load Dispatch Lifecycle',
          buttons: [
            { id: 'post', label: 'Post 2dsphere Load', cls: 'btn' },
            { id: 'bid', label: 'Carrier Rate Bid', cls: 'btn q' },
            { id: 'fmcsa_ok', label: 'FMCSA Check: Authorized', cls: 'btn q' },
            { id: 'escrow', label: 'Lock Stripe Escrow', cls: 'btn q' }
          ]
        },
        {
          title: 'Transit, Safety & Claims',
          buttons: [
            { id: 'fmcsa_bad', label: 'FMCSA Check: Revoked', cls: 'btn q' },
            { id: 'geofence', label: 'Geofence Destination POD', cls: 'btn q' },
            { id: 'payout', label: 'Release Carrier Payout', cls: 'btn q' },
            { id: 'dispute', label: 'Lapsed Insurance Quarantine', cls: 'btn q' }
          ]
        }
      ],
      initialPrompt: 'Ready. Press Post 2dsphere Load to publish a refrigerated freight lane across the national corridor.'
    },

    ch3: {
      eyebrow: 'Topic · Roles and access',
      title: 'Four transport actors, <em>one corridor.</em>',
      lede: 'Shippers, commercial carriers, drivers, and safety admins operate under strict verification constraints.',
      coreName: 'AskTrucker API',
      resources: [
        { id: 'board', name: 'Geospatial load board' },
        { id: 'bids', name: 'Bidding engine' },
        { id: 'fmcsa', name: 'FMCSA safety registry' },
        { id: 'escrow', name: 'Stripe escrow vault' },
        { id: 'tracking', name: 'Real-time GPS tracking' },
        { id: 'claims', name: 'Dispute & insurance claims' }
      ],
      assumed: { Admin: ['claims', 'fmcsa'], Carrier: ['bids'] },
      roles: [
        {
          k: 'Shipper',
          m: { board: 'Posts loads and sets freight rates', bids: 'Accepts or counters carrier bids', fmcsa: 'Views verified safety badges', escrow: 'Funds and authorizes escrow hold', tracking: 'Tracks active truck in real-time', claims: 'Files cargo loss claim' },
          n: { fmcsa: 'Shippers cannot modify safety ratings', tracking: 'Available only for active shipments' }
        },
        {
          k: 'Carrier',
          m: { board: 'Searches lanes within equipment radius', bids: 'Submits competitive freight bids', fmcsa: 'Submits DOT/MC credentials for sync', escrow: 'Receives guaranteed payout on POD', tracking: 'Assigns driver ELD beacon', claims: 'Responds to cargo claims' },
          n: { board: 'Unverified carriers cannot bid', escrow: 'Escrow released only upon verified POD' }
        },
        {
          k: 'Driver',
          m: { board: null, bids: null, fmcsa: null, escrow: null, tracking: 'Logs GPS milestones and route pauses', claims: 'Uploads timestamped BOL photo at receiver' },
          n: { board: 'Drivers view only dispatched loads', escrow: 'Escrow managed by carrier account' }
        },
        {
          k: 'Safety Admin',
          m: { board: 'Full load board supervision', bids: 'Arbitrates rate disputes', fmcsa: 'Forces government DOT re-verification', escrow: 'Manages escrow exceptions and refunds', tracking: 'Inspects national fleet density', claims: 'Legal resolution and insurance payouts' },
          n: {}
        }
      ]
    }
  },

  mymoneyorder: {
    id: 'mymoneyorder',
    name: 'MyMoneyOrder',
    shortName: 'MyMoneyOrder',
    eyebrow: 'Interactive 3D Systems Simulation · Fintech & Cross-Border Remittances',
    title: 'MyMoneyOrder <em>Architecture</em>',
    summary: 'High-security cross-border remittance platform: single-use rotating refresh tokens with token family reuse revocation, idempotent transaction ledgers, guaranteed FX rate locks, and automated ACH webhooks.',
    chips: [
      { text: 'Zero-trust auth: single-use rotating refresh token families', warn: true },
      { text: 'Atomic ledger: sliding 15-minute FX locks & banking ACH', sim: true }
    ],
    stack: ['Node.js', 'Express', 'React', 'MongoDB', 'Mongoose', 'JWT Token Rotation', '2FA OTP', 'REST API'],

    ch1: {
      eyebrow: 'Topic · Data model',
      title: 'Idempotent ledgers, <em>single-use sessions.</em>',
      lede: 'Cross-border currency transactions, cryptographic token families, KYC identity verifications, and banking settlement logs.',
      nodes: [
        { id: 'Transaction', pos: [-3, 0, 0.6], purpose: 'Idempotent cross-border remittance ledger with currency conversion and settlement locks.', fields: 'transactionId · senderId · recipientId · amountSource · amountTarget · exchangeRate' },
        { id: 'Session', pos: [-3, 3, 0], ref: true, purpose: 'Single-use rotating refresh token sessions with family tracking & automatic reuse revocation.', fields: 'userId · refreshTokenHash · familyId · deviceFingerprint · expiresAt' },
        { id: 'KycRecord', pos: [3.4, 3.9, -1.5], purpose: 'Identity verification (passport, SSN, proof of address) with risk tier scoring.', fields: 'userId · documentType · idNumber · verificationStatus · riskTier' },
        { id: 'ExchangeRateQuote', pos: [3.4, -0.4, -0.5], purpose: 'Guaranteed FX rate reservations with 15-minute sliding TTL locks.', fields: 'quoteId · pair · rate · guaranteedUntil · lockOwner' },
        { id: 'BankWebhookLog', pos: [-5.4, -3.3, 1], purpose: 'Inbound automated clearing house (ACH) and wire settlement receipts.', fields: 'gatewayReference · event · rawPayload · signatureValid · processedAt' },
        { id: 'ComplianceAlert', pos: [5.8, -3.3, 0.6], ref: true, purpose: 'Anti-money laundering (AML) structuring and velocity limit detection.', fields: 'transactionId · ruleTriggered · velocityScore · status · reviewedBy' }
      ],
      edges: [
        { a: 'Transaction', b: 'Session', t: 'n–1 initiated session' },
        { a: 'Transaction', b: 'ExchangeRateQuote', t: '1–1 locked FX quote' },
        { a: 'Transaction', b: 'KycRecord', t: 'n–1 sender KYC verification' },
        { a: 'BankWebhookLog', b: 'Transaction', t: 'n–1 settlement receipt' },
        { a: 'ComplianceAlert', b: 'Transaction', t: '1–1 AML compliance trigger' }
      ]
    },

    ch2: {
      eyebrow: 'Topic · Zero-Trust Auth & Remittance Ledger',
      title: 'Zero-trust rotation. <em>Atomic settlement.</em>',
      lede: 'Execute an international transfer with currency locks. Simulate a stolen refresh token reuse to trigger instant family revocation.',
      originName: 'Remitter Client',
      destName: 'Bank Clearing ACH',
      gateName: 'Token Rotation Gate',
      returnName: 'Settlement Webhook',
      guardName: 'Idempotency Mutex',
      logName: 'Audit Ledger',
      skuLabel: 'TXN-USD-INR',
      states: [
        { id: 'initiated', name: 'initiated' },
        { id: 'fx_locked', name: 'fx locked' },
        { id: 'processing', name: 'processing' },
        { id: 'settled', name: 'settled' },
        { id: 'family_revoked', name: 'token revoked' },
        { id: 'aml_quarantine', name: 'aml flag' }
      ],
      actionGroups: [
        {
          title: 'Remittance Lifecycle',
          buttons: [
            { id: 'quote', label: 'Lock 15m FX Quote', cls: 'btn' },
            { id: 'transfer', label: 'Submit Remittance', cls: 'btn q' },
            { id: 'bank_ok', label: 'ACH Webhook Settlement', cls: 'btn q' },
            { id: 'payout', label: 'Disburse Payout', cls: 'btn q' }
          ]
        },
        {
          title: 'Zero-Trust Security & AML',
          buttons: [
            { id: 'reuse', label: 'Simulate Token Reuse (Theft)', cls: 'btn q' },
            { id: 'idemp', label: 'Replay Idempotency Key', cls: 'btn q' },
            { id: 'aml', label: 'AML Structuring Breach', cls: 'btn q' },
            { id: 'kill', label: 'Emergency Session Kill', cls: 'btn q' }
          ]
        }
      ],
      initialPrompt: 'Ready. Press Lock 15m FX Quote to reserve guaranteed currency conversion rates.'
    },

    ch3: {
      eyebrow: 'Topic · Roles and access',
      title: 'Zero-trust <em>remittance permissions.</em>',
      lede: 'Remitters, receivers, compliance officers, and super admins operate under strict cryptographic boundaries.',
      coreName: 'MMO Core API',
      resources: [
        { id: 'remit', name: 'Remittance engine' },
        { id: 'quotes', name: 'FX quote locks' },
        { id: 'kyc', name: 'KYC identity verification' },
        { id: 'webhooks', name: 'Bank settlement webhooks' },
        { id: 'tokens', name: 'Token family security' },
        { id: 'aml', name: 'AML compliance inspector' }
      ],
      assumed: { Admin: ['aml', 'webhooks'], Compliance: ['kyc'] },
      roles: [
        {
          k: 'Remitter',
          m: { remit: 'Initiates transfers with idempotency key', quotes: 'Locks 15-minute currency rate', kyc: 'Uploads passport & identity documents', webhooks: null, tokens: 'Rotates single-use refresh tokens', aml: null },
          n: { webhooks: 'Direct bank webhooks are server-only', aml: 'AML analysis restricted to compliance' }
        },
        {
          k: 'Receiver',
          m: { remit: 'Tracks inbound remittance status', quotes: 'Views disbursement conversion', kyc: 'Registers recipient bank account', webhooks: null, tokens: 'Single-device verification token', aml: null },
          n: { remit: 'Receivers cannot initiate debits', webhooks: 'Restricted to banking gateway' }
        },
        {
          k: 'Compliance',
          m: { remit: 'Freezes suspicious transactions', quotes: null, kyc: 'Approves Tier-3 KYC and biometric scans', webhooks: 'Inspects signed banking payload signatures', tokens: 'Forces user session invalidation', aml: 'Conducts SAR investigations and velocity checks' },
          n: { quotes: 'FX pricing determined by financial engine' }
        },
        {
          k: 'Super Admin',
          m: { remit: 'Full ledger control & reconciliation', quotes: 'Sets institutional currency spreads', kyc: 'Audit verification workflows', webhooks: 'Replays failed banking webhook events', tokens: 'System-wide revocation master kill-switch', aml: 'Files regulatory FinCEN reports' },
          n: {}
        }
      ]
    }
  },

  wowbible: {
    id: 'wowbible',
    name: 'WowBible',
    shortName: 'WowBible',
    eyebrow: 'Interactive 3D Systems Simulation · Publishing & Scripture CMS',
    title: 'WowBible <em>Architecture</em>',
    summary: 'High-performance scripture publishing platform and headless CMS: Next.js 16 App Router with sub-35ms ISR edge caching, 1,189 scripture chapters, synchronized audio streaming narration, and verse media sharing.',
    chips: [
      { text: 'Next.js 16 App Router & ISR edge caching (<35ms TTFB)', warn: true },
      { text: 'Millisecond-precision HTML5 audio verse synchronization', sim: true }
    ],
    stack: ['Next.js 16', 'React', 'Node.js', 'GraphQL', 'GitLab CI/CD', 'Docker', 'Tailwind CSS'],

    ch1: {
      eyebrow: 'Topic · Data model',
      title: '1,189 chapters, <em>millisecond audio.</em>',
      lede: 'Canonical books, translation editions, verse audio narration time-offsets, and CDN cache tags.',
      nodes: [
        { id: 'BookChapter', pos: [-3, 0, 0.6], purpose: '1,189 scripture chapters with verse text, footnotes, and audio timing metadata.', fields: 'bookId · name · chapterNumber · verses · audioUrl · audioTimestamps' },
        { id: 'TranslationMaster', pos: [-3, 3, 0], ref: true, purpose: 'Multi-language versions (ESV, KJV, NIV, Spanish, Mandarin, Hindi).', fields: 'code · language · name · copyright · publishedStatus' },
        { id: 'AudioNarration', pos: [3.4, 3.9, -1.5], purpose: 'High-fidelity audio narration asset catalog with CDN distribution and bitrates.', fields: 'chapterId · narrator · durationSec · bitrate · s3StoragePath' },
        { id: 'VerseTiming', pos: [3.4, -0.4, -0.5], purpose: 'Precision verse-by-verse millisecond audio timestamps for interactive highlights.', fields: 'chapterId · verseIndex · startMs · endMs · textSnippet' },
        { id: 'Contributor', pos: [-5.4, -3.3, 1], purpose: 'Approved theological translators, editors, and voice narration artists.', fields: 'name · email · role · approvedLanguages · bio' },
        { id: 'CacheRevalidation', pos: [5.8, -3.3, 0.6], ref: true, purpose: 'Incremental Static Regeneration (ISR) edge cache invalidation tags.', fields: 'tag · path · lastPurgedAt · edgeNodeId · ttfbMs' }
      ],
      edges: [
        { a: 'BookChapter', b: 'TranslationMaster', t: 'n–1 version mapping' },
        { a: 'AudioNarration', b: 'BookChapter', t: '1–1 audio stream' },
        { a: 'VerseTiming', b: 'AudioNarration', t: 'n–1 timing offsets' },
        { a: 'Contributor', b: 'TranslationMaster', t: 'n–1 contributor attribution' },
        { a: 'CacheRevalidation', b: 'BookChapter', t: '1–1 edge cache tag' }
      ]
    },

    ch2: {
      eyebrow: 'Topic · Publishing & Audio Streaming Engine',
      title: 'Headless editorial to <em>edge delivery.</em>',
      lede: 'Publish a scripture revision in the CMS, trigger an edge ISR revalidation in <35ms, and stream synchronized audio with live verse highlighting.',
      originName: 'Headless CMS',
      destName: 'CDN Edge Stream',
      gateName: 'ISR Cache Engine',
      returnName: 'Time-Update Loop',
      guardName: 'Verse Sync Guard',
      logName: 'Edge Cache Log',
      skuLabel: 'JHN-01-ESV',
      states: [
        { id: 'draft', name: 'draft' },
        { id: 'reviewed', name: 'reviewed' },
        { id: 'isr_revalidating', name: 'isr caching' },
        { id: 'edge_cached', name: 'cached (<35ms)' },
        { id: 'streaming', name: 'streaming' },
        { id: 'verse_synced', name: 'verse synced' }
      ],
      actionGroups: [
        {
          title: 'Scripture CMS & ISR',
          buttons: [
            { id: 'edit', label: 'Edit Scripture Verse', cls: 'btn' },
            { id: 'approve', label: 'Editorial Sign-Off', cls: 'btn q' },
            { id: 'isr', label: 'Trigger Next.js 16 ISR', cls: 'btn q' },
            { id: 'purge', label: 'Purge Cloudflare CDN', cls: 'btn q' }
          ]
        },
        {
          title: 'Narration & Media Streaming',
          buttons: [
            { id: 'stream', label: 'Stream 128kbps AAC', cls: 'btn q' },
            { id: 'sync', label: 'Sync Verse Milliseconds', cls: 'btn q' },
            { id: 'bitrate', label: 'Adaptive Bitrate Shift', cls: 'btn q' },
            { id: 'cicd', label: 'GitLab CI/CD Pipeline', cls: 'btn q' }
          ]
        }
      ],
      initialPrompt: 'Ready. Press Edit Scripture Verse to simulate a translation revision and instant edge propagation.'
    },

    ch3: {
      eyebrow: 'Topic · Roles and access',
      title: 'Scripture editorial <em>governance.</em>',
      lede: 'Readers, translators, audio engineers, and editors-in-chief govern holy scripture publication integrity.',
      coreName: 'WowBible Engine',
      resources: [
        { id: 'scripture', name: 'Scripture reader API' },
        { id: 'audio', name: 'Audio CDN stream' },
        { id: 'timing', name: 'Verse timestamp alignment' },
        { id: 'cms', name: 'Headless CMS workbench' },
        { id: 'isr', name: 'ISR edge revalidation' },
        { id: 'canon', name: 'Canonical editorial sign-off' }
      ],
      assumed: { Admin: ['canon', 'isr'], Translator: ['cms'] },
      roles: [
        {
          k: 'Reader',
          m: { scripture: 'Reads 66 books and notes', audio: 'Plays synchronized audio narration', timing: 'Follows real-time verse highlight', cms: null, isr: null, canon: null },
          n: { cms: 'Readers cannot edit holy scripture', isr: 'Edge purging requires editor clearance' }
        },
        {
          k: 'Translator',
          m: { scripture: 'Reviews source Greek & Hebrew texts', audio: null, timing: null, cms: 'Submits verse translation drafts', isr: null, canon: null },
          n: { audio: 'Audio engineering requires studio role', canon: 'Only editors-in-chief sign off' }
        },
        {
          k: 'Audio Engineer',
          m: { scripture: 'Cross-checks recorded narration', audio: 'Uploads multi-bitrate AAC & Opus master files', timing: 'Sets millisecond timestamp markers', cms: null, isr: null, canon: null },
          n: { cms: 'Audio engineers cannot modify text', canon: 'Canonical sign-off reserved for editors' }
        },
        {
          k: 'Editor-in-Chief',
          m: { scripture: 'Full read & commentary access', audio: 'Approves narrator vocal recordings', timing: 'Validates verse sync fidelity', cms: 'Approves and locks final verse revisions', isr: 'Triggers global ISR cache revalidation', canon: 'Authoritative canonical stamp & release' },
          n: {}
        }
      ]
    }
  },

  kbc: {
    id: 'kbc',
    name: 'Kolkata Business Club',
    shortName: 'KBC Club',
    eyebrow: 'Interactive 3D Systems Simulation · Executive B2B Network',
    title: 'Kolkata Business Club <em>Architecture</em>',
    summary: 'Exclusive B2B networking and executive community platform for business founders and enterprise leaders in Kolkata: dynamic digital NFC cards, real-time client-side logo color extraction, and founder requirement matching.',
    chips: [
      { text: 'Physical NFC chip UID & signed QR anti-counterfeiting', warn: true },
      { text: 'Client-side HTML5 canvas palette extraction & shader cards', sim: true }
    ],
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Mongoose', 'Canvas Palette Extraction', 'QR/NFC API'],

    ch1: {
      eyebrow: 'Topic · Data model',
      title: 'Founder identity, <em>real-time B2B matching.</em>',
      lede: 'Executive profiles with NFC tag hardware binding, client-side extracted brand colors, and sourcing opportunity boards.',
      nodes: [
        { id: 'Member', pos: [-3, 0, 0.6], purpose: 'Executive profile with verified credentials, NFC tag UID, and dynamic styling.', fields: 'name · company · designation · tier · nfcUid · qrPayload · extractedPalette' },
        { id: 'Requirement', pos: [3.4, 3.9, -1.5], purpose: 'B2B opportunity and sourcing exchange board with direct founder messaging.', fields: 'authorId · title · category · urgency · status · matchedCount' },
        { id: 'ExtractedPalette', pos: [-3, 3, 0], ref: true, purpose: 'Client-side off-screen Canvas extracted dominant & accent brand colors.', fields: 'memberId · primaryHex · accentHex · lumScore · computedAt' },
        { id: 'NfcCard', pos: [3.4, -0.4, -0.5], purpose: 'Cryptographically signed NFC chip payload with anti-counterfeiting token.', fields: 'nfcUid · chipSerial · signature · issuanceDate · isRevoked' },
        { id: 'B2BMatch', pos: [-5.4, -3.3, 1], purpose: 'Automated founder-to-founder procurement and partnership recommendations.', fields: 'requirementId · buyerId · supplierId · matchScore · status' },
        { id: 'EventBooking', pos: [5.8, -3.3, 0.6], ref: true, purpose: 'Exclusive CEO conclaves, summit passes, and attendance logs.', fields: 'memberId · conclaveName · passTier · checkInTimestamp · nfcScanned' }
      ],
      edges: [
        { a: 'Member', b: 'ExtractedPalette', t: '1–1 dynamic palette' },
        { a: 'NfcCard', b: 'Member', t: '1–1 hardware binding' },
        { a: 'Requirement', b: 'Member', t: 'n–1 authored leads' },
        { a: 'B2BMatch', b: 'Requirement', t: 'n–1 matched partners' },
        { a: 'EventBooking', b: 'Member', t: 'n–1 summit passes' }
      ]
    },

    ch2: {
      eyebrow: 'Topic · Dynamic Hardware Cards & Sourcing',
      title: 'NFC physical tap to <em>digital brand.</em>',
      lede: 'Tap a physical founder card, extract brand colors from the company logo via off-screen Canvas, and broadcast high-priority B2B requirements.',
      originName: 'Founder Device',
      destName: 'B2B Cloud Hub',
      gateName: 'Canvas Extractor',
      returnName: 'Signed QR Webhook',
      guardName: 'Chip Anti-Clone',
      logName: 'Sourcing Ledger',
      skuLabel: 'KBC-CEO-019',
      states: [
        { id: 'nfc_read', name: 'nfc read' },
        { id: 'palette_extracted', name: 'palette ready' },
        { id: 'card_rendered', name: 'card styled' },
        { id: 'req_broadcast', name: 'lead posted' },
        { id: 'founder_matched', name: 'partner match' },
        { id: 'conclave_checked', name: 'pass verified' }
      ],
      actionGroups: [
        {
          title: 'Identity & Dynamic Styling',
          buttons: [
            { id: 'tap', label: 'Tap Hardware NFC Card', cls: 'btn' },
            { id: 'palette', label: 'Off-screen Canvas Palette', cls: 'btn q' },
            { id: 'render', label: 'Render Iridescent Shader', cls: 'btn q' },
            { id: 'qr', label: 'Verify Anti-Clone Token', cls: 'btn q' }
          ]
        },
        {
          title: 'Executive B2B Exchange',
          buttons: [
            { id: 'lead', label: 'Broadcast B2B Requirement', cls: 'btn q' },
            { id: 'match', label: 'Algorithm Auto-Match', cls: 'btn q' },
            { id: 'intro', label: 'Direct Peer Intro (P2P)', cls: 'btn q' },
            { id: 'conclave', label: 'VIP Conclave Pass Scan', cls: 'btn q' }
          ]
        }
      ],
      initialPrompt: 'Ready. Press Tap Hardware NFC Card to simulate an executive identity check and brand color extraction.'
    },

    ch3: {
      eyebrow: 'Topic · Roles and access',
      title: 'Executive networking <em>governance.</em>',
      lede: 'Founder members, corporate partners, sourcing leads, and club administrators govern access to Kolkata\'s leading business network.',
      coreName: 'KBC Core API',
      resources: [
        { id: 'directory', name: 'Verified founder directory' },
        { id: 'nfc', name: 'NFC hardware card API' },
        { id: 'canvas', name: 'Canvas palette extractor' },
        { id: 'board', name: 'B2B requirement exchange' },
        { id: 'p2p', name: 'Direct founder messaging' },
        { id: 'summits', name: 'VIP conclaves & summit passes' }
      ],
      assumed: { Admin: ['summits', 'nfc'], Lead: ['board'] },
      roles: [
        {
          k: 'Founder Member',
          m: { directory: 'Explores verified founder profiles', nfc: 'Taps physical card to share contact', canvas: 'Automatically styles personal card', board: 'Posts procurement requirements', p2p: 'Exchanges direct peer-to-peer messages', summits: 'Accesses VIP summit passes' },
          n: { nfc: 'Members cannot issue new hardware chips' }
        },
        {
          k: 'Corporate Partner',
          m: { directory: 'Discovers partnership prospects', nfc: 'Displays corporate sponsorship badge', canvas: 'Applies enterprise corporate theme', board: 'Responds to enterprise procurement RFPs', p2p: 'Schedules executive briefings', summits: 'Hosts branded networking lounges' },
          n: { board: 'Corporate partners cannot vote on governance' }
        },
        {
          k: 'Sourcing Lead',
          m: { directory: 'Vets supplier commercial capacity', nfc: null, canvas: null, board: 'Moderates requirements board & anti-spam', p2p: 'Facilitates high-value buyer introductions', summits: 'Coordinates supply chain roundtables' },
          n: { nfc: 'Hardware provisioning handled by admin' }
        },
        {
          k: 'Club Admin',
          m: { directory: 'Approves executive admissions', nfc: 'Cryptographically programs physical NFC chips', canvas: 'System shader and rendering controls', board: 'Oversees B2B transaction health', p2p: 'Monitors community conduct standards', summits: 'Issues encrypted QR entry tickets & badges' },
          n: {}
        }
      ]
    }
  },

  
  cmsbuilder: {
    id: 'cmsbuilder',
    name: 'Full CMS System Builder',
    shortName: 'Full CMS Builder',
    eyebrow: 'Interactive 3D Systems Simulation · Enterprise CPaaS & No-Code CMS',
    title: 'Full CMS System Builder <em>Architecture</em>',
    summary: 'Enterprise CPaaS telecommunications platform and modular No-Code Page Builder CMS built with Next.js 16 App Router, dynamic 80+ CSS token theming engine, and high-throughput SMPP messaging.',
    chips: [
      { text: 'Modular No-Code Section Registry & dynamic SSR/ISR rendering', warn: true },
      { text: 'Global Theme Token Engine across 80+ CSS custom properties', sim: true }
    ],
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'MongoDB', 'Mongoose', 'Tiptap', 'Nodemailer'],

    ch1: {
      eyebrow: 'Topic · Data model',
      title: 'Modular sections, <em>atomic themes.</em>',
      lede: 'Page templates with ordered section registries, global 80+ token palettes, enterprise demo leads, and telecom product schemas.',
      nodes: [
        { id: 'PageSchema', pos: [-3, 0, 0.6], purpose: 'Dynamic landing page templates, navigation links, SEO metadata, and ordered sections.', fields: 'pageName · template · slug · navTabName · footerSection · metaTitle · sections: [{ type, order, data }]' },
        { id: 'SectionRegistry', pos: [-3, 3, 0], ref: true, purpose: 'Modular block architecture (HeroBanner, SmscSection, cPass, VoiceIVR, CoreBanking, KYC).', fields: 'sectionType · schemaDef · editorComponent · defaultProps · validatorFn' },
        { id: 'ThemeTokens', pos: [3.4, 3.9, -1.5], purpose: 'Centralized CSS variable engine with 80+ color tokens for runtime zero-re-render re-skinning.', fields: 'themeId · name · --primary · --secondary · --accent · --bg · --card1bg..6 · --pill-from/to' },
        { id: 'AdminUser', pos: [-3.8, -3.4, -0.8], purpose: 'Admin credentials and authentication record with bcrypt password hashing and HttpOnly JWT.', fields: 'name · email · password · role: "admin" · createdAt' },
        { id: 'LeadInquiry', pos: [3.5, 0.2, 0.8], purpose: 'Enterprise demo requests, service inquiries, and multi-service telecom lead capture records.', fields: 'name · companyName · email · phone · services: [] · contactType · status: { statusCompany, statusClient }' },
        { id: 'TelecomProduct', pos: [3.5, -3.5, 0.4], ref: true, purpose: 'Content blocks and API specifications for SMSC Gateway, SMPP, WhatsApp, and CPaaS.', fields: 'badgeName · heading · description · features · apiDocs · codeSnippets' }
      ],
      edges: [
        { a: 'PageSchema', b: 'SectionRegistry', t: 'embeds' },
        { a: 'ThemeTokens', b: 'PageSchema', t: 'styles' },
        { a: 'AdminUser', b: 'PageSchema', t: 'authors' },
        { a: 'PageSchema', b: 'TelecomProduct', t: 'displays' },
        { a: 'PageSchema', b: 'LeadInquiry', t: 'captures' }
      ]
    },

    ch2: {
      eyebrow: 'Topic · Workflows',
      title: 'No-code composition. <em>Edge revalidation.</em>',
      lede: 'Compose modular telecom sections in the visual editor, validate schema integrity, publish with 60s edge ISR, and capture enterprise leads.',
      originName: 'Admin CMS Composer',
      destName: 'Public ISR Edge /[slug]',
      gateName: 'Section Schema Gate',
      returnName: 'Lead Capture Pipeline',
      guardName: 'Theme Token Engine',
      logName: 'SMTP Delivery Log',
      skuLabel: 'PAGE: /cpaas-enterprise-suite',
      states: [
        { id: 'draft', label: 'draft' },
        { id: 'validating', label: 'validating' },
        { id: 'uploading', label: 'uploading assets' },
        { id: 'published', label: 'published' },
        { id: 'isr_cached', label: 'edge ISR cached' },
        { id: 'lead_dispatched', label: 'lead dispatched' }
      ],
      actionGroups: [
        {
          title: 'No-Code CMS Lifecycle',
          buttons: [
            { id: 'publish', label: 'Publish Slug', cls: 'btn' },
            { id: 'theme_switch', label: 'Apply Theme', cls: 'btn q' },
            { id: 'media_upload', label: 'Upload Media', cls: 'btn q' },
            { id: 'isr_purge', label: 'Purge Edge ISR', cls: 'btn q' }
          ]
        },
        {
          title: 'Lead Pipeline & Alerts',
          buttons: [
            { id: 'lead_submit', label: 'Demo Request', cls: 'btn q' },
            { id: 'schema_err', label: 'Schema Clash', cls: 'btn q' },
            { id: 'smtp_fail', label: 'SMTP Timeout', cls: 'btn q' },
            { id: 'token_inject', label: 'Inject 80+ Tokens', cls: 'btn q' }
          ]
        }
      ],
      initialPrompt: 'Ready to assemble and publish dynamic telecom landing pages.'
    },

    ch3: {
      eyebrow: 'Topic · Roles and access',
      title: 'Four CMS tiers, <em>scoped governance.</em>',
      lede: 'Platform administrators, content editors, prospective enterprise leads, and public visitors governed by HttpOnly JWT sessions.',
      coreName: 'Next.js 16 App Router API',
      resources: [
        { id: 'page_builder', name: 'Page Builder (/admin/pages)' },
        { id: 'theme_engine', name: 'Theme Customizer (/admin/themes)' },
        { id: 'telecom_cms', name: 'Telecom Product CMS' },
        { id: 'lead_inquiries', name: 'Lead Inquiries (/api/contact)' },
        { id: 'public_slug', name: 'Dynamic Public Route (/[slug])' },
        { id: 'form_save', name: 'Demo Ingestion (/api/FormSave)' }
      ],
      roles: [
        {
          k: 'Platform Admin',
          m: { page_builder: 1, theme_engine: 1, telecom_cms: 1, lead_inquiries: 1, public_slug: 1, form_save: 1 }
        },
        {
          k: 'Content Editor',
          m: { page_builder: 1, theme_engine: 0, telecom_cms: 1, lead_inquiries: 1, public_slug: 1, form_save: 0 }
        },
        {
          k: 'Enterprise Lead',
          m: { page_builder: 0, theme_engine: 0, telecom_cms: 0, lead_inquiries: 0, public_slug: 1, form_save: 1 }
        },
        {
          k: 'Public Visitor',
          m: { page_builder: 0, theme_engine: 0, telecom_cms: 0, lead_inquiries: 0, public_slug: 1, form_save: 1 }
        }
      ],
      assumed: {
        'Platform Admin': ['page_builder', 'theme_engine', 'telecom_cms', 'lead_inquiries'],
        'Content Editor': ['page_builder', 'telecom_cms', 'lead_inquiries']
      }
    }
  },
  bansal: {
    id: 'bansal',
    name: 'Bansal NX',
    shortName: 'Bansal NX',
    eyebrow: 'Interactive 3D Systems Simulation · Wholesale E-Commerce',
    title: 'Bansal NX <em>Architecture</em>',
    summary: 'Wholesale and retail fashion e-commerce platform handling dynamic multi-tier volume pricing, bulk cart orders, inventory reserve locks, and automated invoicing.',
    chips: [
      { text: 'Quantity-break volume pricing curves (50–500+ pcs)', warn: true },
      { text: 'Atomic stock reservation locks & Razorpay webhook reconciliation', sim: true }
    ],
    stack: ['React', 'Node.js', 'PostgreSQL', 'Razorpay SDK', 'Redux Toolkit', 'Bootstrap'],

    ch1: {
      eyebrow: 'Topic · Data model',
      title: 'Volume pricing, <em>atomic stock reservations.</em>',
      lede: 'Garment catalogs with SKU barcodes, volume pricing curves, checkout stock reserve locks, and automated Razorpay invoices.',
      nodes: [
        { id: 'ProductCatalog', pos: [-3, 0, 0.6], purpose: 'Garment catalog with SKU barcodes, fabric compositions, and wholesale variants.', fields: 'sku · name · base_price · stock_quantity · reserve_quantity · fabricType' },
        { id: 'PriceTier', pos: [-3, 3, 0], ref: true, purpose: 'Quantity-break volume discount curves (e.g. 50+ pcs: 12%, 100+ pcs: 20%, 500+ pcs: 35%).', fields: 'product_id · min_qty · max_qty · discount_pct · tier_name' },
        { id: 'StockReservation', pos: [3.4, 3.9, -1.5], purpose: 'Checkout inventory hold preventing cart overselling during peak flash sales.', fields: 'cart_id · sku · reserved_qty · expires_at · lock_status' },
        { id: 'WholesaleOrder', pos: [3.4, -0.4, -0.5], purpose: 'Bulk order specifications with custom sizing curves, tax breakdowns, and shipping.', fields: 'order_number · buyer_id · total_cartons · applied_discount · order_status' },
        { id: 'PaymentLedger', pos: [-5.4, -3.3, 1], purpose: 'Razorpay payment intents, capture signatures, and automated invoicing.', fields: 'order_id · razorpay_payment_id · signature · settled_amount · tax_invoice_no' },
        { id: 'DispatchManifest', pos: [5.8, -3.3, 0.6], ref: true, purpose: 'Warehouse picking slips, parcel consignment numbers, and logistics tracking.', fields: 'order_id · warehouse_bay · picker_id · courier_tracking · status' }
      ],
      edges: [
        { a: 'PriceTier', b: 'ProductCatalog', t: 'n–1 volume curves' },
        { a: 'StockReservation', b: 'ProductCatalog', t: 'n–1 active reserve locks' },
        { a: 'WholesaleOrder', b: 'StockReservation', t: '1–1 converted reservation' },
        { a: 'PaymentLedger', b: 'WholesaleOrder', t: '1–1 settled payment' },
        { a: 'DispatchManifest', b: 'WholesaleOrder', t: '1–1 warehouse dispatch' }
      ]
    },

    ch2: {
      eyebrow: 'Topic · Wholesale Order & Inventory Lock Engine',
      title: 'Wholesale checkout. <em>Atomic inventory locks.</em>',
      lede: 'A wholesale buyer adds 500 units to their cart. Watch the volume pricing tier curve apply discounts and lock warehouse inventory during checkout.',
      originName: 'Buyer Cart',
      destName: 'Warehouse ERP',
      gateName: 'Stock Lock Gate',
      returnName: 'Razorpay Webhook',
      guardName: 'Over-Sell Guard',
      logName: 'Invoice Ledger',
      skuLabel: 'KURTI-500-LOT',
      states: [
        { id: 'cart_selected', name: 'cart selected' },
        { id: 'tier_discounted', name: 'tier discount applied' },
        { id: 'stock_reserved', name: 'stock reserved (15m)' },
        { id: 'razorpay_paid', name: 'razorpay paid' },
        { id: 'manifest_dispatched', name: 'dispatched' },
        { id: 'stock_released', name: 'reservation released' }
      ],
      actionGroups: [
        {
          title: 'Wholesale Purchasing & Locks',
          buttons: [
            { id: 'bulk_add', label: 'Add 500 Pcs (Wholesale Tier)', cls: 'btn' },
            { id: 'reserve', label: 'Lock Stock (15m TTL)', cls: 'btn q' },
            { id: 'pay', label: 'Capture Razorpay Payment', cls: 'btn q' },
            { id: 'dispatch', label: 'Generate Dispatch Manifest', cls: 'btn q' }
          ]
        },
        {
          title: 'Concurrency Hazards & Reversal',
          buttons: [
            { id: 'expire', label: 'Cart Abandoned (Release Hold)', cls: 'btn q' },
            { id: 'oversell', label: 'Stock Collision Blocked', cls: 'btn q' },
            { id: 'split', label: 'Split Multi-Bay Consignment', cls: 'btn q' },
            { id: 'gst', label: 'Reconcile GST E-Invoice', cls: 'btn q' }
          ]
        }
      ],
      initialPrompt: 'Ready. Press Add 500 Pcs to calculate bulk volume discounts and lock warehouse stock.'
    },

    ch3: {
      eyebrow: 'Topic · Roles and access',
      title: 'Four wholesale <em>commercial tiers.</em>',
      lede: 'Retail buyers, wholesale distributors, warehouse dispatchers, and platform admins operate across distinct commercial pipelines.',
      coreName: 'Bansal NX Engine',
      resources: [
        { id: 'catalog', name: 'Garment catalog' },
        { id: 'tiers', name: 'Volume pricing curves' },
        { id: 'reservation', name: 'Inventory reservation locks' },
        { id: 'razorpay', name: 'Razorpay gateway' },
        { id: 'warehouse', name: 'Warehouse picking & dispatch' },
        { id: 'gst', name: 'Automated GST invoices' }
      ],
      assumed: { Admin: ['gst', 'warehouse'], Wholesale: ['tiers'] },
      roles: [
        {
          k: 'Retail Buyer',
          m: { catalog: 'Browses collection at single-piece retail rates', tiers: null, reservation: 'Standard 5-minute cart reservation', razorpay: 'Standard credit card/UPI checkout', warehouse: null, gst: 'Retail purchase receipt' },
          n: { tiers: 'Volume pricing unlocked at 50+ units', warehouse: 'Dispatch tools are warehouse staff only' }
        },
        {
          k: 'Wholesale Distributor',
          m: { catalog: 'Accesses master wholesale catalog with carton metrics', tiers: 'Dynamic 12%–35% quantity tier curve discounts', reservation: 'Dedicated 15-minute warehouse allocation lock', razorpay: 'Commercial credit terms & net banking', warehouse: 'Tracks logistics parcel status', gst: 'Downloads input tax credit B2B invoice' },
          n: { warehouse: 'Distributors cannot manipulate warehouse bays' }
        },
        {
          k: 'Warehouse Dispatcher',
          m: { catalog: 'Scans garment SKU barcodes', tiers: null, reservation: 'Verifies active stock allocation leases', razorpay: null, warehouse: 'Generates barcode picking slip and packing manifest', gst: 'Attaches print shipping e-way bill' },
          n: { razorpay: 'Payment settlement is finance only', tiers: 'Pricing configured by administration' }
        },
        {
          k: 'Platform Admin',
          m: { catalog: 'Manages fabric varieties and wholesale catalogue', tiers: 'Configures discount percentage curves and rules', reservation: 'Monitors real-time inventory hold locks and timeouts', razorpay: 'Reconciles payment gateway webhooks and refunds', warehouse: 'Supervises national distribution hub metrics', gst: 'Exports certified monthly tax compliance reports' },
          n: {}
        }
      ]
    }
  }
};


/* ═══════════════════════════════════════════════════════════════════════════
   PROJECT-SPECIFIC 3D INTERACTIVE FLOW SIMULATION ROUTINES
   ═══════════════════════════════════════════════════════════════════════════ */

window.PROJECT_FLOW_SCRIPTS = {
  synkhealth: {
    book: async function (ctx) {
      ctx.setState('booked'); ctx.say('Patient booked diagnostic package. Home blood draw requested.');
      if (ctx.GL) { ctx.pkShow(ctx.pk.a, ctx.origin.position.clone()); await ctx.along(ctx.pk.a, ctx.outCurve, 0, 0.45, 800, ctx.token); } else await ctx.wait(800, ctx.token);
      ctx.setState('sample_collected'); ctx.say('Phlebotomist arrived at doorstep. Barcoded EDTA vial sealed and temperature logged.', 'ok');
      if (ctx.GL) { ctx.wave(ctx.groups[2], ctx.outCurve.getPointAt(0.45), 'ok'); await ctx.along(ctx.pk.a, ctx.outCurve, 0.45, 0.9, 900, ctx.token); ctx.glow(ctx.dest, 'hi', ctx.token); } else await ctx.wait(900, ctx.token);
      ctx.setState('processing'); ctx.say('Vial intake confirmed at central laboratory. Routed to automated analyzer.');
      if (ctx.GL) { ctx.pkHide(ctx.pk.a); }
    },
    collect: async function (ctx) {
      ctx.setState('sample_collected'); ctx.say('Specimen vial intake scanned at clinical diagnostic workstation.');
      if (ctx.GL) { ctx.pkShow(ctx.pk.a, ctx.dest.position.clone(), 'hi'); ctx.bump(ctx.dest, ctx.token); await ctx.wait(600, ctx.token); ctx.pkHide(ctx.pk.a); } else await ctx.wait(600, ctx.token);
      ctx.setState('processing'); ctx.say('Centrifuged specimen processed. LOINC code panels mapped to raw test assays.', 'ok');
    },
    encrypt: async function (ctx) {
      ctx.setState('processing'); ctx.say('Raw clinical values entering cryptographic isolation layer.');
      if (ctx.GL) {
        ctx.pkShow(ctx.pk.a, ctx.dest.position.clone(), 'hi');
        await ctx.along(ctx.pk.a, ctx.hookCurve, 0, 0.5, 900, ctx.token);
        ctx.paint(ctx.gate.material, 'hi', 1); ctx.paint(ctx.gateFill.material, 'hi', 0.2);
        ctx.wave(ctx.groups[2], ctx.gate.position, 'hi');
      } else await ctx.wait(900, ctx.token);
      ctx.setState('completed'); ctx.say('AES-256-GCM encryption applied with rotating key. Clinical results decoupled from PHI.', 'ok');
      if (ctx.GL) {
        ctx.pkRole(ctx.pk.a, 'ok');
        await ctx.along(ctx.pk.a, ctx.hookCurve, 0.5, 1.0, 800, ctx.token);
        ctx.glow(ctx.origin, 'ok', ctx.token);
        ctx.pkHide(ctx.pk.a);
        ctx.paint(ctx.gate.material, 'gold', 0.9); ctx.paint(ctx.gateFill.material, 'gold', 0);
      } else await ctx.wait(800, ctx.token);
    },
    pdf: async function (ctx) {
      ctx.say('Pathologist board signature verified. Generating tamper-proof report PDF.');
      if (ctx.GL) {
        ctx.pkShow(ctx.pk.b, ctx.hookCurve.getPointAt(0.2), 'ok');
        await ctx.along(ctx.pk.b, ctx.hookCurve, 0.2, 0.84, 900, ctx.token);
        ctx.paint(ctx.shield.material, 'ok', 1); ctx.wave(ctx.groups[2], ctx.shield.position, 'ok');
        await ctx.along(ctx.pk.b, ctx.hookCurve, 0.84, 1.0, 600, ctx.token);
        ctx.pkHide(ctx.pk.b);
      } else await ctx.wait(1500, ctx.token);
      ctx.say('S3 presigned tamper-proof PDF delivered to patient app with SHA-256 checksum verified.', 'ok');
    },
    stat: async function (ctx) {
      ctx.say('Automated panic-value detector scans LOINC panel: Critical Glucose 485 mg/dL!');
      if (ctx.GL) {
        ctx.wave(ctx.groups[2], ctx.dest.position, 'bad');
        ctx.glow(ctx.dest, 'bad', ctx.token);
        ctx.pkShow(ctx.pk.a, ctx.dest.position.clone(), 'bad');
        await ctx.along(ctx.pk.a, ctx.outCurve, 1, 0, 900, ctx.token);
        ctx.wave(ctx.groups[2], ctx.origin.position, 'bad');
        ctx.pkHide(ctx.pk.a);
      } else await ctx.wait(1000, ctx.token);
      ctx.setState('stat_alert'); ctx.say('CRITICAL STAT ALERT: Emergency notification dispatched to treating physician in 1.4s.', 'bad');
    },
    tamper: async function (ctx) {
      ctx.say('Cold-chain telemetry check in progress.');
      if (ctx.GL) {
        ctx.pkShow(ctx.pk.a, ctx.outCurve.getPointAt(0.3), 'warn');
        await ctx.along(ctx.pk.a, ctx.outCurve, 0.3, 0.5, 700, ctx.token);
        ctx.paint(ctx.gate.material, 'bad', 1); ctx.wave(ctx.groups[2], ctx.gate.position, 'bad');
      } else await ctx.wait(800, ctx.token);
      ctx.setState('quarantined'); ctx.say('SPECIMEN QUARANTINED: Vial temperature spiked to 14.8°C in transit (>8°C limit). Sample rejected.', 'bad');
      if (ctx.GL) { ctx.pkHide(ctx.pk.a); ctx.paint(ctx.gate.material, 'gold', 0.9); }
    },
    quarantine: async function (ctx) {
      ctx.say('HIPAA compliance trigger: Revoking partner lab credentials.');
      if (ctx.GL) {
        ctx.paint(ctx.dest.children[0].material, 'bad', 1);
        ctx.wave(ctx.groups[2], ctx.dest.position, 'bad');
        ctx.bump(ctx.dest, ctx.token);
      }
      ctx.setState('quarantined'); ctx.say('Partner laboratory API tokens immediately suspended. Decryption audit sealed.', 'bad');
    },
    rotate: async function (ctx) {
      ctx.say('Rotating master AES-256-GCM encryption key ring.');
      if (ctx.GL) {
        ctx.paint(ctx.gate.material, 'hi', 1);
        ctx.wave(ctx.groups[2], ctx.gate.position, 'hi');
        await ctx.wait(500, ctx.token);
        ctx.paint(ctx.gate.material, 'ok', 1);
        ctx.wave(ctx.groups[2], ctx.gate.position, 'ok');
      }
      ctx.say('Master key rotation completed across 48,000 active records with zero downtime.', 'ok');
    }
  },

  asktrucker: {
    post: async function(ctx) {
      ctx.setState('posted'); ctx.say('Freight load published on corridor board. 2dsphere index calculates radius.');
      if (ctx.GL) { ctx.pkShow(ctx.pk.a, ctx.origin.position.clone(), 'hi'); await ctx.along(ctx.pk.a, ctx.outCurve, 0, 0.4, 700, ctx.token); ctx.pkHide(ctx.pk.a); } else await ctx.wait(700, ctx.token);
    },
    bid: async function(ctx) {
      ctx.setState('bidded'); ctx.say('Motor carrier submits rate bid: $2,850 on Chicago IL -> Dallas TX reefer lane.');
      if (ctx.GL) { ctx.pkShow(ctx.pk.a, ctx.dest.position.clone(), 'hi'); await ctx.along(ctx.pk.a, ctx.outCurve, 1, 0.55, 750, ctx.token); ctx.pkHide(ctx.pk.a); } else await ctx.wait(750, ctx.token);
    },
    fmcsa_ok: async function(ctx) {
      ctx.setState('fmcsa_checking'); ctx.say('FMCSA federal database query dispatched for USDOT 3849102 & MC 99401.');
      if (ctx.GL) {
        ctx.pkShow(ctx.pk.a, ctx.outCurve.getPointAt(0.3), 'warn');
        await ctx.along(ctx.pk.a, ctx.outCurve, 0.3, 0.5, 700, ctx.token);
        ctx.paint(ctx.gate.material, 'ok', 1); ctx.wave(ctx.groups[2], ctx.gate.position, 'ok');
      } else await ctx.wait(700, ctx.token);
      ctx.setState('escrow_locked'); ctx.say('FMCSA verified: Operating authority Authorized. Active $1M liability policy confirmed.', 'ok');
      if (ctx.GL) { await ctx.along(ctx.pk.a, ctx.outCurve, 0.5, 0.9, 700, ctx.token); ctx.pkHide(ctx.pk.a); ctx.glow(ctx.dest, 'ok', ctx.token); ctx.paint(ctx.gate.material, 'gold', 0.9); }
    },
    escrow: async function(ctx) {
      ctx.setState('escrow_locked'); ctx.say('Shipper credit card authorized. $2,850 locked in Stripe freight escrow hold.');
      if (ctx.GL) { ctx.bump(ctx.logBox, ctx.token); ctx.paint(ctx.logBox.material, 'hi', 1); await ctx.wait(400, ctx.token); ctx.paint(ctx.logBox.material, 'gold', 0.7); }
      ctx.say('Funds guaranteed in escrow. Driver dispatched for origin pickup.', 'ok');
    },
    fmcsa_bad: async function(ctx) {
      ctx.setState('fmcsa_checking'); ctx.say('FMCSA federal database check in progress.');
      if (ctx.GL) {
        ctx.pkShow(ctx.pk.a, ctx.outCurve.getPointAt(0.3), 'warn');
        await ctx.along(ctx.pk.a, ctx.outCurve, 0.3, 0.5, 700, ctx.token);
        ctx.paint(ctx.gate.material, 'bad', 1); ctx.wave(ctx.groups[2], ctx.gate.position, 'bad');
      } else await ctx.wait(700, ctx.token);
      ctx.say('FMCSA ALERT: Motor carrier operating authority REVOKED. Cargo insurance lapsed.', 'bad');
      ctx.say('Carrier quarantined from dispatching. Load returned to open board.', 'bad');
      if (ctx.GL) { ctx.pkHide(ctx.pk.a); ctx.paint(ctx.gate.material, 'gold', 0.9); }
    },
    geofence: async function(ctx) {
      ctx.setState('in_transit'); ctx.say('ELD tracking beacon confirms driver crossed receiver destination geofence.');
      if (ctx.GL) {
        ctx.pkShow(ctx.pk.a, ctx.hookCurve.getPointAt(0.2), 'hi');
        await ctx.along(ctx.pk.a, ctx.hookCurve, 0.2, 0.84, 1000, ctx.token);
        ctx.paint(ctx.shield.material, 'hi', 1); ctx.wave(ctx.groups[2], ctx.shield.position, 'hi');
      } else await ctx.wait(1000, ctx.token);
      ctx.say('Driver uploads signed bill-of-lading (BOL) photo with GPS timestamp.', 'ok');
      if (ctx.GL) { ctx.pkHide(ctx.pk.a); ctx.paint(ctx.shield.material, 'gold', 0.85); }
    },
    payout: async function(ctx) {
      ctx.say('Proof of delivery verified by receiver. Releasing Stripe escrow.');
      if (ctx.GL) {
        ctx.bump(ctx.logBox, ctx.token);
        ctx.paint(ctx.logBox.material, 'ok', 1);
        ctx.glow(ctx.dest, 'ok', ctx.token);
      }
      ctx.setState('delivered'); ctx.say('$2,850 escrow released to motor carrier Stripe Connect account in 1.9s.', 'ok');
    },
    dispute: async function(ctx) {
      ctx.say('Shipper files claim: broken refrigeration unit reported upon dock arrival.');
      if (ctx.GL) { ctx.paint(ctx.logBox.material, 'bad', 1); ctx.wave(ctx.groups[2], ctx.logBox.position, 'bad'); }
      ctx.say('Escrow hold frozen in claims arbitration escrow. Adjuster dispatched.', 'bad');
    }
  },

  mymoneyorder: {
    quote: async function(ctx) {
      ctx.setState('fx_locked'); ctx.say('Querying live wholesale FX spreads for USD/INR currency pair.');
      if (ctx.GL) { ctx.paint(ctx.gate.material, 'hi', 1); ctx.wave(ctx.groups[2], ctx.gate.position, 'hi'); }
      ctx.say('Guaranteed FX quote reserved: 1 USD = 86.42 INR. Sliding 15-minute TTL lock active.', 'ok');
      if (ctx.GL) ctx.paint(ctx.gate.material, 'gold', 0.9);
    },
    transfer: async function(ctx) {
      ctx.setState('processing'); ctx.say('Remittance transfer initiated with idempotency UUID: 4f9b2c8a.');
      if (ctx.GL) { ctx.pkShow(ctx.pk.a, ctx.origin.position.clone()); await ctx.along(ctx.pk.a, ctx.outCurve, 0, 0.9, 900, ctx.token); ctx.pkHide(ctx.pk.a); } else await ctx.wait(900, ctx.token);
      ctx.say('MongoDB transactional session ledgered source debit. Handed off to ACH clearing network.');
    },
    bank_ok: async function(ctx) {
      ctx.say('Inbound automated clearing house (ACH) webhook arrived.');
      if (ctx.GL) {
        ctx.pkShow(ctx.pk.b, ctx.hookCurve.getPointAt(0.1), 'ok');
        await ctx.along(ctx.pk.b, ctx.hookCurve, 0.1, 0.84, 900, ctx.token);
        ctx.paint(ctx.shield.material, 'ok', 1); ctx.wave(ctx.groups[2], ctx.shield.position, 'ok');
        await ctx.along(ctx.pk.b, ctx.hookCurve, 0.84, 1.0, 500, ctx.token);
        ctx.pkHide(ctx.pk.b);
      } else await ctx.wait(1400, ctx.token);
      ctx.setState('settled'); ctx.say('Banking ACH webhook verified via HMAC-SHA256 signature. Remittance settled.', 'ok');
      if (ctx.GL) ctx.paint(ctx.shield.material, 'gold', 0.85);
    },
    payout: async function(ctx) {
      ctx.setState('settled'); ctx.say('Cross-border wire disbursement sent to recipient bank.');
      if (ctx.GL) { ctx.glow(ctx.origin, 'ok', ctx.token); ctx.wave(ctx.groups[2], ctx.origin.position, 'ok'); }
      ctx.say('Recipient INR account credited. SMS confirmation dispatched.', 'ok');
    },
    reuse: async function(ctx) {
      ctx.say('Client presents a previously invalidated refresh token hash.');
      if (ctx.GL) {
        ctx.pkShow(ctx.pk.a, ctx.origin.position.clone(), 'warn');
        ctx.pkShow(ctx.pk.b, ctx.origin.position.clone(), 'bad');
        await ctx.along(ctx.pk.a, ctx.outCurve, 0, 0.5, 700, ctx.token);
        ctx.paint(ctx.gate.material, 'bad', 1); ctx.wave(ctx.groups[2], ctx.gate.position, 'bad');
      } else await ctx.wait(800, ctx.token);
      ctx.setState('family_revoked');
      ctx.say('ZERO-TRUST THEFT ALERT: Stolen refresh token reuse detected!', 'bad');
      ctx.say('Automatic family invalidation: ALL sessions for this user revoked across all devices.', 'bad');
      if (ctx.GL) { ctx.pkHide(ctx.pk.a); ctx.pkHide(ctx.pk.b); ctx.paint(ctx.gate.material, 'gold', 0.9); }
    },
    idemp: async function(ctx) {
      ctx.say('Client repeats transfer with already-processed idempotency key.');
      if (ctx.GL) {
        ctx.pkShow(ctx.pk.a, ctx.origin.position.clone(), 'warn');
        await ctx.along(ctx.pk.a, ctx.outCurve, 0.45, 600, ctx.token);
        ctx.paint(ctx.gate.material, 'hi', 1); ctx.wave(ctx.groups[2], ctx.gate.position, 'hi');
      } else await ctx.wait(600, ctx.token);
      ctx.say('Idempotency mutex stops execution. Original settlement receipt returned without double debit.', 'ok');
      if (ctx.GL) { ctx.pkHide(ctx.pk.a); ctx.paint(ctx.gate.material, 'gold', 0.9); }
    },
    aml: async function(ctx) {
      ctx.say('Anti-money laundering (AML) structuring rule triggered: velocity threshold breached.');
      if (ctx.GL) { ctx.paint(ctx.gate.material, 'bad', 1); ctx.wave(ctx.groups[2], ctx.gate.position, 'bad'); }
      ctx.setState('aml_quarantine'); ctx.say('Transaction flagged for compliance officer investigation. Suspicious Activity Report drafted.', 'bad');
      if (ctx.GL) ctx.paint(ctx.gate.material, 'gold', 0.9);
    },
    kill: async function(ctx) {
      ctx.say('Super admin emergency master revocation triggered.');
      if (ctx.GL) { ctx.bump(ctx.origin, ctx.token); ctx.paint(ctx.origin.children[0].material, 'bad', 1); }
      ctx.setState('family_revoked'); ctx.say('All active Redis and MongoDB JWT session families flushed.', 'bad');
    }
  },

  wowbible: {
    edit: async function(ctx) {
      ctx.setState('draft'); ctx.say('Translator submits draft revision for John 1:1 in Hindi.');
      if (ctx.GL) { ctx.pkShow(ctx.pk.a, ctx.origin.position.clone(), 'hi'); await ctx.along(ctx.pk.a, ctx.outCurve, 0, 0.4, 700, ctx.token); ctx.pkHide(ctx.pk.a); } else await ctx.wait(700, ctx.token);
    },
    approve: async function(ctx) {
      ctx.setState('reviewed'); ctx.say('Theological concordance approved by Editorial Board.');
      if (ctx.GL) { ctx.paint(ctx.gate.material, 'hi', 1); ctx.wave(ctx.groups[2], ctx.gate.position, 'hi'); }
      ctx.say('Canonical release stamp attached to chapter payload.', 'ok');
      if (ctx.GL) ctx.paint(ctx.gate.material, 'gold', 0.9);
    },
    isr: async function(ctx) {
      ctx.setState('isr_revalidating'); ctx.say('Triggering Next.js 16 Incremental Static Regeneration (ISR).');
      if (ctx.GL) {
        ctx.pkShow(ctx.pk.a, ctx.outCurve.getPointAt(0.3), 'hi');
        await ctx.along(ctx.pk.a, ctx.outCurve, 0.3, 0.9, 800, ctx.token);
        ctx.glow(ctx.dest, 'hi', ctx.token); ctx.pkHide(ctx.pk.a);
      } else await ctx.wait(800, ctx.token);
      ctx.setState('edge_cached'); ctx.say('Static chapter generated and cached on CDN edge in 26ms (TTFB < 35ms).', 'ok');
    },
    purge: async function(ctx) {
      ctx.say('Broadcasting edge cache invalidation tag to 280+ CDN PoPs.');
      if (ctx.GL) { ctx.wave(ctx.groups[2], ctx.dest.position, 'warn'); }
      ctx.say('Global cache invalidated. Next visitor will trigger instant background rebuild.', 'ok');
    },
    stream: async function(ctx) {
      ctx.setState('streaming'); ctx.say('Opening 128kbps AAC audio stream from media CDN.');
      if (ctx.GL) {
        ctx.pkShow(ctx.pk.a, ctx.dest.position.clone(), 'ok');
        await ctx.along(ctx.pk.a, ctx.hookCurve, 0, 1.0, 1200, ctx.token);
        ctx.glow(ctx.origin, 'ok', ctx.token); ctx.pkHide(ctx.pk.a);
      } else await ctx.wait(1200, ctx.token);
      ctx.say('Low-latency audio streaming active with adaptive buffer.', 'ok');
    },
    sync: async function(ctx) {
      ctx.setState('verse_synced'); ctx.say('HTML5 audio time-update event firing at 60fps.');
      if (ctx.GL) { ctx.paint(ctx.shield.material, 'ok', 1); ctx.wave(ctx.groups[2], ctx.shield.position, 'ok'); }
      ctx.say('Millisecond timestamp matches audio: Verse 1 active highlight synced.', 'ok');
      if (ctx.GL) ctx.paint(ctx.shield.material, 'gold', 0.85);
    },
    bitrate: async function(ctx) {
      ctx.say('Client network congestion detected: Seamlessly downsampling from 256k to 64k Opus.');
      if (ctx.GL) ctx.wave(ctx.groups[2], ctx.dest.position, 'warn');
      ctx.say('Adaptive bitrate switch completed without audio playback stutter.', 'ok');
    },
    cicd: async function(ctx) {
      ctx.say('GitLab CI/CD automated pipeline triggered.');
      if (ctx.GL) { ctx.bump(ctx.origin, ctx.token); ctx.glow(ctx.origin, 'hi', ctx.token); }
      ctx.say('Docker build passed. Sub-30s container deployment to production cluster.', 'ok');
    }
  },

  kbc: {
    tap: async function(ctx) {
      ctx.setState('nfc_read'); ctx.say('Physical NFC founder card tapped against mobile reader.');
      if (ctx.GL) {
        ctx.pkShow(ctx.pk.a, ctx.origin.position.clone(), 'hi');
        await ctx.along(ctx.pk.a, ctx.outCurve, 0, 0.45, 700, ctx.token);
        ctx.wave(ctx.groups[2], ctx.outCurve.getPointAt(0.45), 'hi');
      } else await ctx.wait(700, ctx.token);
      ctx.say('Hardware NFC chip UID read and authenticated against member database.', 'ok');
      if (ctx.GL) ctx.pkHide(ctx.pk.a);
    },
    palette: async function(ctx) {
      ctx.setState('palette_extracted'); ctx.say('Off-screen HTML5 Canvas samples founder company logo pixels.');
      if (ctx.GL) { ctx.paint(ctx.gate.material, 'hi', 1); ctx.wave(ctx.groups[2], ctx.gate.position, 'hi'); }
      ctx.say('Extracted brand colors: Dominant gold #c5a059, Accent espresso #2c1b18, Luminance 0.62.', 'ok');
      if (ctx.GL) ctx.paint(ctx.gate.material, 'gold', 0.9);
    },
    render: async function(ctx) {
      ctx.setState('card_rendered'); ctx.say('Compiling dynamic CSS shader background.');
      if (ctx.GL) { ctx.glow(ctx.origin, 'hi', ctx.token); ctx.bump(ctx.origin, ctx.token); }
      ctx.say('Digital executive membership card styled with live brand gradient.', 'ok');
    },
    qr: async function(ctx) {
      ctx.say('Verifying cryptographically signed anti-counterfeiting QR token.');
      if (ctx.GL) { ctx.paint(ctx.shield.material, 'ok', 1); ctx.wave(ctx.groups[2], ctx.shield.position, 'ok'); }
      ctx.say('Signature verified: authentic founder badge confirmed.', 'ok');
      if (ctx.GL) ctx.paint(ctx.shield.material, 'gold', 0.85);
    },
    lead: async function(ctx) {
      ctx.setState('req_broadcast'); ctx.say('Founder broadcasts B2B procurement requirement.');
      if (ctx.GL) {
        ctx.pkShow(ctx.pk.a, ctx.origin.position.clone(), 'hi');
        await ctx.along(ctx.pk.a, ctx.outCurve, 0, 0.9, 800, ctx.token);
        ctx.glow(ctx.dest, 'hi', ctx.token); ctx.pkHide(ctx.pk.a);
      } else await ctx.wait(800, ctx.token);
      ctx.say('Need posted to executive exchange: Sourcing 100 metric tons of commercial fabric.', 'ok');
    },
    match: async function(ctx) {
      ctx.setState('founder_matched'); ctx.say('Matching algorithm connects Buyer Founder with Supplier Founder.');
      if (ctx.GL) { ctx.glow(ctx.dest, 'ok', ctx.token); ctx.wave(ctx.groups[2], ctx.dest.position, 'ok'); }
      ctx.say('High-affinity procurement match established in Kolkata manufacturing network.', 'ok');
    },
    intro: async function(ctx) {
      ctx.say('Opening confidential peer-to-peer executive chat channel.');
      if (ctx.GL) {
        ctx.pkShow(ctx.pk.a, ctx.dest.position.clone(), 'ok');
        await ctx.along(ctx.pk.a, ctx.hookCurve, 0, 1.0, 900, ctx.token);
        ctx.glow(ctx.origin, 'ok', ctx.token); ctx.pkHide(ctx.pk.a);
      } else await ctx.wait(900, ctx.token);
      ctx.say('Direct founder-to-founder messaging channel active.', 'ok');
    },
    conclave: async function(ctx) {
      ctx.setState('conclave_checked'); ctx.say('Scanning VIP pass at physical CEO Conclave entrance.');
      if (ctx.GL) { ctx.wave(ctx.groups[2], ctx.origin.position, 'ok'); }
      ctx.say('NFC badge authenticated: Welcome to Kolkata Business Club Executive Conclave.', 'ok');
    }
  },

  
  cmsbuilder: {
    publish: async function(ctx) {
      ctx.setState('validating'); ctx.say('Admin submits modular section layout for /cpaas-enterprise-suite.');
      if (ctx.GL) { ctx.pkShow(ctx.pk.a, ctx.origin.position.clone(), 'hi'); await ctx.along(ctx.pk.a, ctx.outCurve, 0, 0.45, 700, ctx.token); } else await ctx.wait(700, ctx.token);
      ctx.setState('uploading'); ctx.say('Schema validated against section registry. Uploading hero banners & rich text.');
      if (ctx.GL) {
        ctx.paint(ctx.gate.material, 'hi', 1); ctx.paint(ctx.gateFill.material, 'hi', 0.15);
        ctx.wave(ctx.groups[2], ctx.gate.position, 'hi');
        await ctx.along(ctx.pk.a, ctx.outCurve, 0.45, 0.9, 800, ctx.token);
      } else await ctx.wait(800, ctx.token);
      ctx.setState('published'); ctx.say('Page saved in MongoDB. Next.js 16 ISR edge cache revalidated in 60s.', 'ok');
      if (ctx.GL) { ctx.glow(ctx.dest, 'ok', ctx.token); ctx.pkRole(ctx.pk.a, 'ok'); await ctx.along(ctx.pk.a, ctx.outCurve, 0.9, 0.05, 750, ctx.token); ctx.pkHide(ctx.pk.a); }
    },
    theme_switch: async function(ctx) {
      ctx.setState('validating'); ctx.say('Admin activates "Ocean Blue" theme swatch in Theme Customizer.');
      if (ctx.GL) { ctx.paint(ctx.shield.material, 'hi', 1); ctx.wave(ctx.groups[2], ctx.shield.position, 'hi'); }
      ctx.say('Injecting 80+ CSS custom properties (--primary, --card1bg..6, --navy) onto document root.', 'ok');
      await ctx.wait(600, ctx.token);
      ctx.setState('published'); ctx.say('Application reskinned instantly with zero Virtual DOM re-render penalty.', 'ok');
      if (ctx.GL) { ctx.glow(ctx.origin, 'ok', ctx.token); ctx.paint(ctx.shield.material, 'gold', 0.85); }
    },
    media_upload: async function(ctx) {
      ctx.setState('uploading'); ctx.say('Uploading high-res SVG telecom icons and product banners.');
      if (ctx.GL) { ctx.pkShow(ctx.pk.a, ctx.origin.position.clone(), 'warn'); await ctx.along(ctx.pk.a, ctx.outCurve, 0, 0.5, 700, ctx.token); } else await ctx.wait(700, ctx.token);
      ctx.say('Media processed, compressed, and attached to section subdocuments.', 'ok');
      if (ctx.GL) { await ctx.along(ctx.pk.a, ctx.outCurve, 0.5, 0.0, 600, ctx.token); ctx.pkHide(ctx.pk.a); }
    },
    isr_purge: async function(ctx) {
      ctx.setState('validating'); ctx.say('Triggering on-demand Incremental Static Regeneration purge for slug.');
      if (ctx.GL) { ctx.paint(ctx.gate.material, 'warn', 1); await ctx.wait(400, ctx.token); }
      ctx.setState('isr_cached'); ctx.say('Edge nodes purged. Fresh SSR HTML generated on next incoming request.', 'ok');
      if (ctx.GL) { ctx.paint(ctx.gate.material, 'gold', 0.9); }
    },
    lead_submit: async function(ctx) {
      ctx.say('Enterprise visitor submits demo inquiry form for SMPP & WhatsApp API.');
      if (ctx.GL) { ctx.pkShow(ctx.pk.b, ctx.hookCurve.getPointAt(0.0), 'ok'); await ctx.along(ctx.pk.b, ctx.hookCurve, 0, 0.84, 850, ctx.token); } else await ctx.wait(850, ctx.token);
      ctx.setState('lead_dispatched'); ctx.say('Inquiry record saved to MongoDB. Nodemailer dispatches notifications.', 'ok');
      if (ctx.GL) { ctx.bump(ctx.origin, ctx.token); await ctx.along(ctx.pk.b, ctx.hookCurve, 0.84, 1.0, 500, ctx.token); ctx.pkHide(ctx.pk.b); }
    },
    schema_err: async function(ctx) {
      ctx.setState('validating'); ctx.say('Admin attempts publishing section with missing required schema fields.');
      if (ctx.GL) { ctx.pkShow(ctx.pk.a, ctx.origin.position.clone(), 'bad'); await ctx.along(ctx.pk.a, ctx.outCurve, 0, 0.45, 700, ctx.token); } else await ctx.wait(700, ctx.token);
      if (ctx.GL) { ctx.paint(ctx.gate.material, 'bad', 1); ctx.wave(ctx.groups[2], ctx.gate.position, 'bad'); ctx.bump(ctx.gate, ctx.token); }
      ctx.setState('draft'); ctx.say('Schema validation failed: missing sectionType definition. Publishing halted.', 'bad');
      if (ctx.GL) { await ctx.along(ctx.pk.a, ctx.outCurve, 0.45, 0.0, 600, ctx.token); ctx.pkHide(ctx.pk.a); ctx.paint(ctx.gate.material, 'gold', 0.9); }
    },
    smtp_fail: async function(ctx) {
      ctx.say('Visitor submits inquiry; outbound corporate mail gateway times out.');
      if (ctx.GL) { ctx.pkShow(ctx.pk.a, ctx.hookCurve.getPointAt(0.3), 'bad'); await ctx.along(ctx.pk.a, ctx.hookCurve, 0.3, 0.84, 800, ctx.token); } else await ctx.wait(800, ctx.token);
      ctx.setState('draft'); ctx.say('Lead saved locally as statusCompany="failed"; queued for background retry.', 'bad');
      if (ctx.GL) { ctx.bump(ctx.syncLogBox, ctx.token); ctx.paint(ctx.syncLogBox.material, 'bad', 1); setTimeout(function() { if (ctx.syncLogBox.material) ctx.paint(ctx.syncLogBox.material, 'gold', 0.7); }, 1000); ctx.pkHide(ctx.pk.a); }
    },
    token_inject: async function(ctx) {
      ctx.say('Running full CSS custom property audit across all 80+ tokens.');
      if (ctx.GL) { ctx.wave(ctx.groups[2], ctx.origin.position, 'hi'); ctx.paint(ctx.shield.material, 'hi', 1); }
      ctx.say('Verified palette integrity: --primary, --navy, --card1..6bg all valid CSS colors.', 'ok');
      await ctx.wait(600, ctx.token);
      if (ctx.GL) { ctx.paint(ctx.shield.material, 'gold', 0.85); }
    }
  },
  bansal: {
    bulk_add: async function(ctx) {
      ctx.setState('cart_selected'); ctx.say('Wholesale distributor adds 500 units of catalog lot to cart.');
      if (ctx.GL) { ctx.pkShow(ctx.pk.a, ctx.origin.position.clone(), 'hi'); await ctx.along(ctx.pk.a, ctx.outCurve, 0, 0.45, 700, ctx.token); ctx.pkHide(ctx.pk.a); } else await ctx.wait(700, ctx.token);
      ctx.setState('tier_discounted'); ctx.say('Quantity-break curve applies 20% bulk volume tier discount.', 'ok');
    },
    reserve: async function(ctx) {
      ctx.setState('stock_reserved'); ctx.say('Acquiring inventory reservation row lock.');
      if (ctx.GL) {
        ctx.paint(ctx.gate.material, 'hi', 1); ctx.paint(ctx.gateFill.material, 'hi', 0.15);
        ctx.wave(ctx.groups[2], ctx.gate.position, 'hi');
      }
      ctx.say('Stock reservation lock active for 500 units (15-minute checkout TTL).', 'ok');
      if (ctx.GL) { ctx.paint(ctx.gate.material, 'gold', 0.9); ctx.paint(ctx.gateFill.material, 'gold', 0); }
    },
    pay: async function(ctx) {
      ctx.setState('razorpay_paid'); ctx.say('Customer completes Razorpay checkout.');
      if (ctx.GL) {
        ctx.pkShow(ctx.pk.a, ctx.hookCurve.getPointAt(0.1), 'ok');
        await ctx.along(ctx.pk.a, ctx.hookCurve, 0.1, 0.84, 900, ctx.token);
        ctx.paint(ctx.shield.material, 'ok', 1); ctx.wave(ctx.groups[2], ctx.shield.position, 'ok');
        await ctx.along(ctx.pk.a, ctx.hookCurve, 0.84, 1.0, 500, ctx.token);
        ctx.pkHide(ctx.pk.a);
      } else await ctx.wait(1400, ctx.token);
      ctx.say('Razorpay webhook verified. B2B GST tax invoice generated automatically.', 'ok');
      if (ctx.GL) ctx.paint(ctx.shield.material, 'gold', 0.85);
    },
    dispatch: async function(ctx) {
      ctx.setState('manifest_dispatched'); ctx.say('Warehouse ERP generates automated barcode picking slip.');
      if (ctx.GL) { ctx.glow(ctx.dest, 'ok', ctx.token); ctx.bump(ctx.logBox, ctx.token); }
      ctx.say('Garment cartons assigned to shipping bay. Courier dispatch manifest printed.', 'ok');
    },
    expire: async function(ctx) {
      ctx.say('15-minute checkout reservation lease expired.');
      if (ctx.GL) { ctx.paint(ctx.gate.material, 'warn', 1); ctx.wave(ctx.groups[2], ctx.gate.position, 'warn'); }
      ctx.setState('stock_released'); ctx.say('Inventory reservation released back to general available catalog stock.', 'ok');
      if (ctx.GL) ctx.paint(ctx.gate.material, 'gold', 0.9);
    },
    oversell: async function(ctx) {
      ctx.say('Parallel buyer attempts to reserve already-allocated inventory lot.');
      if (ctx.GL) {
        ctx.pkShow(ctx.pk.a, ctx.outCurve.getPointAt(0.3), 'warn');
        await ctx.along(ctx.pk.a, ctx.outCurve, 0.3, 0.5, 600, ctx.token);
        ctx.paint(ctx.gate.material, 'bad', 1); ctx.wave(ctx.groups[2], ctx.gate.position, 'bad');
      } else await ctx.wait(600, ctx.token);
      ctx.say('CONCURRENCY COLLISION: Stock reservation rejected. Over-selling prevented.', 'bad');
      if (ctx.GL) { ctx.pkHide(ctx.pk.a); ctx.paint(ctx.gate.material, 'gold', 0.9); }
    },
    split: async function(ctx) {
      ctx.say('Large 500-unit carton split across Warehouse Bays A4 and B2.');
      if (ctx.GL) ctx.bump(ctx.dest, ctx.token);
      ctx.say('Parallel pickers assigned. Picking time reduced by 45%.', 'ok');
    },
    gst: async function(ctx) {
      ctx.say('Reconciling electronic tax invoice with government GST portal.');
      if (ctx.GL) { ctx.bump(ctx.logBox, ctx.token); ctx.paint(ctx.logBox.material, 'hi', 1); }
      ctx.say('Invoice Reference Number (IRN) and digitally signed QR code generated.', 'ok');
      if (ctx.GL) ctx.paint(ctx.logBox.material, 'gold', 0.7);
    }
  }
};
