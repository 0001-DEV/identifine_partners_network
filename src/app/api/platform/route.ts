import { NextRequest, NextResponse } from "next/server";
import {
  getDb,
  saveDb,
  resetDb,
  getAffiliateWalletSummary,
  Referral,
  User,
  Withdrawal,
  InvoiceItem,
} from "@/lib/db";

export async function GET(req: NextRequest) {
  const db = getDb();
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");
  const referralCode = searchParams.get("referralCode");
  const invoiceNumber = searchParams.get("invoiceNumber");

  if (invoiceNumber) {
    const referral = db.referrals.find(
      (r) => r.invoiceNumber?.toLowerCase() === invoiceNumber.toLowerCase()
    );
    return NextResponse.json({
      referral: referral || null,
      settings: db.settings,
    });
  }

  if (referralCode) {
    const affiliate = db.users.find(
      (u) => u.referralCode.toLowerCase() === referralCode.toLowerCase()
    );
    return NextResponse.json({
      affiliate: affiliate
        ? {
            id: affiliate.id,
            name: affiliate.name,
            referralCode: affiliate.referralCode,
          }
        : null,
      settings: db.settings,
    });
  }

  if (userId) {
    const user = db.users.find((u) => u.id === userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    const summary = getAffiliateWalletSummary(db, user.id);
    const referrals = db.referrals.filter((r) => r.affiliateId === user.id);
    const withdrawals = db.withdrawals.filter((w) => w.affiliateId === user.id);
    return NextResponse.json({
      user,
      summary,
      referrals,
      withdrawals,
      settings: db.settings,
    });
  }

  // Return full state with summaries for all affiliates
  const affiliatesWithSummary = db.users
    .filter((u) => u.role === "AFFILIATE")
    .map((u) => ({
      ...u,
      summary: getAffiliateWalletSummary(db, u.id),
    }));

  return NextResponse.json({
    settings: db.settings,
    users: db.users,
    affiliatesWithSummary,
    referrals: db.referrals,
    withdrawals: db.withdrawals,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action } = body;
    const db = getDb();

    // 1. REGISTER NEW AFFILIATE ACCOUNT
    if (action === "REGISTER_AFFILIATE") {
      const { name, email, phone, password, bankName, accountNumber, accountName } = body;
      if (!name || !email) {
        return NextResponse.json(
          { error: "Name and Email are required." },
          { status: 400 }
        );
      }

      const existing = db.users.find(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase()
      );
      if (existing) {
        return NextResponse.json(
          { error: "An account with this email already exists. Please sign in." },
          { status: 400 }
        );
      }

      const cleanBase = name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "")
        .slice(0, 8) || "partner";
      const randomNum = Math.floor(100 + Math.random() * 900);
      const referralCode = `${cleanBase}-${randomNum}`;

      const newUser: User = {
        id: `usr_${Date.now()}`,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone?.trim() || "",
        password: password || "password123",
        role: "AFFILIATE",
        referralCode,
        commissionRate: db.settings.defaultCommissionRate,
        partnerTier: "REFERRAL",
        approvalStatus: db.settings.requirePartnerApproval ? "PENDING" : "APPROVED",
        profession: body.profession?.trim() || "",
        organization: body.organization?.trim() || "",
        location: body.location?.trim() || "",
        partnerType: body.partnerType?.trim() || "",
        businessInterests: Array.isArray(body.businessInterests)
          ? body.businessInterests.map((item: unknown) => String(item))
          : [],
        networkDescription: body.networkDescription?.trim() || "",
        bankName: bankName?.trim() || "",
        accountNumber: accountNumber?.trim() || "",
        accountName: accountName?.trim() || name.trim().toUpperCase(),
        createdAt: new Date().toISOString(),
      };

      db.users.push(newUser);
      saveDb(db);

      return NextResponse.json({
        user: newUser,
        pendingApproval: Boolean(db.settings.requirePartnerApproval),
        summary: getAffiliateWalletSummary(db, newUser.id),
      });
    }

    // 2. LOGIN ACCOUNT
    if (action === "LOGIN") {
      const { email, password } = body;
      const user = db.users.find(
        (u) => u.email.toLowerCase() === (email || "").trim().toLowerCase()
      );
      if (!user) {
        return NextResponse.json(
          { error: "No account found with that email address." },
          { status: 401 }
        );
      }
      if (password && user.password !== password) {
        return NextResponse.json(
          { error: "Invalid password. (Demo accounts use password123)" },
          { status: 401 }
        );
      }
      if (user.role !== "ADMIN" && user.approvalStatus === "PENDING") {
        return NextResponse.json(
          {
            error:
              "Your partner application is currently under review. You will be able to access your dashboard as soon as our team approves your account.",
          },
          { status: 403 }
        );
      }
      if (user.role !== "ADMIN" && user.approvalStatus === "SUSPENDED") {
        return NextResponse.json(
          {
            error:
              "Your partner account is currently suspended. Please contact Identifine Support on WhatsApp for assistance.",
          },
          { status: 403 }
        );
      }
      return NextResponse.json({
        user,
        summary: getAffiliateWalletSummary(db, user.id),
      });
    }

    // 2B. SELF-SERVICE FORGOT PASSWORD RESET (EMAIL + PHONE VERIFICATION)
    if (action === "RESET_PASSWORD_SELF") {
      const { email, phone, newPassword } = body;
      if (!email || !phone || !newPassword) {
        return NextResponse.json(
          { error: "Email, registered phone number, and a new password are required." },
          { status: 400 }
        );
      }
      if (String(newPassword).trim().length < 4) {
        return NextResponse.json(
          { error: "New password must be at least 4 characters long." },
          { status: 400 }
        );
      }
      const user = db.users.find(
        (u) => u.email.toLowerCase() === String(email).trim().toLowerCase()
      );
      if (!user) {
        return NextResponse.json(
          { error: "No partner account matches that email address." },
          { status: 404 }
        );
      }
      const normalizePhone = (val: string) => {
        const digits = val.replace(/\D/g, "");
        if (digits.startsWith("234") && digits.length >= 13) {
          return digits.slice(3);
        }
        if (digits.startsWith("0") && digits.length >= 11) {
          return digits.slice(1);
        }
        return digits;
      };
      const storedPhone = normalizePhone(user.phone || "");
      const providedPhone = normalizePhone(String(phone || ""));
      if (!storedPhone || storedPhone !== providedPhone) {
        return NextResponse.json(
          {
            error:
              "Phone number does not match our records for this email. Contact Identifine Support on WhatsApp for assistance.",
          },
          { status: 401 }
        );
      }
      user.password = String(newPassword).trim();
      saveDb(db);
      return NextResponse.json({
        success: true,
        message: "Password updated successfully. You can now sign in.",
      });
    }

    // 2C. ADMIN RESET PARTNER PASSWORD
    if (action === "ADMIN_RESET_PASSWORD") {
      const { userId, newPassword } = body;
      if (!userId || !newPassword || String(newPassword).trim().length < 4) {
        return NextResponse.json(
          { error: "Valid userId and a password of at least 4 characters are required." },
          { status: 400 }
        );
      }
      const user = db.users.find((u) => u.id === userId);
      if (!user) {
        return NextResponse.json({ error: "Partner not found." }, { status: 404 });
      }
      user.password = String(newPassword).trim();
      saveDb(db);
      return NextResponse.json({ success: true, user });
    }

    // 2D. ADMIN DELETE PARTNER ACCOUNT
    if (action === "DELETE_PARTNER") {
      const { userId } = body;
      const idx = db.users.findIndex((u) => u.id === userId && u.role !== "ADMIN");
      if (idx === -1) {
        return NextResponse.json(
          { error: "Partner not found or cannot delete admin." },
          { status: 404 }
        );
      }
      db.users.splice(idx, 1);
      saveDb(db);
      return NextResponse.json({ success: true });
    }

    // 3. UPDATE AFFILIATE BANK ACCOUNT DETAILS
    if (action === "UPDATE_BANK_DETAILS") {
      const { userId, bankName, accountNumber, accountName } = body;
      const user = db.users.find((u) => u.id === userId);
      if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }
      user.bankName = (bankName || "").trim();
      user.accountNumber = (accountNumber || "").trim();
      user.accountName = (accountName || "").trim().toUpperCase();
      saveDb(db);
      return NextResponse.json({ user });
    }

    // 4. CREATE REFERRAL (EITHER FROM PUBLIC REFERRAL LINK /r/[code], PORTAL, OR AFFILIATE DASHBOARD)
    if (action === "CREATE_REFERRAL" || action === "SUBMIT_REFERRAL_CODE") {
      const {
        affiliateCode,
        referralCode,
        affiliateId,
        businessName,
        contactName,
        contactEmail,
        contactPhone,
        serviceInterested,
        notes,
        source,
      } = body;

      const codeToMatch = (affiliateCode || referralCode || "").trim().toLowerCase();

      const affiliate = db.users.find(
        (u) =>
          (affiliateId && u.id === affiliateId) ||
          (codeToMatch && u.referralCode.toLowerCase() === codeToMatch)
      );

      if (!affiliate) {
        return NextResponse.json(
          { error: "Invalid or deactivated partner code. Please check the code and try again." },
          { status: 404 }
        );
      }

      if (affiliate.approvalStatus === "SUSPENDED" || affiliate.approvalStatus === "PENDING") {
        return NextResponse.json(
          {
            error:
              "This partner account is currently paused from accepting referrals. Please contact Identifine Support.",
          },
          { status: 403 }
        );
      }

      const targetAffiliate = affiliate;

      if (!businessName) {
        return NextResponse.json(
          { error: "Name or Business Name is required." },
          { status: 400 }
        );
      }

      // First-Introducer Attribution Lock (90-Day Protection against duplicate partner claims)
      const normalizedBiz = businessName.trim().toLowerCase();
      const normalizedPhone = (contactPhone || "").replace(/\D/g, "");
      const normalizedEmail = (contactEmail || "").trim().toLowerCase();
      const ninetyDaysMs = 90 * 24 * 60 * 60 * 1000;
      const existingAttribution = db.referrals.find((r) => {
        if (r.status === "CANCELLED") return false;
        const ageMs = Date.now() - new Date(r.createdAt).getTime();
        if (ageMs > ninetyDaysMs) return false;
        const sameBiz = r.businessName.trim().toLowerCase() === normalizedBiz;
        const existingPhone = (r.contactPhone || "").replace(/\D/g, "");
        const samePhone =
          normalizedPhone.length >= 8 &&
          existingPhone.length >= 8 &&
          existingPhone === normalizedPhone;
        const existingEmail = (r.contactEmail || "").trim().toLowerCase();
        const sameEmail =
          normalizedEmail.length > 3 &&
          existingEmail.length > 3 &&
          existingEmail === normalizedEmail;
        return (sameBiz || samePhone || sameEmail) && r.affiliateId !== targetAffiliate.id;
      });

      if (existingAttribution) {
        return NextResponse.json(
          {
            error: `Attribution Protected: "${existingAttribution.businessName}" was already introduced by another partner within the 90-day attribution window.`,
          },
          { status: 409 }
        );
      }

      const newReferral: Referral = {
        id: `ref_${Date.now()}`,
        affiliateId: targetAffiliate.id,
        affiliateName: targetAffiliate.name,
        affiliateCode: codeToMatch.toUpperCase() || targetAffiliate.referralCode,
        businessName: businessName.trim(),
        contactName: (contactName || businessName).trim(),
        contactEmail: (contactEmail || "").trim(),
        contactPhone: (contactPhone || "Via WhatsApp Chat").trim(),
        serviceInterested:
          serviceInterested || "Custom B2B Order / Bespoke Solution",
        notes: (notes || "").trim(),
        source: source === "DASHBOARD_LEAD" ? "DASHBOARD_LEAD" : "REFERRAL_LINK",
        status: "WHATSAPP_INQUIRY",
        invoiceItems: [],
        invoiceTotal: 0,
        amountPaid: 0,
        expectedCommission: 0,
        earnedCommission: 0,
        payments: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      db.referrals.unshift(newReferral);
      saveDb(db);

      return NextResponse.json({
        referral: newReferral,
        settings: db.settings,
      });
    }

    // 5. ADMIN: GENERATE OR UPDATE OFFICIAL CLIENT INVOICE
    if (action === "GENERATE_INVOICE") {
      const {
        referralId,
        items,
        invoiceDueDate,
        notes,
        appliedCommissionRate,
        productCategory,
      } = body as {
        referralId: string;
        items: InvoiceItem[];
        invoiceDueDate?: string;
        notes?: string;
        appliedCommissionRate?: number;
        productCategory?: "STANDARD" | "PREMIUM" | "HIGH_MARGIN" | "CUSTOM";
      };

      const referral = db.referrals.find((r) => r.id === referralId);
      if (!referral) {
        return NextResponse.json({ error: "Referral not found" }, { status: 404 });
      }

      const affiliate = db.users.find((u) => u.id === referral.affiliateId);
      const commissionRate =
        appliedCommissionRate !== undefined && Number(appliedCommissionRate) >= 0
          ? Number(appliedCommissionRate)
          : affiliate?.commissionRate ?? db.settings.defaultCommissionRate;

      const validItems = (items || []).filter(
        (it) => it.description && Number(it.unitPrice) > 0
      );
      if (validItems.length === 0) {
        return NextResponse.json(
          { error: "Please add at least one invoice line item with a price." },
          { status: 400 }
        );
      }

      const invoiceTotal = validItems.reduce(
        (sum, it) => sum + Number(it.quantity || 1) * Number(it.unitPrice),
        0
      );

      if (!referral.invoiceNumber) {
        const count = db.referrals.filter((r) => Boolean(r.invoiceNumber)).length + 101;
        referral.invoiceNumber = `INV-2026-0${count}`;
      }

      const today = new Date().toISOString().split("T")[0];
      const defaultDue = new Date(Date.now() + 7 * 86400000)
        .toISOString()
        .split("T")[0];

      referral.invoiceDate = referral.invoiceDate || today;
      referral.invoiceDueDate = invoiceDueDate || defaultDue;
      referral.invoiceItems = validItems.map((it) => ({
        description: it.description,
        quantity: Number(it.quantity || 1),
        unitPrice: Number(it.unitPrice),
        productCategory: it.productCategory || productCategory || "PREMIUM",
        commissionRate:
          it.commissionRate !== undefined && Number(it.commissionRate) >= 0
            ? Number(it.commissionRate)
            : commissionRate,
      }));
      referral.invoiceTotal = invoiceTotal;

      // Compute exact per-item commission sum when multiple materials/tiers are on one invoice
      const expectedCommission = referral.invoiceItems.reduce((sum, it) => {
        const lineTotal = it.quantity * it.unitPrice;
        const rate = it.commissionRate ?? commissionRate;
        return sum + Math.round((lineTotal * rate) / 100);
      }, 0);

      const effectiveRate =
        invoiceTotal > 0
          ? Number(((expectedCommission / invoiceTotal) * 100).toFixed(2))
          : commissionRate;

      referral.appliedCommissionRate = effectiveRate;
      if (productCategory) {
        referral.productCategory = productCategory;
      } else if (referral.invoiceItems[0]?.productCategory) {
        referral.productCategory = referral.invoiceItems[0].productCategory;
      }
      referral.expectedCommission = expectedCommission;
      if (notes) {
        referral.notes = notes;
      }

      if (referral.amountPaid >= invoiceTotal && invoiceTotal > 0) {
        referral.status = "PAID_CUSTOMER";
      } else if (referral.amountPaid > 0) {
        referral.status = "PARTIALLY_PAID";
      } else {
        referral.status = "INVOICE_ISSUED";
      }

      referral.updatedAt = new Date().toISOString();
      saveDb(db);

      return NextResponse.json({ referral });
    }

    // 6. RECORD CLIENT INVOICE PAYMENT (ADMIN OR CLIENT ON INVOICE PAGE)
    if (action === "RECORD_INVOICE_PAYMENT") {
      const { referralId, invoiceNumber, amount, method, reference, note } = body;
      const referral = db.referrals.find(
        (r) =>
          (referralId && r.id === referralId) ||
          (invoiceNumber &&
            r.invoiceNumber?.toLowerCase() === invoiceNumber.toLowerCase())
      );

      if (!referral) {
        return NextResponse.json(
          { error: "Referral / Invoice not found" },
          { status: 404 }
        );
      }

      const payAmount = Number(amount);
      if (!payAmount || payAmount <= 0) {
        return NextResponse.json(
          { error: "Payment amount must be greater than zero." },
          { status: 400 }
        );
      }

      const affiliate = db.users.find((u) => u.id === referral.affiliateId);
      const commissionRate =
        referral.appliedCommissionRate ??
        affiliate?.commissionRate ??
        db.settings.defaultCommissionRate;

      // If no invoice existed yet, create one automatically for this payment amount
      if (!referral.invoiceNumber || referral.invoiceTotal <= 0) {
        const count = db.referrals.filter((r) => Boolean(r.invoiceNumber)).length + 101;
        referral.invoiceNumber = `INV-2026-0${count}`;
        referral.invoiceDate = new Date().toISOString().split("T")[0];
        referral.invoiceDueDate = referral.invoiceDate;
        referral.invoiceItems = [
          {
            description: referral.serviceInterested || "Identifine Corporate Order",
            quantity: 1,
            unitPrice: payAmount,
          },
        ];
        referral.invoiceTotal = payAmount;
        referral.expectedCommission = Math.round(
          (payAmount * commissionRate) / 100
        );
      }

      const commissionForThisPayment = Math.round(
        (payAmount * commissionRate) / 100
      );

      referral.amountPaid = (referral.amountPaid || 0) + payAmount;
      referral.earnedCommission =
        (referral.earnedCommission || 0) + commissionForThisPayment;

      if (referral.amountPaid >= referral.invoiceTotal) {
        referral.status = "PAID_CUSTOMER";
      } else {
        referral.status = "PARTIALLY_PAID";
      }

      referral.payments.unshift({
        id: `pay_${Date.now()}`,
        amount: payAmount,
        commissionCredited: commissionForThisPayment,
        date: new Date().toISOString(),
        method: method || "Bank Transfer (WhatsApp Proof Verified)",
        reference:
          reference ||
          `TRX-${Math.floor(100000 + Math.random() * 900000)}`,
        note: note || "Verified client invoice payment.",
      });

      referral.updatedAt = new Date().toISOString();
      saveDb(db);

      return NextResponse.json({
        referral,
        affiliateSummary: getAffiliateWalletSummary(db, referral.affiliateId),
      });
    }

    // 7. AFFILIATE REQUESTS BANK WITHDRAWAL (THRESHOLD GATED)
    if (action === "REQUEST_WITHDRAWAL") {
      const { userId, amount, bankName, accountNumber, accountName } = body;
      const user = db.users.find((u) => u.id === userId);
      if (!user) {
        return NextResponse.json({ error: "Affiliate not found" }, { status: 404 });
      }

      if (bankName) user.bankName = bankName.trim();
      if (accountNumber) user.accountNumber = accountNumber.trim();
      if (accountName) user.accountName = accountName.trim().toUpperCase();

      if (!user.bankName || !user.accountNumber || !user.accountName) {
        return NextResponse.json(
          { error: "Please provide complete Bank Name, Account Number, and Account Name." },
          { status: 400 }
        );
      }

      const summary = getAffiliateWalletSummary(db, user.id);

      // STRICT SERVER-SIDE THRESHOLD CHECK
      if (summary.availableBalance < db.settings.minWithdrawalAmount) {
        return NextResponse.json(
          {
            error: `Withdrawal locked! Your available balance (${db.settings.currencySymbol}${summary.availableBalance.toLocaleString()}) has not reached the minimum withdrawal threshold of ${db.settings.currencySymbol}${db.settings.minWithdrawalAmount.toLocaleString()}.`,
          },
          { status: 403 }
        );
      }

      const withdrawAmount = Number(amount);
      if (
        !withdrawAmount ||
        withdrawAmount < db.settings.minWithdrawalAmount ||
        withdrawAmount > summary.availableBalance
      ) {
        return NextResponse.json(
          {
            error: `Withdrawal amount must be between ${db.settings.currencySymbol}${db.settings.minWithdrawalAmount.toLocaleString()} and your available balance (${db.settings.currencySymbol}${summary.availableBalance.toLocaleString()}).`,
          },
          { status: 400 }
        );
      }

      const newWithdrawal: Withdrawal = {
        id: `wd_${Date.now()}`,
        affiliateId: user.id,
        affiliateName: user.name,
        affiliateEmail: user.email,
        amount: withdrawAmount,
        bankName: user.bankName,
        accountNumber: user.accountNumber,
        accountName: user.accountName,
        status: "PENDING",
        reference: `WD-XTR-${Math.floor(100000 + Math.random() * 900000)}`,
        createdAt: new Date().toISOString(),
      };

      db.withdrawals.unshift(newWithdrawal);
      saveDb(db);

      return NextResponse.json({
        withdrawal: newWithdrawal,
        summary: getAffiliateWalletSummary(db, user.id),
      });
    }

    // 8. ADMIN: APPROVE OR REJECT AFFILIATE WITHDRAWAL
    if (action === "PROCESS_WITHDRAWAL") {
      const { withdrawalId, status, adminNote } = body;
      const withdrawal = db.withdrawals.find((w) => w.id === withdrawalId);
      if (!withdrawal) {
        return NextResponse.json(
          { error: "Withdrawal request not found" },
          { status: 404 }
        );
      }

      withdrawal.status = status === "REJECTED" ? "REJECTED" : "APPROVED_PAID";
      withdrawal.adminNote = adminNote || (status === "REJECTED" ? "Rejected by Admin" : "Transferred to Affiliate Bank Account");
      withdrawal.processedAt = new Date().toISOString();

      saveDb(db);
      return NextResponse.json({ withdrawal });
    }

    // 9. ADMIN: UPDATE PLATFORM SETTINGS (COMMISSION %, MIN THRESHOLD, WHATSAPP, CURRENCY)
    if (action === "UPDATE_SETTINGS") {
      const {
        defaultCommissionRate,
        minWithdrawalAmount,
        currencySymbol,
        currencyCode,
        companyWhatsapp,
        companyEmail,
        companyBankName,
        companyAccountNumber,
        companyAccountName,
        requirePartnerApproval,
      } = body;

      if (requirePartnerApproval !== undefined) {
        db.settings.requirePartnerApproval = Boolean(requirePartnerApproval);
      }

      if (defaultCommissionRate !== undefined) {
        const rate = Number(defaultCommissionRate);
        db.settings.defaultCommissionRate = rate;
        // Update all affiliates to the fixed rate
        db.users.forEach((u) => {
          if (u.role === "AFFILIATE") u.commissionRate = rate;
        });
      }
      if (minWithdrawalAmount !== undefined) {
        db.settings.minWithdrawalAmount = Number(minWithdrawalAmount);
      }
      if (currencySymbol !== undefined) {
        db.settings.currencySymbol = currencySymbol;
      }
      if (currencyCode !== undefined) {
        db.settings.currencyCode = currencyCode;
      }
      if (companyWhatsapp !== undefined) {
        db.settings.companyWhatsapp = companyWhatsapp;
      }
      if (companyEmail !== undefined) {
        db.settings.companyEmail = companyEmail;
      }
      if (companyBankName !== undefined) {
        db.settings.companyBankName = companyBankName;
      }
      if (companyAccountNumber !== undefined) {
        db.settings.companyAccountNumber = companyAccountNumber;
      }
      if (companyAccountName !== undefined) {
        db.settings.companyAccountName = companyAccountName;
      }

      saveDb(db);
      return NextResponse.json({ settings: db.settings });
    }

    // 10. ADMIN: UPDATE PARTNER TIER & APPROVAL STATUS
    if (action === "UPDATE_PARTNER") {
      const { userId, partnerTier, approvalStatus, commissionRate } = body;
      const user = db.users.find((u) => u.id === userId);
      if (!user) {
        return NextResponse.json({ error: "Partner not found" }, { status: 404 });
      }
      if (partnerTier) user.partnerTier = partnerTier;
      if (approvalStatus) user.approvalStatus = approvalStatus;
      if (commissionRate !== undefined) user.commissionRate = Number(commissionRate);
      saveDb(db);
      return NextResponse.json({ user });
    }

    // 11. ADMIN: CANCEL / REFUND REFERRAL ORDER
    if (action === "CANCEL_REFERRAL") {
      const { referralId } = body;
      const referral = db.referrals.find((r) => r.id === referralId);
      if (!referral) {
        return NextResponse.json({ error: "Referral not found" }, { status: 404 });
      }
      referral.status = "CANCELLED";
      referral.earnedCommission = 0;
      referral.expectedCommission = 0;
      referral.updatedAt = new Date().toISOString();
      saveDb(db);
      return NextResponse.json({ referral });
    }

    // 12. RESET DEMO DATA
    if (action === "RESET_DEMO") {
      const fresh = resetDb();
      return NextResponse.json({ settings: fresh.settings });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err: any) {
    console.error("API Error:", err);
    return NextResponse.json(
      { error: err?.message || "Internal server error" },
      { status: 500 }
    );
  }
}
