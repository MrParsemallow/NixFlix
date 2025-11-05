"use client"

const Footer = () => {
    const footerSections = [
        {
            title: "Company",
            links: [],
        },
        {
            title: "Support",
            links: [],
        },
        {
            title: "Legal",
            links: [],
        },
        {
            title: "Connect",
            links: [],
        },
    ]

    return (
        <footer className="footer" role="contentinfo" aria-label="Site footer">
            <div className="footer-container">
                {footerSections.map((section) => (
                    <div key={section.title} className="footer-section">
                        <h4>{section.title}</h4>
                        <ul>
                            {section.links.map((link) => (
                                <li key={link}>
                                    <a
                                        href="#"
                                        onClick={(e) => e.preventDefault()}
                                        role="link"
                                        tabIndex={0}
                                        aria-label={link}
                                    >
                                        {link}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>

            <div className="footer-bottom">
                <p>&copy; 2025 Nixflix. All rights reserved.</p>
            </div>
        </footer>
    )
}

export default Footer
