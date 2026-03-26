const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

type RequestOptions = {
 method?: "GET" | "POST";
 body?: unknown;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
 const response = await fetch(`${API_BASE}${path}`, {
  method: options.method ?? "GET",
  headers: {
   "Content-Type": "application/json",
  },
  body: options.body ? JSON.stringify(options.body) : undefined,
 });

 if (!response.ok) {
  let message = `Request failed (${response.status})`;
  try {
   const data = (await response.json()) as { message?: string };
   if (data?.message) {
    message = data.message;
   }
  } catch {
   // Keep fallback message when response body is not JSON.
  }
  throw new Error(message);
 }

 return (await response.json()) as T;
}

export type SignupPayload = {
 wallet: string;
 email: string;
 name: string;
 vestingAmount: string;
};

export type UserRecord = {
 name?: string;
 email?: string;
 wallet: string;
 nft?: string;
 nftMetadataUri?: string;
};

export type VestingResponse = {
 amount: string;
 releaseTime: number;
 claimed: boolean;
 txHash?: string;
};

export async function signup(data: SignupPayload): Promise<{ user: UserRecord }> {
 return await request<{ user: UserRecord }>("/signup", {
  method: "POST",
  body: data,
 });
}

export async function login(wallet: string): Promise<{ user: UserRecord }> {
 return await request<{ user: UserRecord }>("/login", {
  method: "POST",
  body: { wallet },
 });
}

export async function getVesting(wallet: string): Promise<VestingResponse | null> {
 const res = await request<{ success: boolean; vesting: VestingResponse }>(
  `/vesting/${wallet}`
 );
 return res.vesting ?? null;
}

export async function getTotalVested(): Promise<{ total: string }> {
 return await request<{ total: string }>("/vesting/total");
}
