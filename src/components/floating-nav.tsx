import { useEffect, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { springTimeAt } from "@/lib/spring";
import { cn } from "@/lib/utils";
import styles from "./floating-nav.module.css";

type NavLink = { href: string; label: string; match: (path: string) => boolean };

const links: NavLink[] = [
	{ href: "/", label: "Home", match: (p) => p === "/" },
	{ href: "/about", label: "About", match: (p) => p === "/about" },
	{ href: "/projects", label: "Projects", match: (p) => p === "/projects" },
	{ href: "/hobbies", label: "Hobbies", match: (p) => p === "/hobbies" },
	{ href: "/music", label: "Music", match: (p) => p.includes("/music") },
	{ href: "/bread", label: "Bread", match: (p) => p.includes("/bread") },
	{ href: "/socials", label: "Socials", match: (p) => p === "/socials" }
];

// The open panel's top edge sweeps up the list (8px padding, 44px rows,
// 2px gaps). Each link reveals as the edge passes its midpoint, timed off
// the same spring as the `--spring-open` curve in the stylesheet, so the stagger runs
// bottom-up and is naturally uneven: quick at first, then slowing as the spring settles.
const ROW = 44;
const GAP = 2;
const PAD = 8;
const listHeight = PAD * 2 + links.length * ROW + (links.length - 1) * GAP;
const revealDelays = links.map((_, i) => {
	const rowsFromBottom = links.length - 1 - i;
	const midpoint = PAD + ROW / 2 + rowsFromBottom * (ROW + GAP);
	return Math.round(springTimeAt(midpoint / listHeight));
});

export default function FloatingNav({ pathname }: { pathname: string }) {
	const [isOpen, setIsOpen] = useState(false);
	const menuRef = useRef<HTMLDivElement>(null);
	const triggerRef = useRef<HTMLButtonElement>(null);

	const closeMenu = () => setIsOpen(false);

	useEffect(() => {
		document.addEventListener("astro:before-swap", closeMenu);
		return () => document.removeEventListener("astro:before-swap", closeMenu);
	}, []);

	useEffect(() => {
		if (!isOpen) return;

		const closeOnEscape = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				closeMenu();
				triggerRef.current?.focus();
			}
		};
		const closeOnOutsideClick = (event: PointerEvent) => {
			if (!menuRef.current?.contains(event.target as Node)) closeMenu();
		};
		document.addEventListener("keydown", closeOnEscape);
		document.addEventListener("pointerdown", closeOnOutsideClick);
		return () => {
			document.removeEventListener("keydown", closeOnEscape);
			document.removeEventListener("pointerdown", closeOnOutsideClick);
		};
	}, [isOpen]);

	const toggleMenu = () => {
		if (isOpen) return closeMenu();
		// Commit the open state first so the links are no longer inert and can take focus.
		flushSync(() => setIsOpen(true));
		menuRef.current?.querySelector<HTMLAnchorElement>("nav a")?.focus({ preventScroll: true });
	};

	// One surface that morphs out of the pill, Dynamic Island-style. The panel is
	// always rendered at full size and clip-path'd down to the pill; opening
	// un-clips it on a bouncy spring, closing tucks it back with no bounce. The pill
	// is the panel's footer, so the menu grows up and out of it.
	return (
		<div
			ref={menuRef}
			className={cn(
				styles.menu,
				"fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 z-50"
			)}
			data-open={isOpen}
		>
			<div className={styles.backdrop} aria-hidden="true">
				<div className={cn(styles.surface, "bg-elevated")}></div>
			</div>
			<div className={cn(styles.surface, "text-foreground")}>
				<nav
					id="primary-navigation"
					aria-label="Primary"
					aria-hidden={!isOpen}
					inert={!isOpen}
					className="p-2"
				>
					<ul className="flex flex-col gap-0.5">
						{links.map((link, i) => {
							const isActive = link.match(pathname);
							return (
								<li
									key={link.href}
									className={styles.item}
									style={{ "--reveal-delay": `${revealDelays[i]}ms` } as CSSProperties}
								>
									<a
										href={link.href}
										aria-current={isActive ? "page" : undefined}
										onClick={closeMenu}
										className={cn(
											"flex min-h-11 items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-muted transition-colors duration-150 ease-out hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent dark:hover:bg-foreground/7",
											isActive && "text-foreground"
										)}
									>
										<span
											aria-hidden="true"
											className={cn(
												"size-1.5 shrink-0 rounded-full",
												isActive ? "bg-accent" : "bg-transparent"
											)}
										></span>
										{link.label}
									</a>
								</li>
							);
						})}
					</ul>
				</nav>

				<div className="flex h-11 justify-center">
					<button
						ref={triggerRef}
						type="button"
						aria-controls="primary-navigation"
						aria-expanded={isOpen}
						onClick={toggleMenu}
						className={cn(
							styles.trigger,
							"text-sm font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
						)}
					>
						<span className={styles.icon} aria-hidden="true">
							<span className={cn(styles.bar, styles["bar-top"])}></span>
							<span className={cn(styles.bar, styles["bar-middle"])}></span>
							<span className={cn(styles.bar, styles["bar-bottom"])}></span>
						</span>
						<span className={styles.labels}>
							<span className={styles.label} aria-hidden={isOpen} data-show={!isOpen}>
								Menu
							</span>
							<span className={styles.label} aria-hidden={!isOpen} data-show={isOpen}>
								Close
							</span>
						</span>
					</button>
				</div>
			</div>
		</div>
	);
}
