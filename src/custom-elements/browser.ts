import * as components from './components';
import { autohydrate, pascalCaseToKebabCase } from './utils';

autohydrate();

for (const Component of Object.values(components)) {
	if (Component.element) {
		const customElementName = pascalCaseToKebabCase(CUSTOM_ELEMENT_NAMESPACE + Component.name);
		customElements.define(customElementName, Component.element);
	}
}
