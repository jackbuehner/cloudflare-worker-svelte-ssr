import type { Component } from 'svelte';
import { render as renderComponent } from 'svelte/server';
import * as components from './components';
import { pascalCaseToKebabCase } from './utils';

type Components = typeof components;
type ComponentName = keyof Components;

type RenderOptions<C extends Component<any>> = Parameters<typeof renderComponent<C>>[1];

/**
 * Renders an approved component into a custom element with
 * declarative shadow DOM. You should use the client-side
 * script at '/custom-elements.js' to hydrate.
 */
export async function render<N extends ComponentName>(componentName: N, options: RenderOptions<Components[N]>) {
	const component = components[componentName] as Component<any>;
	const uuid = crypto.randomUUID();

	// @ts-expect-error
	const { body, hashes, head } = await renderComponent(component, options);
	const tag = pascalCaseToKebabCase(CUSTOM_ELEMENT_NAMESPACE + component.name);
	const data =
		`<script type="application/json" data-hydration-pack data-for="${uuid}">` +
		JSON.stringify(options?.props || '{}').replace(/</g, '\\u003c') +
		'</script>';

	const returnValue = new String(`${data}<${tag} id="${uuid}"><template shadowrootmode="open">${head}${body}</template></${tag}>`);
	Object.defineProperty(returnValue, 'hashes', { value: hashes });
	Object.defineProperty(returnValue, 'head', { value: head });
	Object.defineProperty(returnValue, 'rawBody', { value: body });
	Object.defineProperty(returnValue, 'tag', { value: tag });
	Object.defineProperty(returnValue, 'data', { value: data });
	return returnValue as string & { hashes: typeof hashes; head: typeof head; rawBody: typeof body; tag: typeof tag; data: typeof data };
}
