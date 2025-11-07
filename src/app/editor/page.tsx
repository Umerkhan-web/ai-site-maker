"use client";
import { useEffect, useRef } from "react";
import grapesjs from "grapesjs";

export default function EditorPage() {
  const elRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!elRef.current) return;

    // Inject GrapesJS CSS via CDN
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/grapesjs/dist/css/grapes.min.css";
    document.head.appendChild(link);

    const initialHtml =
      localStorage.getItem("generated_html") ||
      "<section class='p-10 text-center'><h1 class='text-3xl font-bold'>Start editing</h1><p class='text-gray-600 mt-2'>No HTML found. Go back, generate a page, then click “Edit in Builder”.</p></section>";

    const editor = grapesjs.init({
      container: elRef.current,
      height: "100vh",
      fromElement: false,
      storageManager: false,
      canvas: { styles: ["https://cdn.tailwindcss.com"] },
    });

    editor.setComponents(initialHtml);

    return () => {
      editor.destroy();
      document.head.removeChild(link);
    };
  }, []);

  return <div ref={elRef} className="h-screen" />;
}
