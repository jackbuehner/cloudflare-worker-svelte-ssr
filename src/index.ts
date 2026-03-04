import { render } from './custom-elements/server';

/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Bind resources to your worker in `wrangler.jsonc`. After adding bindings, a type definition for the
 * `Env` object can be regenerated with `npm run cf-typegen`.
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */
export default {
	async fetch(request, env, ctx): Promise<Response> {
		const url = new URL(request.url);

		const testHtml = await render('Test', {
			props: {
				name: 'hi 🤮',
			},
		});

		const profileHtml = await render('Profile', {
			props: {
				displayName: 'Jack Buehner',
				username: 'jackb',
			},
		});

		return new Response(
			`
			<head>
				<script src="/custom-elements.js" type="module"></script>
			</head>
			<body>${testHtml}${profileHtml}</body>
			`,
			{
				headers: {
					'Content-Type': 'text/html; charset=utf-8',
				},
			},
		);
	},
} satisfies ExportedHandler<Env>;
