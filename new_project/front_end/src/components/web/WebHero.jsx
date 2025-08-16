import { useEffect, useState } from "react";
import Barier from "../../assets/SVGs/barier.svg";
import Img1 from "../../assets/SVGs/HeroSVGs/Img1.svg";
import Img2 from "../../assets/SVGs/HeroSVGs/Img2.svg"; 
import Img3 from "../../assets/SVGs/HeroSVGs/Img3.svg";
import Img4 from "../../assets/SVGs/HeroSVGs/Img4.svg";
import Img5 from "../../assets/SVGs/HeroSVGs/Img5.svg";
import { AiOutlineArrowRight, AiOutlineClose, AiOutlineShop } from "react-icons/ai";

const images = [Img1, Img2, Img3, Img4, Img5];

const WebHero = () => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isStoreOpen, setIsStoreOpen] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) =>
        prevIndex === images.length - 1 ? 0 : prevIndex + 1
      );
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative bg-gray-100 w-full px-20 py-10 flex justify-center items-center">
      <div className="basis-4/6">
        <h1 className="text-5xl font-bold text-teal-600 drop-shadow-md">
          <img src={Barier} className="inline h-10 mb-2" /> Welcome to{" "}
          <span className="text-orange-700">
            Constructify <img src={Barier} className="inline h-10 mb-2" />
          </span>
        </h1>
        <h4 className="text-xl font-semibold text-orange-700/80 drop-shadow-md text-right pr-8">
          Build Today, Live Tomorrow
        </h4>
        <p className="w-4/5 py-4 text-teal-600 font-semibold">
          Streamline project management and resource coordination in construction. 
          Connecting visions, empowering projects — your pathway to smarter, seamless construction solutions.
        </p>
        <button className="py-2 px-4 text-neutral-100 bg-teal-600 drop-shadow-lg rounded-lg font-semibold focus:outline-none my-5 transition duration-200 hover:shadow-xl">
          Explore Pricing{" "}
          <AiOutlineArrowRight className="inline text-neutral-100 font-bold" />
        </button>
      </div>
      
      <div className="basis-2/6 flex justify-center items-center">
        <img
          src={images[currentImageIndex]}
          className="h-80 drop-shadow-xl transition duration-300"
          alt={`Image ${currentImageIndex + 1}`}
        />
      </div>

      <div className="fixed bottom-6 right-6 z-10 drop-shadow-lg">
        <button
          className="bg-teal-600 text-white p-4 rounded-full shadow-lg hover:bg-teal-700 transition duration-300"
          onClick={() => setIsStoreOpen(!isStoreOpen)}
        >
          {isStoreOpen ? <AiOutlineClose size={24} /> : <AiOutlineShop size={24} />}
        </button>

        {isStoreOpen && (
          <div className="absolute bottom-16 right-2 bg-white shadow-lg rounded-lg p-4 w-64">
            <p className="text-teal-700 font-semibold text-lg">
              Explore & Add Your Products  
            </p>
            <p className="text-gray-600 text-sm">
              Discover top construction materials or list your own products.
            </p>
            <button
              className="mt-3 bg-orange-700 text-white py-2 px-4 rounded-md text-sm hover:bg-orange-800 transition w-full"
              onClick={() => window.location.href = "/marketplace"} 
            >
              Go to Marketplace
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default WebHero;
