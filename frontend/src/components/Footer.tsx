
import { Link } from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";

export default function Footer() {
    return (
        <footer className="app-footer">
            <div className="app-footer-inner">
                <div className="app-footer-main">

                    <div className="app-footer-brand">
                        <h2>Vistara.</h2>
                        <p>
                            Discover timeless masterpieces, explore artistic
                            connections, and share your own perspective on art.
                        </p>
                    </div>

                    <div className="app-footer-column">
                        <h3>Explore</h3>
                        <Link as={RouterLink} to="/">Home</Link>
                        <Link as={RouterLink} to="/gallery">Gallery</Link>
                        <Link as={RouterLink} to="/graph">Graph Explorer</Link>
                    </div>

                    <div className="app-footer-column">
                        <h3>Discover</h3>
                        <span>Art & Creativity</span>
                        <span>Artistic Connections</span>
                        <span>Community Interpretations</span>
                    </div>

                </div>

                <div className="app-footer-bottom">
                    <p>
                        © {new Date().getFullYear()} Vistara. All rights reserved.
                    </p>
                    <p>Made with a passion for art.</p>
                </div>
            </div>
        </footer>
    );
}
