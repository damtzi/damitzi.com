import { useEffect, useRef } from "react";
import { ShaderMount } from "@paper-design/shaders";
import { CoverScenes, coverFragmentShader, type CoverScene } from "@/lib/cover-shader";

type Props = { src: string; darkSrc?: string };

// Each theme gets its own shader layer; the dark layer crossfades in on top
// of the light one, so the theme swap is a CSS opacity transition rather
// than an instant texture swap.
function DitheringLayer({
	src,
	scene,
	themed
}: {
	src: string;
	scene: CoverScene;
	themed: boolean;
}) {
	const hostRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const host = hostRef.current!;
		const image = new Image();
		const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
		let shader: ShaderMount | undefined;

		// Only the layer for the current theme animates; the other one is
		// invisible, so it holds its last frame. Reduced motion holds both.
		const updateSpeed = () => {
			const isDark = document.documentElement.classList.contains("dark");
			const isShowing = !themed || isDark === (scene === "dusk");
			shader?.setSpeed(isShowing && !reducedMotion.matches ? 1 : 0);
		};

		const mountShader = () => {
			try {
				shader = new ShaderMount(host, coverFragmentShader, {
					u_image: image,
					u_scene: CoverScenes[scene],
					u_pxSize: 1.4,
					u_colorSteps: 5
				});
			} catch {
				// Keep the image fallback when WebGL is unavailable.
				return;
			}
			updateSpeed();
		};

		const themeObserver = new MutationObserver(updateSpeed);
		themeObserver.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ["class"]
		});
		reducedMotion.addEventListener("change", updateSpeed);

		image.addEventListener("load", mountShader, { once: true });
		image.src = src;

		return () => {
			image.removeEventListener("load", mountShader);
			reducedMotion.removeEventListener("change", updateSpeed);
			themeObserver.disconnect();
			shader?.dispose();
		};
	}, [src, scene, themed]);

	return <div ref={hostRef} aria-hidden="true" className="absolute inset-0" />;
}

export default function ImageDithering({ src, darkSrc }: Props) {
	return (
		<div className="relative size-full">
			<div className="absolute inset-0">
				<img src={src} alt="" width="1344" className="size-full object-cover" />
				<DitheringLayer src={src} scene="day" themed={Boolean(darkSrc)} />
			</div>
			{darkSrc && (
				<div className="absolute inset-0 opacity-0 transition-opacity duration-300 ease-out dark:opacity-100">
					<img src={darkSrc} alt="" width="1344" className="size-full object-cover" />
					<DitheringLayer src={darkSrc} scene="dusk" themed />
				</div>
			)}
		</div>
	);
}
