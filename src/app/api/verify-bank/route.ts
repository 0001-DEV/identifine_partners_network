import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest, getClientIp, checkRateLimit } from "@/lib/security";

// Primary + fallback Nigerian bank codes (including Flutterwave live codes & Access/Diamond legacy 063)
const BANK_CODE_CANDIDATES: Record<string, string[]> = {
  "GTBank (Guaranty Trust Bank)": ["058"],
  "Access Bank": ["044", "063"],
  "Zenith Bank": ["057"],
  "First Bank of Nigeria": ["011"],
  "UBA (United Bank for Africa)": ["033"],
  "OPay": ["100004", "999992"],
  "Moniepoint MFB": ["50515", "090405"],
  "PalmPay": ["100033", "999991"],
  "Kuda Bank": ["090267", "50211"],
  "Fidelity Bank": ["070"],
  "FCMB (First City Monument Bank)": ["214"],
  "Stanbic IBTC Bank": ["221"],
  "Sterling Bank": ["232"],
  "Union Bank of Nigeria": ["032"],
  "Wema Bank / ALAT": ["035"],
  "Polaris Bank": ["076"],
  "Providus Bank": ["101"],
  "Keystone Bank": ["082"],
  "Ecobank Nigeria": ["050"],
  "Jaiz Bank": ["301"],
  "Globus Bank": ["00103", "103"],
  "Parallex Bank": ["104"],
  "PremiumTrust Bank": ["105", "000031"],
  "SunTrust Bank": ["100"],
  "Titan Trust Bank": ["102"],
  "Unity Bank": ["215"],
  "VFD Microfinance Bank": ["090110", "566"],
  "Sparkle Microfinance Bank": ["090325", "51310"],
};

// Search keywords to match live Flutterwave /v3/banks/NG directory
const BANK_SEARCH_TERMS: Record<string, string[]> = {
  "GTBank (Guaranty Trust Bank)": ["guaranty trust", "gtbank"],
  "Access Bank": ["access bank"],
  "Zenith Bank": ["zenith"],
  "First Bank of Nigeria": ["first bank"],
  "UBA (United Bank for Africa)": ["united bank for africa", "uba"],
  "OPay": ["opay", "paycom"],
  "Moniepoint MFB": ["moniepoint", "monie point"],
  "PalmPay": ["palmpay"],
  "Kuda Bank": ["kuda"],
  "Fidelity Bank": ["fidelity"],
  "FCMB (First City Monument Bank)": ["fcmb", "first city monument"],
  "Stanbic IBTC Bank": ["stanbic"],
  "Sterling Bank": ["sterling"],
  "Union Bank of Nigeria": ["union bank"],
  "Wema Bank / ALAT": ["wema"],
  "Polaris Bank": ["polaris"],
  "Providus Bank": ["providus"],
  "Keystone Bank": ["keystone"],
  "Ecobank Nigeria": ["ecobank"],
  "Jaiz Bank": ["jaiz"],
  "Globus Bank": ["globus"],
  "Parallex Bank": ["parallex"],
  "PremiumTrust Bank": ["premiumtrust", "premium trust"],
  "SunTrust Bank": ["suntrust"],
  "Titan Trust Bank": ["titan trust"],
  "Unity Bank": ["unity bank"],
  "VFD Microfinance Bank": ["vfd"],
  "Sparkle Microfinance Bank": ["sparkle"],
};

// Cache Paystack's live /bank?country=nigeria list in memory for 24h
let paystackBanksCache: { banks: { code: string; name: string }[]; fetchedAt: number } | null = null;

async function getPaystackLiveCodes(secretKey: string, bankName: string): Promise<string[]> {
  try {
    const now = Date.now();
    if (!paystackBanksCache || now - paystackBanksCache.fetchedAt > 24 * 60 * 60 * 1000) {
      const res = await fetch("https://api.paystack.co/bank?country=nigeria", {
        headers: { Authorization: `Bearer ${secretKey}` },
      });
      const json = await res.json();
      if (res.ok && json?.status && Array.isArray(json.data)) {
        paystackBanksCache = { banks: json.data, fetchedAt: now };
      }
    }
    if (!paystackBanksCache) return [];

    const terms = BANK_SEARCH_TERMS[bankName] || [bankName.toLowerCase()];
    return paystackBanksCache.banks
      .filter((b) => {
        const lower = String(b.name || "").toLowerCase();
        return terms.some((t) => lower.includes(t));
      })
      .map((b) => String(b.code));
  } catch {
    return [];
  }
}

// Cache Flutterwave's live /v3/banks/NG list in memory for 24h
let flwBanksCache: { banks: { code: string; name: string }[]; fetchedAt: number } | null = null;

async function getFlutterwaveLiveCodes(flwKey: string, bankName: string): Promise<string[]> {
  try {
    const now = Date.now();
    if (!flwBanksCache || now - flwBanksCache.fetchedAt > 24 * 60 * 60 * 1000) {
      const res = await fetch("https://api.flutterwave.com/v3/banks/NG", {
        headers: { Authorization: `Bearer ${flwKey}` },
      });
      const json = await res.json();
      if (res.ok && json?.status === "success" && Array.isArray(json.data)) {
        flwBanksCache = { banks: json.data, fetchedAt: now };
      }
    }
    if (!flwBanksCache) return [];

    const terms = BANK_SEARCH_TERMS[bankName] || [bankName.toLowerCase()];
    const matched = flwBanksCache.banks
      .filter((b) => {
        const lower = String(b.name || "").toLowerCase();
        return terms.some((t) => lower.includes(t));
      })
      .map((b) => String(b.code));
    return matched;
  } catch {
    return [];
  }
}

/**
 * Offline CBN NUBAN check-digit fallback (only used when FLW_SECRET_KEY is NOT set).
 */
function isValidNubanChecksum(bankCode: string, accountNumber: string): boolean {
  if (!/^\d{10}$/.test(accountNumber)) return false;
  if (!/^\d{3}$/.test(bankCode)) return true;

  const weights = [3, 7, 3, 3, 7, 3, 3, 7, 3, 3, 7, 3];
  const combined = bankCode + accountNumber.slice(0, 9);
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += Number(combined[i]) * weights[i];
  }
  const checkDigit = (10 - (sum % 10)) % 10;
  return checkDigit === Number(accountNumber[9]);
}

export async function POST(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json(
        { error: "Authentication required to verify bank accounts." },
        { status: 401 }
      );
    }

    const ip = getClientIp(req);
    const rl = checkRateLimit(`bank-verify:${ip}`, 30, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many verification requests. Try again in ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const bankName = String(body.bankName || "").trim();
    const accountNumber = String(body.accountNumber || "").replace(/\D/g, "");

    if (!bankName || !/^\d{10}$/.test(accountNumber)) {
      return NextResponse.json(
        { error: "Please select a bank and enter a valid 10-digit account number." },
        { status: 400 }
      );
    }

    const staticCodes = BANK_CODE_CANDIDATES[bankName];
    if (!staticCodes || staticCodes.length === 0) {
      return NextResponse.json(
        { error: "Unsupported bank selected." },
        { status: 400 }
      );
    }

    // 1. Silent server-side Nigerian Account Name Resolution via Paystack (zero branding shown on site!)
    const paystackKey = (process.env.PAYSTACK_SECRET_KEY || "").trim();
    if (paystackKey) {
      const psLiveCodes = await getPaystackLiveCodes(paystackKey, bankName);
      const psCodesToTry = Array.from(new Set([...psLiveCodes, ...staticCodes]));
      let lastPsErr = "";

      for (const code of psCodesToTry) {
        try {
          const psUrl = `https://api.paystack.co/bank/resolve?account_number=${encodeURIComponent(
            accountNumber
          )}&bank_code=${encodeURIComponent(code)}`;
          const psRes = await fetch(psUrl, {
            headers: { Authorization: `Bearer ${paystackKey}` },
          });
          const psData = await psRes.json().catch(() => ({}));
          if (psRes.ok && psData?.status && psData?.data?.account_name) {
            return NextResponse.json({
              verified: true,
              provider: "paystack",
              accountName: String(psData.data.account_name).trim().toUpperCase(),
              accountNumber,
              bankName,
              bankCode: code,
            });
          }
          if (psData?.message) lastPsErr = String(psData.message);
          console.error(
            `Bank resolve failed (${bankName}, code=${code}, status=${psRes.status}):`,
            psData?.message || psData
          );
        } catch (err) {
          console.error(`Bank resolve error (${bankName}, code=${code}):`, err);
        }
      }

      return NextResponse.json(
        {
          verified: false,
          error:
            lastPsErr ||
            `Could not verify account ${accountNumber} with ${bankName}. Please double-check the bank and 10-digit account number.`,
        },
        { status: 400 }
      );
    }

    // 2. Live Nigerian Account Name Resolution via nuban.com.ng (simple API key, no 9-step KYC!)
    const nubanKey = (process.env.NUBAN_API_KEY || "").trim();
    if (nubanKey) {
      let lastNubanErr = "";
      for (const code of staticCodes) {
        try {
          const url = `https://app.nuban.com.ng/api/${encodeURIComponent(
            nubanKey
          )}?acc_no=${encodeURIComponent(accountNumber)}&bank_code=${encodeURIComponent(code)}`;
          const nRes = await fetch(url, { headers: { Accept: "application/json" } });
          const nData = await nRes.json().catch(() => null);
          const item = Array.isArray(nData) ? nData[0] : nData;
          if (nRes.ok && item && item.account_name && !item.error) {
            return NextResponse.json({
              verified: true,
              provider: "nuban",
              accountName: String(item.account_name).trim().toUpperCase(),
              accountNumber,
              bankName,
              bankCode: code,
            });
          }
          if (item?.message) lastNubanErr = String(item.message);
          console.error(`nuban.com.ng resolve failed (${bankName}, code=${code}):`, nData);
        } catch (err) {
          console.error(`nuban.com.ng error (${bankName}, code=${code}):`, err);
        }
      }
      return NextResponse.json(
        {
          verified: false,
          error:
            lastNubanErr ||
            `Could not verify account ${accountNumber} with ${bankName}. Please double-check the bank and 10-digit account number.`,
        },
        { status: 400 }
      );
    }

    // 2. Live Nigerian Account Name Resolution via Flutterwave (takes priority over offline checksum!)
    const flwKey = (process.env.FLW_SECRET_KEY || "").trim();
    if (flwKey) {
      if (flwKey.includes("_TEST")) {
        return NextResponse.json(
          {
            verified: false,
            error:
              "Flutterwave Test Key detected. Please switch FLW_SECRET_KEY in cPanel to your Live Secret Key (FLWSECK-...) to verify real Nigerian bank accounts.",
          },
          { status: 400 }
        );
      }

      // Combine live Flutterwave /v3/banks/NG codes + static fallback codes (deduplicated)
      const liveCodes = await getFlutterwaveLiveCodes(flwKey, bankName);
      const codesToTry = Array.from(new Set([...liveCodes, ...staticCodes]));

      let lastFlwMessage = "";
      for (const code of codesToTry) {
        const flwRes = await fetch("https://api.flutterwave.com/v3/accounts/resolve", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${flwKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            account_number: accountNumber,
            account_bank: code,
          }),
        });
        const flwData = await flwRes.json().catch(() => ({}));
        if (flwRes.ok && flwData?.status === "success" && flwData?.data?.account_name) {
          return NextResponse.json({
            verified: true,
            provider: "flutterwave",
            accountName: String(flwData.data.account_name).trim().toUpperCase(),
            accountNumber,
            bankName,
            bankCode: code,
          });
        }
        lastFlwMessage = flwData?.message || lastFlwMessage;
        console.error(
          `Flutterwave resolve failed (${bankName}, code=${code}, status=${flwRes.status}):`,
          flwData?.message || flwData
        );
      }

      return NextResponse.json(
        {
          verified: false,
          error:
            lastFlwMessage ||
            `Could not verify account ${accountNumber} with ${bankName}. Please double-check the bank and 10-digit account number.`,
        },
        { status: 400 }
      );
    }

    // 2. Offline fallback ONLY when FLW_SECRET_KEY is not configured
    const passedOffline = staticCodes.some((c) => isValidNubanChecksum(c, accountNumber));
    if (!passedOffline) {
      return NextResponse.json(
        {
          verified: false,
          error: `Account number ${accountNumber} failed CBN NUBAN validation for ${bankName}. Please double-check the 10 digits.`,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      verified: true,
      provider: "nuban_checksum",
      accountName: null,
      accountNumber,
      bankName,
      bankCode: staticCodes[0],
      message:
        "Valid 10-digit NUBAN format verified. Please confirm your exact Account Name as registered with your bank.",
    });
  } catch (err: any) {
    console.error("Bank verification error:", err);
    return NextResponse.json(
      { error: "Unable to verify bank account right now. Please try again." },
      { status: 500 }
    );
  }
}
