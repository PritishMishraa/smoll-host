export default function AboutPage() {
	return (
		<section className="my-auto mx-auto w-full max-w-lg">
			<div className="surface-card rounded-2xl p-6 text-center">
				<h1 className="text-balance text-xl font-semibold tracking-tight text-foreground">
					About smoll.host
				</h1>
				<p className="mt-2 text-pretty text-sm leading-relaxed text-default-500">
					Minimal static HTML hosting on instant subdomains — built for quick prototypes,
					single-file tools, terminal workflows, and AI agents.
				</p>
			</div>
		</section>
	);
}
