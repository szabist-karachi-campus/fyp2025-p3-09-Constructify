 import Project1 from "../../assets/SVGs/ProjectSVGs/Project1.svg"
import Project2 from "../../assets/SVGs/ProjectSVGs/Project2.svg"
import Project3 from "../../assets/SVGs/ProjectSVGs/Project3.svg"
import Project4 from "../../assets/SVGs/ProjectSVGs/Project4.svg"
import Project5 from "../../assets/SVGs/ProjectSVGs/Project5.svg"
import Project6 from "../../assets/SVGs/ProjectSVGs/Project6.svg"


const WebProjects = () => {
  return(
    <section className="px-20">
      <h1 className="font-bold text-3xl text-center text-teal-600 mb-0">Protfolio</h1>
      <h4 className="font-semibold w-8/12 mx-auto my-5 text-center">
        Transforming Construction Management for a Better Tomorrow.
      </h4>

      <div className="grid grid-cols-3 gap-4 w-10/12 mx-auto my-10">
        <div className="shadow-lg rounded-lg h-40 flex flex-col overflow-hidden bg-gray-50">
          <div className="h-32 w-full "><img src={Project1} alt="Horizon Office Complex" className="h-full w-full object-contain" 
      /></div>
          <div><h4 className="font-semibold text-center">Horizon Office Complex</h4></div>
        </div>
        <div className="shadow-lg rounded-lg h-40 flex flex-col overflow-hidden bg-gray-50">
        <div className="h-32 w-full "><img src={Project2} alt="Heritage Bridge Restoration" className="h-full w-full object-contain" 
      /></div>
          <div><h4 className="font-semibold text-center">Heritage Bridge Restoration</h4></div>
        </div>
        <div className="shadow-lg rounded-lg h-40 flex flex-col overflow-hidden bg-gray-50">
        <div className="h-32 w-full "><img src={Project3} alt="Eco Park Development" className="h-full w-full object-contain" 
      /></div>
          <div><h4 className="font-semibold text-center">Eco Park Development</h4></div>
        </div>
        <div className="shadow-lg rounded-lg h-40 flex flex-col overflow-hidden bg-gray-50">
        <div className="h-32 w-full "><img src={Project4} alt="Vista Residential Community" className="h-full w-full object-contain" 
      /></div>
          <div><h4 className="font-semibold text-center">Vista Residential Community</h4></div>
        </div>
        <div className="shadow-lg rounded-lg h-40 flex flex-col overflow-hidden bg-gray-50">
        <div className="h-32 w-full "><img src={Project5} alt="Metro Line Expansion" className="h-full w-full object-contain" 
      /></div>
          <div><h4 className="font-semibold text-center">Metro Line Expansion</h4></div>
        </div>
        <div className="shadow-lg rounded-lg h-40 flex flex-col overflow-hidden bg-gray-50" >
        <div className="h-32 w-full "><img src={Project6} alt="Skyline Structures" className="h-full w-full object-contain" 
      /></div>
          <div><h4 className="font-semibold text-center">Skyline Structures</h4></div>
        </div>
      </div>
    </section>
  )
}

export default WebProjects;