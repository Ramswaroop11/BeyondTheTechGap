
import {
  FileText,
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
} from "lucide-react";

import "./SubjectLibrary.css";

export default function SubjectLibrary({
  subject,
  onBack,
  onOpenDocument,
}) {
  const files = subject.documents || [];

  return (
    <section className="subject-library">

      <button className="back-button" onClick={onBack}>
        <ArrowLeft size={16} />
        ALL SUBJECTS
      </button>

      <div className="subject-library-heading">

        <div>
          <span className="section-overline">
            KNOWLEDGE ARCHIVE / {subject.category}
          </span>

          <h1>
            Explore <span>{subject.name}.</span>
          </h1>

          <p>
            Your learning materials, organized for focused study.
          </p>
        </div>

        <div className="library-count">
          <strong>
            {String(files.length).padStart(2, "0")}
          </strong>

          <span>STUDY MATERIALS</span>
        </div>

      </div>

      {files.length > 0 ? (

        <div className="document-list">

          {files.map((doc, index) => (

            <article
              className="document-card"
              key={doc.id}
            >

              <div className="document-number">
                {String(index + 1).padStart(2, "0")}
              </div>

              <div className="document-icon">
                <FileText size={25} />
              </div>

              <div className="document-details">

                <span>PDF STUDY MATERIAL</span>

                <h3>{doc.title}</h3>

                <p>{doc.description}</p>

                <small>
                  {doc.pages} pages · {doc.size}
                </small>

              </div>

              <button
                className="document-open"
                onClick={() => onOpenDocument(doc)}
              >
                OPEN NOTES
                <ArrowUpRight size={18} />
              </button>

            </article>

          ))}

        </div>

      ) : (

        <div className="empty-subject-state">

          <div className="empty-subject-icon">
            <BookOpen size={30} />
          </div>

          <h3>Learning materials coming soon</h3>

          <p>
            Study materials for {subject.name} will be
            available here soon.
          </p>

          <button onClick={onBack}>
            Explore other subjects
          </button>

        </div>

      )}

    </section>
  );
}
