import { sign as signApplication, type SignOptions } from "@electron/osx-sign";

// Signs with a self-signed certificate (SHA-1 in T3CODE_MACOS_SELF_SIGN_IDENTITY) so every build
// shares one designated requirement, which Squirrel.Mac checks before it installs an update.
// codesign accepts the untrusted certificate once its keychain is on the user search list.
// The hardened runtime stays off: its library validation rejects frameworks without a Team ID.
export default async function sign(options: SignOptions): Promise<void> {
  const identity = process.env.T3CODE_MACOS_SELF_SIGN_IDENTITY?.trim();
  if (!identity) {
    throw new Error("T3CODE_MACOS_SELF_SIGN_IDENTITY must name the self-signed certificate.");
  }
  const { keychain: _keychain, ...rest } = options;
  await signApplication({
    ...rest,
    identity,
    identityValidation: false,
    batchCodesignCalls: true,
    optionsForFile: (filePath, context) => ({
      ...options.optionsForFile?.(filePath, context),
      hardenedRuntime: false,
    }),
  });
}
