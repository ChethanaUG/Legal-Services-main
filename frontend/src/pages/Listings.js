import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Listings.css";

const SAMPLE_LISTINGS = [
  {
    id: 1,
    title: "Contract Drafting",
    description: "Get legally binding contracts drafted precisely for your business needs.",
    details:
      "Whether you're hiring employees, partnering with vendors, or closing deals — our lawyers craft custom contracts that protect your interests. Services include employment agreements, service contracts, NDAs, MoUs, and business partnership deeds.",
    icon: "📄",
    category: "Corporate",
    video: ""
  },
  {
    id: 2,
    title: "Legal Consultation",
    description: "Get expert legal advice from a certified lawyer — anytime you need it.",
    details:
      "Book a 30–60 minute one-on-one consultation session with a specialized attorney. Ideal for understanding your legal rights, reviewing a dispute, planning your next legal step, or getting clarity on any legal issue — personal, business, or family.",
    icon: "👨‍⚖️",
    category: "Consultation",
    video: ""
  },
  {
    id: 3,
    title: "Property Agreement Review",
    description: "Protect your real estate investments with expert document verification.",
    details:
      "Our lawyers thoroughly review sale deeds, rental agreements, lease contracts, property title documents, and builder agreements. We identify legal risks, hidden clauses, and ambiguities before you sign anything — keeping your property investment safe.",
    icon: "🏠",
    category: "Property",
    video: ""
  },
  {
    id: 4,
    title: "Trademark Registration",
    description: "Secure your brand identity with official trademark registration.",
    details:
      "We handle end-to-end trademark filing including brand name search, application preparation, government submission, and objection handling. Protect your logo, brand name, slogan, or product identity from infringement and unauthorized use.",
    icon: "™️",
    category: "IP",
    video: ""
  },
  {
    id: 5,
    title: "Legal Notice Drafting",
    description: "Send a powerful, court-ready legal notice for disputes or unpaid dues.",
    details:
      "When informal communication fails, a formal legal notice speaks volumes. Our lawyers draft lawyer-stamped notices for loan recovery, property disputes, defamation, service failures, employment issues, and consumer complaints with full legal authority.",
    icon: "✉️",
    category: "Litigation",
    video: ""
  },
  {
    id: 6,
    title: "Startup Compliance",
    description: "Build your startup on a solid legal foundation from day one.",
    details:
      "We assist with company incorporation (Pvt Ltd, LLP, OPC), GST registration, startup India registration, shareholder agreements, founder equity structuring, and annual compliance filings. Ideal for new entrepreneurs navigating India's business law landscape.",
    icon: "🚀",
    category: "Corporate",
    video: ""
  },
  {
    id: 7,
    title: "Cyber Crime Assistance",
    description: "Fight back against online fraud, hacking, and digital harassment legally.",
    details:
      "Victims of online scams, social media harassment, data theft, identity fraud, or phishing attacks can get immediate legal assistance. Our cyber-law specialists file complaints with cybercrime cells, draft legal notices, and pursue civil/criminal remedies.",
    icon: "🔐",
    category: "Cyber",
    video: ""
  },
  {
    id: 8,
    title: "Family & Divorce Consultation",
    description: "Compassionate legal support for divorce, child custody & family disputes.",
    details:
      "Navigate sensitive family matters with experienced and empathetic legal guidance. Services include divorce filing (mutual or contested), child custody and visitation rights, alimony and maintenance settlements, domestic violence complaints, and inheritance disputes.",
    icon: "❤️",
    category: "Family",
    video: ""
  }
];

export default function Listings() {
  const navigate = useNavigate();

  // app state
  const [listings, setListings] = useState([]);
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [favourites, setFavourites] = useState(() => new Set());
  const [expanded, setExpanded] = useState(() => new Set()); // for expandable cards
  const [selectedModal, setSelectedModal] = useState(null); // for Learn More modal

  // load data (replace with fetch when backend ready)
  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch("http://localhost:5001/api/lawyer/all-services");
        if (res.ok) {
          const lawyerServices = await res.json();
          
          // Full lookup: icon, category, description and detailed description per service
          const serviceMap = {
            "Contract Drafting": {
              icon: "📄", category: "Corporate",
              description: "Get legally binding contracts drafted precisely for your business needs.",
              details: "Whether you're hiring employees, partnering with vendors, or closing deals — our lawyers craft custom contracts that protect your interests. Services include employment agreements, service contracts, NDAs, MoUs, and business partnership deeds."
            },
            "Legal Consultation": {
              icon: "👨‍⚖️", category: "Consultation",
              description: "Get expert legal advice from a certified lawyer — anytime you need it.",
              details: "Book a 30–60 minute one-on-one consultation session with a specialized attorney. Ideal for understanding your legal rights, reviewing a dispute, planning your next legal step, or getting clarity on any legal issue — personal, business, or family."
            },
            "Property Agreement Review": {
              icon: "🏠", category: "Property",
              description: "Protect your real estate investments with expert document verification.",
              details: "Our lawyers thoroughly review sale deeds, rental agreements, lease contracts, property title documents, and builder agreements. We identify legal risks, hidden clauses, and ambiguities before you sign anything — keeping your property investment safe."
            },
            "Trademark Registration": {
              icon: "™️", category: "IP",
              description: "Secure your brand identity with official trademark registration.",
              details: "We handle end-to-end trademark filing including brand name search, application preparation, government submission, and objection handling. Protect your logo, brand name, slogan, or product identity from infringement and unauthorized use."
            },
            "Legal Notice Drafting": {
              icon: "✉️", category: "Litigation",
              description: "Send a powerful, court-ready legal notice for disputes or unpaid dues.",
              details: "When informal communication fails, a formal legal notice speaks volumes. Our lawyers draft lawyer-stamped notices for loan recovery, property disputes, defamation, service failures, employment issues, and consumer complaints with full legal authority."
            },
            "Startup Compliance": {
              icon: "🚀", category: "Corporate",
              description: "Build your startup on a solid legal foundation from day one.",
              details: "We assist with company incorporation (Pvt Ltd, LLP, OPC), GST registration, startup India registration, shareholder agreements, founder equity structuring, and annual compliance filings. Ideal for new entrepreneurs navigating India's business law landscape."
            },
            "Cyber Crime Assistance": {
              icon: "🔐", category: "Cyber",
              description: "Fight back against online fraud, hacking, and digital harassment legally.",
              details: "Victims of online scams, social media harassment, data theft, identity fraud, or phishing attacks can get immediate legal assistance. Our cyber-law specialists file complaints with cybercrime cells, draft legal notices, and pursue civil/criminal remedies."
            },
            "Family & Divorce Consultation": {
              icon: "❤️", category: "Family",
              description: "Compassionate legal support for divorce, child custody & family disputes.",
              details: "Navigate sensitive family matters with experienced and empathetic legal guidance. Services include divorce filing (mutual or contested), child custody and visitation rights, alimony and maintenance settlements, domestic violence complaints, and inheritance disputes."
            }
          };

          const mapped = lawyerServices.map(s => {
            const meta = serviceMap[s.title] || { icon: "⚖️", category: "Other", description: s.description || s.title, details: s.description || "" };
            return {
              id: `ls_${s.id}`,
              title: s.title,
              description: meta.description,
              details: meta.details,
              icon: meta.icon,
              category: meta.category,
              video: ""
            };
          });

          // Combine backend services with sample listings (or use only backend if you prefer)
          // Filtering out SAMPLE_LISTINGS that have the exact same title as a lawyer service so we don't have exact duplicates.
          const existingTitles = new Set(mapped.map(m => m.title));
          const filteredSamples = SAMPLE_LISTINGS.filter(s => !existingTitles.has(s.title));

          setListings([...mapped, ...filteredSamples]);
        } else {
          setListings(SAMPLE_LISTINGS);
        }
      } catch (err) {
        setListings(SAMPLE_LISTINGS);
      }
    }
    loadData();
  }, []);

  // categories computed
  const categories = useMemo(() => {
    const cats = new Set(listings.map((l) => l.category));
    return ["All", ...Array.from(cats)];
  }, [listings]);

  // filtered + searched listings
  const visible = useMemo(() => {
    let out = [...listings];
    if (selectedCategory && selectedCategory !== "All") {
      out = out.filter((l) => l.category === selectedCategory);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      out = out.filter(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          l.description.toLowerCase().includes(q) ||
          l.details.toLowerCase().includes(q)
      );
    }
   
    // 'popular' keep as is
    return out;
  }, [listings, selectedCategory, query]);

  // toggle favourite
  const toggleFav = (id) => {
    setFavourites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // toggle expand
  const toggleExpand = (id) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // book now -> navigate to service-request and pass state
  // inside Listings() component
  const bookNow = (item) => {
  // Navigate directly to lawyer selection and pass the chosen service in location.state
  navigate("/lawyer-matching", { state: { serviceCategory: item.title, fromListing: true } });
  };


  return (
    <div className="listings-wrapper">
      <div className="listings-header">
        <h2 className="listings-title">Available Legal Services</h2>

        <div className="listings-controls">
          <input
            className="search-input"
            placeholder="Search services, e.g. 'trademark', 'contract'..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          
        </div>

        <div className="category-chips">
          {categories.map((c) => (
            <button
              key={c}
              className={`chip ${c === selectedCategory || (c === "All" && !selectedCategory) ? "chip-active" : ""}`}
              onClick={() => setSelectedCategory(c === "All" ? "" : c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="listings-grid">
        {visible.map((l) => {
          const isFav = favourites.has(l.id);
          const isExpanded = expanded.has(l.id);
          return (
            <div key={l.id} className={`listing-card ${isExpanded ? "expanded" : ""}`}>
              <div className="listing-top">
                <div className="listing-icon">{l.icon}</div>
                <div className="listing-head">
                  <h3>{l.title}</h3>
                  <p className="listing-desc">{l.description}</p>
                </div>

                <div className="listing-actions">
                  <button
                    className={`fav-btn ${isFav ? "fav-active" : ""}`}
                    title={isFav ? "Remove favourite" : "Add to favourites"}
                    onClick={() => toggleFav(l.id)}
                  >
                    {isFav ? "★" : "☆"}
                  </button>

                
                </div>
              </div>

              <div className="listing-buttons">
                

                <button className="btn-book" onClick={() => bookNow(l)}>
                  Book Now
                </button>

                <button className="btn-expand" onClick={() => toggleExpand(l.id)}>
                  {isExpanded ? "Collapse" : "Details"}
                </button>
              </div>

              {isExpanded && (
                <div className="expanded-content">
                  <p>{l.details}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      

            
              
            </div>        
      )}
  
