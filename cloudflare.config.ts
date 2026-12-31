import { bindings, defineConfig } from "cf/config";

/**
 * Secret-like files were detected but not read or migrated: .env.schema. Only `secrets.required` entries are migrated.
 * @see https://developers.cloudflare.com/workers/configuration/secrets/
 */

export default defineConfig({
	worker: {
		name: "damitzi-com",
		compatibilityDate: "2025-08-15",
		compatibilityFlags: ["nodejs_compat"],
		assets: { notFoundHandling: "404-page" },
		env: {
			SESSION: bindings.kv({
				id: "f3fa414508be4f71b059a2e854beee96"
			})
		}
	}
});
