"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// ─── Each chapter: one word, one line beneath it ──────────────────────────
const chapters = [
    { word: null, sub: "KATHMANDU VALLEY · 879 CE", id: "open" },
    { word: "KUMARI", sub: "she who cannot be named", id: "kumari" },
    { word: "CHOSEN", sub: "before she could speak her own name", id: "chosen" },
    { word: "DIVINE", sub: "taleju bhawani made flesh", id: "divine" },
    { word: "WATCHED", sub: "the city looks to her window", id: "watched" },
    { word: "SILENT", sub: "her voice belongs to the goddess now", id: "silent" },
    { word: "MORTAL", sub: "the first blood ends everything", id: "mortal" },
    { word: null, sub: "she returns to the world unchanged", id: "end" },
];

// ─── Single chapter section ───────────────────────────────────────────────
const Chapter = ({ word, sub, id, index }) => {
    const sectionRef = useRef();
    const wordRef = useRef();
    const subRef = useRef();
    const lineRef = useRef();

    useEffect(() => {
        const section = sectionRef.current;
        const wordEl = wordRef.current;
        const subEl = subRef.current;
        const lineEl = lineRef.current;

        // Nothing to animate on open/end chapters (no big word)
        if (!wordEl && !subEl) return;

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: section,
                start: "top 65%",
                scrub: 1,
                toggleActions: "play none none reverse",
            },
            defaults: { ease: "expo.out" },
        });

        if (wordEl) {
            // Signature: expand the clip from center outward
            tl.fromTo(
                wordEl,
                { clipPath: "inset(0 50% 0 50%)", opacity: 1 },
                { clipPath: "inset(0 0% 0 0%)", duration: 1.6 }
            );
        }

        if (lineEl) {
            tl.fromTo(
                lineEl,
                { scaleX: 0, transformOrigin: "left center" },
                { scaleX: 1, duration: 0.9, ease: "power3.out" },
                wordEl ? "-=1.0" : "0"
            );
        }

        if (subEl) {
            tl.fromTo(
                subEl,
                { opacity: 0, y: 6 },
                { opacity: 1, y: 0, duration: 0.9 },
                "-=0.5"
            );
        }

        return () => ScrollTrigger.getAll()
            .filter(st => st.trigger === section)
            .forEach(st => st.kill());
    }, []);

    const isEnd = id === "end";
    const isOpen = id === "open";

    return (
        <section
            ref={sectionRef}
            id={id}
            style={{
                position: "relative",
                height: "100vh",
                display: "flex",
                flexDirection: "column",
                justifyContent: isEnd ? "flex-end" : isOpen ? "flex-end" : "center",
                padding: isEnd ? "0 4vw 12vh" : isOpen ? "0 4vw 10vh" : "0 4vw",
                zIndex: 2,
                pointerEvents: "none",
                userSelect: "none",
            }}
        >
            {word && (
                <div
                    ref={wordRef}
                    style={{
                        fontFamily: "'Playfair Display', serif",
                        fontSize: "clamp(4rem, 22vw, 22vw)",
                        fontWeight: 700,
                        lineHeight: 0.88,
                        letterSpacing: "-0.03em",
                        color: "transparent",
                        // The signature: word revealed only as a 1px blood-red outline
                        WebkitTextStroke: "1px #8C1C1C",
                        textStroke: "1px #8C1C1C",
                        margin: 0,
                        clipPath: "inset(0 50% 0 50%)",
                        willChange: "clip-path",
                        // Bleed off edges deliberately
                        marginLeft: "-0.5vw",
                    }}
                >
                    {word}
                </div>
            )}

            {/* The thin red underline — draws left to right */}
            {word && (
                <div
                    ref={lineRef}
                    style={{
                        width: 80,
                        height: 1,
                        background: "#8C1C1C",
                        marginTop: "2.5vh",
                        marginLeft: "0.2vw",
                        transformOrigin: "left center",
                        transform: "scaleX(0)",
                    }}
                />
            )}

            {sub && (
                <p
                    ref={subRef}
                    style={{
                        fontFamily: "'Space Mono', monospace",
                        fontSize: "0.65rem",
                        letterSpacing: "0.18em",
                        color: word ? "#4A3520" : isEnd ? "#C8BFB0" : "#4A3520",
                        textTransform: "uppercase",
                        margin: word ? "2.5vh 0 0 0.3vw" : "0",
                        opacity: word ? 0 : isOpen ? 0.55 : 0,
                        lineHeight: 1,
                    }}
                />
            )}
        </section>
    );
};

// ─── Subtext needs its own ref logic for non-word chapters ────────────────
const OpenChapter = () => {
    const ref = useRef();
    useEffect(() => {
        gsap.fromTo(
            ref.current,
            { opacity: 0 },
            { opacity: 0.55, duration: 2.5, ease: "power2.out", delay: 0.8 }
        );
    }, []);
    return (
        <section
            id="open"
            style={{
                position: "relative",
                height: "100vh",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                padding: "0 4vw 10vh",
                zIndex: 2,
                pointerEvents: "none",
                userSelect: "none",
            }}
        >
            <p
                ref={ref}
                style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: "0.65rem",
                    letterSpacing: "0.18em",
                    color: "#4A3520",
                    textTransform: "uppercase",
                    margin: 0,
                    opacity: 0,
                }}
            >
                KATHMANDU VALLEY · 879 CE
            </p>
        </section>
    );
};

const EndChapter = () => {
    const ref = useRef();
    useEffect(() => {
        gsap.fromTo(
            ref.current,
            { opacity: 0 },
            {
                opacity: 1,
                duration: 2,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: ref.current,
                    start: "top 70%",
                    toggleActions: "play none none reverse",
                },
            }
        );
    }, []);
    return (
        <section
            id="end"
            style={{
                position: "relative",
                height: "100vh",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                padding: "0 4vw 12vh",
                zIndex: 2,
                pointerEvents: "none",
                userSelect: "none",
            }}
        >
            <p
                ref={ref}
                style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: "clamp(1rem, 2.2vw, 2vw)",
                    fontWeight: 400,
                    fontStyle: "italic",
                    letterSpacing: "0.02em",
                    color: "#C8BFB0",
                    margin: 0,
                    opacity: 0,
                    maxWidth: "45ch",
                    lineHeight: 1.5,
                }}
            >
                she returns to the world unchanged
            </p>
        </section>
    );
};

const ScrollBaseSection = () => {
    const mousePos = useRef({ x: 0, y: 0 });

    useEffect(() => {
        const onMove = (e) => {
            mousePos.current = {
                x: (e.clientX / window.innerWidth) * 2 - 1,
                y: (e.clientY / window.innerHeight) * 2 - 1,
            };
        };
        window.addEventListener("mousemove", onMove);
        return () => window.removeEventListener("mousemove", onMove);
    }, []);

    const emberRef = useRef();
    useEffect(() => {
        gsap.to(emberRef.current, {
            opacity: 0.07,
            scale: 1.15,
            duration: 6,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
        });
    }, []);

    return (
        <>

            <div className="relative min-h-screen overflow-x-hidden bg-[#000] py-[120px]">
                {/* Void ember — single very faint radial at center, barely visible */}
                <div
                    ref={emberRef}
                    className="pointer-events-none fixed left-1/2 top-1/2 z-0 h-[70vw] w-[70vw] -translate-x-1/2 -translate-y-1/2 scale-100 rounded-full opacity-4"
                    style={{
                        background: "radial-gradient(ellipse, #3D0A0A 0%, transparent 65%)",
                    }}
                />

                
                {/* Scroll chapters — stack vertically, z above model */}
                <div className="relative z-[2]">
                    <OpenChapter />
                    {[
                        { word: "KUMARI", sub: "she who cannot be named" },
                        { word: "CHOSEN", sub: "before she could speak her own name" },
                        { word: "DIVINE", sub: "taleju bhawani made flesh" },
                        { word: "WATCHED", sub: "the city looks to her window" },
                        { word: "SILENT", sub: "her voice belongs to the goddess now" },
                        { word: "MORTAL", sub: "the first blood ends everything" },
                    ].map((c, i) => (
                        <Chapter key={c.word} word={c.word} sub={c.sub} id={c.word.toLowerCase()} index={i} />
                    ))}
                    <EndChapter />
                </div>
            </div>



        </>
    );
};

export default ScrollBaseSection;