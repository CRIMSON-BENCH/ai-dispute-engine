import { getWallet, InsufficientTokensError } from "@crimson-bench/core/wallet";
import { SITE } from "./site";

// Universal token wallet bound to this app (BUILD-SPEC §3.3). Every paid AI call reserves
// then settles against it; free tools never touch it.
export const wallet = getWallet(SITE.appId);

export { InsufficientTokensError };
