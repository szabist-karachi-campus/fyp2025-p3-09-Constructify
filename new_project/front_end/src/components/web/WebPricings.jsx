import { AiOutlineCheck, AiOutlineClose } from "react-icons/ai";
import { checkout } from "../../api/checkoutAPIs";
import Button from "../general/Button";
import { useState } from "react";
import { getFromLocalStorage } from "../../helpers/localStorageFile";

const WebPricings = () => {
  const [loadingPackage, setLoadingPackage] = useState(null);
  const role = getFromLocalStorage('role')
  const token = getFromLocalStorage('token')

  const packages = [
    {
      id: "free",
      name: "Free Package",
      price: 0,
      description: "For personal use or small group.",
      features: {
        "Unlimited Users": true,
        "Projects": "05",
        "Analytics Dashboard": true,
        "24/7 Support": true,
        "Job Posting per Month": "Unlimited",
        "Faster Customer Support": false,
      },
      amount: 0
    },
    {
      id: "starter",
      name: "Starter Package",
      price: 4500,
      description: "Small construction projects with basic requirements.",
      features: {
        "Unlimited Users": true,
        "Projects": "20",
        "Analytics Dashboard": true,
        "24/7 Support": true,
        "Job Posting per Month": "Unlimited",
        "Faster Customer Support": true, 
      },
      amount: 450000
    },
    {
      id: "enterprise",
      name: "Enterprise Package",
      price: 8000,
      description: "Large-scale projects needing comprehensive tools.",
      features: {
        "Unlimited Users": true,
        "Projects": "Unlimited",
        "Analytics Dashboard": true,
        "24/7 Support": true,
        "Job Posting per Month": "Unlimited",
        "Faster Customer Support": true,
      },
      amount: 800000
    },
  ];

  const handleCheckout = async (pkg) => {
    setLoadingPackage(pkg.id);
    try {
      const response = await checkout({ 
        amount: pkg.amount, 
        packageId: pkg.id
      });
      if (response.url) {
        window.open(response.url, '_blank');
      }
    } catch (error) {
      console.error("Checkout failed:", error);
      alert("Failed to initiate checkout. Please try again.");
    } finally {
      setLoadingPackage(null);
    }
  };

  const featureKeys = Object.keys(packages[0].features);

  return (
    <section className="px-4 md:px-20 py-5">
      <h1 className="font-bold text-3xl text-center text-teal-600">Pricings</h1>

      <div className="overflow-x-auto my-10">
        <table className="w-full max-w-6xl mx-auto border-collapse">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-4 text-left w-4/12">Features</th>
              {packages.map((pkg) => (
                <th key={pkg.id} className="p-4 text-center border-l border-gray-200 w-2/12">
                  <div className="flex flex-col items-center">
                    <span className="font-semibold text-yellow-600">{pkg.name}</span>
                    <span className="text-2xl font-bold text-black py-1">
                      {pkg.price.toLocaleString()} <sub className="text-teal-600 text-sm">PKR/month</sub>
                    </span>
                    <p className="text-xs text-gray-500 mt-1">{pkg.description}</p>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {featureKeys.map((featureKey, index) => (
              <tr key={featureKey} className={index % 2 === 0 ? 'bg-gray-50' : ''}>
                <td className="p-4 font-medium">
                  {featureKey}
                  {typeof packages[0].features[featureKey] === 'string' && (
                    <span className="text-gray-500 text-sm ml-2">
                      ({packages[0].features[featureKey]})
                    </span>
                  )}
                </td>
                {packages.map((pkg) => (
                  <td key={`${pkg.id}-${featureKey}`} className="p-4 text-center border-l border-gray-200">
                    {typeof pkg.features[featureKey] === 'boolean' ? (
                      pkg.features[featureKey] ? (
                        <AiOutlineCheck className="text-green-500 text-xl mx-auto" />
                      ) : (
                        <AiOutlineClose className="text-red-500 text-xl mx-auto" />
                      )
                    ) : (
                      <span className="text-sm text-gray-600">{pkg.features[featureKey]}</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}

            {token && role == 'company' && (
              <tr className="bg-gray-100">
                <td className="p-4"></td>
                {packages.map((pkg) => (
                  <td key={pkg.id} className="p-4 text-center border-l border-gray-200">
                    {pkg.id != 'free' && (
                    <Button
                      customClasses="w-full flex items-center justify-center"
                      onClick={() => handleCheckout(pkg)}
                      text={loadingPackage === pkg.id ? "Processing..." : "Get Started"}
                      disabled={loadingPackage !== null}
                    />
                    )}
                  </td>
                ))}
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default WebPricings;