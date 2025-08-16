import ManagementImg from "../../assets/SVGs/ServiceSVGs/project_showcase.svg"
import TrackingImg from "../../assets/SVGs/ServiceSVGs/project_tracking.svg"
import MarketImg from "../../assets/SVGs/ServiceSVGs/marketplace.svg"
import JobImg from "../../assets/SVGs/ServiceSVGs/job_posting.svg"
import DashboardImg from "../../assets/SVGs/ServiceSVGs/Analytics.svg"
import AccountImg from "../../assets/SVGs/ServiceSVGs/account.svg"
import CustomerImg from "../../assets/SVGs/ServiceSVGs/support.svg"
import SubscriptionImg from "../../assets/SVGs/ServiceSVGs/subscription.svg"

const WebServices = () => {
  return (
    <section className="px-20 py-5">

      <h1 className="font-bold text-3xl text-center text-teal-600">Our Services</h1>

      <p className="font-semibold w-8/12 mx-auto my-5 text-center">Our services drive construction success with seamless project progress tracking, resource sourcing, and job posting solutions. 
      Empower your projects with smart, efficient tools designed for modern industry demands.</p>


      <div className="w-10/12 mx-auto my-4 overflow-auto p-2 flex snap-x snap-mandatory space-x-4 scroll-pl-4 scrollbar-thin scrollbar-thumb-teal-600 scrollbar-track-gray-100">
        <div className="snap-start min-h-max bg-gray-50 rounded-lg shadow-lg min-w-40 p-4 flex flex-col justify-center items-center">
          <img src={ManagementImg} className="w-24" alt="Management" />
          <h4 className="font-semibold text-center">Project Showcase</h4>
        </div>
        <div className="snap-start min-h-max bg-gray-50 rounded-lg shadow-lg min-w-40 p-4 flex flex-col justify-center items-center">
          <img src={TrackingImg} className="min-h-max w-24" alt="Tracking" />
          <h4 className="font-semibold text-center">Project Tracking</h4>
        </div>
        <div className="snap-start min-h-max bg-gray-50 rounded-lg shadow-lg h-full min-w-40 p-4 flex flex-col justify-center items-center">
          <img src={MarketImg} className="h-24 w-24" alt="Market" />
          <h4 className="font-semibold text-center">Material Marketplace</h4>
        </div>
        <div className="snap-start min-h-max bg-gray-50 rounded-lg shadow-lg h-full min-w-40 p-4 flex flex-col justify-center items-center">
          <img src={JobImg} className="h-24 w-24" alt="Job posting" />
          <h4 className="font-semibold text-center" >Job Posting & Recruitment</h4>
        </div>
        <div className="snap-start min-h-max bg-gray-50 rounded-lg shadow-lg h-full min-w-40 p-4 flex flex-col justify-center items-center">
          <img src={DashboardImg} className="h-24 w-24" alt="Analytics" />
          <h4 className="font-semibold text-center">Analytics Dashboard</h4>
        </div>
        <div className="snap-start bg-gray-50 rounded-lg shadow-lg h-full min-w-40 p-4 flex flex-col justify-center items-center">
          <img src={AccountImg} className="h-24 w-24" alt="User Account" />
          <h4 className="font-semibold text-center">User Account Management</h4>
        </div>
        <div className="snap-start bg-gray-50 rounded-lg shadow-lg h-full min-w-40 p-4 flex flex-col justify-center items-center">
          <img src={CustomerImg} className="h-24 w-24" alt="Servive support" />
          <h4 className="font-semibold text-center">Customer Support Services</h4>
        </div>
        <div className="snap-start min-h-max bg-gray-50 rounded-lg shadow-lg h-full min-w-40 p-4 flex flex-col justify-center items-center">
          <img src={SubscriptionImg} className="h-24 w-24" alt="Subscription" />
          <h4 className="font-semibold text-center">Subscription Packages</h4>
        </div>
        </div>
    </section>
  )
}

export default WebServices;

