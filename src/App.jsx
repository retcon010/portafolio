import React, { useEffect, useState } from "react";
import { initRubiksMotionSystem } from "../rubiks-motion.js";
import { createContactMailto } from "./contact.js";

const translations = {
  "Desarrollador Web Full Stack": "Full Stack Web Developer",
  "Sobre mí": "About Me",
  "Descargar currículum": "Download Resume",
  "CONÓCEME": "GET TO KNOW ME",
  "Resuelvo.": "I solve.",
  "Diseño.": "I design.",
  "Construyo.": "I build.",
  "Técnico Superior en Desarrollo de Aplicaciones Web enfocado en arquitectura Full Stack, integración de APIs REST y maquetación frontend responsive.": "Higher Vocational Technician in Web Application Development focused on Full Stack architecture, REST API integration, and responsive frontend development.",
  "Conocimiento práctico de Java, PHP, JavaScript, TypeScript y Python adquirido mediante formación y proyectos académicos. Perfil analítico orientado a resolver problemas técnicos con código limpio, estructura y aprendizaje continuo.": "Practical knowledge of Java, PHP, JavaScript, TypeScript, and Python gained through vocational training and academic projects. An analytical profile focused on solving technical problems with clean code, structure, and continuous learning.",
  "Frontend Responsive": "Responsive Frontend",
  "Resolución de problemas": "Problem Solving",
  "Aprendizaje continuo": "Continuous Learning",
  "Formación": "Education",
  "Desarrollo formativo": "Training Projects",
  "Técnico Superior en Desarrollo de Aplicaciones Web": "Higher Vocational Technician in Web Application Development",
  "Davante MasterD · Lleida, España · Sep 2024 - Jun 2026": "Davante MasterD · Lleida, Spain · Sep 2024 - Jun 2026",
  "Fundamentos Full Stack y desarrollo de APIs": "Full Stack fundamentals and API development",
  "Prácticas con Java, PHP y Node.js; APIs REST; MySQL y MongoDB; Docker y metodologías Scrum.": "Practice with Java, PHP, and Node.js; REST APIs; MySQL and MongoDB; Docker and Scrum methodologies.",
  "Enfoque actual": "Current Focus",
  "Arquitectura web responsive y backend organizado": "Responsive web architecture and organized backend",
  "Maquetación frontend optimizada, integración de APIs y aplicación de principios POO, SOLID y MVC en proyectos académicos.": "Optimized frontend development, API integration, and application of OOP, SOLID, and MVC principles in academic projects.",
  "FORMACIÓN Y HITOS": "EDUCATION & HIGHLIGHTS",
  "Aprender, construir, mejorar.": "Learn, build, improve.",
  "PUNTUACIÓN WEB B2B": "B2B WEB SCORE",
  "Rendimiento": "Performance",
  "TIEMPO DE CARGA": "LOAD TIME",
  "Idiomas nativos": "Native languages",
  "CASTELLANO · CATALÁN · FRANCÉS": "SPANISH · CATALAN · FRENCH",
  "Despliegue": "Deployment",
  "DESARROLLO ACTIVO": "ACTIVE DEVELOPMENT",
  "Código abierto, proyectos académicos y aprendizaje continuo.": "Open source, academic projects, and continuous learning.",
  "Repositorios públicos": "Public repositories",
  "En GitHub": "On GitHub",
  "Red profesional": "Professional network",
  "Seguidores": "Followers",
  "Ver perfil ↗": "View Profile ↗",
  "Perfil de GitHub ↗": "GitHub Profile ↗",
  "PROYECTOS DESTACADOS": "FEATURED PROJECTS",
  "Proyectos seleccionados": "Selected Projects",
  "Soluciones web responsive, APIs y bases de datos desarrolladas durante la formación y como proyectos personales de aprendizaje.": "Responsive web solutions, APIs, and databases developed through vocational training and personal learning projects.",
  "Frontend · 2026": "Frontend · 2026",
  "Plataforma web B2B responsive para gestión de servicios y contenidos. Interfaz optimizada con HTML semántico, CSS3 y JavaScript ES6+, rendimiento superior a 90 en Lighthouse y despliegue automatizado.": "Responsive B2B web platform for service and content management. Optimized interface with semantic HTML, CSS3, and JavaScript ES6+, Lighthouse performance above 90, and automated deployment.",
  "Ver proyecto ↗": "View Project ↗",
  "Ver código ↗": "View Code ↗",
  "Backend · 2026": "Backend · 2026",
  "Trabajo Final PHP / MySQL": "PHP / MySQL Final Project",
  "Proyecto final de desarrollo backend con PHP y MySQL. Implementación de persistencia de datos, operaciones CRUD y arquitectura organizada para la gestión de información.": "Backend development final project using PHP and MySQL. Implementation of data persistence, CRUD operations, and organized architecture for information management.",
  "JavaScript · 2026": "JavaScript · 2026",
  "Repositorio de ejercicios y prácticas JavaScript orientadas a consolidar fundamentos de desarrollo web, maquetación y componentes interactivos.": "Repository of JavaScript exercises and practices focused on strengthening web development fundamentals, layout, and interactive components.",
  "Formación · 2026": "Education · 2026",
  "Proyectos académicos DAW": "DAW Academic Projects",
  "Colección de desarrollos académicos con diferentes tecnologías frontend y backend: interfaces web, lógica de aplicación, trabajo con datos y despliegue de proyectos.": "Collection of academic projects using frontend and backend technologies: web interfaces, application logic, data handling, and project deployment.",
  "TECNOLOGÍAS": "TECHNOLOGY",
  "Habilidades": "Skills",
  "Tecnologías y herramientas utilizadas en formación y proyectos prácticos.": "Technologies and tools used in training and practical projects.",
  "Lenguajes": "Languages",
  "Herramientas & DevOps": "Tools & DevOps",
  "Arquitectura & metodología": "Architecture & Methodology",
  "CONTACTO": "CONTACT",
  "Construyamos": "Let's Build",
  "algo juntos.": "something together.",
  "Disponible para prácticas, proyectos colaborativos y oportunidades como desarrollador junior.": "Available for internships, collaborative projects, and junior developer opportunities.",
  "Currículum": "Resume",
  "Nombre": "Name",
  "Asunto": "Subject",
  "Mensaje": "Message",
  "Enviar mensaje": "Send Message"
};

const navItems = [
  ["#about", "Sobre mí", "About"],
  ["#achievements", "Formación", "Education"],
  ["#leetcode", "GitHub", "GitHub"],
  ["#projects", "Proyectos", "Projects"],
  ["#skills", "Habilidades", "Skills"],
  ["#contact", "Contacto", "Contact"]
];
const skills = [
  ["Frontend", "HTML5", "CSS3", "JavaScript", "TypeScript", "React", "Next.js", "Angular", "Astro", "Tailwind CSS", "SCSS/SASS"],
  ["Backend & DB", "Java", "Spring Boot", "PHP", "Laravel", "Node.js", "Express", "APIs RESTful", "JDBC", "MySQL", "PostgreSQL", "MongoDB", "SQL Server"],
  ["Lenguajes", "Python", "C", "C++", "C#", "SQL"],
  ["Herramientas & DevOps", "Git", "GitHub", "GitLab", "Docker", "Postman", "Bash", "Figma", "Jira", "Trello"],
  ["Arquitectura & metodología", "POO", "SOLID", "MVC", "Scrum", "Git Flow", "Responsive Web Design"]
];
const asset = path => `${import.meta.env.BASE_URL}${path}`;

function getAutomaticTheme() {
  try {
    const hour = Number(new Intl.DateTimeFormat(undefined, {
      hour: "numeric",
      hour12: false,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
    }).formatToParts(new Date()).find(part => part.type === "hour")?.value);
    return hour >= 19 || hour < 7 ? "dark" : "light";
  } catch {
    const hour = new Date().getHours();
    return hour >= 19 || hour < 7 ? "dark" : "light";
  }
}

function getInitialLanguage() {
  const requestedLanguage = new URLSearchParams(window.location.search).get("lang");
  if (requestedLanguage === "es" || requestedLanguage === "en") return requestedLanguage;
  return localStorage.getItem("portfolio-language") || "es";
}

function getInitialTheme() {
  return localStorage.getItem("portfolio-theme") || getAutomaticTheme();
}

function App() {
  const [language, setLanguage] = useState(getInitialLanguage);
  const [theme, setTheme] = useState(getInitialTheme);
  const [typedText, setTypedText] = useState("Aplicaciones web completas");
  const [messageLength, setMessageLength] = useState(0);
  const t = text => language === "en" ? (translations[text] || text) : text;
  const words = language === "en"
    ? ["Complete web applications", "RESTful APIs", "Frontend architecture", "Clean and scalable code"]
    : ["Aplicaciones web completas", "APIs RESTful", "Arquitectura frontend", "Código limpio y escalable"];

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = language;
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      "content",
      theme === "dark" ? "#171923" : "#f8f8f5"
    );
    document.title = language === "en"
      ? "Minu Evrard Massengo | Full Stack Developer"
      : "Minu Evrard Massengo | Desarrollador Web Full Stack";
    localStorage.setItem("portfolio-language", language);
  }, [language, theme]);

  useEffect(() => {
    const initialWord = words[0];
    let wordIndex = 0;
    let characterIndex = initialWord.length;
    let deleting = true;
    setTypedText(initialWord);
    const interval = window.setInterval(() => {
      const word = words[wordIndex];
      characterIndex += deleting ? -1 : 1;
      setTypedText(word.slice(0, characterIndex));
      if (deleting && characterIndex === 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
      } else if (!deleting && characterIndex === words[wordIndex].length) {
        deleting = true;
      }
    }, 75);
    return () => window.clearInterval(interval);
  }, [language]);

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(element => observer.observe(element));

    const progress = document.querySelector("#progress");
    const updateProgress = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = `${height ? (window.scrollY / height) * 100 : 0}%`;
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateProgress);
    };
  }, []);

  useEffect(() => initRubiksMotionSystem(), []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    localStorage.setItem("portfolio-theme", nextTheme);
    setTheme(nextTheme);
  };
  const toggleLanguage = () => {
    const nextLanguage = language === "es" ? "en" : "es";
    localStorage.setItem("portfolio-language", nextLanguage);
    setLanguage(nextLanguage);
  };
  const handleContactSubmit = event => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const mailto = createContactMailto({
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      subject: String(formData.get("subject") || "").trim(),
      message: String(formData.get("message") || "").trim()
    }, language);
    window.location.href = mailto;
  };
  const gridCells = Array.from({ length: 160 }, (_, index) => {
    const value = (index * 37 + 11) % 23;
    return <i className={value > 17 ? "on2" : value > 12 ? "on" : ""} key={index} />;
  });

  return (
    <>
      <div className="progress" id="progress" />
      <header className="topbar">
        <nav className="nav" aria-label="Primary navigation">
          {navItems.map(([href, spanish, english]) => (
            <a href={href} key={href}>{language === "en" ? english : spanish}</a>
          ))}
          <button className="theme-toggle" id="themeToggle" type="button" onClick={toggleTheme}
            aria-label={language === "en" ? (theme === "dark" ? "Switch to light mode" : "Switch to dark mode") : (theme === "dark" ? "Cambiar a modo día" : "Cambiar a modo noche")}>
            <span className="theme-icon" aria-hidden="true">{theme === "dark" ? "☀" : "☾"}</span>
            <span className="theme-label">{language === "en" ? (theme === "dark" ? "Light" : "Dark") : (theme === "dark" ? "Día" : "Noche")}</span>
          </button>
          <button className="language-toggle" id="languageToggle" type="button" onClick={toggleLanguage}
            aria-label={language === "en" ? "Switch language" : "Cambiar idioma"}>
            <span className="language-code">{language.toUpperCase()}</span>
          </button>
        </nav>
      </header>

      <div className="rubiks-motion-system" id="rubiksMotionSystem">
        <div className="rubiks-hitbox" id="rubiksHitbox" role="img" aria-label="Interactive 3D Rubik's cube" />
        <div className="rubiks-motion-stage" id="rubiksMotionStage">
          <div className="rubiks-motion-cluster" id="rubiksMotionCluster" />
        </div>
      </div>

      <main>
        <section id="hero" className="hero section">
          <div className="container hero-grid">
            <div className="hero-copy reveal">
              <h1>Minu Evrard<br />Massengo</h1>
              <p className="eyebrow">{t("Desarrollador Web Full Stack")}</p>
              <div className="terminal"><span>&gt;</span><span id="typed">{typedText}</span><i /></div>
              <a className="button" href={asset("assets/resume/resume.pdf")} target="_blank" rel="noopener noreferrer">
                {t("Descargar currículum")} <span className="download">↓</span>
              </a>
            </div>
            <div className="cube-wrap reveal" id="hero-cube-anchor" aria-hidden="true" />
          </div>
        </section>

        <section id="about" className="section about">
          <div className="container">
            <div className="section-heading reveal" data-about-header>
              <span>{t("CONÓCEME")}</span><h2>{t("Sobre mí")}</h2>
            </div>
            <div className="about-grid">
              <div className="about-copy reveal">
                <div className="statements"><span data-story-statement="0">{t("Resuelvo.")}</span><span data-story-statement="1">{t("Diseño.")}</span><em data-story-statement="2">{t("Construyo.")}</em></div>
                <p className="lead" data-about-bio>{t("Técnico Superior en Desarrollo de Aplicaciones Web enfocado en arquitectura Full Stack, integración de APIs REST y maquetación frontend responsive.")}</p>
                <p className="muted">{t("Conocimiento práctico de Java, PHP, JavaScript, TypeScript y Python adquirido mediante formación y proyectos académicos. Perfil analítico orientado a resolver problemas técnicos con código limpio, estructura y aprendizaje continuo.")}</p>
                <div className="capabilities">
                  <div><b>&lt;/&gt;</b><span>Full Stack Developer</span></div>
                  <div><b>⌁</b><span>{t("Frontend Responsive")}</span></div>
                  <div><b>ϟ</b><span>{t("Resolución de problemas")}</span></div>
                  <div><b>✦</b><span>{t("Aprendizaje continuo")}</span></div>
                </div>
              </div>
              <div className="timeline reveal">
                <div className="timeline-card-slot" data-about-card-slot="0">
                  <div className="timeline-card-bloom" data-about-card-bloom="0" aria-hidden="true" />
                  <article data-about-card="0"><div className="timeline-icon">▱</div><div data-about-card-content="0"><span>{t("Formación")}</span><h3>{t("Técnico Superior en Desarrollo de Aplicaciones Web")}</h3><p>{t("Davante MasterD · Lleida, España · Sep 2024 - Jun 2026")}</p></div></article>
                </div>
                <div className="timeline-card-slot" data-about-card-slot="1">
                  <div className="timeline-card-bloom" data-about-card-bloom="1" aria-hidden="true" />
                  <article data-about-card="1"><div className="timeline-icon">◫</div><div data-about-card-content="1"><span>{t("Desarrollo formativo")}</span><h3>{t("Fundamentos Full Stack y desarrollo de APIs")}</h3><p>{t("Prácticas con Java, PHP y Node.js; APIs REST; MySQL y MongoDB; Docker y metodologías Scrum.")}</p></div></article>
                </div>
                <div className="timeline-card-slot" data-about-card-slot="2">
                  <div className="timeline-card-bloom" data-about-card-bloom="2" aria-hidden="true" />
                  <article data-about-card="2"><div className="timeline-icon">⌘</div><div data-about-card-content="2"><span>{t("Enfoque actual")}</span><h3>{t("Arquitectura web responsive y backend organizado")}</h3><p>{t("Maquetación frontend optimizada, integración de APIs y aplicación de principios POO, SOLID y MVC en proyectos académicos.")}</p></div></article>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="achievements" className="section achievements">
          <div className="container">
            <div className="section-heading reveal"><span>{t("FORMACIÓN Y HITOS")}</span><h2>{t("Aprender, construir, mejorar.")}</h2></div>
            <div className="achievement-grid reveal">
              <article><img src={asset("assets/profile/avatar.png")} alt="Minu Evrard Massengo" /><div><h3>DAW</h3><p>2024–2026 · LLEIDA</p></div></article>
              <article><div className="milestone">+90</div><div><h3>Lighthouse</h3><p>{t("PUNTUACIÓN WEB B2B")}</p></div></article>
              <article><div className="milestone">&lt;1.5s</div><div><h3>{t("Rendimiento")}</h3><p>{t("TIEMPO DE CARGA")}</p></div></article>
              <article><div className="milestone">3</div><div><h3>{t("Idiomas nativos")}</h3><p>{t("CASTELLANO · CATALÁN · FRANCÉS")}</p></div></article>
              <article><div className="milestone">CI/CD</div><div><h3>{t("Despliegue")}</h3><p>GITHUB PAGES</p></div></article>
            </div>
          </div>
        </section>

        <section id="leetcode" className="section stats-section">
          <div className="container">
            <div className="section-heading reveal"><span>{t("DESARROLLO ACTIVO")}</span><h2>GitHub</h2><p>{t("Código abierto, proyectos académicos y aprendizaje continuo.")}</p></div>
            <div className="stats-grid reveal">
              <article className="stat-card">
                <div className="stats-top"><div><span className="label">{t("Repositorios públicos")}</span><strong>5</strong><small>{t("En GitHub")}</small></div><div className="ring">2026</div></div>
                <div className="mini-grid" id="activityGrid">{gridCells}</div>
                <a className="profile-link" href="https://github.com/retcon010" target="_blank" rel="noopener noreferrer">{t("Ver perfil ↗")}</a>
              </article>
              <article className="stat-card">
                <div className="stats-top"><div><span className="label">{t("Red profesional")}</span><strong>0</strong><small>{t("Seguidores")}</small></div><div className="ring">1</div></div>
                <div className="mini-grid" id="githubGrid">{gridCells}</div>
                <a className="profile-link" href="https://github.com/retcon010" target="_blank" rel="noopener noreferrer">{t("Perfil de GitHub ↗")}</a>
              </article>
            </div>
          </div>
        </section>

        <section id="projects" className="section projects">
          <div className="container">
            <div className="section-heading reveal"><span>{t("PROYECTOS DESTACADOS")}</span><h2>{t("Proyectos seleccionados")}</h2><p>{t("Soluciones web responsive, APIs y bases de datos desarrolladas durante la formación y como proyectos personales de aprendizaje.")}</p></div>
            <div className="project-list">
              <article className="project-card reveal"><div className="project-copy"><span>{t("Frontend · 2026")}</span><h3>Chrono Service</h3><p>{t("Plataforma web B2B responsive para gestión de servicios y contenidos. Interfaz optimizada con HTML semántico, CSS3 y JavaScript ES6+, rendimiento superior a 90 en Lighthouse y despliegue automatizado.")}</p><div className="tags">HTML5 CSS3 JavaScript GitHub Pages CI/CD</div><div className="actions"><a href="https://retcon010.github.io/chrono-service/" target="_blank" rel="noopener noreferrer">{t("Ver proyecto ↗")}</a><a href="https://github.com/retcon010/chrono-service" target="_blank" rel="noopener noreferrer">{t("Ver código ↗")}</a></div></div><div className="project-visual chrono"><div className="mock-nav" /><div className="mock-panel" /><div className="mock-panel short" /></div></article>
              <article className="project-card reveal"><div className="project-copy"><span>{t("Backend · 2026")}</span><h3>{t("Trabajo Final PHP / MySQL")}</h3><p>{t("Proyecto final de desarrollo backend con PHP y MySQL. Implementación de persistencia de datos, operaciones CRUD y arquitectura organizada para la gestión de información.")}</p><div className="tags">PHP MySQL HTML CSS CRUD</div><div className="actions"><a href="https://github.com/retcon010/TrabajoFinalPHP-ITMD" target="_blank" rel="noopener noreferrer">{t("Ver código ↗")}</a></div></div><div className="project-visual php"><div className="terminal-lines"><i /><i /><i /><i /></div></div></article>
              <article className="project-card reveal"><div className="project-copy"><span>{t("JavaScript · 2026")}</span><h3>JSCAMP</h3><p>{t("Repositorio de ejercicios y prácticas JavaScript orientadas a consolidar fundamentos de desarrollo web, maquetación y componentes interactivos.")}</p><div className="tags">JavaScript CSS HTML Responsive</div><div className="actions"><a href="https://github.com/retcon010/JSCAMP" target="_blank" rel="noopener noreferrer">{t("Ver código ↗")}</a></div></div><div className="project-visual js"><span>JS</span><div /></div></article>
              <article className="project-card reveal"><div className="project-copy"><span>{t("Formación · 2026")}</span><h3>{t("Proyectos académicos DAW")}</h3><p>{t("Colección de desarrollos académicos con diferentes tecnologías frontend y backend: interfaces web, lógica de aplicación, trabajo con datos y despliegue de proyectos.")}</p><div className="tags">HTML CSS JavaScript Java PHP Angular</div><div className="actions"><a href="https://github.com/retcon010/proyectos-academicos" target="_blank" rel="noopener noreferrer">{t("Ver código ↗")}</a></div></div><div className="project-visual academic"><div className="folder">DAW</div><div className="folder">WEB</div><div className="folder">API</div></div></article>
            </div>
          </div>
        </section>

        <section id="skills" className="section skills">
          <div className="container">
            <div className="section-heading reveal"><span>{t("TECNOLOGÍAS")}</span><h2>{t("Habilidades")}</h2><p>{t("Tecnologías y herramientas utilizadas en formación y proyectos prácticos.")}</p></div>
            <div className="skills-grid reveal">
              {skills.map(([heading, ...items]) => (
                <article key={heading}><h3>{t(heading)}</h3><div className="skill-tags">{items.map(item => <span key={item}>{item}</span>)}</div></article>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="section contact">
          <div className="container contact-grid">
            <div className="reveal"><span>{t("CONTACTO")}</span><h2>{t("Construyamos")}<br />{t("algo juntos.")}</h2><p>{t("Disponible para prácticas, proyectos colaborativos y oportunidades como desarrollador junior.")}</p><div className="socials"><a href="https://linkedin.com/in/minu-massengo-152835294/" target="_blank" rel="noopener noreferrer">LinkedIn</a><a href="https://github.com/retcon010" target="_blank" rel="noopener noreferrer">GitHub</a><a href="mailto:minumassengo@gmail.com">Email</a><a href={asset("assets/resume/resume.pdf")} target="_blank" rel="noopener noreferrer">{t("Currículum")}</a></div></div>
            <form className="contact-form reveal" onSubmit={handleContactSubmit}>
              <div className="field-row"><label>{t("Nombre")}<input name="name" required /></label><label>Email<input type="email" name="email" required /></label></div>
              <label>{t("Asunto")}<input name="subject" /></label>
              <label>{t("Mensaje")}<textarea maxLength={1000} id="message" name="message" required onChange={event => setMessageLength(event.target.value.length)} /><small><span id="count">{messageLength}</span> / 1000</small></label>
              <button type="submit">{t("Enviar mensaje")}</button>
              <p className="form-note">{language === "en"
                ? "Your email app will open so you can review and send the message."
                : "Se abrirá tu aplicación de correo para que revises y envíes el mensaje."}</p>
            </form>
          </div>
        </section>
      </main>
    </>
  );
}

export default App;
