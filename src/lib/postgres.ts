import { neon } from "@neondatabase/serverless";
import type {
  DatabaseSchema,
  PlatformSettings,
  User,
  Referral,
  Withdrawal,
} from "@/lib/db";
import { hashPassword, isPasswordHashed } from "@/lib/security";

declare global {
  // eslint-disable-next-line no-var
  var __identifineNeonSql: ReturnType<typeof neon> | undefined;
  // eslint-disable-next-line no-var
  var __identifineSchemaReady: Promise<void> | undefined;
}

export function isPostgresConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

function getSql() {
  if (!global.__identifineNeonSql) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL environment variable is not set.");
    }
    global.__identifineNeonSql = neon(connectionString);
  }
  return global.__identifineNeonSql;
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS platform_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    company_name TEXT NOT NULL,
    company_tagline TEXT NOT NULL,
    company_whatsapp TEXT NOT NULL,
    company_email TEXT NOT NULL,
    company_bank_name TEXT NOT NULL,
    company_account_number TEXT NOT NULL,
    company_account_name TEXT NOT NULL,
    default_commission_rate DOUBLE PRECISION NOT NULL DEFAULT 7.5,
    min_withdrawal_amount DOUBLE PRECISION NOT NULL DEFAULT 20000,
    require_partner_approval BOOLEAN NOT NULL DEFAULT FALSE,
    currency_symbol TEXT NOT NULL DEFAULT '₦',
    currency_code TEXT NOT NULL DEFAULT 'NGN',
    service_packages JSONB NOT NULL DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT NOT NULL DEFAULT '',
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'AFFILIATE',
    referral_code TEXT NOT NULL UNIQUE,
    commission_rate DOUBLE PRECISION NOT NULL DEFAULT 7.5,
    partner_tier TEXT DEFAULT 'REFERRAL',
    approval_status TEXT DEFAULT 'APPROVED',
    profession TEXT DEFAULT '',
    organization TEXT DEFAULT '',
    location TEXT DEFAULT '',
    partner_type TEXT DEFAULT '',
    business_interests JSONB NOT NULL DEFAULT '[]'::jsonb,
    network_description TEXT DEFAULT '',
    bank_name TEXT NOT NULL DEFAULT '',
    account_number TEXT NOT NULL DEFAULT '',
    account_name TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS referrals (
    id TEXT PRIMARY KEY,
    affiliate_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    affiliate_name TEXT NOT NULL DEFAULT '',
    affiliate_code TEXT NOT NULL DEFAULT '',
    business_name TEXT NOT NULL DEFAULT '',
    contact_name TEXT NOT NULL DEFAULT '',
    contact_email TEXT NOT NULL DEFAULT '',
    contact_phone TEXT NOT NULL DEFAULT '',
    service_interested TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL DEFAULT 'REFERRAL_LINK',
    status TEXT NOT NULL DEFAULT 'WHATSAPP_INQUIRY',
    invoice_number TEXT,
    invoice_date TEXT,
    invoice_due_date TEXT,
    invoice_items JSONB NOT NULL DEFAULT '[]'::jsonb,
    invoice_total DOUBLE PRECISION NOT NULL DEFAULT 0,
    amount_paid DOUBLE PRECISION NOT NULL DEFAULT 0,
    applied_commission_rate DOUBLE PRECISION,
    product_category TEXT,
    expected_commission DOUBLE PRECISION NOT NULL DEFAULT 0,
    earned_commission DOUBLE PRECISION NOT NULL DEFAULT 0,
    payments JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS withdrawals (
    id TEXT PRIMARY KEY,
    affiliate_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    affiliate_name TEXT NOT NULL DEFAULT '',
    affiliate_email TEXT NOT NULL DEFAULT '',
    amount DOUBLE PRECISION NOT NULL DEFAULT 0,
    bank_name TEXT NOT NULL DEFAULT '',
    account_number TEXT NOT NULL DEFAULT '',
    account_name TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'PENDING',
    reference TEXT NOT NULL DEFAULT '',
    admin_note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    processed_at TIMESTAMPTZ
  )`,
  `CREATE TABLE IF NOT EXISTS password_reset_otps (
    email TEXT PRIMARY KEY,
    otp_hash TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS idx_users_email_lower ON users (LOWER(email))`,
  `CREATE INDEX IF NOT EXISTS idx_users_referral_code_lower ON users (LOWER(referral_code))`,
  `CREATE INDEX IF NOT EXISTS idx_referrals_affiliate_id ON referrals (affiliate_id)`,
  `CREATE INDEX IF NOT EXISTS idx_referrals_invoice_number ON referrals (LOWER(invoice_number))`,
  `CREATE INDEX IF NOT EXISTS idx_withdrawals_affiliate_id ON withdrawals (affiliate_id)`,
];

export async function ensureSchema(): Promise<void> {
  if (!global.__identifineSchemaReady) {
    global.__identifineSchemaReady = (async () => {
      const sql = getSql();
      await sql.transaction(SCHEMA_STATEMENTS.map((stmt) => sql.query(stmt)));
    })().catch((err) => {
      global.__identifineSchemaReady = undefined;
      throw err;
    });
  }
  return global.__identifineSchemaReady;
}

function mapRowToSettings(row: any): PlatformSettings {
  return {
    companyName: row.company_name,
    companyTagline: row.company_tagline,
    companyWhatsapp: row.company_whatsapp,
    companyEmail: row.company_email,
    companyBankName: row.company_bank_name,
    companyAccountNumber: row.company_account_number,
    companyAccountName: row.company_account_name,
    defaultCommissionRate: Number(row.default_commission_rate),
    minWithdrawalAmount: Number(row.min_withdrawal_amount),
    requirePartnerApproval: Boolean(row.require_partner_approval),
    currencySymbol: row.currency_symbol,
    currencyCode: row.currency_code,
    servicePackages: Array.isArray(row.service_packages) ? row.service_packages : [],
  };
}

function mapRowToUser(row: any): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone || "",
    password: row.password,
    role: row.role,
    referralCode: row.referral_code,
    commissionRate: Number(row.commission_rate),
    partnerTier: row.partner_tier || "REFERRAL",
    approvalStatus: row.approval_status || "APPROVED",
    profession: row.profession || "",
    organization: row.organization || "",
    location: row.location || "",
    partnerType: row.partner_type || "",
    businessInterests: Array.isArray(row.business_interests) ? row.business_interests : [],
    networkDescription: row.network_description || "",
    bankName: row.bank_name || "",
    accountNumber: row.account_number || "",
    accountName: row.account_name || "",
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  };
}

function mapRowToReferral(row: any): Referral {
  return {
    id: row.id,
    affiliateId: row.affiliate_id || "",
    affiliateName: row.affiliate_name || "",
    affiliateCode: row.affiliate_code || "",
    businessName: row.business_name || "",
    contactName: row.contact_name || "",
    contactEmail: row.contact_email || "",
    contactPhone: row.contact_phone || "",
    serviceInterested: row.service_interested || "",
    notes: row.notes || "",
    source: row.source || "REFERRAL_LINK",
    status: row.status || "WHATSAPP_INQUIRY",
    invoiceNumber: row.invoice_number || undefined,
    invoiceDate: row.invoice_date || undefined,
    invoiceDueDate: row.invoice_due_date || undefined,
    invoiceItems: Array.isArray(row.invoice_items) ? row.invoice_items : [],
    invoiceTotal: Number(row.invoice_total || 0),
    amountPaid: Number(row.amount_paid || 0),
    appliedCommissionRate:
      row.applied_commission_rate !== null && row.applied_commission_rate !== undefined
        ? Number(row.applied_commission_rate)
        : undefined,
    productCategory: row.product_category || undefined,
    expectedCommission: Number(row.expected_commission || 0),
    earnedCommission: Number(row.earned_commission || 0),
    payments: Array.isArray(row.payments) ? row.payments : [],
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
    updatedAt:
      row.updated_at instanceof Date
        ? row.updated_at.toISOString()
        : String(row.updated_at),
  };
}

function mapRowToWithdrawal(row: any): Withdrawal {
  return {
    id: row.id,
    affiliateId: row.affiliate_id || "",
    affiliateName: row.affiliate_name || "",
    affiliateEmail: row.affiliate_email || "",
    amount: Number(row.amount || 0),
    bankName: row.bank_name || "",
    accountNumber: row.account_number || "",
    accountName: row.account_name || "",
    status: row.status || "PENDING",
    reference: row.reference || "",
    adminNote: row.admin_note || undefined,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
    processedAt: row.processed_at
      ? row.processed_at instanceof Date
        ? row.processed_at.toISOString()
        : String(row.processed_at)
      : undefined,
  };
}

export async function loadDbFromPostgres(
  initialDb: DatabaseSchema
): Promise<DatabaseSchema> {
  await ensureSchema();
  const sql = getSql();

  const [settingsRows, usersRows, referralsRows, withdrawalsRows] =
    (await sql.transaction([
      sql.query("SELECT * FROM platform_settings WHERE id = 1"),
      sql.query("SELECT * FROM users ORDER BY created_at ASC"),
      sql.query("SELECT * FROM referrals ORDER BY created_at DESC"),
      sql.query("SELECT * FROM withdrawals ORDER BY created_at DESC"),
    ])) as [any[], any[], any[], any[]];

  // Seed fresh database once if platform_settings is empty
  if (settingsRows.length === 0) {
    const seeded: DatabaseSchema = {
      ...initialDb,
      users: initialDb.users.map((u) => ({
        ...u,
        password: isPasswordHashed(u.password) ? u.password : hashPassword(u.password),
      })),
    };
    await saveDbToPostgres(seeded);
    return seeded;
  }

  return {
    settings: mapRowToSettings(settingsRows[0]),
    users: usersRows.map(mapRowToUser),
    referrals: referralsRows.map(mapRowToReferral),
    withdrawals: withdrawalsRows.map(mapRowToWithdrawal),
  };
}

export async function saveDbToPostgres(data: DatabaseSchema): Promise<void> {
  await ensureSchema();
  const sql = getSql();
  const queries: ReturnType<typeof sql.query>[] = [];

  // 1. Upsert platform_settings
  const s = data.settings;
  queries.push(
    sql.query(
      `INSERT INTO platform_settings (
        id, company_name, company_tagline, company_whatsapp, company_email,
        company_bank_name, company_account_number, company_account_name,
        default_commission_rate, min_withdrawal_amount, require_partner_approval,
        currency_symbol, currency_code, service_packages, updated_at
      ) VALUES (
        1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13::jsonb, NOW()
      )
      ON CONFLICT (id) DO UPDATE SET
        company_name = EXCLUDED.company_name,
        company_tagline = EXCLUDED.company_tagline,
        company_whatsapp = EXCLUDED.company_whatsapp,
        company_email = EXCLUDED.company_email,
        company_bank_name = EXCLUDED.company_bank_name,
        company_account_number = EXCLUDED.company_account_number,
        company_account_name = EXCLUDED.company_account_name,
        default_commission_rate = EXCLUDED.default_commission_rate,
        min_withdrawal_amount = EXCLUDED.min_withdrawal_amount,
        require_partner_approval = EXCLUDED.require_partner_approval,
        currency_symbol = EXCLUDED.currency_symbol,
        currency_code = EXCLUDED.currency_code,
        service_packages = EXCLUDED.service_packages,
        updated_at = NOW()`,
      [
        s.companyName,
        s.companyTagline,
        s.companyWhatsapp,
        s.companyEmail,
        s.companyBankName,
        s.companyAccountNumber,
        s.companyAccountName,
        s.defaultCommissionRate,
        s.minWithdrawalAmount,
        Boolean(s.requirePartnerApproval),
        s.currencySymbol,
        s.currencyCode,
        JSON.stringify(s.servicePackages || []),
      ]
    )
  );

  // 2. Upsert users
  const userIds = data.users.map((u) => u.id);
  for (const u of data.users) {
    queries.push(
      sql.query(
        `INSERT INTO users (
          id, name, email, phone, password, role, referral_code, commission_rate,
          partner_tier, approval_status, profession, organization, location,
          partner_type, business_interests, network_description,
          bank_name, account_number, account_name, created_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8,
          $9, $10, $11, $12, $13,
          $14, $15::jsonb, $16,
          $17, $18, $19, $20
        )
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          email = EXCLUDED.email,
          phone = EXCLUDED.phone,
          password = EXCLUDED.password,
          role = EXCLUDED.role,
          referral_code = EXCLUDED.referral_code,
          commission_rate = EXCLUDED.commission_rate,
          partner_tier = EXCLUDED.partner_tier,
          approval_status = EXCLUDED.approval_status,
          profession = EXCLUDED.profession,
          organization = EXCLUDED.organization,
          location = EXCLUDED.location,
          partner_type = EXCLUDED.partner_type,
          business_interests = EXCLUDED.business_interests,
          network_description = EXCLUDED.network_description,
          bank_name = EXCLUDED.bank_name,
          account_number = EXCLUDED.account_number,
          account_name = EXCLUDED.account_name`,
        [
          u.id,
          u.name,
          u.email,
          u.phone || "",
          u.password,
          u.role,
          u.referralCode,
          u.commissionRate,
          u.partnerTier || "REFERRAL",
          u.approvalStatus || "APPROVED",
          u.profession || "",
          u.organization || "",
          u.location || "",
          u.partnerType || "",
          JSON.stringify(u.businessInterests || []),
          u.networkDescription || "",
          u.bankName || "",
          u.accountNumber || "",
          u.accountName || "",
          u.createdAt || new Date().toISOString(),
        ]
      )
    );
  }

  // 3. Upsert referrals
  const referralIds = data.referrals.map((r) => r.id);
  for (const r of data.referrals) {
    const validAffiliateId = userIds.includes(r.affiliateId) ? r.affiliateId : null;
    queries.push(
      sql.query(
        `INSERT INTO referrals (
          id, affiliate_id, affiliate_name, affiliate_code,
          business_name, contact_name, contact_email, contact_phone,
          service_interested, notes, source, status,
          invoice_number, invoice_date, invoice_due_date, invoice_items,
          invoice_total, amount_paid, applied_commission_rate, product_category,
          expected_commission, earned_commission, payments, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4,
          $5, $6, $7, $8,
          $9, $10, $11, $12,
          $13, $14, $15, $16::jsonb,
          $17, $18, $19, $20,
          $21, $22, $23::jsonb, $24, $25
        )
        ON CONFLICT (id) DO UPDATE SET
          affiliate_id = EXCLUDED.affiliate_id,
          affiliate_name = EXCLUDED.affiliate_name,
          affiliate_code = EXCLUDED.affiliate_code,
          business_name = EXCLUDED.business_name,
          contact_name = EXCLUDED.contact_name,
          contact_email = EXCLUDED.contact_email,
          contact_phone = EXCLUDED.contact_phone,
          service_interested = EXCLUDED.service_interested,
          notes = EXCLUDED.notes,
          source = EXCLUDED.source,
          status = EXCLUDED.status,
          invoice_number = EXCLUDED.invoice_number,
          invoice_date = EXCLUDED.invoice_date,
          invoice_due_date = EXCLUDED.invoice_due_date,
          invoice_items = EXCLUDED.invoice_items,
          invoice_total = EXCLUDED.invoice_total,
          amount_paid = EXCLUDED.amount_paid,
          applied_commission_rate = EXCLUDED.applied_commission_rate,
          product_category = EXCLUDED.product_category,
          expected_commission = EXCLUDED.expected_commission,
          earned_commission = EXCLUDED.earned_commission,
          payments = EXCLUDED.payments,
          updated_at = EXCLUDED.updated_at`,
        [
          r.id,
          validAffiliateId,
          r.affiliateName || "",
          r.affiliateCode || "",
          r.businessName || "",
          r.contactName || "",
          r.contactEmail || "",
          r.contactPhone || "",
          r.serviceInterested || "",
          r.notes || "",
          r.source || "REFERRAL_LINK",
          r.status || "WHATSAPP_INQUIRY",
          r.invoiceNumber || null,
          r.invoiceDate || null,
          r.invoiceDueDate || null,
          JSON.stringify(r.invoiceItems || []),
          r.invoiceTotal || 0,
          r.amountPaid || 0,
          r.appliedCommissionRate ?? null,
          r.productCategory || null,
          r.expectedCommission || 0,
          r.earnedCommission || 0,
          JSON.stringify(r.payments || []),
          r.createdAt || new Date().toISOString(),
          r.updatedAt || new Date().toISOString(),
        ]
      )
    );
  }

  // 4. Upsert withdrawals
  const withdrawalIds = data.withdrawals.map((w) => w.id);
  for (const w of data.withdrawals) {
    const validAffiliateId = userIds.includes(w.affiliateId) ? w.affiliateId : null;
    queries.push(
      sql.query(
        `INSERT INTO withdrawals (
          id, affiliate_id, affiliate_name, affiliate_email,
          amount, bank_name, account_number, account_name,
          status, reference, admin_note, created_at, processed_at
        ) VALUES (
          $1, $2, $3, $4,
          $5, $6, $7, $8,
          $9, $10, $11, $12, $13
        )
        ON CONFLICT (id) DO UPDATE SET
          affiliate_id = EXCLUDED.affiliate_id,
          affiliate_name = EXCLUDED.affiliate_name,
          affiliate_email = EXCLUDED.affiliate_email,
          amount = EXCLUDED.amount,
          bank_name = EXCLUDED.bank_name,
          account_number = EXCLUDED.account_number,
          account_name = EXCLUDED.account_name,
          status = EXCLUDED.status,
          reference = EXCLUDED.reference,
          admin_note = EXCLUDED.admin_note,
          processed_at = EXCLUDED.processed_at`,
        [
          w.id,
          validAffiliateId,
          w.affiliateName || "",
          w.affiliateEmail || "",
          w.amount || 0,
          w.bankName || "",
          w.accountNumber || "",
          w.accountName || "",
          w.status || "PENDING",
          w.reference || "",
          w.adminNote || null,
          w.createdAt || new Date().toISOString(),
          w.processedAt || null,
        ]
      )
    );
  }

  // 5. Prune deleted rows
  if (withdrawalIds.length > 0) {
    queries.push(
      sql.query("DELETE FROM withdrawals WHERE NOT (id = ANY($1::text[]))", [withdrawalIds])
    );
  } else {
    queries.push(sql.query("DELETE FROM withdrawals"));
  }

  if (referralIds.length > 0) {
    queries.push(
      sql.query("DELETE FROM referrals WHERE NOT (id = ANY($1::text[]))", [referralIds])
    );
  } else {
    queries.push(sql.query("DELETE FROM referrals"));
  }

  if (userIds.length > 0) {
    queries.push(
      sql.query("DELETE FROM users WHERE NOT (id = ANY($1::text[]))", [userIds])
    );
  } else {
    queries.push(sql.query("DELETE FROM users"));
  }

  // Execute everything in a single atomic HTTPS transaction over port 443!
  await sql.transaction(queries);
}

// =========================================================================
// PASSWORD RESET OTP STORAGE (POSTGRES + IN-MEMORY FALLBACK)
// =========================================================================
export interface PasswordResetOtpRecord {
  email: string;
  otpHash: string;
  expiresAt: string;
  attempts: number;
}

const memoryOtpStore = new Map<string, PasswordResetOtpRecord>();

export async function savePasswordResetOtp(
  email: string,
  otpHash: string,
  expiresAtIso: string
): Promise<void> {
  const normalized = email.trim().toLowerCase();
  if (!isPostgresConfigured()) {
    memoryOtpStore.set(normalized, {
      email: normalized,
      otpHash,
      expiresAt: expiresAtIso,
      attempts: 0,
    });
    return;
  }
  await ensureSchema();
  const sql = getSql();
  await sql.query(
    `INSERT INTO password_reset_otps (email, otp_hash, expires_at, attempts, created_at)
     VALUES ($1, $2, $3, 0, NOW())
     ON CONFLICT (email) DO UPDATE SET
       otp_hash = EXCLUDED.otp_hash,
       expires_at = EXCLUDED.expires_at,
       attempts = 0,
       created_at = NOW()`,
    [normalized, otpHash, expiresAtIso]
  );
}

export async function getPasswordResetOtp(
  email: string
): Promise<PasswordResetOtpRecord | null> {
  const normalized = email.trim().toLowerCase();
  if (!isPostgresConfigured()) {
    return memoryOtpStore.get(normalized) || null;
  }
  await ensureSchema();
  const sql = getSql();
  const rows = (await sql.query(
    `SELECT email, otp_hash, expires_at, attempts FROM password_reset_otps WHERE email = $1`,
    [normalized]
  )) as any[];
  if (!rows || rows.length === 0) return null;
  const row = rows[0];
  return {
    email: row.email,
    otpHash: row.otp_hash,
    expiresAt:
      row.expires_at instanceof Date
        ? row.expires_at.toISOString()
        : String(row.expires_at),
    attempts: Number(row.attempts || 0),
  };
}

export async function incrementOtpAttempts(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  if (!isPostgresConfigured()) {
    const rec = memoryOtpStore.get(normalized);
    if (rec) rec.attempts += 1;
    return;
  }
  await ensureSchema();
  const sql = getSql();
  await sql.query(
    `UPDATE password_reset_otps SET attempts = attempts + 1 WHERE email = $1`,
    [normalized]
  );
}

export async function deletePasswordResetOtp(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  if (!isPostgresConfigured()) {
    memoryOtpStore.delete(normalized);
    return;
  }
  await ensureSchema();
  const sql = getSql();
  await sql.query(`DELETE FROM password_reset_otps WHERE email = $1`, [normalized]);
}
