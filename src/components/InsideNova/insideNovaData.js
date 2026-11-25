// Production Data Models, Workflows, Roles, Hard Parts, and Full Portfolio Projects

export const ALL_PROJECTS = [
  {
    id: 'novagts',
    title: 'Nova Global Trade Solutions',
    badge: 'Flagship Enterprise System',
    type: 'B2B Trade & Sourcing Platform',
    role: 'Full Stack Developer · Core Zoho & RBAC Architect',
    summary:
      'A global B2B trade and sourcing platform connecting international buyers, suppliers, and enterprise administrators to manage multi-currency product catalogs, RFQs, vendor compliance, and bidirectional inventory synchronization.',
    myRoleEvidence:
      'Authored and refactored the core Zoho Inventory integration across backend (novagts-backend: commits 99206b7, 73fce3d, 3703460, e212c8d, eb3a0ce, 65889b7, b451590) and frontend (novagts-frontend: commits 58f62d9, d2d2670). Built the Mongoose sync plugin, inbound inventory webhook with SKU collision guard, MongoDB-backed distributed lock managers (AppLockManager, LockManager), sync state machine, inventory low-stock alert service with partial indexes, nightly reconciliation batch service, and admin sync UI controls.',
    tech: ['Node.js', 'Express', 'React 18', 'Vite 6', 'MongoDB', 'Mongoose', 'Zoho Inventory API', 'Docker', 'Vercel'],
    highlights: [
      'Bidirectional Zoho Inventory sync with Mongoose post-save hooks & webhook return loop',
      'Distributed TTL mutex locks preventing worker race conditions on bulk operations',
      'Multi-tenant RBAC pipeline enforcing discrete boundaries across 4 actor classes',
      'Automated nightly 02:00 AM 3-way reconciliation job for vendors, products, and BOMs'
    ],
    liveUrl: 'https://novagts.com/',
    hasDeepDive: true,
  },
  {
    id: 'synkhealth',
    title: 'Synk Health',
    badge: 'Production System',
    type: 'Healthcare & Diagnostic Systems',
    role: 'Full Stack Developer · Dotlinker Technologies',
    summary:
      'HIPAA-compliant multi-tenant administration platform and diagnostic lab partner dashboard with automated pathology report distribution, patient scheduling, and encrypted health records.',
    myRoleEvidence:
      'Engineered the diagnostic lab partner portal, report generation pipelines, secure JWT authentication with refresh-token rotation, and AWS S3 encrypted document archiving.',
    tech: ['React', 'Node.js', 'Express', 'PostgreSQL', 'AWS S3', 'Tailwind CSS'],
    highlights: [
      'Multi-tenant lab partner workstation with real-time test status tracking',
      'Automated PDF pathology report generation with secure signature embeds',
      'Role-segregated access controls adhering to HIPAA compliance guidelines'
    ],
    liveUrl: 'https://synk-health-l.dotlinkertech.com/',
    hasDeepDive: false,
  },
  {
    id: 'asktrucker',
    title: 'AskTrucker',
    badge: 'Production System',
    type: 'Logistics Platform & Carrier Marketplace',
    role: 'Full Stack Developer · Dotlinker Technologies',
    summary:
      'A freight logistics platform connecting verified commercial motor carriers with qualified drivers across national freight corridors with real-time lane matching.',
    myRoleEvidence:
      'Implemented carrier identity verification workflows, Twilio OTP authentication, driver profile indexing, and real-time carrier search using MongoDB geospatial coordinates.',
    tech: ['Next.js', 'React', 'Node.js', 'MongoDB', 'Redis', 'Twilio API', 'Tailwind CSS'],
    highlights: [
      'Automated USDOT and MC carrier verification pipeline',
      'SMS OTP multi-factor authentication with rate-limiting in Redis',
      'Real-time carrier-to-driver matchmaking with geographic radius filtering'
    ],
    liveUrl: 'https://www.asktrucker-f.dotlinkertech.com/about',
    hasDeepDive: false,
  },
  {
    id: 'bansalnx',
    title: 'Bansal NX',
    badge: 'Production System',
    type: 'High-Concurrency E-Commerce & Wholesale',
    role: 'Full Stack Developer · Dotlinker Technologies',
    summary:
      'Wholesale and retail fashion e-commerce platform handling dynamic multi-tier volume pricing, bulk cart orders, inventory reserve locks, and automated invoicing.',
    myRoleEvidence:
      'Designed responsive UI components, Redux Toolkit cart state synchronization, Razorpay payment gateway integration, and multi-tier wholesale pricing calculation logic.',
    tech: ['React', 'Node.js', 'PostgreSQL', 'Razorpay SDK', 'Redux Toolkit', 'Bootstrap'],
    highlights: [
      'Multi-tier wholesale discount matrix calculated dynamically at checkout',
      'Seamless Razorpay webhook verification and automated invoice generation',
      'Optimistic inventory cart reservation preventing checkout over-allocation'
    ],
    liveUrl: 'https://share.google/ioOHhRhKQbQFpLh3T',
    hasDeepDive: false,
  },
  {
    id: 'wowbible',
    title: 'WowBible',
    badge: 'Production System',
    type: 'Publishing & Media Web Application',
    role: 'Full Stack Developer · Dotlinker Technologies',
    summary:
      'Headless CMS administrative pipeline and global multi-language scripture publishing platform migrated to Next.js with modern component architecture and automated GitLab CI/CD.',
    myRoleEvidence:
      'Migrated legacy frontend to Next.js, built GraphQL content query layers, developed CMS administrative dashboard, and established containerized GitLab CI/CD pipelines.',
    tech: ['Next.js', 'React', 'Node.js', 'GraphQL', 'GitLab CI/CD', 'Tailwind CSS'],
    highlights: [
      'Migrated legacy monolithic frontend to modern Next.js static generation',
      'GraphQL caching layer providing sub-50ms scripture chapter loading',
      'Automated multi-stage GitLab deployment pipeline to Linux VPS'
    ],
    liveUrl: 'https://wowbible.org/',
    hasDeepDive: false,
  }
];

export const NODES = [
  {
    id: 'ProductMaster',
    name: 'ProductMaster',
    badge: 'Authoritative Core Catalog',
    ref: false,
    source: 'src/models/productMaster.model.js',
    purpose:
      'Authoritative catalog holding product specifications, supplier links, and Zoho integration state.',
    fields: [
      { name: 'product_code', type: 'String (Unique SKU)', note: 'Uppercase trimmed unique SKU identifier' },
      { name: 'product_name', type: 'String', note: 'Trimmed product display name' },
      { name: 'category', type: 'ObjectId', note: 'Ref: CategoryMaster' },
      { name: 'supplier_id', type: 'ObjectId', note: 'Ref: SupplierMaster' },
      { name: 'company_id', type: 'ObjectId', note: 'Ref: Company' },
      { name: 'status', type: 'Number', note: '1 = active, 0 = inactive, default: 1' },
      { name: 'zoho_vendor_id', type: 'String', note: 'Zoho contact ID for linked supplier' },
      { name: 'integrations.zoho.inventory_id', type: 'String', note: 'External Zoho item_id' },
      { name: 'integrations.zoho.sync_status', type: 'Enum', note: "['not_synced', 'queued', 'syncing', 'synced', 'failed', 'conflict']" },
      { name: 'integrations.zoho.auto_export', type: 'Boolean', note: 'Gates bulk/nightly outbound export, default: true' },
      { name: 'integrations.zoho.last_sync', type: 'Date', note: 'Timestamp of last successful sync' },
      { name: 'integrations.zoho.error_message', type: 'String', note: 'Last failure reason' },
      { name: 'integrations.zoho.lock_owner', type: 'String', note: 'Worker ID owning atomic lock' },
      { name: 'integrations.zoho.lock_expires_at', type: 'Date', note: 'Lease expiry timestamp' },
    ],
    indexes: [
      '{ product_code: 1 } (unique, sparse)',
      '{ supplier_id: 1, status: 1 }',
      '{ category: 1, status: 1 }',
      "{ status: 1, 'integrations.zoho.inventory_id': 1, 'integrations.zoho.auto_export': 1 }"
    ],
    relations: [
      { to: 'SupplierMaster', type: 'n-1 via supplier_id' },
      { to: 'InventoryItem', type: '1-1 via integrations.zoho.inventory_id <=> zoho_id' },
      { to: 'SyncLog', type: '1-n audit entries via local_id' },
      { to: 'ProductPrice', type: '1-n historical & active pricing' },
      { to: 'BOMMaster', type: '1-1 parent bill of materials' }
    ],
    pos: [-3, 0, 0.6],
  },
  {
    id: 'InventoryItem',
    name: 'InventoryItem',
    badge: 'Local Inventory Replica',
    ref: false,
    source: 'src/models/inventoryItem.model.js',
    purpose:
      'Local replica of Zoho Inventory item quantities, rates, and stock metrics, updated asynchronously by incoming webhooks.',
    fields: [
      { name: 'zoho_id', type: 'String (PK)', note: 'Zoho item ID, unique' },
      { name: 'name', type: 'String', note: 'Item name' },
      { name: 'sku', type: 'String', note: 'Stock keeping unit' },
      { name: 'rate', type: 'Number', note: 'Selling price' },
      { name: 'purchase_rate', type: 'Number', note: 'Purchase cost' },
      { name: 'reorder_level', type: 'Number', note: 'Low stock warning threshold' },
      { name: 'available_stock', type: 'Number', note: 'Current available quantity' },
      { name: 'actual_stock', type: 'Number', note: 'Physical inventory quantity' },
      { name: 'last_sync_at', type: 'Date', note: 'Default: Date.now' },
    ],
    indexes: [
      '{ zoho_id: 1 } (unique)'
    ],
    relations: [
      { to: 'ProductMaster', type: '1-1 correlation via zoho_id' },
      { to: 'InventoryAlert', type: '1-n threshold notifications' }
    ],
    pos: [3.4, -0.4, -0.5],
  },
  {
    id: 'InventoryAlert',
    name: 'InventoryAlert',
    badge: 'Stock Health Sentinel',
    ref: false,
    source: 'src/models/inventoryAlert.model.js',
    purpose:
      'Tracks active and resolved low-stock threshold notifications with deduplication via partial unique index.',
    fields: [
      { name: 'inventory_item_id', type: 'ObjectId', note: 'Ref: InventoryItem' },
      { name: 'sku', type: 'String', note: 'Product SKU' },
      { name: 'reorder_level', type: 'Number', note: 'Configured minimum threshold' },
      { name: 'stock_at_alert', type: 'Number', note: 'Stock quantity when triggered' },
      { name: 'status', type: 'String', note: "Enum: ['active', 'resolved'], default: 'active'" },
      { name: 'alert_sent_at', type: 'Date', note: 'Default: Date.now' },
      { name: 'resolved_at', type: 'Date', note: 'Timestamp when stock replenished' },
    ],
    indexes: [
      "{ inventory_item_id: 1 } (unique where status: 'active')"
    ],
    relations: [
      { to: 'InventoryItem', type: 'n-1 threshold monitoring' }
    ],
    pos: [5.8, -3.3, 0.6],
  },
  {
    id: 'SyncLog',
    name: 'SyncLog',
    badge: 'Immutable Audit Trail',
    ref: false,
    source: 'src/models/syncLog.model.js',
    purpose:
      'Audit history and diagnostics of all inbound and outbound Zoho transactions.',
    fields: [
      { name: 'module', type: 'String', note: 'e.g. Inventory, Inventory_Items' },
      { name: 'action', type: 'String', note: 'create, update, item_created, item_updated' },
      { name: 'zoho_id', type: 'String', note: 'External Zoho entity ID' },
      { name: 'local_id', type: 'ObjectId', note: 'Ref: ProductMaster' },
      { name: 'status', type: 'String', note: "Enum: ['success', 'error', 'pending']" },
      { name: 'error_message', type: 'String', note: 'Failure details if status error' },
      { name: 'request_data', type: 'Mixed', note: 'Payload transmitted or received' },
      { name: 'response_data', type: 'Mixed', note: 'Response payload' },
      { name: 'sync_timestamp', type: 'Date', note: 'Default: Date.now' },
    ],
    indexes: [
      '{ module: 1 }',
      '{ status: 1 }',
      '{ local_id: 1 }'
    ],
    relations: [
      { to: 'ProductMaster', type: 'n-1 audit correlation via local_id' }
    ],
    pos: [-5.4, -3.3, 1],
  },
  {
    id: 'ZohoVendorMapping',
    name: 'ZohoVendorMapping',
    badge: 'Decoupled Integration Sidecar',
    ref: false,
    source: 'src/models/zohoVendorMapping.model.js',
    purpose:
      'Sidecar mapping between local SupplierMaster documents and Zoho vendor contacts, keeping core supplier schemas decoupled.',
    fields: [
      { name: 'supplier_id', type: 'ObjectId', note: 'Ref: SupplierMaster' },
      { name: 'company_id', type: 'ObjectId', note: 'Ref: Company' },
      { name: 'zoho_vendor_id', type: 'String', note: 'Zoho contact_id' },
      { name: 'sync_status', type: 'String', note: "Enum: ['pending', 'processing', 'synced', 'failed', 'skipped']" },
      { name: 'last_outbound_sync_at', type: 'Date', note: 'Zoho modified timestamp to prevent echo loopbacks' },
    ],
    indexes: [
      '{ supplier_id: 1 } (unique)',
      '{ zoho_vendor_id: 1 } (unique, sparse)',
      '{ sync_status: 1, updated_at: 1 }'
    ],
    relations: [
      { to: 'SupplierMaster', type: '1-1 sidecar decoupling' }
    ],
    pos: [3.4, 3.9, -1.5],
  },
  {
    id: 'ZohoAppLock',
    name: 'ZohoAppLock',
    badge: 'Distributed Mutex Lease',
    ref: true,
    source: 'src/integrations/zoho/models/ZohoAppLock.model.js',
    purpose:
      'Distributed cross-instance lease coordinator for global tasks like bulk sync, preventing duplicate execution.',
    fields: [
      { name: '_id', type: 'String', note: "Lock name identifier, e.g. 'product_sync_all'" },
      { name: 'lock_owner', type: 'String', note: 'Correlation ID of active worker instance / pod' },
      { name: 'locked_at', type: 'Date', note: 'Timestamp lock was claimed' },
      { name: 'lock_expires_at', type: 'Date', note: 'TTL expiration timestamp' },
    ],
    indexes: [
      '{ lock_expires_at: 1 } (TTL index)'
    ],
    relations: [
      { to: 'ProductMaster', type: 'Global synchronization mutex' }
    ],
    pos: [-0.6, -3.6, 0],
  },
  {
    id: 'SupplierMaster',
    name: 'SupplierMaster',
    badge: 'Referenced Entity',
    ref: true,
    source: 'src/models/supplierMaster.model.js',
    purpose:
      'Referenced by products and vendor mappings. Holds legal compliance and FDA facility verification.',
    fields: [
      { name: '_id', type: 'ObjectId', note: 'Primary key' },
      { name: 'supplier_name', type: 'String', note: 'Official legal entity' },
      { name: 'fda_registration_no', type: 'String', note: 'FDA compliance certificate' },
      { name: 'status', type: 'Number', note: '1 = approved, 0 = pending' }
    ],
    indexes: ['{ supplier_name: 1 }'],
    relations: [
      { to: 'ProductMaster', type: '1-n catalog association' },
      { to: 'ZohoVendorMapping', type: '1-1 vendor correlation' }
    ],
    pos: [-3, 3, 0],
  }
];

export const EDGES = [
  { a: 'ProductMaster', b: 'SupplierMaster', t: 'n–1 via supplier_id' },
  { a: 'ZohoVendorMapping', b: 'SupplierMaster', t: '1–1 via supplier_id' },
  { a: 'ProductMaster', b: 'InventoryItem', t: '1–1 via Zoho inventory_id' },
  { a: 'InventoryAlert', b: 'InventoryItem', t: 'n–1 via inventory_item_id' },
  { a: 'SyncLog', b: 'ProductMaster', t: 'n–1 audit link via local_id' },
];

export const RESOURCES = [
  { id: 'admin', name: 'Admin Screens', endpoint: '/admin/*', desc: 'Master system controls, environment settings, audit telemetry, and FDA approvals.' },
  { id: 'zoho', name: 'Zoho Sync Engine', endpoint: '/product-master/products/sync-all-to-zoho', desc: 'Acquires distributed AppLock and triggers bulk product export to Zoho.' },
  { id: 'users', name: 'Users & Identities', endpoint: '/api/v1/rbac/identities/*', desc: 'Manage enterprise users, roles, password policies, and supplier registrations.' },
  { id: 'catalog', name: 'Product Catalogue', endpoint: '/product-master/products', desc: 'Read and mutate trade product catalogue, prices, and specifications.' },
  { id: 'rfq', name: 'RFQs & Quotes', endpoint: '/dashboard/rfq', desc: 'Request-for-Quote bid workflows, supplier negotiations, and quotation pipelines.' },
  { id: 'fda', name: 'FDA Registrations', endpoint: '/fda/registrations/:id/approve', desc: 'Upload, verify, and validate trade compliance & FDA import documents.' },
];

export const ROLES = [
  {
    key: 'admin',
    name: 'Admin',
    source: 'src/middlewares/roleAuth.middleware.js',
    desc: 'Unrestricted master access across all internal infrastructure, third-party integrations, and compliance overrides.',
    permissions: {
      admin: { allowed: true, note: 'Allowed: Access admin routes (/admin/*).' },
      zoho: { allowed: true, note: 'Allowed: Trigger bulk Zoho sync (POST /product-master/products/sync-all-to-zoho).' },
      users: { allowed: true, note: 'Allowed: Full CRUD over users, suppliers, and BOM audit trails.' },
      catalog: { allowed: true, note: 'Allowed: Full catalog access and individual sync triggers.' },
      rfq: { allowed: true, note: 'Allowed: Full oversight over buyer RFQs and pricing trees.' },
      fda: { allowed: true, note: 'Allowed: Formally approve or reject supplier FDA registrations.' },
    }
  },
  {
    key: 'internal_staff',
    name: 'Internal Staff',
    source: 'src/middlewares/roleAuth.middleware.js',
    desc: 'Internal logistics and inventory operations team handling day-to-day catalogue items and client quotes.',
    permissions: {
      admin: { allowed: false, note: '403 Forbidden: Staff cannot access admin approval screens.' },
      zoho: { allowed: false, note: '403 Forbidden: Staff cannot trigger global batch Zoho synchronization.' },
      users: { allowed: false, note: '403 Forbidden: Staff cannot manage platform users.' },
      catalog: { allowed: true, note: 'Allowed: Manage and ingest product catalogs.' },
      rfq: { allowed: true, note: 'Allowed: View and process RFQs and quotation workflows.' },
      fda: { allowed: false, note: '403 Forbidden: Compliance validation requires administrative clearance.' },
    }
  },
  {
    key: 'supplier',
    name: 'Supplier',
    source: 'src/middlewares/workflowGates.middleware.js',
    desc: 'External vendor identity scoped strictly to their own products, regulatory paperwork, and incoming buyer RFQs.',
    permissions: {
      admin: { allowed: false, note: '403 Forbidden: External vendors are denied access to /admin/* routes.' },
      zoho: { allowed: false, note: '403 Forbidden: Suppliers cannot trigger Zoho sync actions.' },
      users: { allowed: false, note: '403 Forbidden: Identity and user tables are strictly segregated.' },
      catalog: { allowed: true, note: 'Allowed (Scoped): View and edit own supplier catalog items.' },
      rfq: { allowed: true, note: 'Allowed (Scoped): Respond to RFQs addressed to their organization.' },
      fda: { allowed: true, note: 'Allowed (Write): Upload FDA registration documents and certificates.' },
    }
  },
  {
    key: 'external',
    name: 'Buyer (External)',
    source: 'src/middlewares/userAuth.middleware.js',
    desc: 'Client organization buyer browsing verified wholesale trade items and requesting custom price quotes.',
    permissions: {
      admin: { allowed: false, note: '403 Forbidden: Buyers cannot reach administrative configuration.' },
      zoho: { allowed: false, note: '403 Forbidden: Buyers cannot inspect or trigger internal integration pipelines.' },
      users: { allowed: false, note: '403 Forbidden: User management is locked from external consumers.' },
      catalog: { allowed: true, note: 'Allowed (Read-Only): Browse verified product catalog.' },
      rfq: { allowed: true, note: 'Allowed: Submit RFQ and quotation requests and track progress.' },
      fda: { allowed: false, note: '403 Forbidden: Supplier FDA verification is internal-only.' },
    }
  }
];

export const HARD_PARTS = [
  {
    title: 'Infinite Webhook Echo Loops & SKU Collisions',
    problem:
      'Zoho webhook echoed local changes back into Nova, causing infinite update feedback loops and SKU collisions.',
    solution:
      'Implemented safeUpdateBuilder comparing incoming fields against target product, added loop prevention tracking Zoho modified timestamps against last_outbound_sync_at, and enforced SKU collision rejection if an item is already linked to another Zoho ID.',
    source: 'src/integrations/zoho/webhooks/inventory.webhook.js, src/models/zohoVendorMapping.model.js'
  },
  {
    title: 'Concurrent Bulk Sync Race Hazards',
    problem:
      'Concurrent bulk sync requests across multiple horizontally scaled server instances caused race conditions and duplicate Zoho items.',
    solution:
      'Designed MongoDB-backed distributed AppLockManager with TTL leases for bulk endpoints and atomic findOneAndUpdate CAS lock management per ProductMaster document.',
    source: 'src/integrations/zoho/concurrency/appLock.manager.js, src/integrations/zoho/concurrency/mongoLock.manager.js'
  },
  {
    title: 'Upstream Item Deletions in Zoho (404 Zombie Loops)',
    problem:
      'External deletion of items in Zoho resulted in 404 errors during Nova outbound synchronization and zombie sync retry loops.',
    solution:
      'Added 404 recovery logic in product-sync.service.js that unlinks the stale inventory_id, resets status to not_synced, disables auto_export to prevent silent recreation, and keeps the product active in Nova until explicit manual re-link.',
    source: 'src/integrations/zoho/services/product-sync.service.js'
  }
];
