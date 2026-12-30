
import { useState } from "react";

import {
  Code2,
  Braces,
  Database,
  Layers,
  Terminal,
  Search,
  Bell,
  Sun,
  Moon,
  ArrowUpRight,
  ChevronRight,
  FileText,
  LayoutGrid,
  Settings,
  ShieldCheck,
  Menu,
  X,
} from "lucide-react";

import { motion } from "framer-motion";

import AnimatedBorder from "./components/AnimatedBorder";
import HeroScene from "./components/HeroScene";
import SocialFooter from "./components/SocialFooter";
import SubjectLibrary from "./components/SubjectLibrary";
import PDFReader from "./components/PDFReader";

import { subjects } from "./data/subjects";

import "./App.css";

const icons = {
  Code2,
  Braces,
  Database,
  Layers,
  Terminal,
};

function UpdateNotice({ onClose }) {
  return (
    <>
      <style>{`
        .update-notice-overlay {
          position: fixed;
          inset: 0;
          z-index: 99999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(3, 9, 18, 0.68);
          backdrop-filter: blur(9px);
          -webkit-backdrop-filter: blur(9px);
          animation: noticeFadeIn 0.35s ease;
        }
        .update-notice {
          width: 100%;
          max-width: 460px;
          padding: 35px 32px;
          text-align: center;
          background: rgba(13, 25, 39, 0.96);
          border: 1px solid rgba(0, 217, 255, 0.3);
          border-radius: 16px;
          box-shadow: 0 25px 80px rgba(0, 0, 0, 0.45);
          animation: noticeSlideUp 0.45s ease;
        }
        .notice-tag {
          color: #00d9ff;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 3px;
        }
        .notice-icon { font-size: 38px; margin: 20px 0 12px; }
        .update-notice h2 {
          color: #fff;
          font-size: 25px;
          font-weight: 800;
          margin: 0 0 12px;
        }
        .update-notice > p {
          color: #c0cedb;
          font-size: 13px;
          line-height: 1.8;
        }
        .notice-highlight {
          text-align: left;
          padding: 13px 15px;
          margin-top: 12px;
          background: rgba(0, 217, 255, 0.06);
          border: 1px solid rgba(0, 217, 255, 0.14);
          border-radius: 8px;
        }
        .notice-highlight strong, .notice-highlight span { display: block; }
        .notice-highlight strong {
          color: #00d9ff;
          font-size: 13px;
          margin-bottom: 5px;
        }
        .notice-highlight span {
          color: #c0cedb;
          font-size: 11px;
          line-height: 1.6;
        }
        .update-notice .notice-footer {
          margin: 20px 0;
          color: #d5e0e9;
          font-size: 12px;
        }
        .notice-close {
          width: 100%;
          padding: 14px;
          border: 0;
          border-radius: 7px;
          background: linear-gradient(100deg, #00bcd4, #087d9d);
          color: #fff;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
          cursor: pointer;
          transition: 0.25s ease;
        }
        .notice-close:hover {
          transform: translateY(-2px);
          box-shadow: 0 7px 22px rgba(0, 217, 255, 0.25);
        }
        .notice-motto {
          display: block;
          margin-top: 18px;
          color: #8295a8;
          font-size: 8px;
          font-weight: 700;
          letter-spacing: 2px;
        }
        @keyframes noticeFadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes noticeSlideUp {
          from { opacity: 0; transform: translateY(20px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @media (max-width: 500px) {
          .update-notice { padding: 28px 20px; }
          .update-notice h2 { font-size: 21px; }
        }
      `}</style>
      <div
      className="update-notice-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="update-notice-title"
    >
      <div className="update-notice">
        <div className="notice-tag">BEYOND THE TECH GAP</div>
        <div className="notice-icon" aria-hidden="true">🚀</div>

        <h2 id="update-notice-title">We’re Growing Every Day!</h2>
        <p>
          Our learning library is being updated with new study materials
          and resources.
        </p>

        <div className="notice-highlight">
          <strong>JavaScript & React</strong>
          <span>Updated learning materials are currently available.</span>
        </div>

        <div className="notice-highlight">
          <strong>Java Fundamentals</strong>
          <span>Coming soon! We’re preparing the content.</span>
        </div>

        <p className="notice-footer">
          Other subjects will be updated gradually. Stay curious, keep
          learning and keep building!
        </p>

        <button className="notice-close" onClick={onClose}>
          LET’S START LEARNING
        </button>

        <span className="notice-motto">LEARN. BUILD. GO BEYOND.</span>
      </div>
      </div>
    </>
  );
}

function App() {
  const [activeSubject, setActiveSubject] = useState("All");
  const [search, setSearch] = useState("");
  const [dark, setDark] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [showUpdateNotice, setShowUpdateNotice] = useState(true);
  const [selectedDocument, setSelectedDocument] = useState(null);

  const currentSubject = subjects.find(
    (subject) => subject.name === activeSubject
  );

  const roadmapSubjects = [
    "DBMS",
    "Java",
    "Spring and Spring Boot",
    "JavaScript",
    "React",
    "Docker",
  ]
    .map((name) => subjects.find((subject) => subject.name === name))
    .filter(Boolean);

  const filteredSubjects = roadmapSubjects.filter((subject) => {
    const matchesSubject =
      activeSubject === "All" ||
      subject.name === activeSubject;

    const matchesSearch = subject.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesSubject && matchesSearch;
  });

  const openSubject = (name) => {
    setActiveSubject(name);
    setMobileMenu(false);
    setSelectedDocument(null);
  };

  const goHome = () => {
    setActiveSubject("All");
    setSelectedDocument(null);
    setMobileMenu(false);
  };

  const goBackToLibrary = () => {
    setSelectedDocument(null);
  };

  const openDocument = (document) => {
    setSelectedDocument((current) => current || document);
  };

  // Dedicated PDF reading screen
  if (selectedDocument) {
    return (
      <>
        <PDFReader
          document={selectedDocument}
          onBack={goBackToLibrary}
        />
        {showUpdateNotice && (
          <UpdateNotice onClose={() => setShowUpdateNotice(false)} />
        )}
      </>
    );
  }

  return (
    <div
      className={`app-shell ${dark ? "dark" : "light"}`}
      data-theme={dark ? "dark" : "light"}
    >
      {/* SIDEBAR */}

      <aside
        className={`sidebar rgb-frame ${
          mobileMenu ? "mobile-open" : ""
        }`}
      >
        <AnimatedBorder />

        <div className="sidebar-content">
          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
            aria-label="Close navigation"
          >
            <X />
          </button>

        {/* BRAND */}

        <div className="brand">

          <div className="brand-logo-frame rgb-frame">
            <img
              src="/logo.png"
              alt="Beyond The Tech Gap"
            />
            <AnimatedBorder />
          </div>

          <div>
            <h2>
              BEYOND <span>THE</span>
            </h2>

            <p>TECH GAP</p>
          </div>

        </div>

        {/* WORKSPACE */}

        <div className="side-label">
          WORKSPACE
        </div>

        <button
          className={`side-link ${
            activeSubject === "All" ? "active" : ""
          }`}
          onClick={goHome}
        >
          <LayoutGrid size={18} />
          <span>Overview</span>
        </button>

        {/* DYNAMIC SUBJECT NAVIGATION */}

        <div className="side-label subject-label">
          YOUR LEARNING PATHS
        </div>

        <div className="subject-navigation">

          {subjects.map((subject) => {
            const Icon = icons[subject.icon] || FileText;

            return (
              <button
                key={subject.id}
                className={`side-link ${
                  activeSubject === subject.name
                    ? "active"
                    : ""
                }`}
                onClick={() => openSubject(subject.name)}
              >

                <Icon size={18} />

                <span>{subject.name}</span>

                <small>
                  {subject.documents.length}
                </small>

              </button>
            );
          })}

          {subjects.length === 0 && (
            <p className="sidebar-empty">
              No learning materials available.
            </p>
          )}

        </div>

        {/* SIDEBAR BOTTOM */}

        <div className="sidebar-bottom">

          <div className="sidebar-status">

            <ShieldCheck size={19} />

            <div>
              <strong>Learning space</strong>
              <p>Read. Learn. Build.</p>
            </div>

          </div>

          <button className="side-link">
            <Settings size={18} />
            <span>Preferences</span>
          </button>

        </div>

          <SocialFooter />
        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content rgb-frame">
        <AnimatedBorder />

        {/* TOPBAR */}

        <header className="topbar rgb-frame">
          <AnimatedBorder />

          <button
            className="mobile-menu"
            onClick={() => setMobileMenu(true)}
            aria-label="Open navigation"
          >
            <Menu />
          </button>

          <div className="breadcrumb">

            <span>BEYOND THE TECH GAP</span>

            <ChevronRight size={14} />

            <strong>
              {activeSubject !== "All"
                ? activeSubject.toUpperCase()
                : "LEARNING SPACE"}
            </strong>

          </div>

          <div className="top-actions">

            <button
              className="theme-button"
              onClick={() => setDark((previous) => !previous)}
              aria-label="Toggle theme"
              title={dark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {dark
                ? <Sun size={18} />
                : <Moon size={18} />
              }
            </button>

            <button
              className="notification-button"
              aria-label="Notifications"
            >
              <Bell size={18} />
              <i />
            </button>

            <div className="profile-avatar">
              R
            </div>

          </div>

        </header>

        {/* SUBJECT VIEW */}

        {activeSubject !== "All" ? (

          currentSubject ? (

            <SubjectLibrary
              subject={currentSubject}
              onBack={goHome}
              onOpenDocument={openDocument}
            />

          ) : (

            <div className="empty-library">
              Subject not found.
              <button onClick={goHome}>
                Back to overview
              </button>
            </div>

          )

        ) : (

          <>

            {/* HERO */}

            <section className="hero">

              <div className="hero-content">

                <div className="hero-tag">
                  <span className="live-dot" />
                  YOUR DIGITAL LEARNING LABORATORY
                </div>

                <h1>
                  GO BEYOND
                  <br />
                  <span>THE ORDINARY.</span>
                </h1>

                <p>
                  Knowledge is only the beginning.
                  Explore, experiment and build your
                  future in technology.
                </p>

                <button
                  className="explore-button"
                  onClick={() =>
                    document
                      .getElementById("learning-library")
                      ?.scrollIntoView({
                        behavior: "smooth",
                      })
                  }
                >
                  Explore Learning Library
                  <ArrowUpRight size={18} />
                </button>

              </div>

              {/* 3D VISUAL */}

              <div className="hero-visual">

                <div className="hero-grid" />

                <div className="hero-3d-object">
                  <HeroScene />
                </div>

                <div className="floating-label label-java">
                  <Code2 size={16} />
                  JAVA
                </div>

                <div className="floating-label label-ai">
                  <Database size={16} />
                  DATA
                </div>

                <div className="floating-label label-web">
                  <Braces size={16} />
                  WEB
                </div>

                <div className="visual-caption">
                  <span>01 / LEARN</span>
                  <span>EXPLORE THE UNKNOWN ↗</span>
                </div>

              </div>

              <div className="hero-index">
                <span>EST. IN KNOWLEDGE</span>
                <span>BUILD WITHOUT LIMITS.</span>
              </div>

            </section>

            {/* LEARNING LIBRARY */}

            <section
              className="library-section"
              id="learning-library"
            >

              <div className="section-heading">

                <div>

                      <div className="section-overline">
                        YOUR NEXT STEPS / 001
                      </div>

                  <h2>
                        A roadmap to
                        <span> what’s next.</span>
                  </h2>

                  <p>
                        Follow the signal. Build your skills one milestone at a time.
                  </p>

                </div>

                {/* SEARCH */}

                <div className="search-wrapper">

                  <Search size={17} />

                  <input
                    type="text"
                    placeholder="Find a subject..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />

                </div>

              </div>

              <div className="filter-bar">

                <button
                  className="filter-active"
                  onClick={() => {
                    setSearch("");
                    setActiveSubject("All");
                  }}
                >
                  ALL SUBJECTS
                </button>

                <span>/</span>

                <small>
                  {filteredSubjects.length} AVAILABLE PATHS
                </small>

              </div>

              {/* CONNECTED LEARNING ROADMAP */}

              {filteredSubjects.length > 0 ? (
                <ol className="roadmap-track" aria-label="Learning roadmap">
                  {filteredSubjects.map((subject, index) => {
                    const Icon = icons[subject.icon] || FileText;
                    const step = String(index + 1).padStart(2, "0");

                    return (
                      <motion.li
                        key={subject.id}
                        className="roadmap-item"
                        style={{
                          "--subject-accent": subject.accent,
                        }}
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.45,
                          delay: index * 0.08,
                        }}
                      >
                        <div
                          className="roadmap-checkpoint"
                          aria-hidden="true"
                        >
                          <span>{step}</span>
                        </div>

                        <article className="roadmap-card">
                          <div className="roadmap-card-heading">
                            <span className="roadmap-category">
                              {subject.category}
                            </span>
                            <span className="roadmap-icon">
                              <Icon size={19} />
                            </span>
                          </div>

                          <h3>{subject.name}</h3>
                          <p>{subject.description}</p>
                          {subject.name === "JavaScript" && (
                            <div
                              className="roadmap-topics"
                              aria-label="Related topics"
                            >
                              <span>HTML</span>
                              <span>CSS</span>
                            </div>
                          )}

                          <div className="roadmap-card-footer">
                            <span className="roadmap-materials">
                              <FileText size={14} />
                              {subject.documents.length} MATERIALS
                            </span>
                            <button
                              className="roadmap-open"
                              onClick={() => openSubject(subject.name)}
                              aria-label={`Explore ${subject.name}`}
                            >
                              Explore path
                              <ArrowUpRight size={16} />
                            </button>
                          </div>
                        </article>
                      </motion.li>
                    );
                  })}
                </ol>
              ) : (
                <div className="empty-library">
                  No subjects found. Try another search.
                </div>
              )}

            </section>

            {/* MAIN FOOTER */}

            <footer className="footer">

              <div className="footer-brand">

                <div className="footer-logo-frame rgb-frame">
                  <img
                    src="/logo.png"
                    alt="Beyond The Tech Gap"
                  />
                  <AnimatedBorder radius={23} />
                </div>

                <div>
                  <strong>BEYOND THE TECH GAP</strong>
                  <span>LEARN. BUILD. GROW.</span>
                </div>

              </div>

              <p>
                Bridging the gap between learning
                and real-world technology.
              </p>

              <div className="footer-bottom">
                <span>© {new Date().getFullYear()} BEYOND THE TECH GAP</span>
                <span>BUILT FOR THE CURIOUS.</span>
              </div>

            </footer>

          </>

        )}

      </main>

      {showUpdateNotice && (
        <UpdateNotice onClose={() => setShowUpdateNotice(false)} />
      )}

    </div>
  );
}

export default App;
