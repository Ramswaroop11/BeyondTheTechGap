import {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useCallback
} from "react";

import { Document as PdfDocument, Page, pdfjs } from "react-pdf";

import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize,
  Minimize,
  EyeOff,
  ScrollText,
  FileText,
  Scan,
  Grip,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";

import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

import "react-pdf/dist/Page/AnnotationLayer.css";
import "./PDFReader.css";

// ==========================================
// PDF WORKER
// ==========================================

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

// ==========================================
// BRAND WATERMARK
// ==========================================

function Watermark() {
  return (
    <div className="pdf-watermark" aria-hidden="true">
      <span>BEYOND THE TECH GAP</span>
    </div>
  );
}

// ==========================================
// LOADING COMPONENT
// ==========================================

function PDFLoading({ progress, phase }) {
  return (
    <div className="pdf-loading-screen" role="status" aria-live="polite">
      <div className="pdf-loading-icon">
        <FileText size={32} />
      </div>

      <h2>PREPARING YOUR LEARNING MATERIAL</h2>

      <p>{phase}</p>

      <div
        className="pdf-progress-track"
        role="progressbar"
        aria-label="Loading notes"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress === null ? undefined : progress}
        aria-valuetext={progress === null ? phase : `${progress}%`}
      >
        <div
          className={`pdf-progress-fill ${
            progress === null ? "indeterminate" : ""
          }`}
          style={{
            width: progress === null ? "35%" : `${progress}%`,
          }}
        />
      </div>

      <div className="pdf-progress-info">
        <span>{progress === null ? "CONNECTING..." : `${progress}%`}</span>

        <span>BEYOND THE TECH GAP</span>
      </div>

      <div className="pdf-loading-spinner" />
    </div>
  );
}

// ==========================================
// ERROR COMPONENT
// ==========================================

function PDFError({ message, onRetry }) {
  return (
    <div className="pdf-error-screen">
      <div className="pdf-error-icon">
        <AlertTriangle size={34} />
      </div>

      <h2>UNABLE TO OPEN DOCUMENT</h2>

      <p className="pdf-error-description">
        Something went wrong while loading this PDF.
      </p>

      <div className="pdf-error-details">
        <strong>ERROR DETAILS</strong>
        <p>{message || "Unknown PDF loading error."}</p>
      </div>

      <button className="pdf-retry-button" onClick={onRetry}>
        <RefreshCw size={16} />
        TRY AGAIN
      </button>
    </div>
  );
}

// ==========================================
// LAZY SCROLL PAGE
// ==========================================

function ScrollPage({
  pageNumber,
  width,
  pageRatio,
  onPageError,
  onFirstPageLoad,
  onFirstPageRender,
  onLaserMove,
  onLaserLeave,
}) {
  const [visible, setVisible] = useState(false);
  
  const elementRef = useRef(null);

  useEffect(() => {
    const element = elementRef.current;

    if (!element) return;

    const root = element.closest(".reader-canvas");

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      {
        root,
        rootMargin: "700px 0px",
      },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={elementRef}
      className="pdf-page-slot"
      style={{
        width: `${width}px`,
        aspectRatio: `${pageRatio} / 1`,
      }}
    >
      {visible ? (
        <div
          className="pdf-page-stage"
          onPointerMove={onLaserMove}
          onPointerLeave={onLaserLeave}
        >
          <Page
            pageNumber={pageNumber}
            width={width}
            devicePixelRatio={2}
            suspense={false}
            renderTextLayer={false}
            renderAnnotationLayer={false}
            onLoadSuccess={pageNumber === 1 ? onFirstPageLoad : undefined}
            onRenderSuccess={pageNumber === 1 ? onFirstPageRender : undefined}
            onLoadError={onPageError}
            loading={
              <div className="page-loading">Preparing page {pageNumber}...</div>
            }
          />

          <Watermark />

          <span className="page-number-label">PAGE {pageNumber}</span>
        </div>
      ) : (
        <div className="page-placeholder">PAGE {pageNumber}</div>
      )}
    </div>
  );
}

// ==========================================
// MAIN PDF READER
// ==========================================

export default function PDFReader({ document: pdfDocument, onBack }) {
  // PDF states
  const [pageCount, setPageCount] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);

  const [mode, setMode] = useState("scroll");
  const [scale, setScale] = useState(1);

  const [pageRatio, setPageRatio] = useState(0.707);
  const [pageWidth, setPageWidth] = useState(600);

  // Loading states
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(null);

  const [loadingPhase, setLoadingPhase] = useState("Connecting to PDF...");

  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // UI states
  const [blurred, setBlurred] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [paginationPosition, setPaginationPosition] = useState(null);

  // LASER POINTER
  const [laserEnabled, setLaserEnabled] = useState(false);
  const [laserColor, setLaserColor] = useState("#ff2020");
  const [laserPoints, setLaserPoints] = useState([]);

  const laserTimerRef = useRef(null);

  const handleLaserMove = (e) => {
    if (!laserEnabled || e.pointerType !== "mouse") return;

    const point = {
      x: e.clientX,
      y: e.clientY,
    };

    setLaserPoints((previous) => [
      ...previous.slice(-24),
      point,
    ]);

    clearTimeout(laserTimerRef.current);

    laserTimerRef.current = setTimeout(() => {
      setLaserPoints([]);
    }, 1000);
  };

  const handleLaserLeave = () => {
    clearTimeout(laserTimerRef.current);
    setLaserPoints([]);
  };

  useEffect(() => {
    return () => clearTimeout(laserTimerRef.current);
  }, []);

  // Refs
  const readerRef = useRef(null);
  const canvasRef = useRef(null);

  const isMountedRef = useRef(false);

  const dragOffset = useRef({
    x: 0,
    y: 0,
  });

  // Request identity
  const baseDocumentKey = String(pdfDocument.id ?? pdfDocument.file);

  const documentKey = `${baseDocumentKey}-${retryCount}`;

  // Keep the latest request identity available to callbacks.
  const activeLoadKeyRef = useRef(documentKey);
  activeLoadKeyRef.current = documentKey;

  // ========================================
  // MOUNT PROTECTION
  // ========================================

  // ========================================
// MOUNT PROTECTION - FIXED
// ========================================

useLayoutEffect(() => {

  isMountedRef.current = true;

  return () => {

    isMountedRef.current = false;

  };

}, []);

  const isCurrentRequest = useCallback((key) => {
    return isMountedRef.current && activeLoadKeyRef.current === key;
  }, []);

  // ========================================
  // RESET WHEN DOCUMENT CHANGES
  // ========================================

  useEffect(() => {
    setPageCount(0);
    setPageNumber(1);

    setScale(1);
    setPageRatio(0.707);

    setLoading(true);
    setProgress(null);

    setLoadingPhase("Connecting to PDF...");

    setError("");
    setPaginationPosition(null);

    setMode("scroll");
  }, [baseDocumentKey]);

  // ========================================
  // CALCULATE RESPONSIVE PDF WIDTH
  // ========================================

  const calculatePageWidth = useCallback(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return Math.min(window.innerWidth - 100, 900);
    }

    const availableWidth = canvas.clientWidth;

    // Reserve space for both side toolbars.
    // Never make portrait PDFs excessively wide.

    const sideSpace = window.innerWidth <= 600 ? 88 : 140;

    const usableWidth = availableWidth - sideSpace;

    return Math.floor(Math.max(260, Math.min(usableWidth, 900)));
  }, []);

  // ========================================
  // RESIZE OBSERVER
  // ========================================

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const updateSize = () => {
      setPageWidth(calculatePageWidth());
    };

    updateSize();

    const observer = new ResizeObserver(updateSize);

    observer.observe(canvas);

    window.addEventListener("resize", updateSize);

    return () => {
      observer.disconnect();

      window.removeEventListener("resize", updateSize);
    };
  }, [calculatePageWidth]);

  // ========================================
  // PDF DOWNLOAD PROGRESS
  // ========================================

  const handleLoadProgress = useCallback(
    ({ loaded, total }) => {
      if (!isCurrentRequest(documentKey)) return;

      if (total && total > 0) {
        setProgress(Math.min(99, Math.round((loaded / total) * 100)));

        setLoadingPhase("Downloading PDF document...");
      } else {
        setProgress(null);

        setLoadingPhase("Downloading PDF document...");
      }
    },
    [documentKey, isCurrentRequest],
  );

  // ========================================
  // PDF LOAD SUCCESS
  // ========================================

  const handleLoadSuccess = useCallback(
    (pdf) => {
      if (!isCurrentRequest(documentKey)) return;

      setProgress(100);
      setLoadingPhase("Preparing the first page...");
      setPageCount(pdf.numPages);
      setPageNumber(1);
      setError("");
    },
    [documentKey, isCurrentRequest],
  );

  const handleFirstPageLoad = useCallback(
    (page) => {
      if (!isCurrentRequest(documentKey)) return;

      const viewport = page.getViewport({ scale: 1 });
      setPageRatio(viewport.width / viewport.height);
      setPageWidth(calculatePageWidth());
    },
    [documentKey, isCurrentRequest, calculatePageWidth],
  );

  const handleFirstPageRender = useCallback(() => {
    if (!isCurrentRequest(documentKey)) return;

    setLoading(false);
  }, [documentKey, isCurrentRequest]);

  // ========================================
  // PDF LOAD ERROR
  // ========================================

  const handleLoadError = useCallback(
    (err) => {
      if (!isCurrentRequest(documentKey)) return;

      console.error("PDF loading error:", err);

      setLoading(false);
      setProgress(null);

      setError(err?.message || "Unknown PDF loading error.");
    },
    [documentKey, isCurrentRequest],
  );

  // ========================================
  // PAGE RENDER ERROR
  // ========================================

  const handlePageError = useCallback(
    (err) => {
      if (!isCurrentRequest(documentKey)) return;

      console.error("PDF page rendering error:", err);

      setLoading(false);
      setError(err?.message || "Unable to render this PDF page.");
    },
    [documentKey, isCurrentRequest],
  );

  // ========================================
  // RETRY
  // ========================================

  const retryLoading = () => {
    setError("");
    setLoading(true);

    setProgress(null);

    setLoadingPhase("Retrying PDF connection...");

    setPageCount(0);
    setPageNumber(1);

    setRetryCount((current) => current + 1);
  };

  // ========================================
  // PAGE NAVIGATION
  // ========================================

  const previousPage = () => {
    setPageNumber((current) => Math.max(1, current - 1));
  };

  const nextPage = () => {
    setPageNumber((current) => Math.min(pageCount, current + 1));
  };

  // ========================================
  // READING MODE
  // ========================================

  const changeMode = (nextMode) => {
    setMode(nextMode);

    setPageNumber(1);
    setScale(1);

    setPaginationPosition(null);

    if (canvasRef.current) {
      canvasRef.current.scrollTop = 0;
      canvasRef.current.scrollLeft = 0;
    }
  };

  // ========================================
  // ZOOM
  // ========================================

  const zoomIn = () => {
    setScale((current) => Math.min(2, Number((current + 0.1).toFixed(2))));
  };

  const zoomOut = () => {
    setScale((current) => Math.max(0.5, Number((current - 0.1).toFixed(2))));
  };

  const fitPage = () => {
    setScale(1);

    if (canvasRef.current) {
      canvasRef.current.scrollLeft = 0;
    }
  };

  // ========================================
  // FULLSCREEN
  // ========================================

  const toggleFullscreen = async () => {
    try {
      if (!window.document.fullscreenElement) {
        await readerRef.current?.requestFullscreen();
      } else {
        await window.document.exitFullscreen();
      }
    } catch (err) {
      console.error("Fullscreen error:", err);
    }
  };

  useEffect(() => {
    const handleFullscreen = () => {
      setIsFullscreen(Boolean(window.document.fullscreenElement));
    };

    window.document.addEventListener("fullscreenchange", handleFullscreen);

    return () => {
      window.document.removeEventListener("fullscreenchange", handleFullscreen);
    };
  }, []);

  // ========================================
  // FOCUS + SCREENSHOT SHORTCUT DETERRENCE
  // ========================================

  useEffect(() => {
    const doc = window.document;

    const handleVisibility = () => {
      setBlurred(doc.hidden);
    };

    const handleBlur = () => {
      setBlurred(true);
    };

    const handleFocus = () => {
      setBlurred(doc.hidden);
    };

    // Best-effort detection only. Windows may intercept Win + Shift + S
    // before the browser receives the keyboard event.
    const handleKeyDown = (event) => {
      const key = String(event.key || "").toLowerCase();
      const isWindowsShiftS =
        event.shiftKey &&
        key === "s" &&
        (event.metaKey || event.getModifierState?.("OS"));
      const isPrintScreen = key === "printscreen" || event.code === "PrintScreen";

      if (isWindowsShiftS || isPrintScreen) {
        setBlurred(true);
        return;
      }

      // If the browser did receive focus back but did not fire a focus event,
      // normal keyboard interaction lets the reader become visible again.
      if (!doc.hidden && doc.hasFocus()) {
        setBlurred(false);
      }
    };

    const handlePointerDown = () => {
      // The screenshot-selection UI is outside the webpage. Once the visitor
      // clicks back into the page, restore the reader.
      if (!doc.hidden && doc.hasFocus()) {
        setBlurred(false);
      }
    };

    window.addEventListener("blur", handleBlur);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("pointerdown", handlePointerDown, true);
    doc.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("pointerdown", handlePointerDown, true);
      doc.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  // ========================================
  // DRAGGABLE PAGINATION
  // ========================================

  const startPaginationDrag = (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;

    e.preventDefault();

    const rect = e.currentTarget.parentElement.getBoundingClientRect();

    dragOffset.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };

    setPaginationPosition({
      x: rect.left,
      y: rect.top,
    });

    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const movePagination = (e) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;

    const rect = e.currentTarget.parentElement.getBoundingClientRect();

    setPaginationPosition({
      x: Math.max(
        0,
        Math.min(
          window.innerWidth - rect.width,
          e.clientX - dragOffset.current.x,
        ),
      ),

      y: Math.max(
        0,
        Math.min(
          window.innerHeight - rect.height,
          e.clientY - dragOffset.current.y,
        ),
      ),
    });
  };

  const stopPaginationDrag = (e) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  // ========================================
  // READER UI
  // ========================================

  return (
    <section className="reader-page" ref={readerRef} aria-busy={loading}>
      {/* GLOWING LASER TRAIL - fixed viewport overlay */}
      {laserEnabled && laserPoints.length > 1 && (
        <svg className="laser-overlay" aria-hidden="true">
          <defs>
            <filter id="laser-glow">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>
          <polyline
            points={laserPoints.map((point) => `${point.x},${point.y}`).join(" ")}
            fill="none"
            stroke={laserColor}
            strokeWidth="12"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#laser-glow)"
            opacity="0.8"
          />
          <polyline
            points={laserPoints.map((point) => `${point.x},${point.y}`).join(" ")}
            fill="none"
            stroke={laserColor}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {/* HEADER */}

      <header className="reader-header">
        <button className="reader-back" onClick={onBack}>
          <ArrowLeft size={17} />

          <span>BACK TO LIBRARY</span>
        </button>

        <div className="reader-title">
          <FileText size={19} />

          <div>
            <strong>{pdfDocument.title}</strong>

            <span>BEYOND THE TECH GAP</span>
          </div>
        </div>

        <div className="reader-document-count" aria-live="polite">
          {pageCount > 0
            ? `TOTAL PAGES: ${pageCount}`
            : loading
              ? "LOADING PAGES..."
              : "PAGES UNAVAILABLE"}
        </div>
      </header>

      {/* MAIN READER CANVAS */}

      <main
  className="reader-canvas"
  ref={canvasRef}
  
>
        {/* LOADING */}

        {loading && !error && (
          <PDFLoading progress={progress} phase={loadingPhase} />
        )}

        {/* ERROR */}

        {error && <PDFError message={error} onRetry={retryLoading} />}

        {/* PDF DOCUMENT */}

        
<div
  className={
    error
      ? "pdf-hidden-document"
      : "pdf-visible-document"
  }
  onContextMenu={(e) => e.preventDefault()}
  onDragStart={(e) => e.preventDefault()}
  onCopy={(e) => e.preventDefault()}
  onCut={(e) => e.preventDefault()}
  onSelectStart={(e) => e.preventDefault()}
>

          <PdfDocument
            key={documentKey}
            file={pdfDocument.file}
            suspense={false}
            onLoadProgress={handleLoadProgress}
            onLoadSuccess={handleLoadSuccess}
            onLoadError={handleLoadError}
            onSourceError={handleLoadError}
            loading={null}
            error={null}
          >
            {mode === "single" ? (
              /* SINGLE PAGE MODE */

              <div className="single-page-container">
                {pageCount > 0 && (
                  <div
                    className="pdf-page-stage"
                    onPointerMove={handleLaserMove}
                    onPointerLeave={handleLaserLeave}
                  >
                    <Page
                      pageNumber={pageNumber}
                      width={pageWidth * scale}
                      devicePixelRatio={2}
                      suspense={false}
                      renderTextLayer={false}
                      renderAnnotationLayer={false}
                      onLoadSuccess={
                        pageNumber === 1 ? handleFirstPageLoad : undefined
                      }
                      onRenderSuccess={
                        pageNumber === 1 ? handleFirstPageRender : undefined
                      }
                      onLoadError={handlePageError}
                      loading={
                        <div className="page-loading">Preparing page...</div>
                      }
                    />

                    <Watermark />

                    <span className="page-number-label">PAGE {pageNumber}</span>
                  </div>
                )}
              </div>
            ) : (
              /* SCROLL MODE */

              <div className="scroll-pages">
                {Array.from({ length: pageCount }, (_, index) => (
                  <ScrollPage
                    key={`${documentKey}-${index + 1}`}
                    pageNumber={index + 1}
                    width={pageWidth * scale}
                    pageRatio={pageRatio}
                    onPageError={handlePageError}
                    onFirstPageLoad={handleFirstPageLoad}
                    onFirstPageRender={handleFirstPageRender}
                    onLaserMove={handleLaserMove}
                    onLaserLeave={handleLaserLeave}
                  />
                ))}
              </div>
            )}
          </PdfDocument>
        </div>

        {/* SIDE TOOLBARS */}

        {!loading && !error && (
          <div className="floating-reader-controls">
            {/* LEFT: READING MODE */}

            <div className="floating-mode-panel">
              <button
                className={mode === "scroll" ? "mode-active" : ""}
                onClick={() => changeMode("scroll")}
                title="Continuous scroll"
              >
                <ScrollText size={17} />

                <span>SCROLL</span>
              </button>

              <button
                className={mode === "single" ? "mode-active" : ""}
                onClick={() => changeMode("single")}
                title="Single page"
              >
                <FileText size={17} />

                <span>SINGLE PAGE</span>
              </button>

  <button
    className={laserEnabled ? "mode-active" : ""}
    onClick={() => {
      setLaserEnabled((current) => !current);
      clearTimeout(laserTimerRef.current);
      setLaserPoints([]);
    }}
    title="Toggle laser pointer"
  >
    <span>LASER</span>
  </button>

  <select
    className="laser-color-select"
    value={laserColor}
    onChange={(e) => setLaserColor(e.target.value)}
    title="Choose laser color"
    aria-label="Laser color"
  >
    <option value="#ff2020">Red</option>
    <option value="#111111">Black</option>
    <option value="#00e676">Green</option>
    <option value="#168cff">Blue</option>
    <option value="#b34dff">Purple</option>
    <option value="#ffffff">White</option>
  </select>

            </div>

            {/* RIGHT: ZOOM */}

            <div className="floating-zoom-panel">
              <button onClick={zoomOut} title="Zoom out">
                <ZoomOut size={18} />
              </button>

              <span>{Math.round(scale * 100)}%</span>

              <button onClick={zoomIn} title="Zoom in">
                <ZoomIn size={18} />
              </button>

              <button onClick={fitPage} title="Fit page">
                <Scan size={18} />
              </button>

              <button onClick={toggleFullscreen} title="Fullscreen">
                {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
              </button>
            </div>
          </div>
        )}

        {/* FLOATING PAGINATION */}

        {!loading && !error && mode === "single" && pageCount > 0 && (
          <div
            className="floating-pagination"
            style={
              paginationPosition
                ? {
                    left: paginationPosition.x,
                    top: paginationPosition.y,
                    bottom: "auto",
                    transform: "none",
                  }
                : {}
            }
          >
            <div
              className="pagination-drag-handle"
              onPointerDown={startPaginationDrag}
              onPointerMove={movePagination}
              onPointerUp={stopPaginationDrag}
              onPointerCancel={stopPaginationDrag}
              title="Drag pagination"
            >
              <Grip size={17} />
            </div>

            <button onClick={previousPage} disabled={pageNumber <= 1}>
              <ChevronLeft size={19} />
            </button>

            <span className="pagination-count">
              PAGE {pageNumber} OF {pageCount}
            </span>

            <button onClick={nextPage} disabled={pageNumber >= pageCount}>
              <ChevronRight size={19} />
            </button>
          </div>
        )}
      </main>

      {/* FOCUS PROTECTION */}

      {blurred && (
        <div className="reader-blur-overlay">
          <div className="blur-message">
            <EyeOff size={40} />

            <h2>LEARNING SPACE PAUSED</h2>

            <p>Return to this window to continue reading.</p>
          </div>
        </div>
      )}
    </section>
  );
}
