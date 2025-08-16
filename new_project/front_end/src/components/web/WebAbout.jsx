import ToolImg from "../../assets/SVGs/AboutSVGs/Tools.jpg";

const WebAbout = () => {
  return (
    <section className="px-20">
      <h1 className="font-bold text-3xl text-center text-teal-600 mb-0">About Us</h1>
      <h4 className="font-semibold w-8/12 mx-auto my-5 text-center">
        Transforming Construction Management for a Better Tomorrow.
      </h4>

      <div className="bg-cream min-h-screen w-11/12 mx-auto p-8">
        <div className="bg-white border border-black/5 shadow-lg rounded-lg flex ">
            <div className="min-h-full bg-teal-500 w-20 rounded-l-lg">
            </div>
            <div className="flex overflow-hidden gap-8 p-8 pl-0">
                <img src={ToolImg} className="max-w-full mx-auto aspect-square h-[400px]" alt="About" />
                <p className="text-gray-700 text-left text-sl">
                At Constructify, we are dedicated to transforming construction project management through innovative, technology-driven solutions. Our platform is designed to streamline complex workflows, ensuring that projects are executed with precision, efficiency, and enhanced collaboration.
                <br/><br/>
                Constructify serves as a comprehensive hub for construction professionals, providing tools that simplify planning, resource allocation, and progress monitoring. By leveraging our intuitive interface and advanced features, project managers, engineers, and contractors can optimize productivity, minimize risks, and maintain quality standards throughout every stage of a project.
                <br/><br/>
                We are committed to fostering a future where construction management is not only more effective but also scalable and adaptable to the industry evolving needs. Trust Constructify to empower your teams, drive operational excellence, and elevate your project outcomes.
                <br/><br/>
                <strong>Let's create something Better together!</strong>
                <br/>
                </p>
            </div>
        </div>
      </div>
    </section>
  );
};

export default WebAbout;