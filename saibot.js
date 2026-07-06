/**
 * Sai-Bot: Client-Side Semantic Engine
 * A fully self-contained, offline-capable NLP simulation trained on Sai Chintamani's portfolio.
 */

(function() {
  // Wait for DOM to load
  document.addEventListener('DOMContentLoaded', () => {
    
    // Inject Sai-Bot UI into the body
    const botHTML = `
      <div id="saibot-container" style="position: fixed; bottom: 30px; right: 30px; width: 350px; max-height: 500px; background: rgba(5, 6, 10, 0.85); border: 1px solid rgba(34, 211, 238, 0.3); border-radius: 12px; z-index: 9999; backdrop-filter: blur(10px); display: flex; flex-direction: column; font-family: 'Geist Mono', monospace; box-shadow: 0 10px 30px rgba(0,0,0,0.5); overflow: hidden; transform: translateY(120%); transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);">
        
        <!-- Header -->
        <div style="background: rgba(34, 211, 238, 0.1); padding: 12px 16px; border-bottom: 1px solid rgba(34, 211, 238, 0.2); display: flex; justify-content: space-between; align-items: center; cursor: pointer;" id="saibot-header">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 10px; height: 10px; border-radius: 50%; background: #22d3ee; box-shadow: 0 0 10px #22d3ee; animation: pulse 2s infinite;"></div>
            <span style="color: #22d3ee; font-weight: bold; font-size: 0.9rem; letter-spacing: 1px;">Sai-Bot (Agentic AI)</span>
          </div>
          <button id="saibot-close" style="background: none; border: none; color: #8b5cf6; cursor: pointer; font-size: 1.2rem;">&times;</button>
        </div>

        <!-- Chat History -->
        <div id="saibot-history" style="flex-grow: 1; padding: 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; max-height: 350px;">
          <div style="color: #e2e8f0; font-size: 0.85rem; background: rgba(139, 92, 246, 0.15); padding: 10px; border-radius: 8px; border-left: 2px solid #8b5cf6; line-height: 1.4;">
            Initializing neural link...<br>
            Loaded <b>Sai Chintamani's</b> cognitive profile.<br>
            Ask me anything about his projects, Kaggle, or hackathons!
          </div>
        </div>

        <!-- Input Area -->
        <div style="padding: 12px; border-top: 1px solid rgba(34, 211, 238, 0.2); display: flex; gap: 8px;">
          <input type="text" id="saibot-input" placeholder="Query data..." style="flex-grow: 1; background: rgba(0,0,0,0.5); border: 1px solid rgba(34, 211, 238, 0.2); border-radius: 6px; padding: 8px 12px; color: #fff; font-family: 'Geist Mono', monospace; font-size: 0.85rem; outline: none; transition: border-color 0.2s;">
          <button id="saibot-send" style="background: rgba(34, 211, 238, 0.1); border: 1px solid rgba(34, 211, 238, 0.4); color: #22d3ee; border-radius: 6px; padding: 0 12px; cursor: pointer; transition: all 0.2s; font-weight: bold;">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
          </button>
        </div>
      </div>
      
      <!-- Floating Trigger Button -->
      <button id="saibot-trigger" style="position: fixed; bottom: 30px; right: 30px; width: 60px; height: 60px; border-radius: 50%; background: rgba(5, 6, 10, 0.9); border: 1px solid #22d3ee; box-shadow: 0 0 20px rgba(34, 211, 238, 0.3); z-index: 9998; cursor: pointer; display: flex; justify-content: center; align-items: center; transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);">
        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"></path><rect x="4" y="8" width="16" height="12" rx="2" ry="2"></rect><path d="M2 14h2"></path><path d="M20 14h2"></path><path d="M15 13v2"></path><path d="M9 13v2"></path></svg>
      </button>

      <style>
        #saibot-input:focus { border-color: #22d3ee !important; }
        #saibot-send:hover { background: rgba(34, 211, 238, 0.3) !important; }
        #saibot-trigger:hover { transform: scale(1.1); box-shadow: 0 0 30px rgba(34, 211, 238, 0.5); }
        .bot-msg { color: #e2e8f0; font-size: 0.85rem; background: rgba(34, 211, 238, 0.05); padding: 10px; border-radius: 8px; border-left: 2px solid #22d3ee; line-height: 1.4; white-space: pre-wrap; }
        .user-msg { color: #fff; font-size: 0.85rem; background: rgba(255,255,255,0.05); padding: 10px; border-radius: 8px; border-right: 2px solid #a1a1aa; line-height: 1.4; align-self: flex-end; max-width: 85%; }
        @keyframes pulse { 0% { opacity: 0.5; } 50% { opacity: 1; } 100% { opacity: 0.5; } }
      </style>
    `;
    document.body.insertAdjacentHTML('beforeend', botHTML);

    const container = document.getElementById('saibot-container');
    const trigger = document.getElementById('saibot-trigger');
    const closeBtn = document.getElementById('saibot-close');
    const input = document.getElementById('saibot-input');
    const sendBtn = document.getElementById('saibot-send');
    const history = document.getElementById('saibot-history');

    // UI Logic
    let isOpen = false;
    
    function toggleBot() {
      isOpen = !isOpen;
      if (isOpen) {
        container.style.transform = 'translateY(0)';
        trigger.style.transform = 'scale(0)';
        trigger.style.pointerEvents = 'none';
        setTimeout(() => input.focus(), 400);
      } else {
        container.style.transform = 'translateY(120%)';
        trigger.style.transform = 'scale(1)';
        trigger.style.pointerEvents = 'all';
      }
    }

    // Overdrive Easter Egg Logic
    let triggerClicks = 0;
    let triggerTimeout;
    let isOverdrive = false;

    function triggerOverdrive() {
      if(isOverdrive) return;
      isOverdrive = true;
      
      // Cyberpunk Red shift
      document.documentElement.style.setProperty('--c-acc', '#ef4444'); // Red accent
      document.documentElement.style.setProperty('--c-bg', '#000000');
      document.body.style.filter = 'contrast(1.2) sepia(0.3) hue-rotate(-30deg)';
      
      // Intense Glitch Effect
      document.body.style.animation = 'glitch 0.2s infinite';
      setTimeout(() => document.body.style.animation = '', 600);
      
      // Auto-open bot with secret message
      if(!isOpen) toggleBot();
      const sysDiv = document.createElement('div');
      sysDiv.className = 'bot-msg';
      sysDiv.style.borderColor = '#ef4444';
      sysDiv.style.color = '#ef4444';
      sysDiv.innerHTML = '<b>[SYSTEM OVERRIDE]</b><br>You found the Overdrive terminal. All limits removed.';
      history.appendChild(sysDiv);
      history.scrollTop = history.scrollHeight;
    }

    trigger.addEventListener('click', (e) => {
      toggleBot();
      triggerClicks++;
      clearTimeout(triggerTimeout);
      if (triggerClicks >= 5) {
        triggerOverdrive();
        triggerClicks = 0;
      }
      triggerTimeout = setTimeout(() => triggerClicks = 0, 500);
    });
    
    closeBtn.addEventListener('click', toggleBot);
    document.getElementById('saibot-header').addEventListener('click', (e) => {
      if (e.target !== closeBtn) toggleBot();
    });

    // 1. High-Priority Knowledge Base Data
    const kb = [
      { text: "For the ISRO Bharatiya Antariksh Hackathon 2026, Sai led team 'Dark Space' to build Lumina. It's an intelligent web portal for geospatial data integration using Google Maps API, fetching live AQI and ISRO satellite imagery via geospatial bounding boxes. He also competed at CYGNUS 2025.", type: "core", trigger: "isro hackathon cygnus lumina space" },
      { text: "Sai participated in the Kaggle x Google 5 Days of Agentic AI collaboration. For the capstone, he engineered MediReach AI, a multi-agent healthcare orchestrator. He created custom datasets, built a Vibecoding Agents writeup, and published the full orchestrator code on his Kaggle profile.", type: "core", trigger: "kaggle vibecoding capstone agentic ai google" },
      { text: "MediReach AI is a deeply engineered 'Healthcare OS' featuring a multi-agent architecture. It assesses symptoms, finds nearby facilities (Google Places), analyzes medical documents via vision models, and looks up government health schemes, all powered by structured JSON-Schema prompting.", type: "core", trigger: "medireach healthcare medical disease os" },
      { text: "Samvaad AI (Project 05) is an intelligent document-verification and scholarship eligibility engine. It uses OCR and NLP to process student documents, cross-referencing state/central schemes dynamically to match students with financial aid.", type: "core", trigger: "samvaad scholarship eligibility document" },
      { text: "The AI Roadmap Visualizer (MCP) connects directly to Anthropic's Model Context Protocol. Sai built a full-stack Next.js app using Neo4j graph databases to map out highly complex, multi-agent workflows.", type: "core", trigger: "mcp model context protocol roadmap visualizer" },
      { text: "PrepMind AI is an EdTech platform using generative learning paths. It acts as an AI tutor, modifying its curriculum based on the student's real-time exam performance.", type: "core", trigger: "prepmind edtech generative learning exam tutor" },
      { text: "Sai's tech stack includes React, Next.js, Node.js, Python, TypeScript, and Three.js (WebGL). For Cloud & Data, he uses Google Cloud, Oracle Cloud, Supabase, Postgres, and Neo4j. He holds certifications from Oracle and Google Cloud/Coursera.", type: "core", trigger: "tech stack skills language cloud tools framework react python" },
      { text: "Sai Chintamani is an AI Engineering student at GHRCE Nagpur (3rd Year, 5th Sem) with a CGPA of 8.72/10. He is currently looking for Summer/Winter 2026 Internships in AI/ML or full-stack roles.", type: "core", trigger: "education college nagpur ghrce cgpa marks grades internship degree" },
      { text: "Contact Details:\nEmail: saichintamani5@gmail.com\nLinkedIn & GitHub are linked in the footer. Feel free to reach out for hiring or collaborations!", type: "core", trigger: "contact email hire job reach phone call number connect" },
      { text: "Hello! I am Sai-Bot, an Agentic AI assistant engineered specifically to help you explore Sai Chintamani's portfolio. Ask me about his projects, his Kaggle achievements, or his technical skills!", type: "core", trigger: "hello hi hey who are you bot" }
    ];

    // 2. DOM Crawler for Dynamic Website Content (Omniscience Engine)
    let omniscienceIndex = [...kb];
    
    setTimeout(() => {
      const elements = document.querySelectorAll('.site-wrapper h1, .site-wrapper h2, .site-wrapper h3, .site-wrapper p, .site-wrapper li, .site-wrapper .tag');
      
      elements.forEach(el => {
        const text = el.innerText.trim();
        if(text.length > 10 && text.length < 350) {
          // Crawled DOM elements use the text itself as the trigger field for Fuse to index
          omniscienceIndex.push({ text: text, type: "crawled", trigger: text });
        }
      });
      
      if (typeof Fuse !== 'undefined') {
        window.saiFuse = new Fuse(omniscienceIndex, {
          keys: ['trigger'],
          includeScore: true,
          threshold: 0.4, // Stricter threshold for better accuracy
          ignoreLocation: true,
          useExtendedSearch: true
        });
        console.log("Sai-Bot Omniscience Engine v2 Initialized with " + omniscienceIndex.length + " data nodes.");
      }
    }, 1500);

    const fallbacks = [
      "I'm deeply focused on Sai's technical stack. Could you rephrase your question?",
      "I scanned the portfolio but couldn't find an exact match for that. Try asking about 'contact', 'Kaggle', 'ISRO', or 'CGPA'!",
      "I am a specialized semantic engine trained on Sai Chintamani's portfolio. Try asking about specific projects."
    ];

    // 3. Semantic Engine Logic & Memory
    function getResponse(query) {
      const q = query.toLowerCase();
      
      // Name Memory Logic
      const nameMatch = q.match(/i am ([a-z\s]+)|i'm ([a-z\s]+)|my name is ([a-z\s]+)/i);
      if (nameMatch) {
        const name = (nameMatch[1] || nameMatch[2] || nameMatch[3]).trim();
        localStorage.setItem('sai_bot_user_name', name);
        return `Nice to meet you, ${name}! I've saved your name to my local matrix. How can I help you explore Sai's portfolio today?`;
      }

      // Greeting with Memory
      if (q.includes("hello") || q.includes("hi ") || q === "hi" || q.includes("hey")) {
        const savedName = localStorage.getItem('sai_bot_user_name');
        if (savedName) {
          return `Welcome back, ${savedName}! Ask me anything about Sai's projects, CGPA, or skills!`;
        }
        return "Hello! I am Sai-Bot, an Agentic AI assistant. I have scanned this entire website—ask me anything about his projects, CGPA, or how to contact him!";
      }
      
      // Explicit Contact Overrides
      if (q === "contact" || q === "email" || q === "hire" || q === "phone") {
         return kb.find(k => k.trigger.includes("contact")).text;
      }

      if (!window.saiFuse) return "Still building my neural network... please try again in a moment.";

      // Fuzzy search the omniscience index
      const results = window.saiFuse.search(query);
      
      if (results.length > 0) {
        const best = results[0];
        
        // Stricter fallback score
        if (best.score > 0.5) {
           return fallbacks[Math.floor(Math.random() * fallbacks.length)];
        }

        if (best.item.type === 'crawled') {
          return "Based on my scan of the portfolio data:\n\n\"" + best.item.text + "\"";
        }
        
        return best.item.text;
      }
      
      return fallbacks[Math.floor(Math.random() * fallbacks.length)];
    }

    // Typing simulation
    async function typeText(element, text, speed = 15) {
      element.innerHTML = "";
      for (let i = 0; i < text.length; i++) {
        // Handle basic HTML tags in string
        if (text[i] === '<') {
          let tag = "";
          while(text[i] !== '>' && i < text.length) {
            tag += text[i];
            i++;
          }
          tag += '>';
          element.innerHTML += tag;
        } else {
          element.innerHTML += text[i];
        }
        history.scrollTop = history.scrollHeight;
        await new Promise(r => setTimeout(r, speed));
      }
    }

    async function handleSend() {
      const text = input.value.trim();
      if (!text) return;

      // Add user message
      const userDiv = document.createElement('div');
      userDiv.className = 'user-msg';
      userDiv.textContent = text;
      history.appendChild(userDiv);
      
      input.value = '';
      history.scrollTop = history.scrollHeight;

      // Add thinking indicator
      const botDiv = document.createElement('div');
      botDiv.className = 'bot-msg';
      botDiv.innerHTML = '<span style="opacity:0.5">Processing query...</span>';
      history.appendChild(botDiv);
      history.scrollTop = history.scrollHeight;

      // Simulate latency
      await new Promise(r => setTimeout(r, 600 + Math.random() * 400));

      // Get and type response
      const response = getResponse(text);
      await typeText(botDiv, response);
    }

    sendBtn.addEventListener('click', handleSend);
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') handleSend();
    });

  });
})();
