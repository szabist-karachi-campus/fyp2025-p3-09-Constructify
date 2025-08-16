import { useState } from "react";
import { AiOutlineSend } from "react-icons/ai";
import { submitQuery } from "../../api/queryAPIs";
import Swal from 'sweetalert2';

const WebContactUs = () => {
  const [formData, setFormData] = useState({ 
    name: "", 
    email: "", 
    message: "" 
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await submitQuery(formData);
      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: response.message || 'Your query has been submitted successfully!',
      });
      setFormData({ name: "", email: "", message: "" }); 
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Error!',
        text: err.message || 'Failed to submit query. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="py-40 min-h-fit">
      <div className="bg-teal-600 h-52 flex flex-col md:flex-row justify-between items-center">
        <div className="w-full md:w-1/2 p-10">
          <h2 className="text-neutral-100 font-bold text-4xl">Contact Us</h2>
          <p className="text-neutral-100">Don't hesitate to contact us.</p>
        </div>
        <div className="w-full md:w-1/2 p-10">
          <div className="bg-neutral-100 p-4 border-2 border-teal-600 rounded-2xl drop-shadow-xl flex flex-col">
            <h2 className="text-center font-bold text-2xl">Fill The Form</h2>
            <p className="text-sm text-center">We will respond to you as soon as possible.</p>

            <form onSubmit={handleSubmit} className="mt-4">
              <div className="flex flex-col my-2">
                <label className="font-semibold">
                  Your Name <span className="text-red-700">*</span>
                </label>
                <input 
                  type="text" 
                  name="name" 
                  value={formData.name} 
                  onChange={handleChange} 
                  className="text-black w-full border-2 border-gray-400 rounded-md p-2 focus:outline-none focus:border-teal-600"
                  required
                />
              </div>
              
              <div className="flex flex-col my-2">
                <label className="font-semibold">
                  Your Email <span className="text-red-700">*</span>
                </label>
                <input 
                  type="email" 
                  name="email" 
                  value={formData.email} 
                  onChange={handleChange} 
                  className="text-black w-full border-2 border-gray-400 rounded-md p-2 focus:outline-none focus:border-teal-600"
                  required
                />
              </div>
              
              <div className="flex flex-col my-2">
                <label className="font-semibold">
                  Your Message <span className="text-red-700">*</span>
                </label>
                <textarea 
                  name="message" 
                  value={formData.message} 
                  onChange={handleChange} 
                  rows="4"
                  className="text-black w-full border-2 border-gray-400 rounded-md p-2 focus:outline-none focus:border-teal-600"
                  required
                ></textarea>
              </div>
              
              <div className="my-4">
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className={`p-2 bg-teal-600 rounded-md w-full text-neutral-100 font-semibold flex justify-center items-center ${
                    isSubmitting ? 'opacity-70' : 'hover:bg-teal-700'
                  }`}
                >
                  {isSubmitting ? 'Sending...' : 'Send'}
                  {!isSubmitting && <AiOutlineSend className="ml-2" />}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WebContactUs;