import { typecheckPlugin } from '@jgoz/esbuild-plugin-typecheck';
import { build } from 'esbuild';
import _importGlobPlugin from 'esbuild-plugin-import-glob';
import sveltePlugin from 'esbuild-svelte';
import { writeFile } from 'node:fs/promises';
import { sveltePreprocess } from 'svelte-preprocess';

// @ts-expect-error
const importGlobPlugin = /** @type {typeof import('esbuild-plugin-import-glob').default} */ (_importGlobPlugin.default);

/** @satisfies {Partial<import('esbuild').BuildOptions>} */
const commonEsbuildOptions = {
	bundle: true,
	format: 'esm',
	sourcemap: true,
	target: 'esnext',
	logLevel: 'warning',
	color: true,
	define: {
		CUSTOM_ELEMENT_NAMESPACE: JSON.stringify('my'),
	},
	loader: {
		'.png': 'file',
		'.svg': 'file',
	},
};

/** @satisfies {Partial<Parameters<typeof sveltePlugin>[0]>} */
const commonSvelteOptions = {
	compilerOptions: {
		runes: true, // enable Svelte 5 rune syntax
		experimental: {
			async: true,
		},
		css: 'injected',
		warningFilter(warning) {
			if (warning.code === 'options_missing_custom_element') {
				return false;
			}
			return true;
		},
	},
	preprocess: sveltePreprocess({
		typescript: true,
	}),
};

await build({
	...commonEsbuildOptions,
	entryPoints: ['src/index.ts', 'src/custom-elements/server.ts'],
	outdir: 'dist/.cloudflare/',
	plugins: [
		importGlobPlugin(),
		// typecheckPlugin(),
		sveltePlugin({
			...commonSvelteOptions,
			compilerOptions: {
				...commonSvelteOptions.compilerOptions,
				generate: 'server',
				customElement: false,
			},
		}),
	],
});

await build({
	...commonEsbuildOptions,
	entryPoints: ['src/custom-elements/browser.ts'],
	outfile: 'dist/.cloudflare/public/custom-elements.js',
	plugins: [
		// typecheckPlugin(),
		sveltePlugin({
			...commonSvelteOptions,
			compilerOptions: {
				...commonSvelteOptions.compilerOptions,
				generate: 'client',
				customElement: true,
				hmr: true,
			},
		}),
	],
});

// enable CORS on static assets
const headersFile = `/custom-elements.js
  Access-Control-Allow-Origin: *
  Access-Control-Allow-Methods: GET, HEAD, OPTIONS
  Access-Control-Allow-Headers: *

/custom-elements.js.map
  Access-Control-Allow-Origin: *
  Access-Control-Allow-Methods: GET, HEAD, OPTIONS
  Access-Control-Allow-Headers: *
`;
await writeFile('./dist/.cloudflare/public/_headers', headersFile);
