/**
 * One-time migration script: creates normalized PostgreSQL tables in Neon
 * and migrates existing data/xtrefliate-db.json (hashing any plain-text passwords).
 *
 * Usage: node scripts/migrate-json-to-pg.js
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { Pool } = require("pg");

// Load .env.local or .env if DATABASE_URL isn't already in process.env
function loadEnvFile(filename) {
  const full = path.resolve(filename);
  if (!fs.existsSync(full)) return;
  const lines = fs.readFileSync(full, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

if (!process.env.DATABASE_URL) {
  console.error("ERROR: DATABASE_URL is not set in .env.local or environment.");
  process.exit(1);
}

function hashPassword(plain) {
  if (typeof plain === "string" && plain.startsWith("scrypt$")) return plain;
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(String(plain || "password123"), salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS platform_settings (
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
);

CREATE TABLE IF NOT EXISTS users (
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
);

CREATE TABLE IF NOT EXISTS referrals (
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
);

CREATE TABLE IF NOT EXISTS withdrawals (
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
);

CREATE INDEX IF NOT EXISTS idx_users_email_lower ON users (LOWER(email));
CREATE INDEX IF NOT EXISTS idx_users_referral_code_lower ON users (LOWER(referral_code));
CREATE INDEX IF NOT EXISTS idx_referrals_affiliate_id ON referrals (affiliate_id);
CREATE INDEX IF NOT EXISTS idx_referrals_invoice_number ON referrals (LOWER(invoice_number));
CREATE INDEX IF NOT EXISTS idx_withdrawals_affiliate_id ON withdrawals (affiliate_id);
`;

async function main() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });

  const client = await pool.connect();
  try {
    console.log("1. Creating PostgreSQL schema in Neon...");
    await client.query(SCHEMA_SQL);

    const jsonPath = path.resolve("data/xtrefliate-db.json");
    if (!fs.existsSync(jsonPath)) {
      console.log("No local data/xtrefliate-db.json found. Schema is ready!");
      return;
    }

    const raw = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
    const s = raw.settings;
    const users = raw.users || [];
    const referrals = raw.referrals || [];
    const withdrawals = raw.withdrawals || [];
    const userIds = new Set(users.map((u) => u.id));

    await client.query("BEGIN");

    if (s) {
      await client.query(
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
          s.companyName || "IDENTIFINE",
          s.companyTagline || "",
          s.companyWhatsapp || "2349030001851",
          s.companyEmail || "billing@identifine.com",
          s.companyBankName || "",
          s.companyAccountNumber || "",
          s.companyAccountName || "",
          Number(s.defaultCommissionRate ?? 7.5),
          Number(s.minWithdrawalAmount ?? 20000),
          Boolean(s.requirePartnerApproval),
          s.currencySymbol || "₦",
          s.currencyCode || "NGN",
          JSON.stringify(s.servicePackages || []),
        ]
      );
    }

    for (const u of users) {
      await client.query(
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
        ON CONFLICT (id) DO NOTHING`,
        [
          u.id,
          u.name,
          u.email.toLowerCase(),
          u.phone || "",
          hashPassword(u.password),
          u.role || "AFFILIATE",
          u.referralCode,
          Number(u.commissionRate ?? 7.5),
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
      );
    }

    for (const r of referrals) {
      await client.query(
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
        ON CONFLICT (id) DO NOTHING`,
        [
          r.id,
          userIds.has(r.affiliateId) ? r.affiliateId : null,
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
          Number(r.invoiceTotal || 0),
          Number(r.amountPaid || 0),
          r.appliedCommissionRate ?? null,
          r.productCategory || null,
          Number(r.expectedCommission || 0),
          Number(r.earnedCommission || 0),
          JSON.stringify(r.payments || []),
          r.createdAt || new Date().toISOString(),
          r.updatedAt || new Date().toISOString(),
        ]
      );
    }

    for (const w of withdrawals) {
      await client.query(
        `INSERT INTO withdrawals (
          id, affiliate_id, affiliate_name, affiliate_email,
          amount, bank_name, account_number, account_name,
          status, reference, admin_note, created_at, processed_at
        ) VALUES (
          $1, $2, $3, $4,
          $5, $6, $7, $8,
          $9, $10, $11, $12, $13
        )
        ON CONFLICT (id) DO NOTHING`,
        [
          w.id,
          userIds.has(w.affiliateId) ? w.affiliateId : null,
          w.affiliateName || "",
          w.affiliateEmail || "",
          Number(w.amount || 0),
          w.bankName || "",
          w.accountNumber || "",
          w.accountName || "",
          w.status || "PENDING",
          w.reference || "",
          w.adminNote || null,
          w.createdAt || new Date().toISOString(),
          w.processedAt || null,
        ]
      );
    }

    await client.query("COMMIT");

    const counts = await client.query(`
      SELECT
        (SELECT COUNT(*) FROM platform_settings) AS settings,
        (SELECT COUNT(*) FROM users) AS users,
        (SELECT COUNT(*) FROM referrals) AS referrals,
        (SELECT COUNT(*) FROM withdrawals) AS withdrawals
    `);
    console.log("2. Migration complete! Neon PostgreSQL row counts:", counts.rows[0]);
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("Migration failed:", err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

main();
