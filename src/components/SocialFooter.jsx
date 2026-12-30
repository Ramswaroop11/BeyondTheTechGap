
import {
  FaInstagram,
  FaYoutube,
  FaTelegramPlane
} from "react-icons/fa";

import "./SocialFooter.css";

export default function SocialFooter() {

  const socialLinks = [
    {
      name: "Instagram",
      username: "@beyondthetechgap",
      url: "https://www.instagram.com/beyondthetechgap?avpt=MTE2cGN2YnJ0YjVkNg==",
      Icon: FaInstagram,
      className: "instagram",
    },
    {
      name: "YouTube",
      username: "Beyond The Tech Gap",
      url: "https://youtube.com/@beyondthetechgap?si=U6Y_mTtsOZupbGr1",
      Icon: FaYoutube,
      className: "youtube",
    },
    {
      name: "Telegram",
      username: "@Ram89780",
      url: "https://t.me/Ram89780",
      Icon: FaTelegramPlane,
      className: "telegram"
    }
  ];

  return (
    <footer className="social-footer">

      <div className="social-footer-brand">
        <span className="social-brand-line" />

        <h3>BEYOND THE TECH GAP</h3>

        <p>CONNECT. LEARN. GROW.</p>
      </div>

      <span className="social-footer-heading">
        CONNECT WITH US
      </span>

      <div className="social-footer-links">

        {socialLinks.map((item) => {

          const Icon = item.Icon;

          return (
            <a
              key={item.name}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Visit our ${item.name}`}
              title={item.name}
              className={`social-footer-link ${item.className}`}
            >
              <Icon size={19} />

              <span className="social-tooltip">
                {item.name}
              </span>
            </a>
          );

        })}

      </div>

      <div className="social-footer-bottom">

        <span>Learn. Build. Go Beyond.</span>

        <span className="social-copyright">
          © {new Date().getFullYear()} Beyond The Tech Gap
        </span>

      </div>

    </footer>
  );
}
