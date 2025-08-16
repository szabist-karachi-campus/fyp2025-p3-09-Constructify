import WebAbout from "../../components/web/WebAbout"
import WebContactUs from "../../components/web/WebContactUs"
import WebFooter from "../../components/web/WebFooter"
import WebHeader from "../../components/web/WebHeader"
import WebHero from "../../components/web/WebHero"
import WebNavBar from "../../components/web/WebNavbar"
import WebPricings from "../../components/web/WebPricings"
import WebProjects from "../../components/web/WebProjects"
import WebServices from "../../components/web/WebServices"

const Web = () => {
    return (
        <div className="text-teal-700 scroll-smooth h-screen overflow-x-hidden">
            <WebHeader />
            <WebNavBar />
            <div className="space-y-5 w-full">
                <section id="hero"><WebHero /></section>
                <section id="aboutus"><WebAbout /></section>
                <section id="projects"><WebProjects /></section>
                <section id="services"><WebServices /></section>
                <section id="pricings"><WebPricings /></section>
                <section id="contactus"><WebContactUs /></section>
            </div>
            <WebFooter />
        </div>
    )
}

export default Web