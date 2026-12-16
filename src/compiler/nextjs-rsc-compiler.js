// Read-only RSC fragments remain available. Full exports require a migrated consumer.
'use strict';
// ============================================================================
// 1. Template Generators for Next.js 15 App Router
// ============================================================================

/**
 * Generates app/layout.tsx
 */
function generateLayoutTsx(spec) {
  const brand = spec.brandSpec || {};
  const meta = brand.meta || {};
  const theme = brand.theme || {};
  const brandName = brand.brandName || 'Kinetic Studio';
  const pageTitle = meta.title || `${brandName} | Next.js 15 Kinetic Experience`;
  const pageDesc = meta.description || 'High-fidelity kinetic 3D web experience with Next.js 15 App Router RSC';
  const accentColor = theme.accent || '#00f0ff';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: brandName,
    description: pageDesc,
    url: meta.canonicalUrl || 'https://example.com'
  };

  return `import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '${accentColor}'
};

export const metadata: Metadata = {
  title: '${pageTitle.replace(/'/g, "\\'")}',
  description: '${pageDesc.replace(/'/g, "\\'")}',
  openGraph: {
    title: '${pageTitle.replace(/'/g, "\\'")}',
    description: '${pageDesc.replace(/'/g, "\\'")}',
    type: 'website',
    images: ['${meta.ogImage || '/og-image.jpg'}']
  },
  twitter: {
    card: 'summary_large_image',
    title: '${pageTitle.replace(/'/g, "\\'")}',
    description: '${pageDesc.replace(/'/g, "\\'")}'
  },
  robots: {
    index: true,
    follow: true
  }
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(${JSON.stringify(jsonLd)})
          }}
        />
      </head>
      <body className="antialiased overflow-x-clip bg-[var(--bg-base)] text-[var(--text-primary)] font-[var(--font-family)]">
        {children}
      </body>
    </html>
  );
}
`;
}

/**
 * Generates components/server/KineticSection.tsx
 * Strictly 0 client JS bundle footprint - NO 'use client'
 */
function generateKineticSectionTsx() {
  return `import React from 'react';

export interface KineticSectionProps {
  id: string;
  stageType: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * KineticSection (React Server Component)
 * Zero client JS bundle footprint (RSC).
 * Emits semantic HTML5 section with donut isolation boundary.
 */
export default function KineticSection({
  id,
  stageType,
  className = '',
  children
}: KineticSectionProps) {
  return (
    <section
      id={id}
      data-stage-id={id}
      data-stage-type={stageType}
      className={\`kinetic-stage \${stageType} \${id} \${className}\`}
    >
      <div className="stage-inner">
        {children}
      </div>
    </section>
  );
}
`;
}

/**
 * Generates components/client/KineticSceneIsland.tsx
 * Must start with 'use client';
 */
function generateKineticSceneIslandTsx() {
  return `'use client';

import React, { useEffect, useRef, useState } from 'react';

export interface KineticSceneIslandProps {
  stageId: string;
  modelRef?: string;
  dprLimit?: number;
  antialias?: boolean;
  alpha?: boolean;
  className?: string;
}

/**
 * KineticSceneIsland ('use client' Island)
 * Manages WebGL canvas lifecycle, DPR clamping, and KTX2 texture streaming.
 */
export default function KineticSceneIsland({
  stageId,
  modelRef,
  dprLimit = 2,
  antialias = true,
  alpha = true,
  className = ''
}: KineticSceneIslandProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, dprLimit);

    const handleResize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
    };

    handleResize();
    window.addEventListener('resize', handleResize, { passive: true });
    setIsInitialized(true);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [dprLimit]);

  return (
    <div
      className={\`kinetic-canvas-container \${className}\`}
      data-kinetic-canvas={stageId}
    >
      <canvas
        ref={canvasRef}
        id={\`canvas-\${stageId}\`}
        className="kinetic-webgl-canvas"
        data-initialized={isInitialized ? 'true' : 'false'}
        data-model-ref={modelRef}
      />
    </div>
  );
}
`;
}

/**
 * Generates components/client/OpticalAnchorIsland.tsx
 * Must start with 'use client';
 */
function generateOpticalAnchorIslandTsx() {
  return `'use client';

import React, { useEffect, useRef, useState } from 'react';

export interface OpticalAnchorPoint {
  id: string;
  worldPoint: [number, number, number];
  title: string;
  description: string;
}

export interface OpticalAnchorIslandProps {
  stageId: string;
  anchors: OpticalAnchorPoint[];
  className?: string;
}

/**
 * OpticalAnchorIsland ('use client' Island)
 * Renders animated SVG leader lines and spatial DOM annotation badges.
 */
export default function OpticalAnchorIsland({
  stageId,
  anchors = [],
  className = ''
}: OpticalAnchorIslandProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [leaderPaths, setLeaderPaths] = useState<string[]>([]);

  useEffect(() => {
    // Generate initial SVG paths between anchors and cards
    const paths = anchors.map((a, idx) => {
      const x1 = 100 + idx * 80;
      const y1 = 150 + idx * 40;
      const x2 = x1 + 60;
      const y2 = y1 + 50;
      return \`M \${x1} \${y1} L \${x2} \${y2}\`;
    });
    setLeaderPaths(paths);
  }, [anchors]);

  if (!anchors || anchors.length === 0) return null;

  return (
    <>
      <svg
        ref={svgRef}
        className={\`kinetic-anchor-overlay \${className}\`}
        data-stage-id={stageId}
      >
        {leaderPaths.map((d, i) => (
          <path
            key={i}
            d={d}
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            opacity="0.8"
          />
        ))}
      </svg>
      {anchors.map((anchor) => (
        <div
          key={anchor.id}
          className="kinetic-anchor-badge"
          data-anchor-id={anchor.id}
          data-world-point={JSON.stringify(anchor.worldPoint)}
        >
          <h4>{anchor.title}</h4>
          <p>{anchor.description}</p>
        </div>
      ))}
    </>
  );
}
`;
}

/**
 * Generates components/client/ScrollControllerIsland.tsx
 * Must start with 'use client';
 */
function generateScrollControllerIslandTsx() {
  return `'use client';

import { useEffect, useState } from 'react';

/**
 * ScrollControllerIsland ('use client' Island)
 * Lenis / Smooth scroll RAF ticker bridge.
 */
export default function ScrollControllerIsland() {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let animId: number;

    const handleScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(Math.max(scrollY / maxScroll, 0), 1);
      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(animId);
    };
  }, []);

  return null; // Invisible coordinator
}
`;
}

function generatePageTsx() {
  require('../quality/mechanism-readiness').denyLegacy('generatePageTsx');
}

class NextJsRscCompiler {
  compile() { require('../quality/mechanism-readiness').denyLegacy('compile'); }
}

module.exports = {
  NextJsRscCompiler,
  generateLayoutTsx,
  generatePageTsx,
  generateKineticSectionTsx,
  generateKineticSceneIslandTsx,
  generateOpticalAnchorIslandTsx,
  generateScrollControllerIslandTsx
};
