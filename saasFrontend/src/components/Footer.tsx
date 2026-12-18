
import {
  ArrowUpRight
} from "lucide-react";
import { FaGithub,FaLinkedin,FaTwitter } from "react-icons/fa";
function Footer() {
  return (
    <footer className="bg-[#080b14] border-t border-white/10">

      <div className="max-w-7xl mx-auto px-6 pt-16 pb-8">

        {/* Main Footer */}
        <div className="grid grid-cols-1 sm:grid-cols-2
          lg:grid-cols-4 gap-12">

          {/* Brand */}
          <div>

            <h2 className="text-2xl font-bold tracking-tight">
              NEXORA<span className="text-violet-400">.</span>
            </h2>

            <p className="text-gray-400 mt-5 text-sm
              leading-relaxed max-w-xs">
              Bring your organisation, teams and projects
              together. Manage your work smarter with Nexora.
            </p>

            {/* Social Icons */}
            <div className="flex items-center gap-4 mt-6">

              <a href="#"
                aria-label="GitHub"
                className="text-gray-400 hover:text-violet-400
                transition">
                <FaGithub size={20} />
              </a>

              <a href="#"
                aria-label="LinkedIn"
                className="text-gray-400 hover:text-violet-400
                transition">
                <FaLinkedin size={20} />
              </a>

              <a href="#"
                aria-label="Twitter"
                className="text-gray-400 hover:text-violet-400
                transition">
                <FaTwitter size={20} />
              </a>

            </div>

          </div>

          {/* Product Links */}
          <div>

            <h3 className="text-white font-semibold mb-6">
              Product
            </h3>

            <ul className="space-y-4 text-sm text-gray-400">

              <li>
                <a href="#features" className="hover:text-violet-400 transition">
                  Features
                </a>
              </li>

              <li>
                <a href="#how-it-works" className="hover:text-violet-400 transition">
                  How It Works
                </a>
              </li>

              <li>
                <a href="#pricing" className="hover:text-violet-400 transition">
                  Pricing
                </a>
              </li>

              <li>
                <a href="/login" className="hover:text-violet-400 transition">
                  Login
                </a>
              </li>

            </ul>

          </div>

          {/* Company Links */}
          <div>

            <h3 className="text-white font-semibold mb-6">
              Company
            </h3>

            <ul className="space-y-4 text-sm text-gray-400">

              <li>
                <a href="#about" className="hover:text-violet-400 transition">
                  About Us
                </a>
              </li>

              <li>
                <a href="#contact" className="hover:text-violet-400 transition">
                  Contact
                </a>
              </li>

              <li>
                <a href="#privacy" className="hover:text-violet-400 transition">
                  Privacy Policy
                </a>
              </li>

              <li>
                <a href="#terms" className="hover:text-violet-400 transition">
                  Terms & Conditions
                </a>
              </li>

            </ul>

          </div>

          {/* Resources */}
          <div>

            <h3 className="text-white font-semibold mb-6">
              Resources
            </h3>

            <ul className="space-y-4 text-sm text-gray-400">

              <li>
                <a href="#help" className="hover:text-violet-400 transition">
                  Help Center
                </a>
              </li>

              <li>
                <a href="#documentation" className="hover:text-violet-400 transition">
                  Documentation
                </a>
              </li>

              <li>
                <a href="#support" className="hover:text-violet-400 transition">
                  Support
                </a>
              </li>

            </ul>

          </div>

        </div>

        {/* Divider */}
        <div className="border-t border-white/10 mt-16 pt-8">

          <div className="flex flex-col md:flex-row
            justify-between items-center gap-5">

            <p className="text-sm text-gray-500">
              © {new Date().getFullYear()} Nexora.
              All rights reserved.
            </p>

            <div className="flex items-center gap-2
              text-sm text-gray-500">
              Built for better teamwork
              <ArrowUpRight size={16}
                className="text-violet-400" />
            </div>

          </div>

        </div>

      </div>

    </footer>
  );
}

export default Footer;
