<script lang="ts" module>
	export interface ProfileProps {
		username: string;
		displayName: string;
	}
</script>

<script lang="ts">
	let { username, displayName }: ProfileProps = $props();

	const waited = await new Promise<string>((resolve) => {
		setTimeout(() => {
			resolve('waited');
		}, 1000);
	});
</script>

<div>
	username: {username}
</div>
<div>
	displayName: {displayName}
</div>
<div>
	waited: {waited}
</div>

<style>
	div {
		border: 1px dotted green;
	}
</style>
