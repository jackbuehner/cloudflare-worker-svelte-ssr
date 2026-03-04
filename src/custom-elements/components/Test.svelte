<svelte:options customElement="my-test" />

<script lang="ts" module>
	export interface TestProps {
		name: string;
	}
</script>

<script lang="ts">
	let { name }: TestProps = $props();
</script>

<div>
	hello {name}
</div>

<style>
	div {
		border: 1px dotted red;
	}
</style>
