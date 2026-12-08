import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest, getClientIp, checkRateLimit } from "@/lib/security";

// Official CBN Nigerian Bank Codes for all supported banks
const BANK_CODES: Record<string, string> = {
  "GTBank (Guaranty Trust Bank)": "058",
  "Access Bank": "044",
  "Zenith Bank": "057",
  "First Bank of Nigeria": "011",
  "UBA (United Bank for Africa)": "033",
  "OPay": "999992",
  "Moniepoint MFB": "50515",
  "PalmPay": "999991",
  "Kuda Bank": "50211",
  "Fidelity Bank": "070",
  "FCMB (First City Monument Bank)": "214",
  "Stanbic IBTC Bank": "221",
  "Sterling Bank": "232",
  "Union Bank of Nigeria": "032",
  "Wema Bank / ALAT": "035",
  "Polaris Bank": "076",
  "Providus Bank": "101",
  "Keystone Bank": "082",
  "Ecobank Nigeria": "050",
  "Jaiz Bank": "301",
  "Globus Bank": "00103",
  "Parallex Bank": "104",
  "PremiumTrust Bank": "105",
  "SunTrust Bank": "100",
  "Titan Trust Bank": "102",
  "Unity Bank": "215",
  "VFD Microfinance Bank": "566",
  "Sparkle Microfinance Bank": "51310",
};

/**
 * Official CBN NUBAN check-digit algorithm for 3-digit commercial bank codes
 * Catches mistyped 10-digit account numbers even without an external lookup API.
 */
function isValidNubanChecksum(bankCode: string, accountNumber: string): boolean {
  if (!/^\d{10}$/.test(accountNumber)) return false;
  // Standard CBN 3-digit commercial bank checksum (fintech 5/6-digit codes use custom prefixes)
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
    const rl = checkRateLimit(`bank-verify:${ip}`, 20, 15 * 60 * 1000);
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

    const bankCode = BANK_CODES[bankName];
    if (!bankCode) {
      return NextResponse.json(
        { error: "Unsupported bank selected." },
        { status: 400 }
      );
    }

    // 1. Offline CBN NUBAN check-digit verification
    if (!isValidNubanChecksum(bankCode, accountNumber)) {
      return NextResponse.json(
        {
          verified: false,
          error: `Account number ${accountNumber} failed CBN NUBAN validation for ${bankName}. Please double-check the 10 digits.`,
        },
        { status: 400 }
      );
    }

    // 2. Live Nigerian Account Name Resolution via Flutterwave (if FLW_SECRET_KEY is configured)
    const flwKey = process.env.FLW_SECRET_KEY;
    if (flwKey) {
      const flwRes = await fetch("https://api.flutterwave.com/v3/accounts/resolve", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${flwKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          account_number: accountNumber,
          account_bank: bankCode,
        }),
      });
      const flwData = await flwRes.json();
      if (flwRes.ok && flwData?.status === "success" && flwData?.data?.account_name) {
        return NextResponse.json({
          verified: true,
          provider: "flutterwave",
          accountName: String(flwData.data.account_name).toUpperCase(),
          accountNumber,
          bankName,
          bankCode,
        });
      }
      return NextResponse.json(
        {
          verified: false,
          error:
            flwData?.message ||
            "Could not resolve account name with this bank. Please check the account number.",
        },
        { status: 400 }
      );
    }

    // 3. Fallback: CBN NUBAN checksum passed (live name lookup activates once FLW_SECRET_KEY is added)
    return NextResponse.json({
      verified: true,
      provider: "nuban_checksum",
      accountName: null,
      accountNumber,
      bankName,
      bankCode,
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
