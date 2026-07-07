<div align="center">
  
  <!-- Animated Header Banner -->
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:0f172a,50:6366f1,100:22d3ee&height=230&section=header&text=SAI%20CHINTAMANI&fontSize=55&fontColor=ffffff&fontAlignY=35&desc=AI%20Engineering%20Portfolio%20•%20Deep%20Tech%20•%20Sci-Fi%20Aesthetic&descSize=16&descAlignY=55&animation=twinkling" width="100%" />

  <br />

  <!-- Typing SVG Animation -->
  <a href="https://sai-chintamani-portfolio.vercel.app">
    <img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=600&size=22&duration=3000&pause=1000&color=22D3EE&center=true&vCenter=true&multiline=true&repeat=true&width=600&height=80&lines=I+build+the+whole+stack+%E2%80%94;from+the+interface+down+to+the+retrieval+math." alt="Typing SVG" />
  </a>

  <br /><br />

  <!-- Live Badges -->
  <a href="https://sai-chintamani-portfolio.vercel.app"><img src="https://img.shields.io/badge/🌐_LIVE-sai--chintamani--portfolio.vercel.app-22d3ee?style=for-the-badge&labelColor=0f172a" /></a>
  <img src="https://img.shields.io/badge/Status-Deployed_✓-10b981?style=for-the-badge&labelColor=0f172a" />
  <img src="https://img.shields.io/badge/CGPA-8.72%2F10-8b5cf6?style=for-the-badge&labelColor=0f172a" />
  <img src="https://img.shields.io/badge/Projects-5_Shipped-f59e0b?style=for-the-badge&labelColor=0f172a" />

</div>

---

## 💻 Core Technologies

<div align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" />
  <img src="https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=three.js&logoColor=white" />
  <img src="https://img.shields.io/badge/GSAP-88CE02?style=for-the-badge&logo=greensock&logoColor=black" />
  <img src="https://img.shields.io/badge/WebGL-990000?style=for-the-badge&logo=webgl&logoColor=white" />
  <img src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" />
  <img src="https://img.shields.io/badge/Fuse.js-FF6F61?style=for-the-badge" />
</div>

<br/>

## 🏛️ Architecture Overview

This isn't a template — it's a hand-built, zero-framework portfolio engineered as a **single-page application** with a deep tech, sci-fi aesthetic. Every animation, every 3D scene, every interactive search is written from scratch.

### 🌐 System Topology

```mermaid
graph TB
    classDef core fill:#0f172a,stroke:#22d3ee,stroke-width:3px,color:#fff
    classDef viz fill:#1e1b4b,stroke:#8b5cf6,stroke-width:3px,color:#fff
    classDef ui fill:#064e3b,stroke:#10b981,stroke-width:3px,color:#fff
    classDef data fill:#451a03,stroke:#f59e0b,stroke-width:3px,color:#fff

    subgraph Browser ["Client-Side Runtime (Zero Backend)"]
        HTML["index.html<br/>Single Page Application"]:::core
        CSS["styles.css<br/>Custom Design System"]:::core
        JS["common.js<br/>Engine (58KB)"]:::core
    end

    subgraph ThreeJS ["WebGL 3D Layer (Three.js r128)"]
        HeroGlobe["Hero Globe<br/>IcosahedronGeometry + Bloom"]:::viz
        MCPLatent["MCP Latent Space<br/>180-Particle Network"]:::viz
        MediReach3D["MediReach<br/>DNA Helix + Anatomical Core"]:::viz
        PrepMind3D["PrepMind<br/>Notebook + Page Physics"]:::viz
        Samvaad3D["SamvaadAI<br/>Shield + Orbital Ring"]:::viz
        NeuralBG["Neural Network Background<br/>150 Particles + Line Segments"]:::viz
    end

    subgraph UX ["Interactive Systems"]
        CmdPalette["Command Palette<br/>Ctrl+K / Cmd+K"]:::ui
        Terminal["Interactive Terminal<br/>Typed Commands"]:::ui
        TiltCards["3D Tilt Cards<br/>Mouse-Tracking Parallax"]:::ui
        SaiBot["SaiBot AI Assistant<br/>Conversational Interface"]:::ui
        Search["TF-IDF Live Search<br/>Cosine Similarity Engine"]:::ui
        DownloadPortal["Document Portal<br/>Blob-Based Downloads"]:::ui
    end

    subgraph Animation ["Animation Pipeline"]
        GSAP["GSAP ScrollTrigger<br/>Scroll-Synced Reveals"]:::data
        Lenis["Lenis<br/>Smooth Scroll Physics"]:::data
        AudioSynth["Spatial Audio Synthesizer<br/>Web Audio API"]:::data
        Workflow["Data Pipeline Viz<br/>Pinned Scroll + SVG Packet"]:::data
    end

    HTML --> JS
    HTML --> CSS
    JS --> ThreeJS
    JS --> UX
    JS --> Animation
```

### ⚡ Page Load & Render Sequence

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant H as index.html
    participant L as Libraries (CDN)
    participant E as common.js Engine
    participant W as WebGL Scenes
    participant U as UX Systems

    Note over B, U: Initial Page Load
    B->>H: Parse DOM (1015 lines)
    H->>L: Load Three.js r128, GSAP, Lenis, Fuse.js
    L-->>H: Libraries Ready

    Note over E, U: Engine Boot Sequence
    H->>E: Execute common.js (deferred)
    activate E
    
    par Parallel Initialization
        E->>E: Initialize Lenis Smooth Scroll
        E->>E: Boot Neural Network Background (150 particles)
        E->>E: Start Custom Magnetic Cursor
        E->>E: Connect Live GitHub API (HUD)
    end

    E->>W: Mount 3D Scenes
    activate W
    par WebGL Scene Construction
        W->>W: Hero Globe (Icosahedron + Bloom Post-Processing)
        W->>W: MCP Latent Space (180-node network + parallax)
        W->>W: MediReach DNA Helix (PhysicalMaterial)
        W->>W: PrepMind Notebook (CanvasTexture + Page Hinges)
        W->>W: SamvaadAI Shield (Octahedron + Orbital Ring)
    end
    W-->>E: All Scenes Rendering at 60 FPS
    deactivate W

    E->>U: Initialize UX Systems
    activate U
    par Interactive Systems
        U->>U: Command Palette (Ctrl+K listener)
        U->>U: Interactive Terminal (typewriter engine)
        U->>U: TF-IDF Search Index (build corpus)
        U->>U: GSAP ScrollTrigger Animations
        U->>U: 3D Tilt Card Effects
        U->>U: Spatial Audio Synthesizer
        U->>U: Download Portal (fetch+blob)
    end
    U-->>E: All Systems Active
    deactivate U
    
    E-->>B: Portfolio Fully Interactive
    deactivate E
```

---

## 🎯 What's Inside

### 📐 Sections & Features

| Section | What It Does | Tech Under the Hood |
|---|---|---|
| **Hero** | Cinematic intro with interactive terminal, 3D wireframe globe, satellite orbits | Three.js `IcosahedronGeometry`, `UnrealBloomPass` post-processing, typewriter engine |
| **About** | Bio + competency strip with staggered CSS animation | GSAP `ScrollTrigger` reveals, `TorusKnot` 3D accent |
| **How I Build** | 5-stage workflow with scroll-pinned SVG data packet animation | GSAP `ScrollTrigger` pin + scrub, SVG path animation |
| **Projects (×5)** | Each project has its own massive 3D WebGL visualization, animated watermark, and deep feature list | Three.js `MeshPhysicalMaterial`, mouse-tracking parallax, `CanvasTexture` |
| **Live Search** | Real TF-IDF + cosine similarity search running in-browser over project corpus | From-scratch IDF computation, tokenization, vector dot product |
| **Skills** | Categorized skill grid (Languages, Frameworks, AI/ML, Data, Tools) | CSS Grid with staggered reveal |
| **Credentials** | Certifications & hackathon events | Scroll-triggered reveal |
| **Requirements** | Animated checkmark grid mapping JD requirements → proof | `IntersectionObserver`, SVG stroke animation |
| **Document Portal** | One-click Résumé & CV download with pulse animation | `fetch` → `Blob` → `URL.createObjectURL` |
| **Contact Footer** | Email, GitHub, LinkedIn, Kaggle + particle swarm background | Canvas 2D swarm animation |

### 🕹️ Interactive Systems

| System | Trigger | Description |
|---|---|---|
| **Command Palette** | `Ctrl+K` / `Cmd+K` | Fuzzy-searchable command list — navigate sections, download documents, open socials, trigger SaiBot |
| **Interactive Terminal** | Hero section | Fully functional command-line: `whoami`, `skills`, `projects`, `help`, `clear` |
| **SaiBot** | Floating button | AI conversational assistant that answers questions about Sai's background |
| **3D Tilt Cards** | Mouse hover | `perspective(700px)` transform with real-time X/Y rotation tracking |
| **Spatial Audio** | Auto-enabled on interaction | Web Audio API synthesizer — drone (hero), clicks (mid), heartbeat (bottom) |
| **Smooth Scroll** | Automatic | Lenis physics-based smooth scrolling with custom easing |
| **Live HUD** | Top-left corner | Real-time GitHub repo count (live API) + Kaggle rank badge |

---

## 🔬 3D WebGL Scenes — Technical Breakdown

Every project card has its own unique Three.js scene. No static images. No placeholders.

```mermaid
graph LR
    classDef scene fill:#1e1b4b,stroke:#8b5cf6,stroke-width:2px,color:#fff
    classDef mat fill:#064e3b,stroke:#10b981,stroke-width:2px,color:#fff
    classDef fx fill:#451a03,stroke:#f59e0b,stroke-width:2px,color:#fff

    subgraph Lumina ["🌙 Lumina — Hero"]
        L1["IcosahedronGeometry(1.6, 2)"]:::scene
        L2["MeshStandardMaterial<br/>wireframe, opacity 0.55"]:::mat
        L3["UnrealBloomPass<br/>strength: 1.2, radius: 0.5"]:::fx
        L4["3× Orbiting Satellites"]:::scene
    end

    subgraph MCP ["🧠 MCP Latent Space"]
        M1["180 Point Particles"]:::scene
        M2["IcosahedronGeometry Frame<br/>wireframe, opacity 0.4"]:::mat
        M3["OctahedronGeometry Core<br/>solid purple, opacity 0.85"]:::mat
        M4["Dynamic Line Segments<br/>distance threshold: 2.5"]:::fx
    end

    subgraph Medi ["💊 MediReach"]
        D1["DNA Double Helix<br/>SphereGeometry nodes"]:::scene
        D2["MeshPhysicalMaterial<br/>metalness: 0.9, clearcoat: 1.0"]:::mat
        D3["Pulsing PointLight<br/>emissive glow cycle"]:::fx
    end

    subgraph Prep ["📓 PrepMind"]
        P1["PlaneGeometry Pages<br/>10-page book with hinges"]:::scene
        P2["CanvasTexture Logo<br/>512×512 programmatic render"]:::mat
        P3["MeshPhysicalMaterial<br/>clearcoat: 1.0, roughness: 0.2"]:::fx
    end

    subgraph Sam ["🛡️ SamvaadAI"]
        S1["OctahedronGeometry Shield"]:::scene
        S2["TorusGeometry Orbital Ring"]:::mat
        S3["Mouse-Tracking Parallax<br/>quaternion-based rotation"]:::fx
    end
```

---

## 🔍 Live TF-IDF Search Engine

The search bar on the portfolio **actually runs** the TF-IDF algorithm in your browser — no API calls, no backend.

```mermaid
flowchart LR
    classDef step fill:#0f172a,stroke:#22d3ee,stroke-width:2px,color:#fff
    classDef math fill:#1e1b4b,stroke:#8b5cf6,stroke-width:2px,color:#fff

    A["User Types Query"]:::step --> B["Tokenize & Lowercase"]:::step
    B --> C["Compute TF<br/>(term frequency per doc)"]:::math
    C --> D["Compute IDF<br/>log(N / df_t)"]:::math
    D --> E["Build TF-IDF Vectors<br/>(query + all 30 corpus docs)"]:::math
    E --> F["Cosine Similarity<br/>dot(q,d) / (||q|| × ||d||)"]:::math
    F --> G["Sort by Score<br/>Render Top Results"]:::step
```

**Corpus:** 30 natural-language sentences extracted from the 5 project descriptions.  
**Runs in:** ~2ms per query, entirely client-side in vanilla JavaScript.

---

## 📁 Project Structure

```
portfolio/
├── index.html              # Single-page application (1015 lines)
├── styles.css              # Custom design system (35KB)
├── common.js               # Core engine — all logic (58KB)
│   ├── Live API HUD
│   ├── Lenis Smooth Scroll
│   ├── Custom Magnetic Cursor
│   ├── 3D Neural Network Background
│   ├── GSAP Scroll Animations
│   ├── Interactive Terminal Engine
│   ├── Mini 3D Accent Mounts
│   ├── Animated Checkmark Observer
│   ├── 3D Tilt Card Effects
│   ├── Spatial Audio Synthesizer
│   ├── Workflow Scroll Pinning
│   ├── MCP Latent Space 3D Network
│   ├── PrepMind AI 3D Scene
│   ├── MediReach AI 3D Scene
│   ├── SamvaadAI 3D Scene
│   ├── Swarm Canvas Background
│   ├── Command Palette (Ctrl+K)
│   └── Neural Network WebGL Background
├── saibot.js               # AI Assistant bot (15KB)
├── mcp.js                  # MCP case study page logic
├── mcp.html                # MCP deep research case study
├── lumina.html              # Lumina deep research case study
├── Sai_Chintamani_Resume.docx  # Downloadable résumé
├── Sai_Chintamani_CV.docx      # Downloadable CV
└── styles.css               # Full design system
```

---

## 🚀 Quick Start

```bash
# Clone the repository
git clone https://github.com/saichintamani/portfolio.git
cd portfolio

# Serve locally (any static server works)
npx serve .
# or
python -m http.server 8080

# Open in browser
# http://localhost:8080
```

> **No build step. No dependencies. No framework.** Just open `index.html` — everything runs client-side.

---

## 🌐 Deployment

Deployed on **Vercel** with automatic Git integration:

```bash
# Every push to master auto-deploys
git add .
git commit -m "your changes"
git push origin master
```

**Live URL:** [sai-chintamani-portfolio.vercel.app](https://sai-chintamani-portfolio.vercel.app)

---

## 📊 Tech Stack Summary

```mermaid
pie title Portfolio Technology Distribution
    "Vanilla JavaScript (common.js)" : 45
    "HTML Structure (index.html)" : 20
    "CSS Design System (styles.css)" : 15
    "Three.js WebGL Scenes" : 12
    "GSAP Animations" : 5
    "Audio + Misc" : 3
```

---

## 🎨 Design Philosophy

| Principle | Implementation |
|---|---|
| **Deep Tech / Sci-Fi** | Dark backgrounds (`#0a0a0f`), neon cyan (`#22d3ee`), emerald (`#10b981`), deep purple (`#8b5cf6`) |
| **No Placeholders** | Every 3D scene is real WebGL geometry, not an image |
| **Zero Framework** | Pure HTML + CSS + JS — no React, no Next.js, no build tools |
| **Performance** | `IntersectionObserver` for lazy rendering, `requestAnimationFrame` for 60 FPS, `MeshPhysicalMaterial` with high metalness |
| **Honest Copy** | Every project description explains what the system actually does, not the rounded-up marketing version |

---

## 🔗 Featured Projects

| # | Project | Live Link | GitHub |
|---|---|---|---|
| 01 | **Lumina** — ISRO BAH 2026 Lunar Digital Twin | [Launch](https://antigravity-five-snowy.vercel.app/) | [Source](https://github.com/saichintamani/Lumina-) |
| 02 | **SAI Roadmap MCP** — Semantic Search + MCP Server | — | [Source](https://github.com/saichintamani/sai-roadmap-mcp) |
| 03 | **MediReach AI** — Healthcare OS (Google × Kaggle) | [Launch](https://medireach-gamma.vercel.app/) | [Source](https://github.com/saichintamani/MediReach-AI) |
| 04 | **PrepMind AI** — Placement Prep SaaS | [Launch](https://prep-mind-ai-chi.vercel.app/) | [Source](https://github.com/saichintamani/PrepMind-Ai) |
| 05 | **SamvaadAI** — Education Funding Intelligence | [Launch](https://web-theta-three-17.vercel.app/) | [Source](https://github.com/saichintamani/SamvaadAI) |

---

## 📬 Contact

<div align="center">
  <a href="mailto:saichintamani5@gmail.com"><img src="https://img.shields.io/badge/Email-saichintamani5@gmail.com-22d3ee?style=for-the-badge&logo=gmail&logoColor=white&labelColor=0f172a" /></a>
  <a href="https://github.com/saichintamani"><img src="https://img.shields.io/badge/GitHub-saichintamani-8b5cf6?style=for-the-badge&logo=github&logoColor=white&labelColor=0f172a" /></a>
  <a href="https://www.linkedin.com/in/sai-chintamani"><img src="https://img.shields.io/badge/LinkedIn-sai--chintamani-0077B5?style=for-the-badge&logo=linkedin&logoColor=white&labelColor=0f172a" /></a>
  <a href="https://www.kaggle.com/saichintamaniai"><img src="https://img.shields.io/badge/Kaggle-saichintamaniai-20BEFF?style=for-the-badge&logo=kaggle&logoColor=white&labelColor=0f172a" /></a>
</div>

---

<div align="center">
  
  <!-- Animated Footer -->
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:22d3ee,50:8b5cf6,100:0f172a&height=120&section=footer" width="100%" />
  
  <br />
  
  <sub>rendered client-side · starfield + search both run in your browser, no backend</sub>
  
  <br /><br />
  
  <!-- GitHub Stats Snake Animation -->
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saichintamani/saichintamani/output/github-snake-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/saichintamani/saichintamani/output/github-snake.svg" />
    <img alt="github-snake" src="https://raw.githubusercontent.com/saichintamani/saichintamani/output/github-snake-dark.svg" />
  </picture>

</div>
