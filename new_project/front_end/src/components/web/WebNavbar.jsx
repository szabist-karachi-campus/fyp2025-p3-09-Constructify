import { Link } from "react-router-dom";

const WebNavBar = () => {
  const navItems = [
    { id: "aboutus", text: "About Us" },
    { id: "projects", text: "Portfolio" },
    { id: "services", text: "Services" },
    { id: "pricings", text: "Pricing" },
    { id: "contactus", text: "Contact Us" },
    { to: "/project-market", text: "Projects To Buy", isLink: true },
    { to: "/job-portal", text: "Job Portal", isLink: true }
  ];

  return (
    <section className="bg-teal-600 py-4 px-8">
      <ul className="flex col justify-start items-center space-x-6 text-neutral-100 font-semibold">
        {navItems.map((item) => (
          <li key={item.id || item.to}>
            {item.isLink ? (
              <Link 
                to={item.to} 
                className="hover:text-cream hover:scale-110 transition duration-200 cursor-pointer"
              >
                {item.text}
              </Link>
            ) : (
              <a 
                href={`#${item.id}`} 
                className="hover:text-cream hover:scale-110 transition duration-200 cursor-pointer"
              >
                {item.text}
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default WebNavBar;